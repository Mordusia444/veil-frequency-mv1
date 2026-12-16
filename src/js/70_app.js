/* ═══════════════════════════════════════════════════════════════
   70 · FILM APP — master clock, gate, two-frame cel flashes,
   replay and fullscreen. No transport, no lyrics, no upload UI.
   ═══════════════════════════════════════════════════════════════ */
class VeilFilm {
  constructor() {
    this.started = false; this.enterPending = false; this.ended = false;
    this.posterT = 14.9; this.loadStamp = performance.now();
    this.W = 1; this.H = 1; this.dpr = 1; this.baseDpr = 1; this.qualityScale = 1;
    this.params = new URLSearchParams(location.search);
    this.qualityLocked = this.params.get('quality') === 'high' || this.params.get('adaptive') === '0';
    this.mouseTX = 0; this.mouseTY = 0; this.mouseX = 0; this.mouseY = 0; this.lastPointerMove = -1e9;
    this.lastFrame = 0; this.perfTime = 0; this.perfFrames = 0; this.lastQualityDrop = 0;
    this.cursorTimer = 0; this.resizeTimer = 0; this.toastTimer = 0;
    this.celFrames = 0; this.holdSketch = false; this.prevT = 0; this.triggerIndex = 0; this._endShown = false;
    this.gl = null; this.fx = null; this.typo = null; this.audio = null; this.director = null;
    this.bgCanvas = null; this.puddlePlate = null; this.dotAtlas = null;
    this.pseudoFull = false;
  }

  async init() {
    const cover = dom('coverSource');
    if (!cover.complete || !cover.naturalWidth) await new Promise((res) => { cover.onload = res; cover.onerror = res; });
    try { if (cover.decode) await cover.decode(); } catch (e) {}
    try { await Promise.all([document.fonts.load('700 140px Outfit'), document.fonts.load('500 30px "Space Grotesk"'), document.fonts.ready]); } catch (e) {}

    this.bgCanvas = BackgroundBuilder.buildCity(1920, 1080);
    this.dotAtlas = BackgroundBuilder.buildDotTitleAtlas(1400, 176);
    this.puddlePlate = BackgroundBuilder.buildPuddlePlate(1600, 900);
    this.fx = new FxRenderer(dom('fxCanvas'));
    this.typo = new TypoWorld(dom('envCanvas'), this.puddlePlate, this.bgCanvas, cover);
    this.typo.setSharedSprites(this.fx);
    this.gl = new SceneRenderer(dom('glCanvas'), cover, this.bgCanvas, this.dotAtlas);
    if (!this.gl.ok) this._installFallbackStage(cover);

    this.director = new TimelineDirector();
    this.audio = new AudioEngine();
    this.audio.onState = (r) => this.onAudioState(r);
    this._populateDrops('ringDrops'); this._populateDrops('endDrops');
    this._bindEvents();
    this.resize();
    this.syncBody();
    this.lastFrame = performance.now();
    this._raf = (now) => this.frame(now);
    requestAnimationFrame(this._raf);

    this.audio.init().then((ok) => {
      this.audioReady = true;
      if (!ok) {
        const sub = dom('gate').querySelector('.gate-cta span');
        if (sub) sub.textContent = '原曲解码失败 · 以 124 BPM 脉冲底噪继续演出 · 点击雨滴环进入';
      }
    }).catch((e) => { this.audioReady = true; });
  }

  _installFallbackStage(cover) {
    const st = dom('stage');
    st.style.backgroundImage = `url(${this.bgCanvas.toDataURL('image/jpeg', .86)})`;
    st.style.backgroundSize = 'cover'; st.style.backgroundPosition = 'center';
    dom('glCanvas').style.display = 'none';
    const img = document.createElement('img'); img.src = cover.src; img.alt = ''; img.setAttribute('aria-hidden', 'true');
    img.style.cssText = 'position:absolute;z-index:0;right:2%;top:2%;height:97%;object-fit:cover;object-position:center;opacity:.92;pointer-events:none;filter:drop-shadow(0 0 35px rgba(168,85,247,.35));-webkit-mask-image:radial-gradient(ellipse 58% 64% at 55% 50%,#000 56%,transparent 80%);mask-image:radial-gradient(ellipse 58% 64% at 55% 50%,#000 56%,transparent 80%);';
    st.insertBefore(img, dom('glCanvas'));
  }

  _populateDrops(id) {
    const wrap = dom(id); if (!wrap) return; wrap.textContent = '';
    const cols = ['103,232,249', '245,208,254', '196,154,255', '125,211,252', '240,171,252'];
    const N = 14;
    for (let i = 0; i < N; i++) {
      const it = document.createElement('i'); const a = i / N * 360 + (i % 3) * 2.5;
      it.style.setProperty('--a', a.toFixed(1) + 'deg');
      it.style.setProperty('--s', (0.62 + ((i * 7) % 9) / 12).toFixed(2));
      it.style.setProperty('--o', (-i * .37).toFixed(2) + 's');
      it.style.setProperty('--al', (0.55 + ((i * 5) % 7) / 13).toFixed(2));
      it.style.setProperty('--rgb', cols[i % cols.length]);
      wrap.appendChild(it);
    }
  }

  _bindEvents() {
    dom('rainGate').addEventListener('click', () => this.startFilm());
    dom('replayGate').addEventListener('click', () => this.replay());
    window.addEventListener('pointermove', (e) => this._onPointerMove(e), { passive: true });
    window.addEventListener('pointerdown', () => { document.body.classList.remove('hide-cursor'); clearTimeout(this.cursorTimer); }, { passive: true });
    window.addEventListener('keydown', (e) => this._onKeyDown(e));
    document.addEventListener('fullscreenchange', () => this._onFullscreenChange());
    document.addEventListener('webkitfullscreenchange', () => this._onFullscreenChange());
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { this.lastFrame = performance.now(); this.perfTime = 0; this.perfFrames = 0; } });
    window.addEventListener('resize', () => { clearTimeout(this.resizeTimer); this.resizeTimer = setTimeout(() => this.resize(), 70); });
    window.addEventListener('blur', () => { clearTimeout(this.cursorTimer); document.body.classList.remove('hide-cursor'); });
  }

  _onPointerMove(e) {
    this.mouseTX = clamp((e.clientX / this.W - 0.5) * 2, -1, 1);
    this.mouseTY = clamp((e.clientY / this.H - 0.5) * 2, -1, 1);
    this.lastPointerMove = performance.now();
    document.body.classList.remove('hide-cursor'); clearTimeout(this.cursorTimer);
    const overUI = e.target && e.target.closest && e.target.closest('#gate,#endScreen,#toast');
    if (this.started && !this.ended && !overUI) this.cursorTimer = setTimeout(() => { if (this.started && !this.ended) document.body.classList.add('hide-cursor'); }, 1900);
  }

  _onKeyDown(e) {
    const tag = e.target && e.target.tagName ? e.target.tagName : '';
    const isButton = tag === 'BUTTON' || tag === 'A';
    if (e.key === 'f' || e.key === 'F') { e.preventDefault(); this.toggleFullscreen(); return; }
    if (e.key === 'm' || e.key === 'M') { e.preventDefault(); this.toggleMute(); return; }
    if (!this.started) {
      if (e.key === 'Enter' && !isButton) { e.preventDefault(); this.startFilm(); }
      return;
    }
    if (this.ended) {
      if (e.key === 'r' || e.key === 'R' || e.key === 'Enter' || e.key === ' ') { if (isButton && e.key === ' ') return; e.preventDefault(); this.replay(); }
    }
  }

  resize() {
    const w = Math.max(320, window.innerWidth), h = Math.max(240, window.innerHeight);
    this.W = w; this.H = h;
    this.baseDpr = Math.min(window.devicePixelRatio || 1, 2);
    const cap = Math.sqrt(3.4e6 / Math.max(1, w * h));
    const dpr = Math.max(0.6, Math.min(this.baseDpr, 2, cap) * this.qualityScale);
    this.dpr = dpr;
    if (this.gl) this.gl.resize(w, h, dpr);
    if (this.typo) this.typo.resize(w, h, dpr);
    if (this.fx) this.fx.resize(w, h, dpr);
    this.stage = dom('stage');
  }

  _degradeQualityIfNeeded(dt) {
    if (this.qualityLocked || !this.started || !this.audio || !this.audio.playing) return;
    this.perfTime += dt; this.perfFrames++;
    if (this.perfTime < 2.2) return;
    const avg = this.perfTime / Math.max(1, this.perfFrames);
    this.perfTime = 0; this.perfFrames = 0;
    if (avg > 1 / 42 && this.qualityScale > 0.55 && performance.now() - this.lastQualityDrop > 2600) {
      this.qualityScale = Math.max(0.55, this.qualityScale * 0.8);
      this.lastQualityDrop = performance.now();
      this.resize();
    }
  }

  onAudioState(reason) {
    if (reason === 'ended') { this.ended = true; this.celFrames = 0; this.syncBody(); }
    else if (reason === 'fallback' && this.started) this.toast('内嵌音轨不可用，正在使用 124 BPM 脉冲底噪');
    this.syncBody();
  }

  syncBody() {
    document.body.classList.toggle('started', this.started);
    document.body.classList.toggle('is-ended', !!this.ended);
    dom('app').dataset.stage = !this.started ? 'gate' : (this.ended ? 'end' : 'film');
    if (this.ended) { clearTimeout(this.cursorTimer); document.body.classList.remove('hide-cursor'); }
  }

  toast(text, opts = {}) {
    const el = dom('toast'); dom('toastText').textContent = text; el.classList.toggle('is-error', !!opts.error); el.classList.add('show');
    clearTimeout(this.toastTimer); this.toastTimer = setTimeout(() => el.classList.remove('show'), opts.duration || 3000);
  }

  async startFilm() {
    if (this.started || this.enterPending) return; this.enterPending = true;
    try {
      await this.audio.start();
    } catch (err) {
      console.warn(err); this.enterPending = false;
      this.toast('无法启动声音：' + (err && err.message ? err.message : '请再点击一次雨滴环'), { error: true, duration: 3800 }); return;
    }
    this.started = true; this.ended = false; this.prevT = 0; this.triggerIndex = 0; this.celFrames = 0; this.holdSketch = false;
    clearTimeout(this.cursorTimer);
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    document.body.classList.add('started'); dom('app').dataset.stage = 'film';
    const gate = dom('gate'); gate.classList.add('is-leaving'); setTimeout(() => { gate.hidden = true; }, 1120);
    this.syncBody(); this.enterPending = false; this.lastFrame = performance.now();
    this.cursorTimer = setTimeout(() => { if (this.started && !this.ended) document.body.classList.add('hide-cursor'); }, 2100);
  }

  async replay() {
    if (!this.ended || this.enterPending) return; this.enterPending = true;
    this.ended = false; this.celFrames = 0; this.holdSketch = false;
    document.body.classList.remove('hide-cursor'); document.body.classList.remove('is-ended');
    try { this.audio.seek(0); await this.audio.start(); }
    catch (err) { this.enterPending = false; this.toast('无法重新开始：' + (err && err.message ? err.message : '请再试一次'), { error: true }); return; }
    this.prevT = 0; this.triggerIndex = 0; this.ended = false; this.enterPending = false; this.lastFrame = performance.now(); this.syncBody();
    clearTimeout(this.cursorTimer); this.cursorTimer = setTimeout(() => { if (this.started && !this.ended) document.body.classList.add('hide-cursor'); }, 2100);
  }

  toggleMute() {
    if (!this.audio) return; this.audio.setMuted(!this.audio.muted);
    this.toast(this.audio.muted ? '静音 · 按 M 恢复声音' : '声音已恢复', { duration: 1500 });
  }

  async toggleFullscreen() {
    const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
    try {
      if (!isFull()) {
        if (this.pseudoFull) { this.pseudoFull = false; document.body.classList.remove('pseudo-fullscreen'); this._onFullscreenChange(); return; }
        const el = document.documentElement, req = el.requestFullscreen || el.webkitRequestFullscreen;
        if (!req) { this._enterPseudoFullscreen(); return; }
        try { await req.call(el); } catch (err) { this._enterPseudoFullscreen(); }
      } else {
        const exit = document.exitFullscreen || document.webkitExitFullscreen; if (exit) await exit.call(document);
      }
    } catch (err) { this.toast('无法切换全屏：' + (err && err.message ? err.message : '浏览器拒绝'), { error: true }); }
  }
  _enterPseudoFullscreen() { this.pseudoFull = true; document.body.classList.add('pseudo-fullscreen'); this.toast('浏览器未授予原生全屏，已进入沉浸模式 · 再按 F 退出'); }
  _onFullscreenChange() { const on = !!(document.fullscreenElement || document.webkitFullscreenElement) || this.pseudoFull; if (document.body.classList.contains('pseudo-fullscreen') !== on && !document.fullscreenElement && !document.webkitFullscreenElement) document.body.classList.toggle('pseudo-fullscreen', !!this.pseudoFull); setTimeout(() => this.resize(), 60); }

  frame(now) {
    requestAnimationFrame(this._raf);
    const rawDt = Math.min(0.06, Math.max(0.001, (now - (this.lastFrame || now - 16)) / 1000));
    this.lastFrame = now;
    const a = this.audio;
    let t, features, viewDt, shaderTime, playing = false;
    if (!this.started) {
      t = this.posterT; features = a.getFeatures(0); viewDt = rawDt;
      shaderTime = this.posterT + ((performance.now() - this.loadStamp) / 1000) * 0.06;
    } else {
      if (!this.ended && a.playing) t = a.tick(); else t = this.ended ? DURATION : a.getPosition();
      playing = !this.ended && a.playing;
      features = a.getFeatures(rawDt); viewDt = playing ? rawDt : 0; shaderTime = t;
    }
    const idle = now - this.lastPointerMove > 2800;
    const tx = idle ? Math.sin(now * 0.00021) * 0.2 : this.mouseTX, ty = idle ? Math.cos(now * 0.00017) * 0.14 : this.mouseTY;
    const mk = 1 - Math.exp(-rawDt * 5.2); this.mouseX += (tx - this.mouseX) * mk; this.mouseY += (ty - this.mouseY) * mk;

    const s = this.director.baseState(t, features);
    s.mx = this.mouseX; s.my = this.mouseY; s.live = features.live;
    /* exact two-frame cel-sketch flashes, fired when the clock crosses a trigger */
    s.sketch = 0;
    if (this.started && playing) {
      while (this.triggerIndex < CEL_TRIGGERS.length && t >= CEL_TRIGGERS[this.triggerIndex]) { this.celFrames = 2; this.triggerIndex++; }
    }
    if (this.started && this.celFrames > 0) s.sketch = 1;
    if (this.holdSketch) s.sketch = 1;

    const zoom = clamp(s.zoom, 1, 1.09), k = this.W / 1440;
    if (this.stage) this.stage.style.transform = `translate3d(${(this.started ? s.shakeX * k : 0).toFixed(2)}px,${(this.started ? s.shakeY * k : 0).toFixed(2)}px,0) scale(${zoom.toFixed(4)})`;
    if (this.gl && this.gl.ok) this.gl.render(s, this.mouseX, this.mouseY, shaderTime);
    if (this.typo && this.started) { const view = { quality: this.qualityScale, mouseX: this.mouseX, mouseY: this.mouseY }; this.typo.quality = this.qualityScale; this.typo.render(s, view); }
    if (this.fx) this.fx.render(s, { dt: viewDt, mouseX: this.mouseX, mouseY: this.mouseY, quality: this.qualityScale });

    if (this.celFrames > 0 && !this.holdSketch) this.celFrames--;
    this.prevT = t;
    this._degradeQualityIfNeeded(rawDt);
  }

  /** QA / preview hook: hold the film at any instant without showing player UI. */
  debugSeek(t, opts = {}) {
    t = clamp(t, 0, DURATION);
    if (!this.started) {
      this.started = true; document.body.classList.add('started');
      const g = dom('gate'); g.classList.add('is-leaving'); g.hidden = true;
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    }
    document.body.classList.remove('hide-cursor', 'is-ended');
    this.ended = t >= 179.999; this.holdSketch = !!opts.sketch; this.celFrames = 0;
    this.audio.pauseForDebug(Math.min(t, 179.999)); this.audio.ended = t >= 179.999;
    this.prevT = t; this.triggerIndex = CEL_TRIGGERS.findIndex((x) => x > t); if (this.triggerIndex < 0) this.triggerIndex = CEL_TRIGGERS.length;
    if (opts.mouseX != null) { this.mouseTX = opts.mouseX; this.mouseX = opts.mouseX; this.lastPointerMove = performance.now(); }
    if (opts.mouseY != null) { this.mouseTY = opts.mouseY; this.mouseY = opts.mouseY; }
    this.syncBody();
    return t;
  }
}

(function bootVeilFilm() {
  const app = new VeilFilm();
  window.__veil = { app, ready: false };
  window.__veil.readyPromise = app.init().then(() => {
    window.__veil.audio = app.audio; window.__veil.director = app.director; window.__veil.gl = app.gl;
    window.__veil.fx = app.fx; window.__veil.typo = app.typo; window.__veil.sections = SECTIONS;
    window.__veil.constants = { DURATION, BPM, BEAT, BAR }; window.__veil.celTriggers = CEL_TRIGGERS;
    window.__veil.ready = true; return true;
  }).catch((err) => { console.error('[VEIL] boot failed', err); const el = dom('toast'); dom('toastText').textContent = '启动失败：' + (err && err.message ? err.message : '未知错误'); el.classList.add('show', 'is-error'); throw err; });
})();
