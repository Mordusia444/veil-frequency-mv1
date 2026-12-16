/* ═══════════════════════════════════════════════════════════════
   50 · CANVAS FX LAYER
   The animated illustration on top of the WebGL plate:
   dot-matrix waveform, rain droplets, volumetric purple fog, cyan
   ignition flames, concentric bass ripples, neon bleed, equalizer
   shadows, watcher eyes, arp sparks, bridge dust and whisper glow.
   ═══════════════════════════════════════════════════════════════ */
class FxRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.W = 1; this.H = 1; this.dpr = 1;
    this.quality = 1;
    this.rainPhase = 0; this.lastT = null;
    this.mouseX = 0; this.mouseY = 0;
    this.pxPerH = 1;
    const rng = mulberry32(124180);
    this.rnd = rng;

    /* ── sprite atlases ─────────────────────────────────────── */
    const mkDot = (rgb) => {
      const size = 64, c = document.createElement('canvas'); c.width = c.height = size;
      const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,255,255,1)');
      gr.addColorStop(0.11, `rgba(${rgb},1)`);
      gr.addColorStop(0.26, `rgba(${rgb},.72)`);
      gr.addColorStop(0.5, `rgba(${rgb},.26)`);
      gr.addColorStop(0.76, `rgba(${rgb},.07)`);
      gr.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = gr; g.fillRect(0, 0, size, size); return c;
    };
    const paletteStops = [
      [0.00, [217, 70, 239]], [0.26, [232, 121, 249]], [0.45, [245, 208, 254]],
      [0.52, [255, 255, 255]], [0.72, [186, 230, 253]], [1.00, [34, 211, 238]]
    ];
    const samplePal = (tt) => {
      tt = clamp(tt, 0, 1);
      for (let i = 1; i < paletteStops.length; i++) {
        if (tt <= paletteStops[i][0]) {
          const a = paletteStops[i - 1], b = paletteStops[i], k = (tt - a[0]) / (b[0] - a[0]);
          return [Math.round(lerp(a[1][0], b[1][0], k)), Math.round(lerp(a[1][1], b[1][1], k)), Math.round(lerp(a[1][2], b[1][2], k))];
        }
      }
      return paletteStops[paletteStops.length - 1][1];
    };
    this.paletteSprites = [];
    const palN = 56;
    for (let i = 0; i < palN; i++) { const c = samplePal(i / (palN - 1)); this.paletteSprites.push(mkDot(`${c[0]},${c[1]},${c[2]}`)); }
    this.spr = {
      white: mkDot('242,231,255'), cyan: mkDot('80,225,255'), sky: mkDot('96,175,255'), teal: mkDot('64,244,222'),
      violet: mkDot('172,106,255'), magenta: mkDot('244,106,238'), ice: mkDot('185,241,255'), warm: mkDot('255,205,134')
    };
    this.sparkSets = [
      [this.spr.cyan, this.spr.sky, this.spr.ice, this.spr.violet],
      [this.spr.ice, this.spr.cyan, this.spr.white, this.spr.sky],
      [this.spr.cyan, this.spr.violet, this.spr.magenta, this.spr.white, this.spr.ice],
      [this.spr.white, this.spr.violet, this.spr.sky, this.spr.ice],
      [this.spr.cyan, this.spr.magenta, this.spr.violet, this.spr.ice, this.spr.white, this.spr.teal, this.spr.sky]
    ];

    const mkFog = (rgb, seed) => {
      const size = 256, c = document.createElement('canvas'); c.width = c.height = size;
      const g = c.getContext('2d'), r = mulberry32(seed);
      for (let i = 0; i < 11; i++) {
        const a = r() * TAU, d = r() * 70, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d * 0.72, rad = 34 + r() * 58;
        const gr = g.createRadialGradient(x, y, 0, x, y, rad);
        gr.addColorStop(0, `rgba(${rgb},.20)`); gr.addColorStop(0.4, `rgba(${rgb},.10)`); gr.addColorStop(0.76, `rgba(${rgb},.025)`); gr.addColorStop(1, `rgba(${rgb},0)`);
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill();
      }
      return c;
    };
    this.fogSets = {
      purple: [mkFog('158,88,255', 21), mkFog('133,83,245', 22), mkFog('190,96,250', 23), mkFog('105,77,235', 24)],
      blue: [mkFog('72,101,245', 31), mkFog('56,128,232', 32), mkFog('118,86,255', 33)],
      cyan: [mkFog('34,196,232', 41), mkFog('74,178,255', 42), mkFog('59,227,238', 43)],
      magenta: [mkFog('222,77,228', 51), mkFog('190,70,245', 52)]
    };

    /* ── particle pools (bounded) ───────────────────────────── */
    this.rain = [];
    for (let i = 0; i < 190; i++) this.rain.push({
      x: rng(), y: rng(), sp: 0.62 + rng() * 0.8, len: 9 + rng() * 26, a: 0.18 + rng() * 0.52,
      w: 0.7 + rng() * 1.15, depth: 0.45 + rng() * 0.9, hue: Math.floor(rng() * 5), ph: rng() * TAU
    });
    this.sparkP = [];
    for (let i = 0; i < 160; i++) this.sparkP.push({
      s1: rng(), s2: rng(), s3: rng(), ph: rng() * TAU, dir: rng() < 0.5 ? -1 : 1, ci: Math.floor(rng() * 5), ci2: Math.floor(rng() * 4)
    });
    this.fireP = [];
    for (let i = 0; i < 92; i++) this.fireP.push({
      cluster: rng() < 0.62 ? 1 : 0, ox: (rng() * 2 - 1), oy: rng(), sp: 0.52 + rng() * 0.8, ph: rng() * TAU, sz: 0.55 + rng() * 0.9, sway: rng() * 2 - 1
    });
    this.dustP = [];
    for (let i = 0; i < 150; i++) this.dustP.push({
      u: rng(), v: rng(), s: rng(), sp: 0.055 + rng() * 0.085, ph: rng() * TAU, ci: Math.floor(rng() * 4), wob: (rng() * 2 - 1)
    });
    this.hoverPts = [];
    for (let i = 0; i < 18; i++) this.hoverPts.push({
      ox: (rng() * 2 - 1) * 0.36, oy: (rng() * 2 - 1) * 0.27, ph: rng() * TAU, sz: 0.65 + rng() * 0.8, sp: 0.65 + rng() * 1.0
    });
    this.eyeDefs = [
      { x: 0.095, y: 0.305, rot: -0.14, s: 1.0, ph: 0.2 },
      { x: 0.128, y: 0.688, rot: 0.10, s: 0.76, ph: 1.9 },
      { x: 0.922, y: 0.295, rot: 0.15, s: 0.88, ph: 3.4 },
      { x: 0.886, y: 0.705, rot: -0.10, s: 0.62, ph: 4.4 }
    ];
    this.fogBlobs = [];
    for (let i = 0; i < 17; i++) this.fogBlobs.push({
      hero: i < 9, ox: [-.365, .36, -.30, .335, -.16, .06, -.43, .39, -.02][i] || 0,
      oy: [-.08, -.10, .27, .24, -.34, .35, .06, .05, -.36][i] || 0,
      seed: rng(), ph: rng() * TAU, sp: 0.65 + rng() * 0.7, bgx: rng(), bgy: 0.51 + rng() * 0.24, bx: 0.24 + rng() * 0.1
    });
    this._baseGrad = null;
  }

  resize(w, h, dpr) {
    this.W = Math.max(1, w); this.H = Math.max(1, h); this.dpr = dpr;
    const cw = Math.max(1, Math.round(w * dpr)), ch = Math.max(1, Math.round(h * dpr));
    if (this.canvas.width !== cw || this.canvas.height !== ch) { this.canvas.width = cw; this.canvas.height = ch; }
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this._baseGrad = null;
  }

  _dot(spr, x, y, size, alpha) {
    if (alpha <= 0.002 || size <= 0.05) return;
    const c = this.ctx;
    c.globalAlpha = alpha > 1 ? 1 : alpha;
    c.drawImage(spr, x - size * 0.5, y - size * 0.5, size, size);
  }

  /* ── main per-frame draw ────────────────────────────────── */
  render(s, view) {
    const c = this.ctx, W = this.W, H = this.H, t = s.t, dt = view.dt || 0;
    this.mouseX = view.mouseX || 0; this.mouseY = view.mouseY || 0;
    this.quality = view.quality == null ? 1 : view.quality;
    this.canvas.style.opacity = String(clamp(s.fxOpacity == null ? 1 : s.fxOpacity, 0, 1));

    if (this.lastT === null || Math.abs(t - this.lastT) > 0.45) this.rainPhase = t;
    else this.rainPhase += dt * s.rainSpeed;
    this.lastT = t;

    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 1;
    c.clearRect(0, 0, W, H);
    c.imageSmoothingEnabled = true;

    if (t < 5.0) this.drawOpening(s);

    this.drawBleed(s);
    this.drawFog(s);
    this.drawSmokeRing(s);
    this.drawEq(s);
    this.drawRipples(s);
    this.drawWatchers(s);
    this.drawMaze(s);
    this.drawCharge(s);
    this.drawSparks(s);
    this.drawFire(s);
    this.drawImplosion(s);
    this.drawDust(s);
    this.drawBendDrops(s);
    this.drawWave(s);
    this.drawPupilPortal(s);
    this.drawRain(s);
    if (s.rainPixel > 0.35) this.drawPixelRain(s);
    if (s.rainNeedle > 0.03) this.drawNeedleRain(s);
    this.drawHoverDrops(s);
    this.drawWhisper(s);
    if (t >= 4.94 && t < 11.6) this.drawPuddleFx(s);
    if (t >= 174.6) this.drawFinaleFx(s);

    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }

  /* ── extra helpers for the immersive cut ────────────────── */
  _spaced(text, cx, y, font, spacing, color, alpha = 1) {
    const c = this.ctx; c.save(); c.font = font; c.textBaseline = 'middle'; c.textAlign = 'left';
    const chars = Array.from(text); let total = 0; const ws = [];
    for (const ch of chars) { const ww = c.measureText(ch).width; ws.push(ww); total += ww + spacing; }
    total -= spacing; let x = cx - total * 0.5;
    c.globalAlpha = alpha; c.fillStyle = color;
    for (let i = 0; i < chars.length; i++) { c.fillText(chars[i], x, y); x += ws[i] + spacing; }
    c.restore();
  }
  _h(i, k = 1) { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }

  /* ── 0:00–0:05 · black rain → cyan laser → pixel-rain burst ─ */
  drawOpening(s) {
    const c = this.ctx, W = this.W, H = this.H, t = s.t;
    const prog = s.laser, burst = s.dotRain;
    c.save(); c.globalCompositeOperation = 'lighter';
    if (prog > 0.002) {
      const half = W * (0.012 + 0.47 * easeOutCubic(prog)), y = H * 0.503, x0 = W * 0.5 - half, x1 = W * 0.5 + half;
      const lg = c.createLinearGradient(x0, 0, x1, 0);
      lg.addColorStop(0, 'rgba(34,211,238,0)'); lg.addColorStop(0.09, 'rgba(34,211,238,.78)'); lg.addColorStop(0.5, 'rgba(238,253,255,1)');
      lg.addColorStop(0.91, 'rgba(34,211,238,.78)'); lg.addColorStop(1, 'rgba(34,211,238,0)');
      c.strokeStyle = lg; c.lineCap = 'round';
      c.globalAlpha = 0.14 * Math.min(1, prog * 2.4); c.lineWidth = 24; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke();
      c.globalAlpha = 0.34 * Math.min(1, prog * 2.4); c.lineWidth = 7; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke();
      c.globalAlpha = 0.96; c.lineWidth = 1.7; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke();
      for (let i = 0; i < 42; i++) {
        const u = i / 41, xx = lerp(x0, x1, u), w = (0.8 + 2.6 * Math.abs(Math.sin(i * 2.31 + t * 8.0))) * prog;
        c.globalAlpha = 0.36 * prog; c.fillStyle = i % 4 === 0 ? '#f5d0fe' : '#67e8f9'; c.fillRect(xx, y - w * .5, 1.5, w);
      }
      this._dot(this.spr.ice, x0, y, H * .075, .72 * prog); this._dot(this.spr.cyan, x1, y, H * .075, .72 * prog);
      this._dot(this.spr.white, W * .5, y, W * .12, .28 * prog * prog);
    }
    if (burst > 0.002) {
      /* the line atomises into the dot-matrix rain */
      const age = Math.max(0, t - 1.42);
      for (let i = 0; i < 190; i++) {
        const sx = this._h(i, 1), sd = this._h(i, 2), sv = this._h(i, 3), sz = this._h(i, 4), sh = this._h(i, 5), sp = this._h(i, 6);
        const x = mod(sx * W + Math.sin(t * .7 + i) * 16 + this.mouseX * 24 * sp, W + 40) - 20;
        const span = 1.9 + sd * 1.5, local = mod(age - sd * 0.36, span) / span;
        const y = H * 0.5 - 8 + (sv - .35) * H * .03 + local * local * H * (0.55 + sv * 0.6);
        const a = burst * (1 - local) * (0.2 + 0.7 * sz) * Math.min(1, age * 3.0);
        const col = i % 5 === 0 ? this.spr.magenta : (i % 3 === 0 ? this.spr.violet : (i % 2 ? this.spr.cyan : this.spr.ice));
        this._dot(col, x, y, 7 + sz * 20, a);
      }
      /* radial bursts from the laser */
      for (let i = 0; i < 66; i++) {
        const ang = (this._h(i, 7) * 2 - 1) * 0.65 + (i % 2 ? 0 : Math.PI), v = 40 + this._h(i, 8) * 160;
        const x = W * .5 + (i % 2 ? 1 : -1) * v * age * (0.5 + this._h(i, 9));
        const y = H * .503 + (this._h(i, 10) - .5) * v * age + age * age * 140;
        this._dot(this.spr.ice, x, y, 12 + this._h(i, 11) * 16, burst * Math.exp(-age * 2.1) * (.4 + .6 * this._h(i, 12)));
      }
      const flash = Math.exp(-Math.pow((t - 1.5) / 0.11, 2));
      this._dot(this.spr.white, W * .5, H * .503, W * .54, .42 * flash);
      c.globalAlpha = .84 * flash; c.fillStyle = '#c8f7ff'; c.fillRect(0, H * .503 - 1, W, 2);
    }
    c.restore();
  }

  /* ── 0:05–0:11 · drop, splash and concentric dot ripples ── */
  drawPuddleFx(s) {
    const c = this.ctx, W = this.W, H = this.H, t = s.t, u = t - 5.0;
    const cx = 0.54 * W, cy = 0.635 * H, hit = 6.12;
    const fade = 1 - smooth(9.8, 11.35, t);
    if (t < 5.0 || fade <= 0.004) return;
    c.save();
    const k = Math.min(W / 1440, H / 900);
    /* a few rain threads entering the macro puddle view */
    c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    for (let i = 0; i < 34; i++) {
      const sx = this._h(i, 21), sy = this._h(i, 22), sp = .55 + this._h(i, 23) * .6;
      const x = sx * W, y = mod(sy * (H + 120) + t * H * .25 * sp, H + 120) - 60;
      const a = fade * (0.08 + this._h(i, 24) * 0.18) * (1 - smooth(0, .08, (y / H - .76))) * 0.8;
      c.globalAlpha = clamp(a, 0, 1); c.strokeStyle = i % 3 ? '#9fe5ff' : '#d9c4ff'; c.lineWidth = .8 + this._h(i, 25) * 1.2;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - 3 - sp * 2, y + 10 + sp * 16); c.stroke();
    }
    if (t < hit) {
      const ph = clamp((t - 5.0) / (hit - 5.0), 0, 1);
      const dx = lerp(W * .455, cx, ph), dy = lerp(-30, cy, Math.pow(ph, 2.15));
      c.globalAlpha = fade;
      const tg = c.createLinearGradient(dx, dy - 130 * k, dx, dy);
      tg.addColorStop(0, 'rgba(120,228,255,0)'); tg.addColorStop(.6, 'rgba(155,236,255,.35)'); tg.addColorStop(1, 'rgba(240,253,255,.9)');
      c.strokeStyle = tg; c.lineWidth = 3 * k; c.beginPath(); c.moveTo(dx, dy - 130 * k); c.lineTo(dx, dy); c.stroke();
      this._dot(this.spr.ice, dx, dy, 44 * k + 12 * ph, .8 * fade);
      c.fillStyle = 'rgba(238,253,255,.95)'; c.beginPath(); c.ellipse(dx, dy, 4.5 * k, 8 * k, 0, 0, TAU); c.fill();
    } else {
      const age = t - hit;
      /* splash crown at impact */
      if (age < 0.85) {
        const p = age / .85;
        for (let i = 0; i < 16; i++) {
          const a = -Math.PI * (.12 + .76 * i / 15) + Math.sin(i * 3.1) * .08;
          const rr = (26 + 95 * p * (this._h(i, 31) * .5 + .5)) * k, yy = cy + Math.sin(a) * rr * .42 + p * p * 34 * k, xx = cx + Math.cos(a) * rr;
          this._dot(i % 3 ? this.spr.ice : this.spr.white, xx, yy, (11 + 15 * (1 - p)) * k, (1 - p) * fade * .8);
        }
        this._dot(this.spr.white, cx, cy, (80 + 150 * p) * k, (1 - p) * fade * .6);
      }
      /* concentric dot-matrix ripples */
      const ringFade = fade * smooth(hit, hit + .12, t);
      for (let kk = 0; kk < 8; kk++) {
        const ph = fract(age * .36 + kk / 8);
        const rx = W * (0.022 + 0.03 * age + ph * .09) * (1 + .03 * Math.sin(t * 1.1 + kk));
        const ry = rx * 0.295, a = Math.pow(1 - ph, 1.55) * ringFade * 0.78;
        const n = 44;
        for (let j = 0; j < n; j++) {
          const an = j / n * TAU, px = cx + Math.cos(an) * rx, py = cy + Math.sin(an) * ry;
          const col = kk % 2 ? this.spr.cyan : (kk % 3 === 0 ? this.spr.magenta : this.spr.violet);
          this._dot(col, px, py, (7 + (kk === 0 ? 8 : 0) + 3 * Math.abs(Math.sin(an * 3 + t * 2.0))) * k, a * (0.42 + 0.4 * Math.pow(.5 + .5 * Math.sin(an * 3 + t * 2.2 + kk), 2)));
        }
        c.globalAlpha = a * .34; c.strokeStyle = kk % 2 ? '#71e7ff' : '#bf9cff'; c.lineWidth = 1.0;
        c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, TAU); c.stroke();
      }
      /* bright contact pixel */
      const core = Math.exp(-age * 1.6);
      this._dot(this.spr.cyan, cx, cy, (130 + 110 * (1 - age * .18)) * k, .2 * ringFade);
      this._dot(this.spr.white, cx, cy, (30 + 20 * core) * k, .78 * ringFade * (.35 + .65 * core));
    }
    c.restore();
  }

  /* ── purple smoke ring / final smoke burst (ad-lib beats) ── */
  drawSmokeRing(s) {
    const amt = clamp(s.ring, 0, 1), burst = clamp(s.burst, 0, 1);
    if (amt < 0.012 && burst < 0.012) return;
    const c = this.ctx, W = this.W, H = this.H, t = s.t;
    const cx = s.heroX * W, cy = s.heroY * H, hs = s.heroH * H;
    c.save(); c.globalCompositeOperation = 'screen';
    if (amt > 0.012) {
      for (let i = 0; i < 28; i++) {
        const an = i / 28 * TAU + t * .07 + Math.sin(i * 1.9 + t * .3) * .03;
        const rx = hs * .38 * (1 + .035 * Math.sin(t * .8 + i * .9)), ry = hs * .27 * (1 + .045 * Math.cos(t * .6 + i * .7));
        const x = cx + Math.cos(an) * rx, y = cy + Math.sin(an) * ry + hs * .025;
        const size = hs * (.2 + .07 * Math.sin(i * 1.7 + t * .5));
        c.globalAlpha = clamp(amt * (.38 + .18 * Math.sin(t * 1.1 + i * 2.3)), 0, 1);
        const fog = this.fogSets.purple[i % 4];
        c.drawImage(fog, x - size, y - size * .82, size * 2, size * 1.64);
        if (i % 5 === 0) c.drawImage(this.fogSets.blue[(i / 5 | 0) % 3], x - size * .8, y - size * .6, size * 1.6, size * 1.3);
      }
    }
    if (burst > 0.012) {
      const r = hs * lerp(.18, .66, easeOutCubic(clamp((t - 157.05) / .85, 0, 1)));
      for (let i = 0; i < 26; i++) {
        const an = i / 26 * TAU + .2 * Math.sin(i * 2.1);
        const x = cx + Math.cos(an) * r * 1.08, y = cy + Math.sin(an) * r * .72;
        const size = hs * (.16 + .08 * this._h(i, 5));
        c.globalAlpha = clamp(burst * (.5 + .3 * this._h(i, 6)), 0, .85);
        c.drawImage(this.fogSets.purple[i % 4], x - size, y - size * .8, size * 2, size * 1.6);
        if (i % 3 === 0) c.drawImage(this.fogSets.magenta[i % 2], x - size * .75, y - size * .65, size * 1.5, size * 1.25);
      }
      this._dot(this.spr.white, cx, cy, hs * 1.15, .28 * burst);
    }
    c.restore();
  }

  /* ── chorus II ad-lib: kaleido particles implode to the heart ─ */
  drawImplosion(s) {
    const im = clamp(s.implode, 0, 1.1); if (im < 0.012) return;
    const c = this.ctx, W = this.W, H = this.H, t = s.t;
    const cx = s.heroX * W, cy = s.heroY * H - 0.015 * H, hs = s.heroH * H;
    const env = smooth(153.25, 154.0, t) * (1 - smooth(157.02, 157.62, t));
    if (env <= 0.003) return;
    const prog = clamp(im * 1.05, 0, 1);
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    const n = Math.round(118 * (0.68 + 0.32 * this.quality));
    for (let i = 0; i < n; i++) {
      const s1 = this._h(i, 41), s2 = this._h(i, 42), s3 = this._h(i, 43), s4 = this._h(i, 44);
      const baseR = hs * (.2 + .62 * Math.sqrt(s2));
      const r = baseR * (1 - prog * (.78 + .19 * s3)) + hs * .015;
      const ang = s1 * TAU + t * (.5 + .5 * s3) * (i % 2 ? 1 : -1) + prog * 2.2;
      const x = cx + Math.cos(ang) * r * 1.16, y = cy + Math.sin(ang) * r * .82;
      const a = env * (0.26 + 0.68 * Math.pow(.5 + .5 * Math.sin(t * 3.0 + i * 1.7), 2)) * (.45 + .55 * s4);
      const idx = Math.floor(clamp(s1 * .65 + prog * .42 + .1 * Math.sin(t + i), 0, 1) * (this.paletteSprites.length - 1));
      this._dot(this.paletteSprites[idx], x, y, 12 + s4 * 22 + prog * 9, a);
      if (i % 3 === 0) {
        const x2 = cx + Math.cos(ang) * (r + hs * .13) * 1.16, y2 = cy + Math.sin(ang) * (r + hs * .13) * .82;
        c.globalAlpha = clamp(a * .54, 0, 1); c.strokeStyle = i % 2 ? '#7feaff' : '#d4a4ff'; c.lineWidth = 1.3;
        c.beginPath(); c.moveTo(x2, y2); c.lineTo(x, y); c.stroke();
      }
    }
    c.restore();
  }

  /* ── 0:26–0:34 · rain bends around the transparent air lens ─ */
  drawBendDrops(s) {
    const bend = clamp(s.rainBend, 0, 1); if (bend < 0.015) return;
    const c = this.ctx, W = this.W, H = this.H, t = s.t;
    const cx = s.heroX * W, cy = s.heroY * H - 0.01 * H, hs = s.heroH * H;
    const rx = hs * .345, ry = hs * .395;
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    /* faint lens rim */
    c.globalAlpha = bend * .24; c.strokeStyle = '#8beaff'; c.lineWidth = 1.6;
    c.beginPath(); c.ellipse(cx, cy, rx * 1.07, ry * 1.04, 0, -1.15, 1.22); c.stroke();
    c.globalAlpha = bend * .12; c.strokeStyle = '#d3a6ff'; c.beginPath(); c.ellipse(cx, cy, rx * 1.14, ry * 1.11, 0, 1.55, 2.58); c.stroke();
    c.globalAlpha = bend * .07; c.fillStyle = '#76e9ff'; c.beginPath(); c.ellipse(cx, cy, rx * 1.14, ry * 1.12, 0, 0, TAU); c.fill();
    for (let side = -1; side <= 1; side += 2) {
      for (let i = 0; i < 24; i++) {
        const sd = this._h(i + (side > 0 ? 50 : 0), 51), sp = .3 + this._h(i + (side > 0 ? 50 : 0), 52) * .55;
        const ph = fract(t * sp * .33 + this._h(i + (side > 0 ? 50 : 0), 53));
        const yy = cy + ry * (1 - 2 * ph) + (sd - .5) * 22;
        const ny = clamp((yy - cy) / ry, -.985, .985);
        const arc = Math.sqrt(Math.max(.04, 1 - ny * ny));
        const xx = cx + side * rx * arc * (.99 + .07 * Math.sin(i * 2.1)) + Math.sin(t * 2 + i) * 2.5;
        const len = 13 + sd * 30, a = bend * Math.pow(Math.sin(Math.PI * ph), .6) * (0.28 + .55 * this._h(i, 54));
        c.globalAlpha = clamp(a, 0, 1); c.strokeStyle = i % 3 === 0 ? '#d8c3ff' : '#8deeff'; c.lineWidth = 1.2 + sd * 1.4;
        c.beginPath(); c.moveTo(xx, yy + len); c.lineTo(xx, yy); c.stroke();
        this._dot(i % 4 === 0 ? this.spr.white : this.spr.ice, xx, yy, 10 + sd * 16, a * .8);
      }
    }
    c.restore();
  }

  /* ── pupil kaleidoscope / nebula portals ────────────────── */
  _irisPortal(x, y, r, alpha, t, mode) {
    if (alpha < .015) return;
    const c = this.ctx;
    c.save(); c.globalCompositeOperation = 'lighter';
    this._dot(mode ? this.spr.violet : this.spr.cyan, x, y, r * 6.2, alpha * .33);
    c.save();
    c.beginPath(); c.ellipse(x, y, r * 1.05, r * .98, 0, 0, TAU); c.clip();
    c.fillStyle = 'rgba(2,3,16,.93)'; c.fillRect(x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4);
    c.translate(x, y);
    const spin = t * (mode ? 2.1 : 1.45);
    c.rotate(spin * .23);
    const petals = 9;
    for (let k = 0; k < petals; k++) {
      c.save(); c.rotate(k / petals * TAU + .2 * Math.sin(t * 1.9 + k));
      const lg = c.createLinearGradient(0, 0, 0, -r);
      lg.addColorStop(0, 'rgba(255,255,255,.92)'); lg.addColorStop(.21, 'rgba(101,236,255,.9)'); lg.addColorStop(.55, 'rgba(174,110,255,.7)'); lg.addColorStop(1, 'rgba(255,80,220,.08)');
      c.fillStyle = lg; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(r * .42, -r * .48, 0, -r * .96); c.quadraticCurveTo(-r * .42, -r * .48, 0, 0); c.fill();
      c.restore();
    }
    /* orbital pixel stars */
    for (let k = 0; k < 28; k++) {
      const a = k / 28 * TAU + spin * (k % 2 ? 1 : -1) * .5, rr = r * (.3 + .62 * this._h(k, 61));
      c.globalAlpha = alpha * (.3 + .5 * Math.pow(.5 + .5 * Math.sin(t * 4.2 + k), 2));
      c.fillStyle = k % 3 === 0 ? '#ffffff' : (k % 3 === 1 ? '#7bedff' : '#f0a8ff');
      const ss = Math.max(1.1, r * .035 * (0.6 + this._h(k, 62)));
      c.fillRect(Math.cos(a) * rr, Math.sin(a) * rr * .85, ss, ss);
    }
    /* pupil & catchlight */
    c.globalAlpha = alpha; c.fillStyle = 'rgba(2,3,13,.92)'; c.beginPath(); c.ellipse(0, 0, r * .25, r * .42, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.arc(-r * .28, -r * .3, Math.max(1.5, r * .085), 0, TAU); c.fill();
    c.restore();
    c.globalAlpha = alpha * .82; c.strokeStyle = mode ? '#d6b4ff' : '#c6f7ff'; c.lineWidth = Math.max(1.4, r * .055);
    c.shadowColor = mode ? '#b06dff' : '#38bdf8'; c.shadowBlur = r * .42;
    c.beginPath(); c.ellipse(x, y, r * 1.06, r * .99, 0, 0, TAU); c.stroke(); c.shadowBlur = 0;
    c.restore();
  }
  drawPupilPortal(s) {
    const t = s.t, W = this.W, H = this.H;
    const close = smooth(58.0, 60.2, t) * (1 - smooth(62.0, 63.72, t));
    const neb = band(t, 132.15, 132.9, 135.75, 136.5);
    const qx = 0.405, qy = 0.466;
    if (close > 0.025) {
      const hs = s.heroH * H, ex = s.heroX * W + (qx - .5) * hs, ey = (s.heroY + (qy - .5) * s.heroH) * H;
      this._irisPortal(ex, ey, hs * .0205 * (.85 + .15 * close), close, t, 0);
    }
    if (neb > 0.025) {
      const hs = s.heroH * H, flip = s.flipX > .5;
      const ex = s.heroX * W + ((flip ? .5 - qx : qx - .5)) * hs, ey = (s.heroY + (qy - .5) * s.heroH) * H;
      this._irisPortal(ex, ey, Math.max(16, hs * .024), neb, t, 1);
    }
  }

  /* ── Chorus II: each kick shatters the rain into square pixels ─ */
  drawPixelRain(s) {
    const amt = clamp(s.rainPixel, 0, 1); if (amt < .35) return;
    const c = this.ctx, W = this.W, H = this.H, t = s.t;
    const cols = ['#67e8f9', '#a5f3fc', '#e879f9', '#c4b5fd', '#f5d0fe', '#ffffff', '#38bdf8'];
    const sign = s.rainSpeed >= 0 ? 1 : -1, span = H + 130;
    c.save(); c.globalCompositeOperation = 'lighter';
    const n = Math.round(128 * (0.66 + 0.34 * this.quality));
    for (let i = 0; i < n; i++) {
      const sx = this._h(i, 71), sy = this._h(i, 72), ss = this._h(i, 73), sv = this._h(i, 74);
      const x = mod(sx * W + Math.sin(t * .6 + i) * 28 + this.mouseX * 22 * sv, W + 80) - 40;
      const y = mod(sy * span + this.rainPhase * H * (.2 + .5 * sv) * .55 * sign, span) - 65;
      const size = (2.2 + ss * 5.4) * (W < 720 ? .8 : 1);
      c.globalAlpha = clamp(amt * (.18 + .56 * sv) * (.55 + .45 * Math.sin(t * 6.2 + i * 1.3)), 0, 1);
      c.fillStyle = cols[i % cols.length];
      c.fillRect(x, y, size, size * (sv > .6 ? 1.8 : 1));
      if (i % 6 === 0) { c.globalAlpha *= .32; c.fillRect(x, y - size * 4, 1.3, size * 4); }
    }
    /* pixel shards thrown outwards by every kick */
    const life = clamp(s.beatPhase * 1.24, 0, 1), fade = Math.pow(1 - life, 1.7);
    for (let j = 0; j < 58; j++) {
      const ox = this._h(j, 81) * W, oy = this._h(j, 82) * H * .82 + H * .06, ang = this._h(j, 83) * TAU, dist = H * (.02 + .19 * this._h(j, 84)) * Math.sin(Math.min(1, life * 1.08) * Math.PI * .92);
      const x = ox + Math.cos(ang) * dist, y = oy + Math.sin(ang) * dist * .8 + life * H * .025;
      const size = (3 + this._h(j, 85) * 8) * (1 - .45 * life);
      c.globalAlpha = clamp(amt * fade * (.42 + .5 * this._h(j, 86)), 0, 1);
      c.fillStyle = cols[(j + 2) % cols.length]; c.fillRect(x, y, size, size);
    }
    c.restore();
  }

  /* ── Pre-Choruses: rain inverts into cold cyan light needles ─ */
  drawNeedleRain(s) {
    const amt = clamp(s.rainNeedle, 0, 1.2); if (amt < .03) return;
    const c = this.ctx, W = this.W, H = this.H, t = s.t;
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    const n = Math.round(74 * (0.66 + 0.34 * this.quality));
    for (let i = 0; i < n; i++) {
      const sx = this._h(i, 91), sy = this._h(i, 92), ss = this._h(i, 93), sv = this._h(i, 94);
      const len = H * (.035 + ss * .13) * (0.7 + amt * .4);
      const x = mod(sx * W + Math.sin(t * .7 + i) * 14 + this.mouseX * 16, W + 60) - 30;
      const y = mod(sy * (H + 260) - t * H * (.34 + sv * .24), H + 260) - 130;
      const a = amt * (.16 + .5 * sv) * (.55 + .45 * Math.sin(t * 8.5 + i * 1.7));
      c.globalAlpha = clamp(a * .22, 0, 1); c.strokeStyle = '#4bd7ff'; c.lineWidth = 5 + ss * 4;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + 1.5, y + len); c.stroke();
      c.globalAlpha = clamp(a, 0, 1); c.strokeStyle = i % 4 === 0 ? '#f2fdff' : '#8feeff'; c.lineWidth = 1.0 + ss * 1.4;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + 1.5, y + len); c.stroke();
      if (i % 5 === 0) this._dot(this.spr.ice, x, y, 13 + ss * 18, a * .75);
    }
    c.restore();
  }

  /* ── Outro: eyelash drop, white flood, last pixel & fading line ─ */
  drawFinaleFx(s) {
    const c = this.ctx, W = this.W, H = this.H, t = s.t;
    const ripple = clamp(s.finalRipple, 0, 1.2), white = clamp(s.finalWhite, 0, 1.2), black = clamp(s.finalBlack, 0, 1.2);
    const cx = W * .5, cy = s.heroY * H, k = Math.min(W / 1440, H / 900);
    /* eyelash drop before impact */
    const dropStart = 176.22, dropHit = 177.55;
    if (t >= dropStart - 0.25 && t < dropHit && s.heroAlpha > 0.1) {
      const p = clamp((t - dropStart) / (dropHit - dropStart), 0, 1);
      const hs = s.heroH * H;
      const ex = s.heroX * W + (0.405 - .5) * hs, ey = (s.heroY + (0.463 - .5) * s.heroH) * H + H * .024;
      const x = lerp(ex, cx, smoother(0, 1, p));
      const y = lerp(ey, cy, Math.pow(p, 1.65)) - Math.sin(p * Math.PI) * H * .025;
      c.save(); c.globalCompositeOperation = 'lighter';
      const tg = c.createLinearGradient(x, y - 46 * k, x, y);
      tg.addColorStop(0, 'rgba(130,226,255,0)'); tg.addColorStop(.7, 'rgba(170,238,255,.22)'); tg.addColorStop(1, 'rgba(244,253,255,.8)');
      c.strokeStyle = tg; c.lineWidth = 1.8 * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y - 46 * k); c.lineTo(x, y); c.stroke();
      c.globalAlpha = .92; c.fillStyle = '#c8f5ff'; c.beginPath(); c.moveTo(x, y - 9 * k); c.quadraticCurveTo(x + 6.5 * k, y + 4 * k, x, y + 7 * k); c.quadraticCurveTo(x - 4.5 * k, y + 3 * k, x, y - 9 * k); c.fill();
      c.fillStyle = 'rgba(255,255,255,.96)'; c.beginPath(); c.arc(x - 1.5 * k, y - .5 * k, 1.6 * k, 0, TAU); c.fill();
      this._dot(this.spr.ice, x, y, 24 * k, .32); c.restore();
    }
    if (ripple > 0.001) {
      c.save(); c.globalCompositeOperation = 'lighter';
      const base = 1 - smooth(.86, 1.05, ripple);
      for (let kk = 0; kk < 5; kk++) {
        const rp = clamp(ripple * (1.04 + kk * .07), 0, 1.08);
        const rx = W * (.025 + .62 * easeOutCubic(clamp(rp))), ry = rx * .34;
        const a = Math.pow(clamp(1 - rp), 1.35) * .82;
        c.globalAlpha = clamp(a, 0, 1); c.strokeStyle = kk % 2 ? '#f3fdff' : '#8cecff'; c.lineWidth = (3.2 - kk * .45) * k;
        c.shadowColor = kk % 2 ? '#ffffff' : '#38bdf8'; c.shadowBlur = 22 * k;
        c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, TAU); c.stroke();
        if (kk < 2) for (let j = 0; j < 40; j++) {
          const an = j / 40 * TAU + kk * .1, px = cx + Math.cos(an) * rx, py = cy + Math.sin(an) * ry;
          this._dot(j % 3 === 0 ? this.spr.white : this.spr.ice, px, py, 11 + 8 * k * .5, a * .8);
        }
      }
      c.shadowBlur = 0;
      this._dot(this.spr.white, cx, cy, W * (.25 + .55 * ripple), .34 * base);
      this._dot(this.spr.ice, cx, cy, W * (.3 + .8 * ripple), .28 * base);
      c.restore();
    }
    if (white > 0.001) {
      c.save(); c.globalCompositeOperation = 'lighter';
      const rg = c.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * .72);
      const wa = clamp(white, 0, 1);
      rg.addColorStop(0, `rgba(255,255,255,${0.98 * wa})`); rg.addColorStop(.5, `rgba(224,246,255,${0.9 * wa})`); rg.addColorStop(.84, `rgba(159,222,255,${0.52 * wa})`); rg.addColorStop(1, `rgba(100,170,255,${0.12 * wa})`);
      c.fillStyle = rg; c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = 'source-over'; c.fillStyle = `rgba(246,251,255,${clamp(wa * .82, 0, 1)})`; c.fillRect(0, 0, W, H);
      c.restore();
    }
    if (black > 0.001) {
      c.save(); c.fillStyle = `rgba(0,1,5,${clamp(black, 0, 1)})`; c.fillRect(0, 0, W, H);
      const reveal = smooth(0.52, 0.94, black);
      if (reveal > 0.008) {
        const die = 1 - smooth(179.36, 179.93, t);
        const flick = 0.55 + 0.45 * Math.pow(.5 + .5 * Math.sin(t * 8.2), 3);
        const pa = reveal * flick * die;
        this._dot(this.spr.cyan, W * .5, H * .5, H * .032, .36 * pa);
        c.globalAlpha = clamp(pa * .95, 0, 1); c.fillStyle = '#7ceaFF'; c.fillRect(W * .5 - 2.1, H * .5 - 2.1, 4.2, 4.2);
        c.globalAlpha = clamp(pa * .7, 0, 1); c.fillStyle = '#d9f9ff'; c.fillRect(W * .5 - .7, H * .5 - .7, 1.4, 1.4);
        if (t > 179.05) {
          const textA = smooth(179.08, 179.64, t) * (1 - .22 * smooth(179.72, 180.0, t));
          c.save(); c.shadowColor = 'rgba(150,210,255,.76)'; c.shadowBlur = 10 * k;
          this._spaced('STATIC BREATHE MY NAME', W * .5, H * .5 + Math.max(48, H * .075), `400 ${Math.max(10, Math.round(12.5 * k))}px "Space Grotesk","Outfit",sans-serif`, 3.6 * k, 'rgba(222,232,255,1)', textA * .52);
          c.restore();
        }
      }
      c.restore();
    }
  }

  /* ── 1 · neon paint bleeding down the brickwork ─────────── */
  drawBleed(s) {
    const amt = s.bleed;
    if (amt < 0.02) return;
    const c = this.ctx, W = this.W, H = this.H, t = s.t;
    const cols = ['#22d3ee', '#a855f7', '#ec4899', '#7c3aed', '#38bdf8', '#e879f9'];
    c.save(); c.globalCompositeOperation = 'screen'; c.lineCap = 'round'; c.lineJoin = 'round';
    for (let i = 0; i < 13; i++) {
      const r = this.rnd;
      const seed = mulberry32(800 + i * 17);
      const x0 = W * (0.012 + seed() * 0.275), y0 = H * (0.335 + seed() * 0.32), len = H * (0.12 + seed() * 0.3);
      const w = 3.5 + seed() * 9.5, ph = seed() * TAU, wob = 3 + seed() * 8, c0 = cols[i % cols.length], c1 = cols[(i + 2) % cols.length];
      const g = c.createLinearGradient(0, y0, 0, y0 + len);
      g.addColorStop(0, rgba(c0, 0)); g.addColorStop(0.12, rgba(c0, 0.88)); g.addColorStop(0.5, rgba(c1, 0.5)); g.addColorStop(0.84, rgba(c0, 0.28)); g.addColorStop(1, rgba(c0, 0));
      c.strokeStyle = g; c.lineWidth = w; c.shadowColor = c0; c.shadowBlur = 18;
      c.globalAlpha = clamp(amt * (0.23 + 0.13 * Math.sin(t * 0.8 + ph)), 0, 0.6);
      c.beginPath();
      const steps = 14;
      for (let k = 0; k <= steps; k++) {
        const u = k / steps, y = y0 + len * u;
        const x = x0 + Math.sin(u * 8.0 + ph + t * 0.65) * wob * u + Math.sin(u * 19.0 - t * 0.4 + ph) * wob * 0.28 * u;
        if (k === 0) c.moveTo(x, y); else c.lineTo(x, y);
      }
      c.stroke();
      c.shadowBlur = 0; c.globalAlpha = amt * 0.5;
      this._dot(i % 2 ? this.spr.magenta : this.spr.cyan, x0, y0 + len * 0.92, 26 + w * 2.2, 0.4 * amt);
    }
    c.restore();
  }

  /* ── 2 · volumetric purple/cyan fog ─────────────────────── */
  drawFog(s) {
    const fog = clamp(s.fog, 0, 1.6);
    if (fog < 0.015) return;
    const c = this.ctx, W = this.W, H = this.H, t = s.t;
    const cx = s.heroX * W, cy = s.heroY * H, hs = s.heroH * H;
    c.save(); c.globalCompositeOperation = 'screen';
    const pick = (b, warm) => {
      if(warm > 0.25 && b.seed < 0.62) return this.fogSets.cyan[Math.floor(b.seed * 97) % 3];
      if(s.fogShift > 0.08) return b.seed < 0.45 ? this.fogSets.blue[Math.floor(b.seed * 91) % 3] : (b.seed < 0.74 ? this.fogSets.cyan[Math.floor(b.seed * 71) % 3] : this.fogSets.purple[Math.floor(b.seed * 157) % 4]);
      if(s.fogShift < -0.08) return b.seed < 0.68 ? this.fogSets.purple[Math.floor(b.seed * 157) % 4] : this.fogSets.magenta[Math.floor(b.seed * 53) % 2];
      if(b.seed < 0.5) return this.fogSets.purple[Math.floor(b.seed * 157) % 4];
      if(b.seed < 0.82) return this.fogSets.blue[Math.floor(b.seed * 91) % 3];
      return this.fogSets.cyan[Math.floor(b.seed * 71) % 3];
    };
    for (let i = 0; i < this.fogBlobs.length; i++) {
      const b = this.fogBlobs[i];
      if (b.hero) {
        if (s.heroAlpha < 0.08) continue;
        // keep the centre of the face mostly clear — smoke curls around hair and shoulders
        const drift = mod(t * 0.028 * b.sp + b.seed * 3.1, 1);
        const x = cx + (b.ox + Math.sin(t * 0.17 + b.ph) * 0.025) * hs + this.mouseX * -14 * (i % 2 ? 1 : -1);
        const y = cy + (b.oy - 0.045 * drift) * hs + Math.cos(t * 0.21 + b.ph) * 0.02 * hs - this.mouseY * 9;
        const size = hs * b.bx * (0.92 + 0.13 * Math.sin(t * 0.3 + b.ph));
        const alpha = fog * (0.46 + 0.2 * Math.sin(t * 0.42 + b.ph)) * (0.72 + 0.28 * s.heroAlpha);
        c.globalAlpha = clamp(alpha, 0, 0.75);
        c.drawImage(pick(b, s.warm), x - size, y - size * 0.82, size * 2, size * 1.64);
      } else {
        if (s.sky > 0.35) continue;
        const x = mod(b.bgx * W + t * (b.sp - 0.85) * 7 + this.mouseX * -18, W + 300) - 150;
        const y = (b.bgy + 0.015 * Math.sin(t * 0.18 + b.ph)) * H + this.mouseY * -7;
        const size = W * b.bx;
        c.globalAlpha = clamp(fog * (0.42 + 0.18 * Math.sin(t * 0.33 + b.ph)), 0, 0.6);
        c.drawImage(pick(b, s.warm), x - size, y - size * 0.4, size * 2, size * 0.8);
      }
    }
    c.restore();
  }

  /* ── 3 · shadows turned to sound columns ────────────────── */
  drawEq(s) {
    const amt = clamp(s.eq, 0, 1.2);
    if (amt < 0.02) return;
    const c = this.ctx, W = this.W, H = this.H, t = s.t;
    const n = 64, bw = (W * 0.91) / n, base = H * 0.865;
    const grad = c.createLinearGradient(W * 0.04, 0, W * 0.96, 0);
    grad.addColorStop(0, 'rgba(34,211,238,.85)'); grad.addColorStop(0.32, 'rgba(125,110,255,.85)'); grad.addColorStop(0.62, 'rgba(217,70,239,.85)'); grad.addColorStop(1, 'rgba(56,189,248,.85)');
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = grad;
    for (let pass = 0; pass < 2; pass++) {
      c.globalAlpha = (pass === 0 ? 0.17 : 0.46) * amt;
      c.beginPath();
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1), x = W * 0.045 + i * bw;
        const shape = Math.pow(Math.abs(Math.sin(i * 0.69 + 1.1)), 1.4) * 0.55 + 0.45 * Math.pow(Math.abs(Math.sin(i * 1.71 + 0.3)), 3.0);
        const motion = 0.72 + 0.28 * Math.sin(t * 1.8 + i * 0.46) + 0.22 * s.bass + 0.16 * s.gridK * Math.sin(i * 0.5);
        const spread = 0.72 + 0.28 * Math.pow(Math.abs(u - 0.5) * 2, 1.3);
        const hh = H * 0.33 * clamp(shape * motion * spread, 0.12, 1.28) * amt;
        const ww = pass === 0 ? bw * 1.7 : bw * 1.12;
        c.roundRect(x - ww / 2 - (pass === 0 ? bw * .3 : 0), base - hh, ww, hh, 3);
      }
      c.fill();
    }
    c.restore();
  }

  /* ── 4 · low-frequency puddle ripples ───────────────────── */
  drawRipples(s) {
    const amt = clamp(s.ripples, 0, 1.2);
    if (amt < 0.015) return;
    const c = this.ctx, W = this.W, H = this.H, t = s.t;
    const x = s.rippleX * W, y = s.rippleY * H;
    c.save(); c.globalCompositeOperation = 'lighter';
    const glow = c.createRadialGradient(x, y, 0, x, y, W * 0.2);
    glow.addColorStop(0, `rgba(90,225,255,${0.28 * amt})`); glow.addColorStop(0.46, `rgba(134,98,255,${0.15 * amt})`); glow.addColorStop(1, 'rgba(70,60,180,0)');
    c.save(); c.translate(x, y); c.scale(1, 0.3); c.translate(-x, -y); c.fillStyle = glow; c.beginPath(); c.arc(x, y, W * 0.2, 0, TAU); c.fill(); c.restore();
    for (let k = 0; k < 5; k++) {
      const ph = fract(t * 0.68 + k / 5);
      const rx = W * (0.018 + ph * 0.19), ry = rx * 0.30;
      const a = Math.pow(1 - ph, 1.65) * amt;
      c.globalAlpha = clamp(a * 0.95, 0, 1);
      c.strokeStyle = k % 2 ? '#b98aff' : '#5ee7ff';
      c.lineWidth = 2.1 - ph * 1.1; c.shadowColor = k % 2 ? '#a855f7' : '#22d3ee'; c.shadowBlur = 13;
      c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.stroke();
      if (k === 1) { c.globalAlpha = a * 0.3; c.lineWidth = 5; c.stroke(); }
    }
    c.restore();
  }

  /* ── 5 · half-seen watcher eyes at the screen edges ─────── */
  drawWatchers(s) {
    const amt = clamp(s.watchers, 0, 1.2);
    if (amt < 0.018) return;
    const c = this.ctx, W = this.W, H = this.H, t = s.t;
    c.save(); c.globalCompositeOperation = 'lighter';
    this.eyeDefs.forEach((e, idx) => {
      const x = e.x * W, y = e.y * H, w = W * 0.036 * e.s, h = w * 0.32;
      const blink = 0.16 + 0.84 * clamp(Math.abs(Math.sin(t * 0.43 + e.ph)) * 4.2, 0, 1);
      const alpha = clamp(amt * (0.54 + 0.24 * Math.sin(t * 0.85 + e.ph)), 0, 1);
      c.globalAlpha = alpha * 0.42;
      const glowSpr = idx % 2 ? this.spr.cyan : this.spr.violet;
      c.drawImage(glowSpr, x - w * 3.1, y - w * 3.1, w * 6.2, w * 6.2);
      c.save(); c.translate(x, y); c.rotate(e.rot); c.scale(1, blink); c.globalAlpha = alpha;
      c.beginPath(); c.moveTo(-w, 0); c.quadraticCurveTo(-w * .34, -h * 2.2, 0, -h * 1.75); c.quadraticCurveTo(w * .34, -h * 2.2, w, 0); c.quadraticCurveTo(w * .34, h * 2.2, 0, h * 1.75); c.quadraticCurveTo(-w * .34, h * 2.2, -w, 0); c.closePath();
      c.fillStyle = 'rgba(5,6,24,.44)'; c.fill();
      c.save(); c.clip();
      const ix = -w * 0.08 + Math.sin(t * 0.5 + e.ph) * w * 0.22, ir = h * 1.2;
      const ig = c.createRadialGradient(ix - ir * .2, -ir * .25, 0, ix, 0, ir);
      ig.addColorStop(0, '#f2fdff'); ig.addColorStop(0.24, '#7fe9ff'); ig.addColorStop(0.58, '#8b5cf6'); ig.addColorStop(0.86, '#351a72'); ig.addColorStop(1, '#0b0a22');
      c.fillStyle = ig; c.beginPath(); c.arc(ix, 0, ir, 0, TAU); c.fill();
      c.fillStyle = 'rgba(4,4,18,.9)'; c.beginPath(); c.ellipse(ix, 0, ir * 0.28, ir * 0.72, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.arc(ix - ir * .25, -ir * .28, ir * .14, 0, TAU); c.fill();
      for (let k = 0; k < 14; k++) {
        const a = k / 14 * TAU + t * 0.07;
        c.fillStyle = 'rgba(210,247,255,.5)'; c.beginPath(); c.arc(ix + Math.cos(a) * ir * .74, Math.sin(a) * ir * .74, 1.1, 0, TAU); c.fill();
      }
      c.restore();
      c.strokeStyle = idx % 2 ? '#c9f5ff' : '#e9c9ff'; c.lineWidth = 1.7; c.shadowColor = idx % 2 ? '#38bdf8' : '#c084fc'; c.shadowBlur = 13;
      c.beginPath(); c.moveTo(-w, 0); c.quadraticCurveTo(-w * .34, -h * 2.2, 0, -h * 1.75); c.quadraticCurveTo(w * .34, -h * 2.2, w, 0); c.quadraticCurveTo(w * .34, h * 2.2, 0, h * 1.75); c.quadraticCurveTo(-w * .34, h * 2.2, -w, 0); c.stroke();
      c.shadowBlur = 0; c.fillStyle = idx % 2 ? '#67e8f9' : '#d8b4fe';
      for (const sgn of [-1, 1]) { c.beginPath(); c.moveTo(sgn * w * 1.16, 0); c.lineTo(sgn * w * 1.34, -h * .55); c.lineTo(sgn * w * 1.52, 0); c.lineTo(sgn * w * 1.34, h * .55); c.closePath(); c.fill(); }
      c.restore();
    });
    c.restore();
  }

  /* ── 6 · wireframe maze corridors ───────────────────────── */
  drawMaze(s) {
    const amt = clamp(s.maze, 0, 1);
    if (amt < 0.02) return;
    const c = this.ctx, W = this.W, H = this.H, t = s.t;
    const cx = s.heroX * W, cy = s.heroY * H;
    c.save(); c.globalCompositeOperation = 'lighter';
    c.translate(cx, cy); c.rotate(Math.sin(t * 0.47) * 0.055 + t * 0.03);
    const baseW = Math.min(W, H) * 1.2;
    for (let k = 0; k < 9; k++) {
      const sc = W * (0.075 + k * 0.074), sh = sc * 0.62;
      const a = amt * 0.24 * Math.pow(1 - k / 11, 1.4);
      c.globalAlpha = a; c.lineWidth = 1.8; c.strokeStyle = k % 2 ? '#8fdcff' : '#d3a4ff';
      c.setLineDash([sc * 0.16, sc * 0.065]); c.lineDashOffset = (k % 2 ? 1 : -1) * t * 28;
      c.beginPath(); c.roundRect(-sc, -sh, sc * 2, sh * 2, sc * 0.08); c.stroke();
      if (k > 0) {
        const psc = W * (0.075 + (k - 1) * 0.074), psh = psc * 0.62;
        c.setLineDash([]); c.globalAlpha = a * 0.42; c.lineWidth = 1.2;
        for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
          c.beginPath(); c.moveTo(sx * psc, sy * psh); c.lineTo(sx * sc, sy * sh); c.stroke();
        }
      }
    }
    c.setLineDash([]); c.restore();
  }

  /* ── 7 · horizon beams, contracting rings & charge glow ─── */
  drawCharge(s) {
    const hg = clamp(s.horizonGlow, 0, 1.6), charge = clamp(s.charge, 0, 1.15), t = s.t;
    const W = this.W, H = this.H, c = this.ctx;
    const hy = clamp(s.horizonY, 0, 1) * H;
    if (hg < 0.012 && charge < 0.012) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    if (hg > 0.012) {
      const hgrad = c.createLinearGradient(W * 0.03, 0, W * 0.97, 0);
      hgrad.addColorStop(0, 'rgba(56,189,248,0)'); hgrad.addColorStop(0.1, 'rgba(56,189,248,.82)'); hgrad.addColorStop(0.3, 'rgba(167,139,250,.75)');
      hgrad.addColorStop(0.5, 'rgba(255,255,255,.95)'); hgrad.addColorStop(0.7, 'rgba(217,70,239,.78)'); hgrad.addColorStop(0.9, 'rgba(56,189,248,.82)'); hgrad.addColorStop(1, 'rgba(56,189,248,0)');
      c.strokeStyle = hgrad;
      c.globalAlpha = clamp(hg * 0.13, 0, 0.5); c.lineWidth = 26 + 14 * s.gridK; c.beginPath(); c.moveTo(W * .04, hy); c.lineTo(W * .96, hy); c.stroke();
      c.globalAlpha = clamp(hg * 0.26, 0, 0.7); c.lineWidth = 6 + 3 * s.gridK; c.beginPath(); c.moveTo(W * .035, hy); c.lineTo(W * .965, hy); c.stroke();
      c.globalAlpha = clamp(hg * 0.82, 0, 1); c.lineWidth = 1.35 + 0.8 * s.gridK; c.beginPath(); c.moveTo(W * .03, hy); c.lineTo(W * .97, hy); c.stroke();
      const nDots = 58;
      for (let i = 0; i < nDots; i++) {
        const u = i / (nDots - 1), x = W * (.04 + .92 * u);
        const tw = .35 + .65 * Math.pow(.5 + .5 * Math.sin(i * 1.7 - t * 6.2), 3);
        c.globalAlpha = clamp(hg * tw * .72, 0, 1); c.fillStyle = i % 4 === 0 ? '#ffffff' : (i % 3 === 0 ? '#f0abfc' : '#9cecff');
        c.beginPath(); c.arc(x, hy + Math.sin(i * .8 + t * 3.0) * (1.4 + 2 * charge * s.gridK), 1.1 + 1.5 * tw * hg, 0, TAU); c.fill();
      }
      this._dot(this.spr.cyan, W * .035, hy, 72, .46 * hg);
      this._dot(this.spr.magenta, W * .965, hy, 72, .42 * hg);
    }
    if (charge > 0.012) {
      for (let k = 0; k < 6; k++) {
        const ph = fract(t * (0.9 + charge * 0.65) + k / 6);
        const rx = W * lerp(0.42, 0.035, ph), ry = rx * 0.31;
        c.globalAlpha = clamp(charge * Math.pow(1 - ph, 1.35) * 0.4, 0, 1);
        c.strokeStyle = k % 2 ? '#e6f9ff' : '#a481ff'; c.lineWidth = 1.2 + (1 - ph) * 1.7;
        c.beginPath(); c.ellipse(W * .5, hy, rx, ry, 0, 0, TAU); c.stroke();
      }
      const rayN = 18 * (this.quality > .8 ? 1 : .7);
      for (let i = 0; i < rayN; i++) {
        const a = (i / rayN) * TAU + Math.sin(t * 0.23) * 0.2;
        const inner = W * (0.04 + 0.04 * Math.sin(t * 2 + i));
        const outer = W * (0.15 + 0.32 * charge * (0.55 + 0.45 * Math.pow(.5 + .5 * Math.sin(i * 2.3 + t * 3.7), 2)));
        c.globalAlpha = clamp(charge * 0.28 * (0.5 + 0.5 * Math.sin(t * 8.3 + i * 2.1)), 0, 1);
        c.strokeStyle = i % 3 === 0 ? '#f2fbff' : (i % 3 === 1 ? '#7eeaff' : '#d5a6ff'); c.lineWidth = 1.3;
        c.beginPath(); c.moveTo(W * .5 + Math.cos(a) * inner, hy + Math.sin(a) * inner * 0.33); c.lineTo(W * .5 + Math.cos(a) * outer, hy + Math.sin(a) * outer * 0.33); c.stroke();
      }
      const glowA = Math.pow(charge, 1.5) * (0.7 + 0.3 * Math.sin(t * 10.0));
      this._dot(this.spr.ice, W * .5, hy, W * (0.25 + 0.25 * charge), .36 * glowA);
      this._dot(this.spr.white, W * .5, hy, W * (0.1 + 0.08 * charge), .66 * glowA);
    }
    c.restore();
  }

  /* ── 8 · spark field / arp petal orbit ──────────────────── */
  drawSparks(s) {
    const amt = clamp(s.sparks, 0, 1.8);
    if (amt < 0.012) return;
    const c = this.ctx, W = this.W, H = this.H, t = s.t, mode = s.sparksMode || 0;
    const cx = s.heroX * W, cy = s.heroY * H, hs = s.heroH * H;
    const n = Math.round(this.sparkP.length * (mode === 2 || mode === 4 ? 1 : 0.72) * (0.65 + 0.35 * this.quality));
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const d = this.sparkP[i]; let x, y, a, ds, col;
      const tw = 0.5 + 0.5 * Math.sin(t * (1.1 + d.s2 * 1.8) + d.ph);
      if (mode === 0) {
        x = mod(d.s1 * W + Math.sin(t * 0.21 + d.ph) * 34 + this.mouseX * 16 * d.s3, W + 40) - 20;
        y = mod(d.s2 * H - t * (5 + 14 * d.s3), H + 40) - 20;
        a = amt * (0.18 + 0.52 * tw) * (0.4 + 0.6 * d.s3); ds = 11 + d.s3 * 17;
        col = this.sparkSets[d.ci2 % 4][Math.floor(d.s1 * 4 + t * .2) % 4];
      } else if (mode === 1) {
        x = W * 0.5 + (d.s1 - 0.5) * W * 0.86 + Math.sin(t * .8 + d.ph) * 16;
        y = H * 0.51 + (d.s2 - 0.5) * H * 0.58 - mod(t * (0.018 + 0.03 * d.s3) + d.s1, 1) * H * 0.09 + Math.sin(t * 1.5 + d.ph) * 9;
        const flick = 0.18 + 0.82 * Math.pow(0.5 + 0.5 * Math.sin(t * 11.5 + d.ph * 5), 5) * (0.55 + 0.45 * s.gridK);
        a = amt * flick * (0.4 + 0.6 * d.s2); ds = 11 + d.s3 * 22 + 4 * s.gridK; col = this.sparkSets[2][i % 5];
      } else if (mode === 2) {
        const ang = d.s1 * TAU + t * (0.12 + 0.16 * d.s2) * d.dir;
        const rr = H * (0.08 + 0.43 * Math.sqrt(d.s2)) * (1 + 0.08 * Math.min(1.2, s.kick) * Math.sin(t * 3.1 + d.ph));
        x = cx + Math.cos(ang) * rr * 1.24; y = cy + Math.sin(ang) * rr * 0.8;
        a = amt * (0.2 + 0.7 * Math.pow(.5 + .5 * Math.sin(d.ph * 3 + t * 2.7), 2)) * (0.45 + 0.55 * d.s3);
        ds = 11 + d.s3 * 21 + s.kick * 5; col = this.sparkSets[2][i % 5];
      } else if (mode === 3) {
        const pr = 0.65 + 0.35 * s.charge;
        x = cx + (d.s1 - 0.5) * W * 0.88 + Math.sin(t * 1.1 + d.ph) * 12;
        y = mod(d.s2 * H - t * H * (0.11 + 0.2 * d.s3) * pr, H + 120) - 60;
        a = amt * (0.24 + 0.66 * tw) * (0.45 + 0.55 * d.s3); ds = 10 + d.s3 * 19;
        col = this.sparkSets[3][i % 4];
        c.globalAlpha = clamp(a * 0.3, 0, 1); c.strokeStyle = i % 2 ? '#8cecff' : '#ddd0ff'; c.lineWidth = 1.1;
        const ln = 26 + 54 * d.s3 * pr; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(d.ph) * 4, y + ln); c.stroke();
      } else if (mode === 4) {
        const ang = d.s1 * TAU + t * (0.1 + 0.16 * d.s3) * d.dir;
        const petal = 0.32 + 0.68 * Math.pow(Math.abs(Math.cos(3 * ang + t * 0.24 + d.s2 * 2.2)), 1.4);
        const rr = H * (0.075 + 0.33 * d.s2 * petal) * (1 + 0.12 * Math.min(1.3, s.kick));
        x = cx + Math.cos(ang) * rr * 1.36; y = cy + Math.sin(ang) * rr * 0.93;
        a = amt * (0.24 + 0.68 * Math.pow(.5 + .5 * Math.sin(d.ph + t * 2.2), 2)); ds = 12 + d.s3 * 23 + s.kick * 6;
        col = this.sparkSets[4][i % 7];
      } else if (mode === 5) {
        x = mod(d.s1 * W + Math.sin(t * 0.3 + d.ph) * 46 + this.mouseX * 26 * d.s3, W + 40) - 20;
        y = mod(d.s2 * H - t * (8 + 19 * d.s3), H + 40) - 20;
        a = amt * (0.16 + 0.56 * tw) * (0.45 + 0.55 * d.s1); ds = 10 + d.s3 * 18;
        col = this.sparkSets[3][i % 4];
      } else {
        x = W * (.5 + (d.s1 - .5) * .55) + Math.sin(t * .27 + d.ph) * 14;
        y = H * .5 + (d.s2 - .5) * H * .3 - mod(t * .012 + d.s1, 1) * 26;
        a = amt * (0.15 + 0.55 * tw) * (0.4 + .6 * d.s3); ds = 9 + d.s3 * 14;
        col = this.sparkSets[3][i % 4];
      }
      this._dot(col, x, y, ds, a);
    }
    c.restore();
  }

  /* ── 9 · cyan flames burning the purple haze ────────────── */
  drawFire(s) {
    const amt = clamp(s.fire, 0, 1);
    if (amt < 0.018) return;
    const c = this.ctx, W = this.W, H = this.H, t = s.t;
    const cx = s.heroX * W, cy = s.heroY * H, hs = s.heroH * H;
    c.save(); c.globalCompositeOperation = 'lighter';
    this._dot(this.spr.cyan, cx + hs * 0.24, cy + hs * 0.26, hs * 0.62, 0.11 * amt);
    this._dot(this.spr.violet, cx - hs * 0.28, cy + hs * 0.3, hs * 0.52, 0.07 * amt);
    const n = Math.round(this.fireP.length * (0.68 + 0.32 * this.quality));
    for (let i = 0; i < n; i++) {
      const d = this.fireP[i];
      const u = fract(t * d.sp * 0.74 + d.ph / TAU);
      const baseX = d.cluster ? cx + hs * (0.19 + d.ox * 0.16) : cx - hs * (0.23 + d.ox * 0.13);
      const baseY = d.cluster ? cy + hs * (0.25 + d.oy * 0.17) : cy + hs * (0.31 + d.oy * 0.18);
      const x = baseX + d.ox * hs * 0.11 * (0.4 + u) + Math.sin(u * 9.0 + d.ph + t * 1.8) * hs * 0.025 * u + d.sway * hs * 0.05 * u;
      const y = baseY - u * hs * (0.35 + 0.1 * d.sz) + Math.sin(u * 7 + d.ph) * hs * 0.018;
      const sz = lerp(hs * 0.075, hs * 0.016, u) * (0.62 + d.sz * 0.7);
      const a = amt * Math.pow(1 - u, 1.0) * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.15)), 0.6) * (0.7 + 0.3 * Math.sin(t * 12 + d.ph));
      const spr = u < 0.2 ? this.spr.white : (u < 0.48 ? this.spr.ice : (u < 0.74 ? this.spr.cyan : this.spr.teal));
      this._dot(spr, x, y, sz, clamp(a, 0, 0.95));
      if (i % 5 === 0) { c.globalAlpha = clamp(a * 0.28, 0, 1); c.strokeStyle = '#69e9ff'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(u * 6 + d.ph) * 8, y + sz * 0.5); c.stroke(); }
    }
    c.restore();
  }

  /* ── 10 · bridge: body becomes luminous dust ────────────── */
  drawDust(s) {
    const amt = clamp(s.dust, 0, 1.15);
    if (amt < 0.018) return;
    const c = this.ctx, W = this.W, H = this.H, t = s.t;
    const cx = s.heroX * W, cy = s.heroY * H, hs = s.heroH * H;
    c.save(); c.globalCompositeOperation = 'lighter';
    this._dot(this.spr.violet, cx - hs * .08, cy + hs * .06, hs * 1.15, 0.12 * amt);
    const n = Math.round(this.dustP.length * (0.68 + 0.32 * this.quality));
    for (let i = 0; i < n; i++) {
      const d = this.dustP[i];
      const u = fract(t * d.sp + d.u);
      const lx = (d.v * .42 + Math.sin(d.ph) * .09) * hs;
      const ly = ((d.u - .35) * .62 + (d.s - .5) * .22) * hs;
      const x = cx + lx - u * hs * (0.08 + 0.24 * d.s) + Math.sin(u * 6.5 + d.ph + t * .6) * hs * 0.04 + this.mouseX * 22 * u;
      const y = cy + ly - u * hs * (0.2 + 0.38 * d.s) + Math.sin(u * 4.4 + d.ph) * hs * 0.018 - this.mouseY * 12 * u;
      const a = amt * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.08)), 0.9) * (0.55 + 0.45 * Math.sin(t * 3.2 + d.ph) ** 2) * (0.38 + 0.62 * d.u);
      const ds = (8 + d.s * 17) * (1 - u * 0.25);
      const col = d.ci === 0 ? this.spr.white : (d.ci === 1 ? this.spr.cyan : (d.ci === 2 ? this.spr.violet : this.spr.ice));
      this._dot(col, x, y, ds, a);
      if (i % 4 === 0) { c.globalAlpha = clamp(a * 0.22, 0, 1); c.strokeStyle = '#d5c5ff'; c.lineWidth = 0.85; c.beginPath(); c.moveTo(x, y); c.lineTo(x - hs * .025 * d.wob, y + hs * .028); c.stroke(); }
    }
    c.restore();
  }

  /* ── 11 · the dot-matrix heart of the film ──────────────── */
  drawWave(s) {
    const gain = s.waveGain, reveal = clamp(s.waveReveal, 0, 1.08);
    if (gain <= 0.008 || reveal <= 0.001) return;
    const c = this.ctx, W = this.W, H = this.H, t = s.t;
    const cols = Math.round(clamp(W / 9.2, 92, 174) * (0.72 + 0.28 * this.quality));
    const step = W / (cols - 1);
    const spacing = step;
    const baseY = s.waveY * H;
    const maxH = H * 0.238;
    const wl = s.waveData;
    const wlLen = wl ? wl.length : 0;
    const freq = s.waveFreq || 1;
    const white = clamp(s.waveWhite, 0, 1);
    const whiteBias = white * 0.48;

    /* horizontal energy line first — dots sit over it */
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    const lineX = Math.min(W, reveal * W * 1.045);
    const lg = c.createLinearGradient(0, 0, W, 0);
    lg.addColorStop(0, 'rgba(217,70,239,.8)'); lg.addColorStop(0.26, 'rgba(232,121,249,.95)'); lg.addColorStop(0.5, 'rgba(255,255,255,1)'); lg.addColorStop(0.74, 'rgba(186,230,253,.95)'); lg.addColorStop(1, 'rgba(34,211,238,.85)');
    c.strokeStyle = lg;
    c.globalAlpha = clamp(0.055 * gain, 0, 0.3); c.lineWidth = Math.max(14, H * 0.026); c.beginPath(); c.moveTo(0, baseY); c.lineTo(lineX, baseY); c.stroke();
    c.globalAlpha = clamp(0.16 * gain, 0, 0.55); c.lineWidth = Math.max(4, H * 0.006); c.beginPath(); c.moveTo(0, baseY); c.lineTo(lineX, baseY); c.stroke();
    c.globalAlpha = clamp(0.82 + 0.12 * white, 0, 1); c.lineWidth = 1.35 + Math.min(1.5, gain * .45); c.beginPath(); c.moveTo(0, baseY); c.lineTo(lineX, baseY); c.stroke();

    /* soft coloured clouds resting on the line */
    this._dot(this.spr.magenta, W * 0.1, baseY, H * 0.2, clamp(0.1 * gain, 0, .3) * Math.min(1, reveal * 4));
    this._dot(this.spr.cyan, W * 0.9, baseY, H * 0.2, clamp(0.1 * gain, 0, .3) * Math.min(1, reveal * 4));
    this._dot(this.spr.white, W * 0.5, baseY, H * 0.3, clamp(0.055 * gain, 0, .2) * Math.min(1, reveal * 4));

    /* reveal comet */
    if (reveal < 0.998) {
      const px = Math.min(W, reveal * W * 1.045);
      this._dot(this.spr.ice, px, baseY, H * 0.14, clamp(0.7 * reveal + .2, 0, 1));
      this._dot(this.spr.white, px, baseY, H * 0.05, 0.95);
    }

    const palN = this.paletteSprites.length;
    const dotsKeep = this.quality < .72 ? 11 : 15;
    for (let i = 0; i < cols; i++) {
      const nx = i / (cols - 1), x = nx * W;
      const rv = clamp((reveal * 1.065 - nx) / 0.055, 0, 1);
      if (rv <= 0.002) continue;
      const wv = (wlLen ? wl[Math.min(wlLen - 1, Math.floor(nx * (wlLen - 1)))] : Math.sin(nx * 17.0 + t * 3.0) * .35);
      const wAbs = Math.min(1, Math.abs(wv) * 1.35);
      const gate = 0.55 + 0.45 * wAbs;
      const e1 = Math.pow(Math.abs(Math.sin(nx * Math.PI * 3.0 + t * 0.33 + 0.4)), 1.32);
      const e2 = Math.pow(Math.abs(Math.sin(nx * Math.PI * 7.0 - t * freq * 0.59 + 1.2)), 2.35);
      const e3 = Math.pow(Math.abs(Math.sin(nx * Math.PI * 15.0 + t * freq * 1.37)), 3.2);
      const env = 0.2 + 0.37 * e1 + 0.3 * e2 + 0.23 * e3 + 0.24 * wAbs;
      const colT = clamp(0.06 + nx * 0.88 + 0.07 * Math.sin(t * 0.8 + nx * 6.0), 0, 1);
      const idx = Math.round(clamp(colT * (1 - whiteBias) + 0.5 * whiteBias, 0, 1) * (palN - 1));
      const spr = this.paletteSprites[idx];
      const wob = Math.sin(nx * 6.283 + t * 0.72) * H * 0.0024 * (0.55 + Math.min(1.3, gain) * 0.3);
      const yBase = baseY + wob;
      let height = maxH * env * gain * gate * (0.86 + 0.14 * Math.sin(nx * 8.0 - t * freq * 0.72));
      height = Math.min(height, H * 0.39);
      const pitch = Math.max(spacing * 0.84, height / dotsKeep);
      const dots = Math.max(0, Math.min(dotsKeep, Math.round(height / pitch)));
      const twinkle = 0.84 + 0.16 * Math.sin(i * 1.9 + t * 2.6);
      const dotSize = spacing * (0.95 + 0.12 * Math.min(1.5, gain)) * (W < 720 ? 1.16 : 1.0);
      /* centre dot */
      this._dot(spr, x, yBase, dotSize * (1.12 + .12 * wAbs), rv * (0.86 + 0.1 * Math.min(1, gain)));
      for (let j = 1; j <= dots; j++) {
        const fall = Math.pow(1 - j / (dots + 1.6), 0.62);
        const alpha = rv * fall * (0.7 + 0.2 * e2) * twinkle;
        const size = dotSize * (0.98 - j * 0.026) * (0.86 + 0.18 * twinkle);
        const jx = Math.sin(nx * 21.0 + j * 0.72 + t * 1.1) * spacing * 0.075 * Math.min(1.5, gain);
        const jy = spacing * 0.955 * j;
        this._dot(spr, x + jx, yBase + jy, size, alpha * 0.94);
        this._dot(spr, x - jx * 0.8, yBase - jy, size, alpha * 0.94);
      }
    }
    c.restore();
  }

  /* ── 12 · rain pool with gravity, inverse & freeze ──────── */
  drawRain(s) {
    const alpha = clamp(s.rainAlpha, 0, 1.2);
    if (alpha < 0.01) return;
    const c = this.ctx, W = this.W, H = this.H, t = s.t, speed = s.rainSpeed;
    const cols = ['158,226,255', '207,185,255', '133,217,255', '236,186,255', '192,246,255'];
    const n = Math.round(this.rain.length * (0.66 + 0.34 * this.quality));
    const dir = speed >= 0 ? 1 : -1, spAbs = Math.min(4.2, Math.abs(speed));
    const light = clamp(s.rainLight, 0, 1.4);
    const span = H + 170;
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const d = this.rain[i];
      const travel = H * (0.95 + 0.9 * d.sp) * (0.72 + 0.3 * light);
      let along = mod(d.y * span + this.rainPhase * travel + 85, span);
      if (speed === 0) along = mod(d.y * span + this.rainPhase * travel + 85, span);
      const y = along - 85;
      const x = mod(d.x * (W + 120) + Math.sin(t * 0.28 + d.ph) * 11 + this.mouseX * (26 + 36 * d.depth), W + 120) - 60;
      const len = d.len * (0.7 + 0.55 * d.sp) * (1 + 1.12 * light) * (0.72 + 0.28 * Math.min(1.6, spAbs));
      const slope = -0.135 + this.mouseX * 0.2 * d.depth + this.mouseY * 0.03;
      const tx = x - dir * slope * len, ty = y - dir * len;
      let a = alpha * d.a * (0.58 + 0.42 * d.depth) * (0.8 + 0.2 * Math.sin(t * 1.4 + d.ph));
      if (spAbs < 0.12) a *= 0.8 + 0.2 * Math.sin(t * 1.7 + d.ph * 2.0);
      if (speed < 0) a *= 0.82 + 0.18 * Math.sin(t * 2.7 + d.ph);
      c.globalAlpha = clamp(a, 0, 0.9);
      c.strokeStyle = `rgb(${cols[d.hue]})`;
      c.lineWidth = d.w * (0.72 + 0.22 * d.depth) * (1 + 0.35 * light) * (W < 720 ? 0.85 : 1);
      c.beginPath(); c.moveTo(tx, ty); c.lineTo(x, y); c.stroke();
      if (light > 0.35 && d.depth > 0.92) {
        c.globalAlpha = clamp(a * 0.65, 0, 0.7); c.lineWidth *= 0.42;
        c.beginPath(); c.moveTo(tx, ty + H * 0.055 * (0.4 + d.sp)); c.lineTo(x, y); c.stroke();
      }
      if (d.depth > 1.05 && d.sp > 1.12) {
        this._dot(this.spr.ice, x, y, 16 + 14 * light, clamp(a * 0.32, 0, 0.6));
      }
    }
    c.restore();
  }

  /* ── 13 · suspended, trembling droplets near the face ───── */
  drawHoverDrops(s) {
    const amt = clamp(s.hoverDrops, 0, 1.2);
    if (amt < 0.018) return;
    const c = this.ctx, W = this.W, H = this.H, t = s.t;
    const cx = s.heroX * W, cy = s.heroY * H, hs = s.heroH * H;
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < this.hoverPts.length; i++) {
      const p = this.hoverPts[i];
      const x = cx + p.ox * hs + Math.sin(t * 4.6 * p.sp + p.ph) * 2.8 * amt;
      const y = cy + p.oy * hs + Math.cos(t * 3.4 * p.sp + p.ph) * 2.2 * amt;
      const tw = 0.45 + 0.55 * Math.pow(.5 + .5 * Math.sin(t * 2.2 + p.ph), 2);
      this._dot(i % 3 === 0 ? this.spr.white : this.spr.ice, x, y, (17 + 17 * p.sz) * tw, amt * (0.28 + 0.52 * tw));
      if (i % 4 === 0) {
        c.globalAlpha = amt * 0.45 * tw; c.strokeStyle = '#c6f2ff'; c.lineWidth = 1.4;
        c.beginPath(); c.moveTo(x, y - 2); c.quadraticCurveTo(x + 4.5, y + 5.5, x, y + 8); c.quadraticCurveTo(x - 4.5, y + 5.5, x, y - 2); c.stroke();
      }
    }
    c.restore();
  }

  /* ── 14 · final whisper light ───────────────────────────── */
  drawWhisper(s) {
    const amt = clamp(s.whisper, 0, 1.2);
    if (amt < 0.018) return;
    const c = this.ctx, W = this.W, H = this.H, t = s.t;
    const y = s.waveY * H;
    c.save(); c.globalCompositeOperation = 'lighter';
    const pul = 0.86 + 0.14 * Math.sin(t * 1.3);
    this._dot(this.spr.violet, W * .5, y, W * .42 * pul, 0.13 * amt);
    this._dot(this.spr.ice, W * .5, y, W * .25 * pul, 0.18 * amt);
    this._dot(this.spr.white, W * .5, y, W * .11 * pul, 0.36 * amt);
    c.globalAlpha = 0.26 * amt; c.strokeStyle = '#e5ddff'; c.lineWidth = 1.1;
    for (let k = 0; k < 3; k++) {
      const ph = fract(t * .25 + k / 3), rx = W * (.05 + ph * .12);
      c.globalAlpha = 0.2 * amt * (1 - ph); c.beginPath(); c.ellipse(W * .5, y, rx, rx * .14, 0, 0, TAU); c.stroke();
    }
    c.restore();
  }
}
