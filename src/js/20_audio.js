/* ═══════════════════════════════════════════════════════════════
   20 · AUDIO ENGINE — the embedded 03:00 track drives the film.
   Web Audio analyser → bass / mid / high + oscilloscope wave.
   If the master ever fails to decode, a barely-there 124 BPM
   sub-pulse + rain drone + click fallback keeps the clock alive.
   No player UI, no seeking controls, no upload.
   ═══════════════════════════════════════════════════════════════ */
class AudioEngine {
  constructor() {
    this.ctx = null; this.input = null; this.analyser = null; this.comp = null; this.master = null;
    this.source = null; this.buffer = null; this._bufferPromise = null;
    this.mode = 'embedded'; this.playing = false; this.started = false; this.ended = false; this.fallback = false;
    this.pos = 0; this.anchorCtx = 0; this.anchorPos = 0;
    this.muted = false; this.volume = 0.9;
    this.onState = null;
    this.freq = new Float32Array(512); this.timeBuf = new Float32Array(1024);
    this._rawWave = new Float32Array(128);
    this.features = { bass: 0, mid: 0, high: 0, energy: 0, live: false, wave: new Float32Array(128) };
    this._fallbackTimer = 0; this._fallbackNodes = []; this._fbNextBeat = 0;
  }

  ensureContext() {
    if (this.ctx) return this.ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) throw new Error('Web Audio API unavailable');
    this.ctx = new AC({ latencyHint: 'playback' });
    this.input = this.ctx.createGain(); this.input.gain.value = 1;
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 1024; this.analyser.smoothingTimeConstant = 0.76;
    this.analyser.minDecibels = -96; this.analyser.maxDecibels = -12;
    this.comp = this.ctx.createDynamicsCompressor();
    this.comp.threshold.value = -14; this.comp.knee.value = 16; this.comp.ratio.value = 3.2;
    this.comp.attack.value = 0.004; this.comp.release.value = 0.2;
    this.master = this.ctx.createGain(); this.master.gain.value = this.muted ? 0 : this.volume;
    this.input.connect(this.analyser); this.analyser.connect(this.comp); this.comp.connect(this.master); this.master.connect(this.ctx.destination);
    return this.ctx;
  }

  _emit(reason) { if (this.onState) { try { this.onState(reason); } catch (e) {} } }

  async loadEmbedded() {
    if (this.buffer) return this.buffer;
    if (this._bufferPromise) return this._bufferPromise;
    this._bufferPromise = (async () => {
      const ctx = this.ensureContext();
      const node = dom('embeddedAudio');
      if (!node || !node.textContent.trim()) throw new Error('no embedded audio');
      const bytes = base64ToBytes(node.textContent);
      const buf = await ctx.decodeAudioData(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
      if (!buf || buf.duration < 1) throw new Error('empty audio');
      this.buffer = buf; return buf;
    })().catch((err) => { this._bufferPromise = null; throw err; });
    return this._bufferPromise;
  }

  async init() {
    try { this.ensureContext(); await this.loadEmbedded(); this._emit('ready'); return true; }
    catch (err) { console.warn('[VEIL] master decode failed; pulse fallback will be used.', err); this.mode = 'fallback'; this._emit('fallback'); return false; }
  }

  async start() {
    const ctx = this.ensureContext();
    if (ctx.state !== 'running') { try { await ctx.resume(); } catch (e) {} }
    if (!this.buffer) { try { await this.loadEmbedded(); } catch (e) { this.mode = 'fallback'; } }
    if (this.pos >= DURATION - 0.02) this.pos = 0;
    this.ended = false; this.playing = true; this.started = true;
    this._launch(this.pos);
    this._emit('play');
  }

  _launch(offset) {
    this._stopSource(); this._stopFallback();
    offset = clamp(offset, 0, DURATION);
    const ctx = this.ctx, when = ctx.currentTime + 0.05;
    this.anchorCtx = when; this.anchorPos = offset; this.pos = offset;
    if (this.buffer && offset < Math.min(this.buffer.duration, DURATION) - 0.02) {
      const src = ctx.createBufferSource(); src.buffer = this.buffer;
      src.connect(this.input);
      try { src.start(when, offset, Math.min(this.buffer.duration - offset, DURATION - offset)); } catch (e) {}
      this.source = src; this.fallback = false;
    } else {
      this.fallback = true; this._startFallback(when, offset);
    }
  }

  _stopSource() {
    if (this.source) { try { this.source.stop(); } catch (e) {} try { this.source.disconnect(); } catch (e) {} this.source = null; }
  }

  /* Lightweight safety net: sub pulse on the 124 BPM grid, soft click, rain-like hiss. */
  _startFallback(when, offset) {
    const ctx = this.ctx;
    const drone = ctx.createOscillator(), droneGain = ctx.createGain(), droneLp = ctx.createBiquadFilter();
    drone.type = 'sawtooth'; drone.frequency.value = 55; droneLp.type = 'lowpass'; droneLp.frequency.value = 170; droneLp.Q.value = 0.7;
    droneGain.gain.setValueAtTime(0.0001, when); droneGain.gain.linearRampToValueAtTime(0.022, when + 1.2);
    drone.connect(droneLp).connect(droneGain).connect(this.input); drone.start(when); this._fallbackNodes.push(drone, droneGain, droneLp);
    const osc = ctx.createOscillator(), osc2 = ctx.createOscillator(), g = ctx.createGain();
    osc.type = 'sine'; osc2.type = 'triangle'; osc.frequency.value = 110; osc2.frequency.value = 220;
    g.gain.value = 0.0; osc.connect(g); osc2.connect(g); g.connect(this.input); osc.start(when); osc2.start(when);
    this._fallbackNodes.push(osc, osc2, g);
    this._fbNextBeat = when;
    this._fbOffset = offset;
    this._fallbackTimer = setInterval(() => {
      if (!this.playing) return;
      const now = ctx.currentTime;
      while (this._fbNextBeat < now + 0.18) {
        const at = this._fbNextBeat, o = ctx.createOscillator(), kg = ctx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(115, at); o.frequency.exponentialRampToValueAtTime(44, at + 0.12);
        kg.gain.setValueAtTime(0.0001, at); kg.gain.exponentialRampToValueAtTime(0.16, at + 0.006); kg.gain.exponentialRampToValueAtTime(0.0001, at + 0.28);
        o.connect(kg).connect(this.input); o.start(at); o.stop(at + 0.32);
        this._fbNextBeat += BEAT;
      }
    }, 70);
  }

  _stopFallback() {
    if (this._fallbackTimer) { clearInterval(this._fallbackTimer); this._fallbackTimer = 0; }
    this._fallbackNodes.forEach((n) => { try { if (n.stop) n.stop(); } catch (e) {} try { n.disconnect(); } catch (e) {} });
    this._fallbackNodes = [];
  }

  getPosition() {
    if (this.playing && this.ctx) return clamp(this.anchorPos + Math.max(0, this.ctx.currentTime - this.anchorCtx), 0, DURATION);
    return clamp(this.pos, 0, DURATION);
  }

  tick() {
    let p = this.getPosition();
    if (this.playing && p >= DURATION - 0.008) {
      this._stopSource(); this._stopFallback(); this.playing = false; this.pos = DURATION; this.ended = true;
      this._emit('ended'); p = DURATION;
    }
    return p;
  }

  pauseForDebug(t) {
    this._stopSource(); this._stopFallback(); this.playing = false; this.started = true;
    this.pos = clamp(t, 0, DURATION); this.anchorPos = this.pos; this.ended = false;
  }

  seek(t) {
    t = clamp(t, 0, DURATION); this.ended = false;
    if (this.playing) this._launch(t); else { this.pos = t; this.anchorPos = t; }
  }

  setMuted(m) {
    this.muted = !!m;
    if (this.master && this.ctx) {
      const now = this.ctx.currentTime;
      try { this.master.gain.cancelScheduledValues(now); this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, now, 0.02); }
      catch (e) { this.master.gain.value = this.muted ? 0 : this.volume; }
    }
    this._emit('mute');
  }

  getFeatures(dt = 0.016) {
    const f = this.features, live = !!(this.ctx && this.analyser && this.playing && this.ctx.state === 'running');
    if (!live) {
      const decay = Math.pow(0.0015, clamp(dt, 0.001, 0.1));
      f.bass *= decay; f.mid *= decay; f.high *= decay; f.energy *= decay;
      if (f.bass < 0.002) f.bass = 0; if (f.mid < 0.002) f.mid = 0; if (f.high < 0.002) f.high = 0; if (f.energy < 0.002) f.energy = 0;
      const raw = this._rawWave, d2 = Math.pow(0.002, clamp(dt, 0.001, 0.1));
      for (let i = 0; i < raw.length; i++) raw[i] *= d2;
      for (let i = 0; i < f.wave.length; i++) f.wave[i] = raw[i] || 0;
      f.live = false; return f;
    }
    this.analyser.getFloatFrequencyData(this.freq);
    this.analyser.getFloatTimeDomainData(this.timeBuf);
    const sr = this.ctx.sampleRate, bins = this.freq.length, hzPerBin = sr / 2 / bins;
    const bandDb = (lo, hi) => {
      const a = Math.max(1, Math.floor(lo / hzPerBin)), b = Math.min(bins - 1, Math.ceil(hi / hzPerBin));
      let sum = 0, n = 0;
      for (let i = a; i <= b; i++) { const v = this.freq[i]; if (isFinite(v) && v > -140) { sum += Math.pow(10, v / 10); n++; } }
      return n ? 10 * Math.log10(Math.max(1e-12, sum / n)) : -120;
    };
    const bassDb = bandDb(30, 145), lowDb = bandDb(145, 450), midDb = bandDb(450, 2200), highDb = bandDb(2200, 8000), airDb = bandDb(8000, 16000);
    let bass = clamp((bassDb + 49) / 26, 0, 1.25);
    let mid = clamp(((midDb * 0.72 + lowDb * 0.28) + 69) / 34, 0, 1.25);
    let high = clamp(((highDb * 0.8 + airDb * 0.2) + 86) / 40, 0, 1.25);
    bass = Math.pow(bass, 1.12); mid = Math.pow(mid, 1.14); high = Math.pow(high, 1.12);
    const k = 1 - Math.exp(-dt * 22);
    f.bass += (bass - f.bass) * k; f.mid += (mid - f.mid) * k; f.high += (high - f.high) * k;
    f.energy = clamp(0.46 * f.bass + 0.34 * f.mid + 0.2 * f.high, 0, 1.4);
    const t = this.timeBuf, raw = this._rawWave; let peak = 0;
    for (let i = 0; i < raw.length; i++) { raw[i] = t[i * 2] || 0; const a = Math.abs(raw[i]); if (a > peak) peak = a; }
    const norm = 1 / Math.max(0.22, peak * 0.92);
    for (let i = 0; i < raw.length; i++) raw[i] = clamp(raw[i] * norm, -1, 1);
    const wk = 1 - Math.exp(-dt * 28);
    for (let i = 0; i < f.wave.length; i++) f.wave[i] += (raw[i] - f.wave[i]) * wk;
    f.live = true; return f;
  }
}
