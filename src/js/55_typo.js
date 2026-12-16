/* ═══════════════════════════════════════════════════════════════
   55 · TYPO WORLD — diegetic multilingual environment typography
   Everything printed lives in the world: neon tube signs bolted to
   brick, holograms, CRT ghosts, dot-matrix inscriptions, license
   plates, bus blinds, phone-box lightboxes, shrine-like petals of
   light and train-roundel sonar. No subtitles, no lyric karaoke.
   Canvas 2D layer sits between the WebGL plate and the FX layer.
   ═══════════════════════════════════════════════════════════════ */
const FONT_LAT = '"Outfit", "Space Grotesk", "Arial Black", sans-serif';
const FONT_CJK = '"Yu Gothic UI", "Yu Gothic", "Meiryo", "Microsoft YaHei", "Hiragino Sans", "Noto Sans CJK JP", sans-serif';
const FONT_MIX = '"Outfit", "Yu Gothic UI", "Meiryo", "Microsoft YaHei", Arial, sans-serif';
const FONT_MONO = '"Space Grotesk", "Consolas", "Yu Gothic UI", monospace';

class TypoWorld {
  constructor(canvas, puddlePlate, bgCanvas, coverImg) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d');
    this.W = 1; this.H = 1; this.dpr = 1;
    this.plate = puddlePlate; this.bgCanvas = bgCanvas; this.cover = coverImg;
    this.quality = 1;
    this.sp = this._buildSprites();
    this.bus = this._buildBus();
    this.cab = this._buildCab();
    this.cues = this._buildCues();
    this._wingsBuffer = null;
    this._lastT = null;
  }

  resize(w, h, dpr) {
    this.W = Math.max(1, w); this.H = Math.max(1, h); this.dpr = dpr;
    const cw = Math.max(1, Math.round(w * dpr)), ch = Math.max(1, Math.round(h * dpr));
    if (this.canvas.width !== cw || this.canvas.height !== ch) { this.canvas.width = cw; this.canvas.height = ch; }
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _h(i, k = 1) { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }
  _dot(spr, x, y, size, alpha) {
    if (!spr || alpha <= 0.002 || size <= 0.05) return;
    const c = this.ctx; c.globalAlpha = alpha > 1 ? 1 : alpha;
    c.drawImage(spr, x - size * 0.5, y - size * 0.5, size, size);
  }
  _unit() { return Math.min(this.W / 1440, this.H / 900); }
  _mk(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
  _rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
  _spaced(g, text, cx, y, spacing) {
    const chars = Array.from(text); let total = 0; const ws = [];
    for (const ch of chars) { const ww = g.measureText(ch).width; ws.push(ww); total += ww + spacing; }
    total -= spacing; let x = cx - total * .5; const old = g.textAlign; g.textAlign = 'left';
    for (let i = 0; i < chars.length; i++) { g.fillText(chars[i], x, y); x += ws[i] + spacing; }
    g.textAlign = old;
  }

  /* ───────────────────────────────────────────────────────────
     Sprite ateliers
     ─────────────────────────────────────────────────────────── */
  _neon(o) {
    const { main, sub = '', color = '#67e8f9', subColor = '#f0d9ff', vertical = false, size = 64, backing = true, bgAlpha = 0.87, pad = 22, subSize = 0, font = 'cjk' } = o;
    const fam = font === 'latin' ? FONT_LAT : FONT_CJK, ss = subSize || Math.max(12, Math.round(size * 0.25));
    const m = this._mk(4, 4).getContext('2d');
    m.font = `800 ${size}px ${fam}`;
    const chars = Array.from(main.replace(/\s+/g, ''));
    let chW = 0, mainW = 0;
    if (vertical) chW = Math.max(...chars.map((ch) => m.measureText(ch).width)); else mainW = m.measureText(main).width;
    m.font = `500 ${ss}px ${FONT_MIX}`; const subW = sub ? m.measureText(sub).width : 0;
    let W, H;
    if (vertical) { W = Math.ceil(Math.max(chW * 1.22, subW) + pad * 2); H = Math.ceil(chars.length * size * 1.065 + (sub ? ss * 1.95 : 0) + pad * 1.58); }
    else { W = Math.ceil(Math.max(mainW, subW) + pad * 2); H = Math.ceil(size * 1.14 + (sub ? ss * 1.95 : 0) + pad * 1.55); }
    const c = this._mk(W, H), g = c.getContext('2d');
    if (backing) {
      const bg = g.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, `rgba(5,9,25,${bgAlpha})`); bg.addColorStop(0.55, `rgba(8,9,28,${bgAlpha * .88})`); bg.addColorStop(1, `rgba(4,8,22,${bgAlpha})`);
      this._rr(g, 2, 2, W - 4, H - 4, Math.min(17, W * .09)); g.fillStyle = bg; g.fill();
      g.save(); g.shadowColor = color; g.shadowBlur = 15; g.strokeStyle = rgba(color, .66); g.lineWidth = 2.2; g.stroke(); g.restore();
      this._rr(g, 7, 7, W - 14, H - 14, Math.max(4, Math.min(12, W * .065))); g.strokeStyle = rgba(color, .16); g.lineWidth = 1; g.stroke();
      /* tiny circuit studs and corner brackets */
      g.fillStyle = rgba(color, .66);
      for (const [px, py] of [[14, 14], [W - 14, 14], [14, H - 14], [W - 14, H - 14]]) { g.beginPath(); g.arc(px, py, 1.8, 0, TAU); g.fill(); }
      g.strokeStyle = rgba(color, .4); g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(11, 25); g.lineTo(11, 11); g.lineTo(25, 11); g.moveTo(W - 25, H - 11); g.lineTo(W - 11, H - 11); g.lineTo(W - 11, H - 25); g.stroke();
      /* microdot texture */
      g.fillStyle = rgba(color, .055);
      for (let yy = 15; yy < H - 10; yy += 14) for (let xx = 15; xx < W - 10; xx += 14) g.fillRect(xx, yy, 1.2, 1.2);
    }
    /* main text */
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const grad = g.createLinearGradient(0, pad, 0, pad + (vertical ? chars.length * size * 1.065 : size));
    grad.addColorStop(0, '#ffffff'); grad.addColorStop(.3, mixColor(color, '#ffffff', .55)); grad.addColorStop(.8, color); grad.addColorStop(1, mixColor(color, '#a855f7', .3));
    if (vertical) {
      g.font = `800 ${size}px ${fam}`;
      chars.forEach((ch, i) => {
        const yy = pad + size * .56 + i * size * 1.065;
        g.save(); g.fillStyle = color; g.shadowColor = color; g.shadowBlur = size * .38; g.globalAlpha = .85; g.fillText(ch, W * .5, yy); g.fillText(ch, W * .5, yy); g.restore();
        g.fillStyle = grad; g.fillText(ch, W * .5, yy);
        if (i < chars.length - 1) { g.fillStyle = rgba(color, .34); g.fillRect(W * .5 - size * .08, yy + size * .5, size * .16, Math.max(1, size * .03)); }
      });
    } else {
      g.font = `800 ${size}px ${fam}`;
      g.save(); g.fillStyle = color; g.shadowColor = color; g.shadowBlur = size * .38; g.globalAlpha = .88; g.fillText(main, W * .5, pad + size * .56); g.fillText(main, W * .5, pad + size * .56); g.restore();
      g.fillStyle = grad; g.fillText(main, W * .5, pad + size * .56);
      g.fillStyle = rgba(color, .27); g.fillRect(pad, pad + size * 1.08, W - pad * 2, Math.max(1, size * .025));
    }
    if (sub) {
      g.font = `500 ${ss}px ${FONT_MIX}`; g.fillStyle = subColor; g.shadowColor = subColor; g.shadowBlur = ss * .55; g.globalAlpha = .92;
      this._spaced(g, sub, W * .5, H - pad - ss * .52, Math.max(1, ss * .085)); g.shadowBlur = 0; g.globalAlpha = 1;
    }
    return c;
  }

  _holo(lines, o = {}) {
    const items = lines.map((l) => (typeof l === 'string' ? { text: l } : l)).map((l) => ({
      text: l.text, size: l.size || 54, color: l.color || '#d9f7ff', weight: l.weight || 700, fam: l.fam || FONT_MIX, gap: l.gap || 0, shadow: l.shadow !== false
    }));
    const m = this._mk(4, 4).getContext('2d'); let W = 0, H = 22;
    for (const l of items) { m.font = `${l.weight} ${l.size}px ${l.fam}`; W = Math.max(W, m.measureText(l.text).width); H += l.size * 1.13 + l.gap; }
    W = Math.ceil(W + 70); H = Math.ceil(H + 16);
    const c = this._mk(W, H), g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle';
    let y = 22;
    for (const l of items) {
      g.font = `${l.weight} ${l.size}px ${l.fam}`; const yy = y + l.size * .52;
      /* chromatic hologram ghosting */
      g.save(); g.globalAlpha = .44; g.fillStyle = '#21d4ff'; g.fillText(l.text, W * .5 - Math.max(1.2, l.size * .025), yy); g.fillStyle = '#ff4bd8'; g.fillText(l.text, W * .5 + Math.max(1.2, l.size * .025), yy + .6); g.restore();
      if (l.shadow) { g.save(); g.fillStyle = l.color; g.shadowColor = l.color; g.shadowBlur = l.size * .32; g.globalAlpha = .82; g.fillText(l.text, W * .5, yy); g.restore(); }
      const gr = g.createLinearGradient(0, yy - l.size * .5, 0, yy + l.size * .5);
      gr.addColorStop(0, '#ffffff'); gr.addColorStop(.46, l.color); gr.addColorStop(1, mixColor(l.color, '#b56dff', .35));
      g.fillStyle = gr; g.fillText(l.text, W * .5, yy);
      /* faint CRT scan cuts through the glyphs */
      g.save(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = .22;
      for (let sy = yy - l.size * .46; sy < yy + l.size * .46; sy += Math.max(3, l.size * .105)) g.fillRect(0, sy, W, Math.max(1, l.size * .028));
      g.restore();
      y += l.size * 1.13 + l.gap;
    }
    return c;
  }

  _crt(text, sub, color = '#8cecff', size = 64) {
    const m = this._mk(4, 4).getContext('2d');
    m.font = `800 ${size}px ${FONT_MIX}`; const tw = m.measureText(text).width;
    const ss = Math.max(14, Math.round(size * .26)); m.font = `500 ${ss}px ${FONT_MIX}`; const sw = sub ? m.measureText(sub).width : 0;
    const W = Math.ceil(Math.max(tw, sw) + 56), H = Math.ceil(size * 1.35 + (sub ? ss * 2.0 : 0) + 30);
    const c = this._mk(W, H), g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `800 ${size}px ${FONT_MIX}`;
    g.save(); g.globalAlpha = .55; g.fillStyle = '#16cdf6'; g.fillText(text, W * .5 - 2.4, H * .48); g.fillStyle = '#ff3bcb'; g.fillText(text, W * .5 + 2.4, H * .48 + 1); g.restore();
    g.save(); g.fillStyle = color; g.shadowColor = color; g.shadowBlur = size * .3; g.fillText(text, W * .5, H * .48); g.restore();
    g.fillStyle = '#f7fdff'; g.fillText(text, W * .5, H * .48);
    if (sub) { g.font = `500 ${ss}px ${FONT_MIX}`; g.fillStyle = '#e3d6ff'; g.shadowColor = '#9d7cff'; g.shadowBlur = ss * .5; this._spaced(g, sub, W * .5, H - 24, ss * .13); g.shadowBlur = 0; }
    /* horizontal CRT glitch slices baked into the alpha */
    g.save(); g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 7; i++) {
      const yy = H * .16 + i * H * .095 + (i % 3) * 2; const hh = Math.max(1, H * .013 * (0.6 + (i % 4) * .24));
      g.globalAlpha = .44 + .2 * Math.sin(i * 2.1); const x0 = W * (.1 + .22 * this._h(i, 21)); g.fillRect(x0, yy, W * (.2 + .32 * this._h(i, 22)), hh);
      g.fillStyle = rgba(color, .36); /* does not matter inside destination-out */
    }
    g.restore();
    return c;
  }

  _dotText(text, o = {}) {
    const { colorA = '#8cecff', colorB = '#f0abfc', size = 96, step = 3, radius = 1.65, font = 'latin', gap = 10 } = o;
    const m = this._mk(4, 4).getContext('2d'); const fam = font === 'latin' ? FONT_LAT : FONT_CJK;
    m.font = `800 ${size}px ${fam}`;
    const chars = Array.from(text); let total = 0; const ws = chars.map((ch) => { const ww = m.measureText(ch).width; total += ww + (ch === ' ' ? gap * .55 : gap); return ww; }); total -= gap;
    const W = Math.ceil(total + 44), H = Math.ceil(size * 1.28 + 30);
    const tmp = this._mk(W, H), tg = tmp.getContext('2d'); tg.font = `800 ${size}px ${fam}`; tg.fillStyle = '#fff'; tg.textBaseline = 'middle'; tg.textAlign = 'left';
    let x = 22;
    chars.forEach((ch, i) => { if (ch !== ' ') tg.fillText(ch, x, H * .5 + 2); x += ws[i] + (ch === ' ' ? gap * .55 : gap); });
    const data = tg.getImageData(0, 0, W, H).data;
    const c = this._mk(W, H), g = c.getContext('2d');
    const grad = g.createLinearGradient(0, 0, W, 0); grad.addColorStop(0, colorA); grad.addColorStop(.5, '#ffffff'); grad.addColorStop(1, colorB);
    g.fillStyle = colorA;
    for (let yy = 2; yy < H; yy += step) for (let xx = 2; xx < W; xx += step) {
      if (data[(yy * W + xx) * 4 + 3] > 86) {
        g.globalAlpha = .1; g.beginPath(); g.arc(xx, yy, radius * 2.25, 0, TAU); g.fill();
        g.globalAlpha = .96; g.fillStyle = grad; g.beginPath(); g.arc(xx + ((yy / step) % 2 ? step * .22 : -step * .12), yy, radius, 0, TAU); g.fill();
      }
    }
    return c;
  }

  _buildSprites() {
    const S = {};
    S.veilV = this._neon({ main: 'ヴェイル', sub: 'VEIL FREQUENCY · ヴェイル', color: '#5fe7ff', subColor: '#f0abfc', vertical: true, size: 68 });
    S.dotFreq = this._neon({ main: '电子频率', sub: '点阵 · DOT MATRIX · BPM 124', color: '#67e8f9', subColor: '#f5d0fe', vertical: true, size: 54 });
    S.echoBox = this._neon({ main: 'エコー', sub: 'ECHO 雨通 · 雨回声', color: '#ffb86b', subColor: '#ffe0b8', size: 52, font: 'cjk', pad: 15, bgAlpha: .9, subSize: 15 });
    S.echoSign = this._neon({ main: 'ECHO', sub: 'エコー · 雨回声 · エコー', color: '#6ee7ff', subColor: '#e7d8ff', size: 62, font: 'latin' });
    S.neonPlate = this._neon({ main: 'NEON', sub: 'ネオン · 点阵 · NEON BLEED', color: '#ff75d7', subColor: '#f3dcff', size: 72, font: 'latin' });
    S.silentSign = this._neon({ main: 'サイレント', sub: 'SILENT · 夜を引く', color: '#8fe9ff', subColor: '#ead9ff', size: 66, font: 'cjk', pad: 28, subSize: 20 });
    S.sparkSign = this._neon({ main: 'SPARK', sub: 'スパーク · 闪光 · 刹那', color: '#f0a8ff', subColor: '#dff6ff', size: 74, font: 'latin' });
    S.inBetween = this._neon({ main: 'IN-BETWEEN', sub: '注意 · 电光之间', color: '#b997ff', subColor: '#a4f3ff', size: 58, font: 'latin' });
    S.unseen = this._holo([{ text: 'UNSEEN', size: 74, color: '#9cecff', weight: 800, fam: FONT_LAT }, { text: '未视之光 · 未视', size: 38, color: '#f0abfc', weight: 600, fam: FONT_CJK, gap: 2 }]);
    S.unseenRing = this._holo([{ text: 'UNSEEN / 未视之光', size: 46, color: '#a4ecff', weight: 700, fam: FONT_MIX }, { text: '間 / IN-BETWEEN', size: 40, color: '#f0abfc', weight: 500, fam: FONT_MIX }], {});
    S.shadowSound = this._neon({ main: '影化为声', sub: 'SHADOW → SOUND · 影は音になる', color: '#64e8ff', subColor: '#e9d5ff', size: 76, font: 'cjk' });
    S.silenceSign = this._neon({ main: 'SILENCE', sub: '静寂 · 静寂', color: '#c5b4ff', subColor: '#bdf4ff', size: 64, font: 'latin' });
    S.ghostSign = this._neon({ main: 'ゴースト', sub: 'GHOST IN THE MAZE · 迷城幽灵 · 迷城', color: '#f18cff', subColor: '#b8f3ff', size: 78, font: 'cjk', subSize: 21 });
    S.ghostJp = this._neon({ main: '迷城幽灵', sub: 'ゴースト · GHOST IN THE MAZE', color: '#ff7cdd', subColor: '#bfefff', size: 72, font: 'cjk', vertical: true });
    S.hazeSign = this._neon({ main: 'HAZE', sub: '霧 · 迷雾之下 · ヘイズ', color: '#af9bff', subColor: '#d7f5ff', size: 68, font: 'latin' });
    S.rainTiny = this._neon({ main: 'RAIN', sub: 'レイン · 禁入', color: '#9cecff', subColor: '#f5d0fe', size: 44, backing: false, font: 'latin', subSize: 17, pad: 9 });
    S.dotPortal = this._neon({ main: 'LONDON UNDER', sub: 'アンダーグラウンド · 深渊副本', color: '#b899ff', subColor: '#a6f3ff', size: 58, font: 'latin', subSize: 21 });
    S.neonBleed = this._neon({ main: 'NEON BLEED', sub: 'ネオン · 点阵 · NEON BLEED', color: '#ff73d4', subColor: '#d8f6ff', size: 64, font: 'latin' });
    S.midnightCall = this._neon({ main: 'MIDNIGHT CALL', sub: '午夜应答 · ロンドン · ECHO', color: '#75ecff', subColor: '#f3dcff', size: 52, font: 'latin', subSize: 19 });
    S.nameless = this._holo([{ text: '名もなき色', size: 78, color: '#f0a8ff', weight: 800, fam: FONT_CJK }, { text: '无名之色', size: 62, color: '#9beaff', weight: 700, fam: FONT_CJK, gap: 2 }]);
    S.mistTide = this._neon({ main: 'MIST TIDE', sub: '霧の潮 · 迷雾之下', color: '#93c9ff', subColor: '#c9f4ff', size: 58, font: 'latin', subSize: 21 });
    S.lightEdge = this._neon({ main: '光と空間の端', sub: '光界 · 电光之间', color: '#c8b5ff', subColor: '#a4efff', size: 52, font: 'cjk', subSize: 22 });
    S.holdLine = this._neon({ main: 'HOLD THE LINE', sub: 'SPARK / スパーク / 刹那', color: '#f2d2ff', subColor: '#a5f0ff', size: 60, font: 'latin' });
    S.mazeSign = this._neon({ main: 'MAZE', sub: '迷宮 · 迷城幽灵 · ゴースト', color: '#f5a2ff', subColor: '#b9f3ff', size: 78, font: 'latin' });
    S.staticSign = this._neon({ main: 'STATIC', sub: 'スタティック · 静电注意 · 静电极', color: '#c8bcff', subColor: '#d8f5ff', size: 68, font: 'latin', subSize: 21 });
    S.strangeSign = this._neon({ main: '異 / STRANGE', sub: '静电注意 · 静电极 · スタティック', color: '#9cecff', subColor: '#e2d5ff', size: 52, font: 'cjk', subSize: 19 });
    S.airSign = this._holo([{ text: '空気 / AIR', size: 96, color: '#c5f3ff', weight: 700, fam: FONT_MIX }]);
    S.everywhere = this._holo([{ text: '何処でもなく', size: 46, color: '#d7c8ff', weight: 600, fam: FONT_CJK }, { text: 'EVERYWHERE & NOWHERE', size: 46, color: '#b4f0ff', weight: 500, fam: FONT_LAT, gap: 4 }, { text: '处处皆无', size: 54, color: '#f0b6ff', weight: 700, fam: FONT_CJK }], {});
    S.londonCue = this._crt('ロンドン / LONDON 03:00', 'V-124 · RAIN · 03:00 · 静電', '#67e8f9', 48);
    S.coldGlitch = this._crt('冷 / COLD', 'SPARK IN THE COLD · 火花', '#a5f3fc', 92);
    S.bpmSign = this._holo([{ text: 'BPM 124 / V-124', size: 30, color: '#bdf4ff', weight: 600, fam: FONT_MONO }, { text: 'LONDON NIGHT SERVICE · ロンドン', size: 17, color: '#d8c4ff', weight: 500, fam: FONT_MIX }], {});
    S.dotVeil = this._dotText('VEIL FREQUENCY', { colorA: '#8cecff', colorB: '#f0abfc', size: 104, font: 'latin' });
    S.dotVeilJp = this._dotText('ヴェイル・フリークエンシー', { colorA: '#f0abfc', colorB: '#9cecff', size: 98, font: 'cjk', gap: 7 });
    S.dotNeon = this._dotText('NEON ネオン', { colorA: '#ff86ea', colorB: '#78eaff', size: 100, font: 'cjk' });
    S.dotGhost = this._dotText('迷城幽灵', { colorA: '#f5d0fe', colorB: '#8cecff', size: 104, font: 'cjk' });
    return S;
  }

  _buildBus() {
    const W = 860, H = 360, c = this._mk(W, H), g = c.getContext('2d');
    let gr = g.createLinearGradient(0, 22, 0, 300); gr.addColorStop(0, '#c62038'); gr.addColorStop(.38, '#a4162e'); gr.addColorStop(.72, '#6f0f28'); gr.addColorStop(1, '#350916');
    this._rr(g, 24, 30, 776, 256, 34); g.fillStyle = gr; g.fill();
    g.strokeStyle = 'rgba(255,148,164,.35)'; g.lineWidth = 3; g.stroke();
    /* roof highlight */
    g.strokeStyle = 'rgba(255,197,208,.32)'; g.lineWidth = 2; g.beginPath(); g.moveTo(62, 49); g.lineTo(744, 42); g.stroke();
    /* black skirt */
    gr = g.createLinearGradient(0, 248, 0, 290); gr.addColorStop(0, '#120a18'); gr.addColorStop(1, '#05060d');
    this._rr(g, 28, 246, 768, 40, 12); g.fillStyle = gr; g.fill();
    /* upper deck windows */
    for (let i = 0; i < 6; i++) {
      const x = 74 + i * 111, y = 64, w = 86, h = 56;
      const wg = g.createLinearGradient(x, y, x, y + h);
      const cool = (i % 3 !== 1);
      wg.addColorStop(0, cool ? 'rgba(156,232,255,.78)' : 'rgba(255,211,143,.86)'); wg.addColorStop(.52, cool ? 'rgba(66,150,218,.56)' : 'rgba(230,150,90,.6)'); wg.addColorStop(1, 'rgba(11,18,42,.84)');
      this._rr(g, x, y, w, h, 8); g.fillStyle = wg; g.fill(); g.strokeStyle = 'rgba(11,8,22,.92)'; g.lineWidth = 5; g.stroke();
      g.strokeStyle = 'rgba(7,10,23,.8)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x + w * .5, y); g.lineTo(x + w * .5, y + h); g.stroke();
      if (i % 2 === 0) { g.fillStyle = 'rgba(8,11,26,.64)'; g.beginPath(); g.arc(x + w * .62, y + h * .62, 10, 0, TAU); g.fill(); g.fillRect(x + w * .62 - 14, y + h * .76, 28, 16); }
      g.fillStyle = 'rgba(255,255,255,.23)'; g.beginPath(); g.moveTo(x + 7, y + 8); g.lineTo(x + 24, y + 4); g.lineTo(x + 12, y + h - 8); g.lineTo(x + 6, y + h - 10); g.closePath(); g.fill();
    }
    /* LED destination blind */
    this._rr(g, 498, 37, 272, 45, 7); g.fillStyle = '#080912'; g.fill(); g.strokeStyle = '#f6b55e'; g.lineWidth = 1.8; g.shadowColor = '#ffb347'; g.shadowBlur = 15; g.stroke(); g.shadowBlur = 0;
    g.font = `800 27px ${FONT_CJK}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffd487'; g.shadowColor = '#ff9d3c'; g.shadowBlur = 10;
    g.fillText('V-124 ヴェイル行', 634, 61); g.shadowBlur = 0;
    /* lower windows + door */
    for (let i = 0; i < 6; i++) {
      if (i === 4) continue;
      const x = 74 + i * 111, y = 142, w = 86, h = 68;
      const wg = g.createLinearGradient(x, y, x, y + h); wg.addColorStop(0, i % 2 ? 'rgba(242,177,113,.7)' : 'rgba(109,178,250,.66)'); wg.addColorStop(1, 'rgba(9,13,34,.86)');
      this._rr(g, x, y, w, h, 7); g.fillStyle = wg; g.fill(); g.strokeStyle = 'rgba(10,8,20,.9)'; g.lineWidth = 5; g.stroke();
      g.strokeStyle = 'rgba(8,12,25,.75)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + w * .5, y); g.lineTo(x + w * .5, y + h); g.stroke();
    }
    /* door */
    this._rr(g, 526, 137, 88, 127, 8); g.fillStyle = 'rgba(7,11,28,.9)'; g.fill(); g.strokeStyle = '#e7445a'; g.lineWidth = 3; g.stroke();
    g.strokeStyle = 'rgba(130,228,255,.42)'; g.lineWidth = 2; g.strokeRect(540, 152, 27, 94); g.strokeRect(573, 152, 27, 94);
    g.fillStyle = 'rgba(255,188,108,.42)'; g.fillRect(532, 142, 76, 8);
    /* lower advertisement strip */
    this._rr(g, 68, 231, 320, 19, 4); g.fillStyle = 'rgba(7,9,21,.8)'; g.fill(); g.font = `600 12px ${FONT_MONO}`; g.textAlign = 'left'; g.fillStyle = '#a6f1ff'; this._spaced(g, 'VEIL FREQUENCY · LONDON TRANSPORT · 03:00', 80, 241, 1.9);
    /* wheels */
    for (const wx of [188, 646]) {
      g.fillStyle = '#050711'; g.beginPath(); g.arc(wx, 292, 46, 0, TAU); g.fill(); g.strokeStyle = 'rgba(153,170,217,.25)'; g.lineWidth = 3; g.stroke();
      const wg = g.createRadialGradient(wx - 10, 282, 2, wx, 292, 28); wg.addColorStop(0, '#8999c2'); wg.addColorStop(.45, '#263251'); wg.addColorStop(1, '#070a17'); g.fillStyle = wg; g.beginPath(); g.arc(wx, 292, 26, 0, TAU); g.fill();
      g.fillStyle = '#0b1021'; g.beginPath(); g.arc(wx, 292, 7, 0, TAU); g.fill();
    }
    /* front windshield/headlight */
    g.fillStyle = 'rgba(102,194,255,.35)'; g.beginPath(); g.moveTo(756, 94); g.lineTo(791, 108); g.lineTo(791, 159); g.lineTo(756, 143); g.closePath(); g.fill();
    const hg = g.createRadialGradient(781, 229, 0, 781, 229, 34); hg.addColorStop(0, 'rgba(255,248,211,1)'); hg.addColorStop(.35, 'rgba(255,219,145,.9)'); hg.addColorStop(1, 'rgba(255,160,80,0)'); g.fillStyle = hg; g.beginPath(); g.arc(781, 229, 34, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,75,102,.82)'; g.fillRect(25, 224, 9, 23);
    /* fleet number */
    g.font = `700 15px ${FONT_MONO}`; g.textAlign = 'left'; g.fillStyle = 'rgba(255,224,220,.72)'; g.fillText('V124 · LDN', 70, 40);
    return c;
  }

  _buildCab() {
    const W = 460, H = 275, c = this._mk(W, H), g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 28, 0, 220); gr.addColorStop(0, '#18203e'); gr.addColorStop(.36, '#0b0f22'); gr.addColorStop(1, '#040610');
    g.beginPath(); g.moveTo(32, 207); g.quadraticCurveTo(20, 166, 44, 139); g.quadraticCurveTo(58, 122, 94, 101); g.lineTo(131, 46); g.quadraticCurveTo(150, 27, 188, 27); g.lineTo(279, 34); g.quadraticCurveTo(320, 43, 350, 98); g.quadraticCurveTo(388, 107, 418, 137); g.quadraticCurveTo(442, 166, 424, 208); g.closePath(); g.fillStyle = gr; g.fill();
    g.strokeStyle = 'rgba(144,184,255,.32)'; g.lineWidth = 2.6; g.stroke();
    g.strokeStyle = 'rgba(190,159,255,.26)'; g.lineWidth = 2; g.beginPath(); g.moveTo(62, 129); g.quadraticCurveTo(160, 110, 330, 113); g.quadraticCurveTo(383, 125, 415, 150); g.stroke();
    /* windows */
    const win = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); const wg = g.createLinearGradient(0, 54, 0, 128); wg.addColorStop(0, 'rgba(108,196,252,.74)'); wg.addColorStop(.56, 'rgba(46,103,176,.56)'); wg.addColorStop(1, 'rgba(6,10,25,.9)'); g.fillStyle = wg; g.fill(); g.strokeStyle = 'rgba(5,8,20,.95)'; g.lineWidth = 5; g.stroke(); };
    win([[102, 108], [138, 55], [200, 55], [200, 119]]);
    win([[214, 55], [286, 58], [315, 104], [323, 119], [214, 119]]);
    g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.moveTo(120, 105); g.lineTo(144, 61); g.lineTo(166, 59); g.lineTo(135, 108); g.closePath(); g.fill();
    /* TAXI roof light */
    this._rr(g, 201, 10, 88, 26, 6); g.fillStyle = '#ffb630'; g.shadowColor = '#ff9f1c'; g.shadowBlur = 18; g.fill(); g.shadowBlur = 0;
    g.font = `800 15px ${FONT_MONO}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#241203'; g.fillText('TAXI', 245, 23.5);
    /* wheels */
    for (const wx of [126, 346]) {
      g.fillStyle = '#040610'; g.beginPath(); g.arc(wx, 219, 38, 0, TAU); g.fill(); g.strokeStyle = 'rgba(141,163,213,.25)'; g.lineWidth = 2.5; g.stroke();
      const wg = g.createRadialGradient(wx - 8, 211, 2, wx, 219, 23); wg.addColorStop(0, '#93a6d5'); wg.addColorStop(.5, '#273352'); wg.addColorStop(1, '#070a17'); g.fillStyle = wg; g.beginPath(); g.arc(wx, 219, 22, 0, TAU); g.fill();
      g.fillStyle = '#07101c'; g.beginPath(); g.arc(wx, 219, 6, 0, TAU); g.fill();
    }
    /* headlight, grille, tail light, door line */
    const hg = g.createRadialGradient(419, 173, 0, 419, 173, 30); hg.addColorStop(0, 'rgba(255,247,211,1)'); hg.addColorStop(.35, 'rgba(255,220,142,.9)'); hg.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = hg; g.beginPath(); g.arc(419, 173, 30, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,94,113,.86)'; g.fillRect(34, 164, 8, 20);
    g.strokeStyle = 'rgba(7,10,22,.85)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(207, 122); g.lineTo(207, 207); g.stroke();
    g.fillStyle = 'rgba(156,236,255,.62)'; g.fillRect(397, 193, 25, 6); g.fillStyle = '#070a16'; g.fillRect(393, 202, 40, 10);
    g.font = `700 12px ${FONT_MONO}`; g.fillStyle = 'rgba(255,224,187,.7)'; g.textAlign = 'left'; g.fillText('TFL · LDN CAB', 50, 46);
    return c;
  }

  _buildCues() {
    const HOLO = new Set(['unseen', 'unseenRing', 'nameless', 'airSign', 'everywhere', 'holdLine', 'sparkSign', 'lightEdge', 'bpmSign', 'inBetween']);
    const O = (key, x, y, t0, t1, scale, extra = {}) => Object.assign({ key, x, y, t0, t1, scale, blend: HOLO.has(key) ? 'screen' : 'source-over', refl: false, flick: 0.07, seed: key.length * 3.7 + x * 17, fade: .45, hideMobile: false, glitch: false, rot: 0, alpha: 1, flipY: false }, extra);
    return [
      /* 0:11–0:18 · cover reveal */
      O('veilV', 0.895, 0.36, 12.6, 18.5, 0.72, { refl: false, seed: 2 }),
      O('dotFreq', 0.075, 0.35, 12.9, 18.6, 0.66, { seed: 5, flick: .05 }),
      O('bpmSign', 0.875, 0.72, 13.6, 17.8, 0.5, { hideMobile: true, flick: .02 }),
      /* 0:18–0:26 · vehicles, echo, neon brick */
      O('echoSign', 0.17, 0.405, 18.3, 25.8, 0.64, { refl: true, seed: 8, rot: -0.035 }),
      O('neonPlate', 0.115, 0.565, 19.2, 26.2, 0.56, { refl: true, seed: 9, rot: 0.02, hideMobile: true }),
      /* 0:26–0:34 · bend the air */
      O('bpmSign', 0.89, 0.71, 27.0, 33.5, 0.46, { hideMobile: true, flick: .02 }),
      /* 0:42–0:50 · between worlds */
      O('sparkSign', 0.185, 0.34, 42.4, 50.3, 0.72, { seed: 12, refl: false }),
      O('inBetween', 0.225, 0.76, 43.2, 50.3, 0.68, { seed: 14, flick: .04, glitch: true }),
      /* 0:58–1:06 · tunnel / unseen */
      O('unseen', 0.14, 0.275, 62.3, 66.4, 0.62, { blend: 'screen', seed: 16, hideMobile: true }),
      /* 1:06–1:14 · shadows / silence */
      O('shadowSound', 0.215, 0.355, 66.65, 70.85, 0.74, { seed: 18, glitch: true }),
      O('silenceSign', 0.80, 0.31, 70.85, 75.05, 0.64, { seed: 19, refl: false, glitch: true }),
      /* 1:14–1:22 · haze / ghost */
      O('hazeSign', 0.185, 0.345, 75.05, 79.05, 0.66, { seed: 21, refl: true }),
      O('ghostSign', 0.20, 0.335, 79.05, 83.25, 0.63, { seed: 23, glitch: true }),
      /* 1:22–1:28 · ad-lib ring */
      O('unseenRing', 0.50, 0.145, 83.6, 87.9, 0.58, { seed: 25, hideMobile: true, fade: .6 }),
      O('inBetween', 0.26, 0.71, 84.2, 87.9, 0.46, { seed: 26, fade: .6 }),
      /* 1:28–1:36 · neon bleed / roundel */
      O('neonBleed', 0.205, 0.33, 88.25, 95.8, 0.67, { seed: 28, refl: true }),
      /* 1:36–1:44 · nameless color */
      O('nameless', 0.175, 0.40, 96.5, 103.6, 0.8, { seed: 30, glitch: false }),
      O('neonPlate', 0.835, 0.63, 97.3, 103.3, 0.43, { seed: 31, hideMobile: true, fade: .5 }),
      /* 1:44–1:52 · mist tide / light edge */
      O('mistTide', 0.16, 0.60, 104.3, 111.6, 0.58, { seed: 33, refl: false }),
      O('lightEdge', 0.79, 0.275, 105.3, 111.8, 0.55, { seed: 34, glitch: true, hideMobile: true }),
      /* 1:52–2:08 · pre-chorus 2 */
      O('sparkSign', 0.18, 0.335, 112.25, 121.5, 0.68, { seed: 36 }),
      O('holdLine', 0.80, 0.225, 114.2, 126.7, 0.64, { seed: 37, glitch: true, hideMobile: true }),
      O('dotFreq', 0.89, 0.575, 117.0, 126.5, 0.5, { seed: 38, hideMobile: true, alpha: .82 }),
      /* 2:08–2:38 · chorus 2 */
      O('veilV', 0.875, 0.39, 128.25, 155.6, 1.22, { seed: 40, flick: .05 }),
      O('mazeSign', 0.175, 0.345, 136.65, 140.85, 0.7, { seed: 42, glitch: true }),
      O('hazeSign', 0.18, 0.335, 145.05, 149.05, 0.62, { seed: 43 }),
      O('ghostJp', 0.125, 0.45, 149.05, 156.7, 0.74, { seed: 44, glitch: true, hideMobile: true }),
      O('dotGhost', 0.80, 0.64, 149.2, 155.2, 0.55, { seed: 45, blend: 'lighter', hideMobile: true, alpha: .85 }),
      /* 2:38–2:52 · bridge */
      O('staticSign', 0.20, 0.355, 159.4, 165.7, 0.68, { seed: 47, glitch: true }),
      O('strangeSign', 0.795, 0.575, 161.6, 165.9, 0.61, { seed: 48, glitch: true }),
      O('airSign', 0.23, 0.38, 166.65, 171.7, 0.82, { seed: 49, fade: .7 }),
      O('everywhere', 0.76, 0.305, 167.6, 171.65, 0.55, { seed: 50, fade: .7 }),
      /* 2:52–3:00 · outro afterworld */
      O('veilV', 0.885, 0.39, 173.3, 176.35, 0.62, { seed: 52, alpha: .72, flick: .12 }),
      O('neonPlate', 0.13, 0.41, 173.7, 176.0, 0.45, { seed: 53, alpha: .6, hideMobile: true, refl: true })
    ];
  }

  /* ───────────────────────────────────────────────────────────
     Blitting helpers
     ─────────────────────────────────────────────────────────── */
  _blit(img, cx, cy, scale, alpha, o = {}) {
    if (alpha <= 0.003) return;
    const c = this.ctx, w = img.width * scale, h = img.height * scale;
    c.save(); c.globalCompositeOperation = o.blend || 'source-over'; c.globalAlpha = Math.min(1, alpha);
    c.translate(cx + (o.dx || 0), cy + (o.dy || 0)); c.rotate(o.rot || 0);
    c.scale((o.flipX ? -1 : 1) * (o.sx || 1), (o.flipY ? -1 : 1) * (o.sy || 1));
    c.drawImage(img, -w * .5, -h * .5, w, h); c.restore();
  }
  _blitReflection(img, cx, cy, scale, alpha, o = {}) {
    if (alpha <= 0.003) return;
    const c = this.ctx, w = img.width * scale, h = img.height * scale;
    if (o.clipRect) { c.save(); c.beginPath(); c.rect(o.clipRect[0], o.clipRect[1], o.clipRect[2], o.clipRect[3]); c.clip(); }
    c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = Math.min(1, alpha);
    const slices = 9, sh = h / slices;
    for (let i = 0; i < slices; i++) {
      const wob = Math.sin(i * 1.4 + (o.t || 0) * 1.9 + (o.seed || 0)) * h * .035 * (i / slices + .2);
      c.save(); c.translate(cx + wob, cy); c.scale(1, -0.58); c.translate(0, h * .5);
      c.drawImage(img, 0, i * (img.height / slices), img.width, img.height / slices + .5, -w * .5, -h + i * sh, w, sh + 1.2);
      c.restore();
    }
    c.restore(); if (o.clipRect) c.restore();
  }
  _flick(t, seed, rate = 13, thresh = .08) {
    if (thresh <= 0) return 1;
    const k = Math.floor(t * rate + seed * 13.7), h = this._h(k, seed + 1.3);
    return h < thresh ? (0.2 + 0.45 * h / thresh) : (0.97 + .03 * Math.sin(t * 53 + seed));
  }
  _drawCueSprite(img, x, y, scale, alpha, o = {}) {
    const c = this.ctx; if (alpha <= .003) return;
    /* faint plate/neon bloom underlay */
    if (o.bloom !== false) { c.save(); c.globalCompositeOperation = 'screen'; this._blit(img, x, y, scale * 1.025, alpha * (o.bloomAlpha == null ? .33 : o.bloomAlpha), { blend: 'screen', rot: o.rot }); c.restore(); }
    this._blit(img, x, y, scale, alpha, { blend: o.blend || 'source-over', rot: o.rot });
    if (o.glitch) {
      for (let pass = 0; pass < 2; pass++) {
        const off = (pass ? 1 : -1) * Math.max(1.1, scale * 2.2);
        c.save(); c.globalCompositeOperation = 'screen'; this._blit(img, x + off, y + (pass ? .7 : 0), scale, alpha * .32, { blend: 'screen', rot: o.rot }); c.restore();
      }
    }
    /* CRT cut-out strips when the world is glitching */
    const gl = o.glitchAmt || 0;
    if (gl > .22 && !o._skipStrips) {
      const w = img.width * scale, h = img.height * scale; const tick = Math.floor(o.t * 15 + (o.seed || 0));
      c.save(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = Math.min(1, alpha * gl * 1.1);
      for (let k = 0; k < 3; k++) {
        if (this._h(tick + k, (o.seed || 0) + 4) < .48) continue;
        const sy = (this._h(tick + k, 8) * .78 + .05) * img.height, sh = (.045 + .09 * this._h(tick + k, 9)) * img.height, dx = (this._h(tick + k, 10) - .5) * w * .24;
        c.drawImage(img, 0, sy, img.width, sh, x - w * .5 + dx, y - h * .5 + sy * scale, w, sh * scale);
      }
      c.restore();
    }
  }

  _drawCues(s) {
    const t = s.t, W = this.W, H = this.H, u = this._unit(), c = this.ctx, gl = s.glitch || 0;
    for (let i = 0; i < this.cues.length; i++) {
      const q = this.cues[i];
      const alpha0 = band(t, q.t0, q.t0 + q.fade, q.t1 - q.fade, q.t1) * q.alpha;
      if (alpha0 <= .003) continue;
      if (q.hideMobile && W < 720) continue;
      const img = this.sp[q.key]; if (!img) continue;
      const sc = q.scale * u * (W < 900 ? 1.06 : 1);
      const fl = 1 - q.flick + q.flick * this._flick(t, q.seed, 12, .26);
      const jx = (Math.sin(t * 73.0 + q.seed * 9.1) * .8 + Math.sin(t * 31.7 + q.seed) * .5) * u * (q.glitch ? (1.2 + gl * 8) : .25);
      const jy = Math.sin(t * 47.0 + q.seed * 3.1) * u * .35;
      const x = q.x * W + jx, y = q.y * H + jy, rot = (q.rot || 0) + Math.sin(t * .37 + q.seed) * .007;
      if (q.refl) {
        const rcy = y + img.height * sc * .5 + 18 * u;
        this._blitReflection(img, x, rcy, sc, alpha0 * fl * .24, { t, seed: q.seed });
      }
      this._drawCueSprite(img, x, y, sc, alpha0 * fl, { blend: q.blend, rot, glitch: q.glitch, glitchAmt: gl, t, seed: q.seed });
    }
  }

  /* ───────────────────────────────────────────────────────────
     Per-frame environment compositing
     ─────────────────────────────────────────────────────────── */
  render(s, view) {
    const c = this.ctx, W = this.W, H = this.H, t = s.t;
    this.quality = view.quality == null ? 1 : view.quality;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    c.clearRect(0, 0, W, H);
    if (t < 5.0) { this._drawOpeningText(s); return; }
    if (t < 11.7) { this._drawPuddle(s); return; }

    this._drawLensGlass(s);
    this._drawVehicles(s);
    this._drawHalftonePeel(s);
    this._drawPavementPortal(s);
    this._drawCircuitMoss(s);
    this._drawTubeSonar(s);
    this._drawTideAndEye(s);
    this._drawGears(s);
    this._drawCues(s);
    this._drawTunnelType(s);
    this._drawColdSpark(s);
    this._drawCreatures(s);
    this._drawXray(s);
    this._drawFloatDrops(s);
    this._drawSphere(s);
    this._drawShockwave(s);
    this._drawWings(s);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  }

  /* ── 0:00–0:05 · glitched London cue in the black ────────── */
  _drawOpeningText(s) {
    const t = s.t, W = this.W, H = this.H, c = this.ctx, u = this._unit();
    const alpha = band(t, 1.85, 2.35, 4.48, 4.98);
    if (alpha <= .002) return;
    const img = this.sp.londonCue, sc = .86 * u;
    const tick = Math.floor(t * 14), g = .55 + .45 * (1 - band(t, 2.3, 2.7, 3.7, 4.1));
    this._drawCueSprite(img, W * .5 + Math.sin(t * 47) * 5 * u, H * .455, sc, alpha * .88, { blend: 'screen', glitch: true, glitchAmt: .9, glitch: true, t, seed: 3.1 });
    if (Math.sin(t * 6.1) > .1) {
      const sub = this.sp.bpmSign, sc2 = .42 * u;
      this._drawCueSprite(sub, W * .5, H * .545, sc2, alpha * .6, { blend: 'screen', bloom: false, t, seed: 8 });
    }
  }

  /* ── 0:05–0:11 · macro puddle, phone box, ヴェイル ────────── */
  _drawPuddle(s) {
    const t = s.t, W = this.W, H = this.H, c = this.ctx;
    const a = smooth(4.92, 5.3, t) * (1 - smooth(10.15, 11.55, t));
    if (a <= .003) return;
    const zoom = lerp(1.0, 1.24, smooth(9.55, 11.4, t));
    const cx = .54 * W, cy = .635 * H;
    c.save(); c.globalAlpha = a; c.translate(cx, cy); c.scale(zoom, zoom); c.translate(-cx, -cy);
    c.drawImage(this.plate, 0, 0, W, H);
    const u = this._unit();
    /* phone-box lightbox label, repeated as a wet reflection below the waterline */
    const ex = .196 * W, ey = .238 * H, es = Math.min(1.05, (W * .105) / this.sp.echoBox.width);
    const fl = this._flick(t, 6.21, 11, .15);
    this._drawCueSprite(this.sp.echoBox, ex, ey, es, .96 * fl, { bloomAlpha: .55, t, seed: 6 });
    this._blitReflection(this.sp.echoBox, ex, .505 * H, es, .26 * fl, { t, seed: 7 });
    /* huge vertical ヴェイル on the right wall + long wobbling reflection */
    const vimg = this.sp.veilV, vs = Math.min(1.02, (H * .30) / vimg.height);
    const vx = .865 * W, vy = .315 * H, vf = this._flick(t, 2.37, 9.3, .12);
    this._drawCueSprite(vimg, vx, vy, vs, .96 * vf, { bloomAlpha: .5, t, seed: 9 });
    this._blitReflection(vimg, vx, .565 * H, vs, .32 * vf, { t, seed: 10 });
    this._blitReflection(vimg, vx - 10 * u, .59 * H, vs * 1.06, .13 * vf, { t, seed: 12 });
    /* tiny companion marks */
    const bimg = this.sp.bpmSign, bs = .42 * u;
    this._drawCueSprite(bimg, .47 * W, .335 * H, bs, .5 * smooth(5.8, 7.2, t), { blend: 'screen', bloom: false, t, seed: 3 });
    c.restore();
  }


  /* ── 0:26–0:34 · storefront glass and サイレント sign ─────── */
  _drawLensGlass(s) {
    const a = band(s.t, 25.9, 26.7, 33.6, 34.5); if (a < .006) return;
    const c = this.ctx, W = this.W, H = this.H, t = s.t, u = this._unit();
    const x = 0.032 * W, y = 0.285 * H, w = 0.245 * W, h = 0.375 * H;
    c.save(); c.globalAlpha = a;
    this._rr(c, x, y, w, h, 13); const gg = c.createLinearGradient(x, y, x + w, y + h);
    gg.addColorStop(0, 'rgba(8,15,37,.42)'); gg.addColorStop(.52, 'rgba(16,12,42,.28)'); gg.addColorStop(1, 'rgba(6,12,28,.5)');
    c.fillStyle = gg; c.fill();
    c.save(); this._rr(c, x, y, w, h, 13); c.clip();
    /* wet bokeh and reflections inside the glass */
    for (let i = 0; i < 9; i++) {
      const px = x + this._h(i, 1) * w, py = y + (.12 + .74 * this._h(i, 2)) * h, rr = (16 + this._h(i, 3) * 48) * u;
      const rg = c.createRadialGradient(px, py, 0, px, py, rr); rg.addColorStop(0, i % 2 ? 'rgba(98,223,255,.2)' : 'rgba(255,135,223,.2)'); rg.addColorStop(1, 'rgba(80,50,180,0)');
      c.fillStyle = rg; c.fillRect(px - rr, py - rr, rr * 2, rr * 2);
    }
    c.fillStyle = 'rgba(140,232,255,.075)'; c.beginPath(); c.moveTo(x + w * .56, y); c.lineTo(x + w * .78, y); c.lineTo(x + w * .34, y + h); c.lineTo(x + w * .12, y + h); c.closePath(); c.fill();
    c.fillStyle = 'rgba(140,232,255,.04)'; c.beginPath(); c.moveTo(x + w * .84, y); c.lineTo(x + w * .9, y); c.lineTo(x + w * .46, y + h); c.lineTo(x + w * .4, y + h); c.closePath(); c.fill();
    /* sign inside glass */
    const img = this.sp.silentSign, sc = Math.min((w * .88) / img.width, (h * .68) / img.height);
    c.globalAlpha = a; this._drawCueSprite(img, x + w * .5, y + h * .47, sc, .98 * this._flick(t, 4.4, 10, .1), { bloomAlpha: .34, t, seed: 10 });
    /* delayed drool reflection of the sign */
    c.globalAlpha = 1; this._blitReflection(img, x + w * .5, y + h * .84, sc, .24, { t, seed: 4 });
    /* condensation beads */
    for (let i = 0; i < 26; i++) {
      const px = x + 10 + this._h(i, 5) * (w - 20), py = y + h * .12 + this._h(i, 6) * h * .8, rr = (1.5 + this._h(i, 7) * 3.2) * u + 1;
      c.fillStyle = 'rgba(180,236,255,.24)'; c.beginPath(); c.ellipse(px, py, rr, rr * 1.7, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(px - rr * .25, py - rr * .6, 1.1, 0, TAU); c.fill();
    }
    c.restore();
    c.save(); c.shadowColor = '#58e6ff'; c.shadowBlur = 19; c.strokeStyle = 'rgba(133,231,255,.6)'; c.lineWidth = 2.4 * u; this._rr(c, x, y, w, h, 13); c.stroke(); c.restore();
    c.strokeStyle = 'rgba(191,161,255,.45)'; c.lineWidth = 1.2 * u; c.beginPath(); c.moveTo(x + .02 * w, y + .035 * h); c.lineTo(x + .98 * w, y + .035 * h); c.stroke();
    c.font = `600 ${Math.max(8, Math.round(11 * u))}px ${FONT_MONO}`; c.textAlign = 'center'; c.fillStyle = 'rgba(187,238,255,.68)';
    this._spaced(c, 'GLASS / 硝子 / 夜を引く', x + w * .5, y + .02 * h + 3, 2.6 * u);
    c.restore();
  }

  /* ── 0:18–0:27 · bus, cab, light trails dissolving to data smoke ─ */
  _vehicleTrail(xFront, yFront, dir, w, h, alpha, t, seed) {
    const c = this.ctx, u = this._unit();
    if (alpha <= .004) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    /* forward headlamp cone */
    const beam = c.createLinearGradient(xFront, yFront, xFront + dir * w * .58, yFront - h * .06);
    beam.addColorStop(0, `rgba(255,232,180,${.42 * alpha})`); beam.addColorStop(.4, `rgba(255,188,105,${.17 * alpha})`); beam.addColorStop(1, 'rgba(255,160,90,0)');
    c.fillStyle = beam; c.beginPath(); c.moveTo(xFront - dir * 8 * u, yFront - h * .09); c.lineTo(xFront + dir * w * .58, yFront - h * .31); c.lineTo(xFront + dir * w * .58, yFront + h * .19); c.lineTo(xFront - dir * 8 * u, yFront + h * .07); c.closePath(); c.fill();
    /* trailing ribbons */
    const tl = w * (1.05 + .25 * Math.sin(t * .7 + seed));
    for (let i = 0; i < 4; i++) {
      const yy = yFront + (i - 1.5) * h * .055, lw = (2.2 + i * .8) * u;
      const lg = c.createLinearGradient(xFront, 0, xFront - dir * tl, 0);
      const warm = i < 2 ? '255,225,165' : '112,228,255';
      lg.addColorStop(0, `rgba(${warm},${.52 * alpha})`); lg.addColorStop(.32, `rgba(${warm},${.2 * alpha})`); lg.addColorStop(1, `rgba(${warm},0)`);
      c.strokeStyle = lg; c.lineWidth = lw; c.lineCap = 'round'; c.globalAlpha = 1;
      c.beginPath(); c.moveTo(xFront, yy); c.lineTo(xFront - dir * tl, yy + Math.sin(t * 2 + i) * 4 * u); c.stroke();
    }
    const hg = c.createRadialGradient(xFront, yFront, 0, xFront, yFront, h * .28);
    hg.addColorStop(0, `rgba(255,246,210,${.95 * alpha})`); hg.addColorStop(.22, `rgba(255,211,134,${.55 * alpha})`); hg.addColorStop(1, 'rgba(255,160,90,0)');
    c.fillStyle = hg; c.beginPath(); c.arc(xFront, yFront, h * .3, 0, TAU); c.fill();
    /* pixels of light smoke curling up from the trail */
    const n = Math.round(38 * (0.7 + .3 * this.quality));
    for (let i = 0; i < n; i++) {
      const s1 = this._h(i, seed + 1), s2 = this._h(i, seed + 2), s3 = this._h(i, seed + 3), life = fract(t * (.26 + s3 * .25) + s1 * 1.4 + seed * .17);
      const px = xFront - dir * (s2 * w * .96 * life + w * .06), py = yFront + (s1 - .5) * h * .15 - life * h * .52 + Math.sin(life * 9 + i) * h * .035;
      const col = ['#a855f7', '#d946ef', '#22d3ee', '#8b5cf6', '#f5d0fe', '#ec4899'][Math.floor(s3 * 6)];
      c.globalAlpha = clamp(alpha * Math.pow(1 - life, 1.25) * (.38 + .5 * s3), 0, 1);
      c.fillStyle = col; const ss = (2.2 + s3 * 5.8) * u * (1 - .35 * life); c.fillRect(px, py, ss, ss);
      if (i % 3 === 0) this._dot(this.paletteSprites[Math.floor((.2 + .7 * s1) * (this.paletteSprites.length - 1))], px, py, ss * 3.4, alpha * Math.pow(1 - life, 1.8) * .42);
    }
    c.restore();
  }

  _drawVehicles(s) {
    const t = s.t, W = this.W, H = this.H, c = this.ctx, u = this._unit();
    if (t < 17.8 || t > 27.2) return;
    /* cab (foreground lane) */
    const cabIn = smoother(20.75, 21.55, t), cabA = cabIn * (1 - smooth(26.15, 27.0, t));
    if (cabA > .004) {
      const cw = this.cab.width * u * .69, chh = this.cab.height * u * .69;
      const cx = lerp(-W * .12, W * .585, smoother(20.75, 26.95, t)), cy = H * .833 + Math.sin(t * 5.6) * 1.2 * u;
      this._vehicleTrail(cx + cw * .405, cy - chh * .02, 1, cw, chh, cabA, t, 23);
      c.save(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = clamp(cabA, 0, 1); c.translate(cx, cy); c.rotate(-.006 + Math.sin(t * 9.3) * .002); c.drawImage(this.cab, -cw * .5, -chh * .5, cw, chh); c.restore();
    }
    /* double-decker bus (mid lane) */
    const busIn = smoother(18.0, 18.25, t), busDissolve = smooth(24.25, 26.15, t), busA = 1 - busDissolve;
    if (busA > .004) {
      const bw = this.bus.width * u * .88, bh = this.bus.height * u * .88;
      const cx = lerp(-W * .13, W * .62, smoother(18.0, 24.35, t)), cy = H * .755 + Math.sin(t * 5.1) * 1.3 * u;
      this._vehicleTrail(cx + bw * .42, cy - bh * .01, 1, bw, bh, busA * busIn, t, 11);
      c.save(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = clamp(busA * busIn, 0, 1); c.translate(cx, cy); c.rotate(-.004 + Math.sin(t * 8.7) * .002); c.drawImage(this.bus, -bw * .5, -bh * .5, bw, bh); c.restore();
      if (busDissolve > .01) {
        c.save(); c.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 82; i++) {
          const sx = this._h(i, 41), sy = this._h(i, 42), life = fract(t * (.45 + .35 * sx) + sy * 1.6);
          const px = cx + (sx - .5) * bw + Math.sin(life * 7 + i) * 26 * u, py = cy + (sy - .5) * bh - life * bh * .8;
          const ss = (2.5 + this._h(i, 43) * 7) * u * (1 - .3 * life);
          c.globalAlpha = clamp(busDissolve * Math.pow(1 - life, 1.1) * (.3 + .5 * sy), 0, 1);
          c.fillStyle = ['#d946ef', '#a855f7', '#22d3ee', '#f5d0fe', '#8b5cf6', '#ffffff'][i % 6]; c.fillRect(px, py, ss, ss);
        }
        c.restore();
      }
    }
  }

  /* ── 0:19–0:27 · halftone brick peeling to reveal NEON / ネオン ─ */
  _drawHalftonePeel(s) {
    const t = s.t, W = this.W, H = this.H, c = this.ctx, u = this._unit();
    const a = band(t, 18.7, 19.6, 25.2, 26.85); if (a < .008) return;
    const x = .018 * W, y = .255 * H, w = .292 * W, h = .34 * H, prog = smooth(19.0, 23.2, t) * (1 - .55 * smooth(24.5, 26.5, t));
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    const gxN = 37, gyN = 25, dx = w / gxN, dy = h / gyN;
    for (let gy = 0; gy < gyN; gy++) for (let gx = 0; gx < gxN; gx++) {
      const n = this._h(gx + gy * 47, 3), nx = (gx + .5) / gxN, ny = (gy + .5) / gyN;
      const ef = smooth(0, .17, nx) * smooth(0, .17, 1 - nx) * smooth(0, .15, ny) * smooth(0, .15, 1 - ny);
      const edge = .34 + .9 * (1 - ef);
      const th = prog * 1.62 - edge + (n - .5) * .36 + (this._h(gx * 3 + gy, 11) - .5) * .14; if (th < .06) continue;
      const px = x + (gx + .5) * dx, py = y + (gy + .5) * dy, rad = Math.min(dx, dy) * (.14 + .4 * this._h(gx * 3 + gy, 7)) * clamp(th * 1.55, 0, 1.15);
      const col = (gx + gy) % 5 === 0 ? '#f0a6ff' : ((gx + gy) % 3 === 0 ? '#62e8ff' : '#bda4ff');
      c.globalAlpha = a * clamp(th, 0, 1) * (.10 + .34 * this._h(gx + gy * 11, 9)); c.fillStyle = col;
      c.beginPath(); c.arc(px, py, rad, 0, TAU); c.fill();
      if ((gx + gy * 3) % 17 === 0) { c.globalAlpha = a * .25 * th; c.fillRect(px - rad * 1.6, py - .6, rad * 3.2, 1.2); }
    }
    /* soft glow on the revealed wall */
    const gl = c.createRadialGradient(x + w * .48, y + h * .42, 0, x + w * .48, y + h * .42, w * .55);
    gl.addColorStop(0, `rgba(162,104,255,${.16 * prog * a})`); gl.addColorStop(.6, `rgba(84,70,196,${.06 * prog * a})`); gl.addColorStop(1, 'rgba(20,20,60,0)');
    c.fillStyle = gl; c.fillRect(x, y, w, h);
    c.restore();
    const img = this.sp.dotNeon, sc = Math.min((w * .92) / img.width, (h * .74) / img.height);
    const fl = .78 + .22 * this._flick(t, 5.8, 11, .2);
    this._drawCueSprite(img, x + w * .48, y + h * .42, sc, a * prog * .94 * fl, { blend: 'lighter', bloomAlpha: .26, t, seed: 5 });
    /* brick texture cracks across the dot text */
    c.save(); c.globalCompositeOperation = 'source-over'; c.strokeStyle = `rgba(7,10,25,${.26 * a})`; c.lineWidth = 1.2 * u;
    for (let i = 0; i < 7; i++) { const yy = y + h * (.12 + i * .125); c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy + Math.sin(i * 4.1) * 8); c.stroke(); }
    c.restore();
  }

  /* ── London Underground-style roundel used in portal & sonar ─ */
  _roundel(cx, cy, R, ringRot, alpha, barText, colorA = '#ff3d5a', colorB = '#2767ed', sonar = false) {
    if (alpha <= .004) return;
    const c = this.ctx, u = this._unit();
    c.save(); c.translate(cx, cy); c.globalAlpha = clamp(alpha, 0, 1);
    /* outer glow ring */
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = '#ff4660'; c.shadowColor = '#ff3355'; c.shadowBlur = R * .5; c.lineWidth = R * .22; c.beginPath(); c.arc(0, 0, R * .72, 0, TAU); c.stroke(); c.restore();
    /* red ring with rotating dashed overlay */
    c.strokeStyle = colorA; c.lineWidth = R * .21; c.beginPath(); c.arc(0, 0, R * .72, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(255,235,238,.55)'; c.lineWidth = R * .035; c.beginPath(); c.arc(0, 0, R * .805, 0, TAU); c.stroke();
    if (sonar) {
      c.save(); c.rotate(ringRot); c.strokeStyle = '#7deeff'; c.lineWidth = R * .075; c.setLineDash([R * .26, R * .2]); c.shadowColor = '#22d3ee'; c.shadowBlur = R * .25;
      c.beginPath(); c.arc(0, 0, R * .93, 0, TAU); c.stroke(); c.restore(); c.setLineDash([]);
    }
    /* blue bar & wordmark */
    const bw = R * 1.05, bh = R * .31;
    c.save(); c.shadowColor = colorB; c.shadowBlur = R * .28; this._rr(c, -bw, -bh, bw * 2, bh * 2, R * .1); c.fillStyle = colorB; c.fill(); c.restore();
    const bg = c.createLinearGradient(0, -bh, 0, bh); bg.addColorStop(0, 'rgba(255,255,255,.2)'); bg.addColorStop(.4, 'rgba(255,255,255,0)'); bg.addColorStop(1, 'rgba(0,0,25,.3)');
    this._rr(c, -bw, -bh, bw * 2, bh * 2, R * .1); c.fillStyle = bg; c.fill();
    c.font = `800 ${Math.max(7, Math.round(R * (barText.length > 10 ? .215 : .28)))}px ${FONT_MIX}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffffff'; c.shadowColor = '#b7d8ff'; c.shadowBlur = R * .08; c.fillText(barText, 0, 1.2); c.shadowBlur = 0;
    c.restore();
  }

  /* ── 0:34–0:42 · pavement portal descending into LONDON UNDER ─ */
  _drawPavementPortal(s) {
    const t = s.t, W = this.W, H = this.H, c = this.ctx, u = this._unit();
    const a = band(t, 34.0, 35.15, 41.35, 42.45); if (a < .008) return;
    const cx = .315 * W, cy = .79 * H, rx = .255 * W, ry = .115 * H, age = t - 34.4;
    const glow = c.createRadialGradient(cx, cy, rx * .1, cx, cy, rx * 1.25);
    glow.addColorStop(0, `rgba(115,84,255,${.26 * a})`); glow.addColorStop(.55, `rgba(44,100,220,${.13 * a})`); glow.addColorStop(1, 'rgba(10,12,40,0)');
    c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = glow; c.save(); c.translate(cx, cy); c.scale(1, .5); c.translate(-cx, -cy); c.fillRect(cx - rx * 1.3, cy - rx * 1.3, rx * 2.6, rx * 2.6); c.restore(); c.restore();
    /* portal dark basin */
    c.save(); c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, TAU); c.clip();
    const bg = c.createLinearGradient(0, cy - ry, 0, cy + ry); bg.addColorStop(0, 'rgba(2,5,17,.96)'); bg.addColorStop(.45, 'rgba(11,12,38,.9)'); bg.addColorStop(1, 'rgba(2,4,12,.97)'); c.fillStyle = bg; c.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
    /* upside-down tiny London through the asphalt */
    c.save(); c.translate(cx, cy + ry * .07); c.scale(1, -.56); c.globalAlpha = a * .58; c.globalCompositeOperation = 'screen';
    const sw = this.bgCanvas.width, sh = this.bgCanvas.height, k = Math.max((rx * 1.85) / sw, (ry * 2.5) / sh);
    c.drawImage(this.bgCanvas, 0, sh * .13, sw, sh * .74, -rx * .94, -ry * 1.15, rx * 1.88, ry * 2.32);
    c.restore();
    const haze = c.createLinearGradient(0, cy - ry, 0, cy + ry); haze.addColorStop(0, `rgba(90,56,210,${.22 * a})`); haze.addColorStop(.5, `rgba(18,55,140,${.08 * a})`); haze.addColorStop(1, `rgba(40,25,110,${.28 * a})`);
    c.fillStyle = haze; c.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
    /* perspective dot lattice */
    c.globalCompositeOperation = 'lighter';
    for (let row = 0; row < 9; row++) {
      const v = row / 8, ry2 = ry * (.1 + v * .86), yy = cy - ry * .9 + v * ry * 1.8, xn = rx * (.16 + .8 * Math.sin(v * Math.PI * .72));
      for (let col = 0; col < 22; col++) {
        const nx = (col + .5) / 22 * 2 - 1, xx = cx + nx * xn * (1 + .05 * Math.sin(row * 1.7));
        c.globalAlpha = a * (.12 + .3 * v) * (.55 + .45 * Math.sin(col * .9 - t * 4.2 + row)); c.fillStyle = (col + row) % 5 === 0 ? '#f0abfc' : '#7deaff';
        c.fillRect(xx, yy, 1.8 + v * 1.6, 1.8 + v * 1.6);
      }
    }
    c.restore();
    /* outward concentric dot rings + vertical data pulses */
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 4; k++) {
      const ph = fract(age * .46 + k * .25), r1 = rx * (.18 + .86 * ph), r2 = ry * (.18 + .86 * ph), al = Math.pow(1 - ph, 1.4) * a * .72;
      for (let j = 0; j < 40; j++) {
        const an = j / 40 * TAU; const col = k % 2 ? '#75eaff' : '#b08aff';
        c.globalAlpha = clamp(al * (.45 + .5 * Math.sin(an * 4 + t * 2 + k)), 0, 1); c.fillStyle = col; const ss = 2.2 + 2.2 * Math.abs(Math.sin(an * 2 + k));
        c.fillRect(cx + Math.cos(an) * r1, cy + Math.sin(an) * r2, ss, ss);
      }
    }
    for (let i = 0; i < 26; i++) {
      const ph = fract(age * .9 + i / 26), px = cx + (this._h(i, 1) - .5) * rx * 1.5, py0 = cy + (this._h(i, 2) - .5) * ry * .9, py = py0 + ph * ry * 1.2;
      c.globalAlpha = a * Math.pow(1 - ph, 1.7) * (.3 + .5 * this._h(i, 3)); c.fillStyle = i % 3 ? '#67e8f9' : '#f0abfc'; c.fillRect(px, py, 2 + 2.6 * this._h(i, 4), 3 + 5 * ph);
    }
    c.restore();
    /* labels & roundel */
    const ds = this.sp.dotPortal, sc = Math.min((rx * 1.26) / ds.width, (ry * .62) / ds.height);
    this._drawCueSprite(ds, cx + rx * .25, cy + ry * .22, sc, a * .95 * (.84 + .16 * Math.sin(t * 2.1)), { blend: 'screen', bloomAlpha: .32, t, seed: 13 });
    this._roundel(cx - rx * .56, cy - ry * .34, .056 * H, -age * .5, a, 'LONDON UNDER', '#ff405d', '#2a6cf0', true);
    /* soft portal rim */
    c.save(); c.strokeStyle = `rgba(136,225,255,${.42 * a})`; c.lineWidth = 2.2 * u; c.shadowColor = '#5adcf6'; c.shadowBlur = 16; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, TAU); c.stroke(); c.restore();
    /* hovering droplets each hold a refracting word: RAIN / レイン / 禁入 */
    const wa = band(t, 35.5, 36.4, 40.7, 41.8);
    if (wa > .012) {
      const word = this.sp.rainTiny, spots = [[.062, .615, 48], [.365, .655, 42], [.888, .775, 40]];
      for (let k = 0; k < spots.length; k++) {
        const pt = spots[k], hx = (pt[0] + Math.sin(t * .7 + k * 2.1) * .004) * W, hy = (pt[1] + Math.cos(t * .9 + k) * .008) * H, rr = pt[2] * u;
        const wf = .8 + .2 * Math.sin(t * 2.2 + k * 1.3);
        c.save(); c.globalCompositeOperation = 'screen';
        const hg = c.createRadialGradient(hx - rr * .3, hy - rr * .35, 0, hx, hy, rr * 1.25); hg.addColorStop(0, 'rgba(255,255,255,.52)'); hg.addColorStop(.35, 'rgba(102,226,255,.32)'); hg.addColorStop(.8, 'rgba(154,102,255,.15)'); hg.addColorStop(1, 'rgba(80,50,180,0)');
        c.fillStyle = hg; c.beginPath(); c.ellipse(hx, hy, rr * 1.2, rr * 1.36, 0, 0, TAU); c.fill();
        c.strokeStyle = `rgba(189,242,255,${.72 * wa})`; c.lineWidth = 1.8 * u; c.shadowColor = '#62e8ff'; c.shadowBlur = 13 * u; c.beginPath(); c.ellipse(hx, hy, rr, rr, 0, 0, TAU); c.stroke();
        c.fillStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.ellipse(hx - rr * .36, hy - rr * .42, rr * .18, rr * .1, -.65, 0, TAU); c.fill();
        c.restore();
        const ws = Math.min((rr * 1.82) / word.width, (rr * 1.3) / word.height);
        this._drawCueSprite(word, hx, hy + rr * .05, ws, wa * wf * .95, { blend: 'screen', bloom: false, t, seed: 31 + k });
      }
    }
  }

  /* ── 1:28–1:38 · glowing circuit moss growing through the bricks ─ */
  _drawCircuitMoss(s) {
    const t = s.t, W = this.W, H = this.H, c = this.ctx, u = this._unit();
    const a = band(t, 88.05, 89.1, 96.0, 98.3); if (a < .008) return;
    const prog = smooth(88.25, 93.0, t), fade = 1 - smooth(96.0, 98.3, t);
    c.save(); c.beginPath(); c.rect(.004 * W, .225 * H, .335 * W, .5 * H); c.clip(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.lineJoin = 'round';
    for (let i = 0; i < 16; i++) {
      const steps = 8 + Math.floor(this._h(i, 1) * 5);
      let x = (.025 + .26 * this._h(i, 2)) * W, y = (.265 + .34 * this._h(i, 3)) * H;
      const base = this._h(i, 4) * TAU, pts = [[x, y]];
      for (let st = 0; st < steps; st++) {
        const ang = base + Math.sin(i * 3.7 + st * 1.28) * .78 + (this._h(i * 9 + st, 5) - .5) * .5;
        const len = (16 + 26 * this._h(i * 7 + st, 6)) * u;
        x = clamp(x + Math.cos(ang) * len, .012 * W, .33 * W); y = clamp(y + Math.sin(ang) * len * .82, .24 * H, .70 * H); pts.push([x, y]);
      }
      const reach = prog * steps, col = i % 3 === 0 ? '#b796ff' : (i % 3 === 1 ? '#63e9ff' : '#ff72dc');
      c.strokeStyle = col; c.shadowColor = col; c.shadowBlur = 11 * u; c.globalAlpha = a * fade * (.28 + .32 * this._h(i, 7));
      c.lineWidth = (1.25 + 1.45 * this._h(i, 8)) * u; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
      const last = Math.min(steps, Math.floor(reach));
      for (let st = 1; st <= last; st++) c.lineTo(pts[st][0], pts[st][1]);
      if (reach > last + 1 && last < steps) { const f = reach - last; c.lineTo(lerp(pts[last][0], pts[last + 1][0], f), lerp(pts[last][1], pts[last + 1][1], f)); }
      c.stroke();
      c.shadowBlur = 5 * u; c.lineWidth = 1; c.strokeStyle = 'rgba(231,251,255,.72)'; c.globalAlpha = a * fade * .26; c.stroke();
      /* glowing nodes and pixel-leaves */
      for (let st = 1; st <= last; st++) {
        const [px, py] = pts[st], big = st === last;
        const pulse = .55 + .45 * Math.pow(.5 + .5 * Math.sin(t * 3.2 + st * 1.9 + i), 2);
        c.globalAlpha = a * fade * pulse * (big ? .92 : .58); c.fillStyle = big ? '#ffffff' : col; c.shadowColor = col; c.shadowBlur = (big ? 14 : 7) * u;
        const rr = (big ? 3.6 : 2.1 + 1.2 * this._h(i * 11 + st, 9)) * u; c.beginPath(); c.arc(px, py, rr, 0, TAU); c.fill();
        if (!big && st % 3 === 0) { c.globalAlpha = a * fade * .4; c.save(); c.translate(px, py); c.rotate(st * 1.2 + i); c.fillRect(5 * u, -1.7 * u, 9 * u, 3.4 * u); c.restore(); }
      }
    }
    c.restore();
  }

  /* ── 1:28–1:37 · tube roundel turns into rotating sonar rings ─ */
  _drawTubeSonar(s) {
    const t = s.t, W = this.W, H = this.H, c = this.ctx, u = this._unit();
    const a = band(t, 88.0, 89.0, 95.8, 97.2); if (a < .008) return;
    const cx = .165 * W, cy = .49 * H, R = .061 * H, age = t - 88.0;
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 4; k++) {
      const ph = fract(age * .35 + k / 4), rr = R * (1.05 + ph * 4.4), al = Math.pow(1 - ph, 1.6) * a * .64;
      c.globalAlpha = clamp(al * .85, 0, 1); c.strokeStyle = k % 2 ? '#70e7ff' : '#b18aff'; c.lineWidth = (2.2 - ph * 1.5) * u; c.shadowColor = k % 2 ? '#22d3ee' : '#8b5cf6'; c.shadowBlur = 12 * u;
      c.beginPath(); c.arc(cx, cy, rr, 0, TAU); c.stroke();
      c.shadowBlur = 0;
    }
    c.restore();
    const txt = t < 91.8 ? 'UNDERGROUND' : '午夜应答';
    this._roundel(cx, cy, R, age * .8, a, txt, '#ff3e5b', '#2458e6', true);
    const badge = this.sp.midnightCall, sc = Math.min((W * .25) / badge.width, .65 * u);
    this._drawCueSprite(badge, .195 * W, .647 * H, sc, a * (.86 + .14 * Math.sin(t * 4.2)) * this._flick(t, 7.7, 11, .12), { blend: 'screen', bloomAlpha: .2, t, seed: 7, glitchAmt: s.glitch || 0 });
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a * .72; c.fillStyle = '#8feeff'; c.shadowColor = '#22d3ee'; c.shadowBlur = 12 * u;
    for (let i = 0; i < 13; i++) { const an = age * .36 + i * .51, rr = R * (1.6 + (i % 4) * .52); c.globalAlpha = a * (.2 + .36 * this._h(i, 5)); c.fillRect(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr * .82, 2.4 * u, 2.4 * u); }
    c.restore();
  }


  /* ── 1:44–1:52 · glowing fog tide & giant CRT sky eye ───── */
  _drawTideAndEye(s) {
    const t = s.t, W = this.W, H = this.H, c = this.ctx, u = this._unit();
    const tideA = band(t, 103.4, 104.4, 111.2, 112.4);
    if (tideA > .008) {
      const prog = smooth(103.8, 111.8, t);
      c.save(); c.globalCompositeOperation = 'screen';
      for (let k = 0; k < 5; k++) {
        const yBase = H * (.77 - .08 * k + .055 * prog + .018 * Math.sin(t * .43 + k * 1.8));
        const gg = c.createLinearGradient(0, yBase - H * .09, 0, yBase + H * .1);
        const col = k % 2 === 0 ? '94,220,255' : '165,112,255';
        gg.addColorStop(0, `rgba(${col},0)`); gg.addColorStop(.42, `rgba(${col},${(.22 - k * .025) * tideA})`); gg.addColorStop(.68, `rgba(${col},${(.1 - k * .012) * tideA})`); gg.addColorStop(1, `rgba(${col},0)`);
        c.fillStyle = gg; c.beginPath(); c.moveTo(0, yBase);
        for (let i = 1; i <= 18; i++) { const x = i / 18 * W; c.lineTo(x, yBase + Math.sin(x * .0062 + t * .48 + k * 1.6) * H * .022 + Math.sin(x * .013 - t * .33 + k) * H * .007); }
        c.lineTo(W, yBase + H * .17); c.lineTo(0, yBase + H * .17); c.closePath(); c.fill();
        c.globalAlpha = tideA * (.16 - k * .02); c.strokeStyle = `rgb(${col})`; c.lineWidth = 1.3 * u; c.beginPath();
        for (let i = 0; i <= 18; i++) { const x = i / 18 * W, y = yBase + Math.sin(x * .0062 + t * .48 + k * 1.6) * H * .022 + Math.sin(x * .013 - t * .33 + k) * H * .007; if (i === 0) c.moveTo(x, y); else c.lineTo(x, y); }
        c.stroke();
      }
      c.restore();
    }
    const eyeA = band(t, 104.35, 105.25, 111.15, 112.65); if (eyeA < .008) return;
    const ex = .29 * W, ey = .255 * H, ew = Math.min(.30 * W, .42 * H * 1.2), eh = ew * .43;
    let open = smooth(104.8, 107.5, t) * (1 - .62 * smooth(110.4, 112.5, t));
    open *= 1 - .86 * Math.exp(-Math.pow((t - 109.82) / .085, 2));   // one slow blink
    open = Math.max(.03, open);
    const jx = (Math.sin(t * 61.0) * 1.3 + Math.sin(t * 23.0) * .8) * u * (0.5 + (s.glitch || 0) * 1.8);
    const jy = Math.sin(t * 47.0) * .5 * u;
    c.save(); c.translate(jx, jy);
    /* violet halo & beam */
    c.save(); c.globalCompositeOperation = 'screen';
    let rg = c.createRadialGradient(ex, ey, 0, ex, ey, ew * 1.55);
    rg.addColorStop(0, `rgba(138,100,255,${.24 * eyeA * open})`); rg.addColorStop(.5, `rgba(50,116,220,${.11 * eyeA * open})`); rg.addColorStop(1, 'rgba(15,20,70,0)');
    c.fillStyle = rg; c.beginPath(); c.ellipse(ex, ey, ew * 1.6, eh * 3.2, 0, 0, TAU); c.fill();
    c.restore();
    const eyePath = () => {
      const top = -eh * 1.58 * open, bot = eh * 1.36 * open;
      c.beginPath(); c.moveTo(ex - ew, ey);
      c.quadraticCurveTo(ex - ew * .36, ey + top, ex, ey + top * .82);
      c.quadraticCurveTo(ex + ew * .36, ey + top, ex + ew, ey);
      c.quadraticCurveTo(ex + ew * .36, ey + bot, ex, ey + bot * .82);
      c.quadraticCurveTo(ex - ew * .36, ey + bot, ex - ew, ey);
      c.closePath();
    };
    eyePath(); c.save(); c.clip();
    /* CRT glass background */
    let bg = c.createLinearGradient(0, ey - eh * 1.8, 0, ey + eh * 1.8);
    bg.addColorStop(0, 'rgba(3,5,20,.96)'); bg.addColorStop(.5, 'rgba(8,10,34,.94)'); bg.addColorStop(1, 'rgba(3,5,18,.97)');
    c.fillStyle = bg; c.fillRect(ex - ew * 1.1, ey - eh * 2.2, ew * 2.2, eh * 4.4);
    /* iris: giant rotating nebula disc */
    const look = smooth(106.0, 109.4, t) * .085 - .02;
    const ix = ex + ew * (look + .025 * Math.sin(t * .6)), iy = ey + eh * .04 + eh * .03 * Math.sin(t * .37), ir = eh * 1.16 * open + eh * .18;
    c.save(); c.globalCompositeOperation = 'lighter';
    let ig = c.createRadialGradient(ix - ir * .2, iy - ir * .2, 0, ix, iy, ir);
    ig.addColorStop(0, '#f8feff'); ig.addColorStop(.16, '#8ceeff'); ig.addColorStop(.38, '#5668ff'); ig.addColorStop(.62, '#8c36e8'); ig.addColorStop(.84, '#ff4dcf'); ig.addColorStop(1, 'rgba(30,12,86,.24)');
    c.fillStyle = ig; c.beginPath(); c.arc(ix, iy, ir, 0, TAU); c.fill();
    /* iris fibres */
    for (let i = 0; i < 40; i++) {
      const an = i / 40 * TAU + t * .12, r1 = ir * (.34 + .1 * this._h(i, 1)), r2 = ir * (.8 + .15 * this._h(i, 2));
      c.globalAlpha = eyeA * (.15 + .32 * this._h(i, 3)); c.strokeStyle = i % 3 === 0 ? '#e3fbff' : (i % 3 === 1 ? '#67e8f9' : '#ff7ae5'); c.lineWidth = (1 + this._h(i, 4) * 1.8) * u;
      c.beginPath(); c.moveTo(ix + Math.cos(an) * r1, iy + Math.sin(an) * r1); c.lineTo(ix + Math.cos(an + .06) * r2, iy + Math.sin(an + .06) * r2); c.stroke();
    }
    /* pixel stars orbiting inside the iris */
    for (let i = 0; i < 46; i++) {
      const an = this._h(i, 11) * TAU + t * (.25 + this._h(i, 12) * .5), rr = ir * (.22 + .69 * this._h(i, 13));
      c.globalAlpha = eyeA * (.3 + .55 * Math.pow(.5 + .5 * Math.sin(t * 3.8 + i * 1.6), 2)); c.fillStyle = i % 4 === 0 ? '#ffffff' : (i % 2 ? '#7eeeff' : '#f1a3ff');
      const ss = (1.5 + this._h(i, 14) * 3.2) * u; c.fillRect(ix + Math.cos(an) * rr, iy + Math.sin(an) * rr * .92, ss, ss);
    }
    /* pupil */
    c.fillStyle = '#02040f'; c.beginPath(); c.ellipse(ix, iy, ir * .29, ir * .44, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.96)'; c.beginPath(); c.arc(ix - ir * .18, iy - ir * .24, ir * .085, 0, TAU); c.fill();
    c.fillStyle = 'rgba(132,237,255,.72)'; c.beginPath(); c.arc(ix + ir * .17, iy + ir * .21, ir * .04, 0, TAU); c.fill();
    c.restore();
    /* scanlines over the CRT glass */
    c.save(); c.globalCompositeOperation = 'source-over';
    for (let yy = ey - eh * 1.9; yy < ey + eh * 1.9; yy += Math.max(3, 4 * u)) { c.fillStyle = `rgba(2,4,15,${.24 * eyeA})`; c.fillRect(ex - ew * 1.1, yy, ew * 2.2, Math.max(1, 1.4 * u)); }
    const roll = ey - eh * 1.8 + fract(t * .27) * eh * 3.6;
    const rg2 = c.createLinearGradient(0, roll - eh * .5, 0, roll + eh * .1); rg2.addColorStop(0, 'rgba(110,230,255,0)'); rg2.addColorStop(.7, `rgba(120,232,255,${.09 * eyeA})`); rg2.addColorStop(1, 'rgba(200,248,255,0)');
    c.fillStyle = rg2; c.fillRect(ex - ew * 1.1, roll - eh * .5, ew * 2.2, eh * .62);
    c.restore();
    /* glitch slices */
    for (let k = 0; k < 5; k++) {
      const tick = Math.floor(t * 12), yy = ey - eh * 1.45 + this._h(tick + k, 31) * eh * 2.8, hh = eh * (.08 + .25 * this._h(tick + k, 32));
      c.globalAlpha = eyeA * (.06 + .16 * this._h(tick + k, 33)); c.fillStyle = k % 2 ? '#6be7ff' : '#f18aff'; c.fillRect(ex - ew, yy, ew * 2, hh);
    }
    c.restore(); // clip
    /* eyelids / lashes with neon glow */
    c.save(); c.globalCompositeOperation = 'lighter';
    this._eyeLid(ex, ey, ew, eh, open, 0, 'rgba(111,231,255,.88)', 3.2 * u, 22 * u);
    this._eyeLid(ex, ey, ew, eh, open, 1, 'rgba(232,167,255,.5)', 1.7 * u, 12 * u, 3.5 * u, 1.6 * u);
    /* long lashes along the top lid */
    for (let k = 0; k < 10; k++) {
      const ss = .12 + k * .085, px = (1 - ss) * (1 - ss) * (ex - ew) + 2 * (1 - ss) * ss * (ex - ew * .36) + ss * ss * ex;
      const py = (1 - ss) * (1 - ss) * ey + 2 * (1 - ss) * ss * (ey - eh * 1.58 * open) + ss * ss * (ey - eh * 1.58 * open * .82);
      const len = eh * (.15 + .31 * Math.sin(ss * Math.PI)) * open;
      c.globalAlpha = eyeA * .62; c.strokeStyle = k % 3 === 0 ? '#d8f7ff' : '#8cecff'; c.lineWidth = 2 * u; c.lineCap = 'round';
      c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px - ew * .035, py - len * .55, px - ew * .065 - (ss - .5) * ew * .03, py - len); c.stroke();
    }
    c.restore();
    /* tiny CRT label */
    c.save(); c.globalAlpha = eyeA * .7; c.fillStyle = '#89e9ff'; c.font = `600 ${Math.max(7, Math.round(9.5 * u))}px ${FONT_MONO}`; c.textAlign = 'center';
    this._spaced(c, 'CRT-EYE // LONDON SKY // SIGNAL 124', ex, ey + eh * 1.95, 2 * u); c.restore();
    c.restore();
  }
  _eyeLid(ex, ey, ew, eh, open, lower, color, lw, blur, dx = 0, dy = 0) {
    const c = this.ctx; c.save(); c.strokeStyle = color; c.lineWidth = lw; c.shadowColor = lower ? '#b983ff' : '#5ce6ff'; c.shadowBlur = blur; c.lineCap = 'round';
    c.beginPath();
    if (!lower) { c.moveTo(ex - ew + dx, ey + dy); c.quadraticCurveTo(ex - ew * .36 + dx, ey - eh * 1.58 * open + dy, ex + dx, ey - eh * 1.3 * open + dy); c.quadraticCurveTo(ex + ew * .36 + dx, ey - eh * 1.58 * open + dy, ex + ew + dx, ey + dy); }
    else { c.moveTo(ex - ew + dx, ey + dy); c.quadraticCurveTo(ex - ew * .36 + dx, ey + eh * 1.36 * open + dy, ex + dx, ey + eh * 1.1 * open + dy); c.quadraticCurveTo(ex + ew * .36 + dx, ey + eh * 1.36 * open + dy, ex + ew + dx, ey + dy); }
    c.stroke(); c.restore();
  }

  /* ── 1:52–2:08 · clockwork gears meshing with the wave ──── */
  _gear(cx, cy, r, teeth, rot, color, alpha) {
    if (alpha <= .004) return;
    const c = this.ctx, u = this._unit();
    c.save(); c.translate(cx, cy); c.rotate(rot); c.globalAlpha = clamp(alpha, 0, 1);
    c.beginPath();
    for (let i = 0; i < teeth * 4; i++) {
      const a = i / (teeth * 4) * TAU, rr = r * (i % 4 === 0 || i % 4 === 3 ? 1.0 : 1.135);
      const x = Math.cos(a) * rr, y = Math.sin(a) * rr; if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.closePath(); c.fillStyle = 'rgba(5,9,24,.50)'; c.fill();
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = color; c.lineWidth = 2.2 * u; c.shadowColor = color; c.shadowBlur = 17 * u; c.stroke(); c.restore();
    c.strokeStyle = rgba(color, .58); c.lineWidth = 2 * u; c.beginPath(); c.arc(0, 0, r * .73, 0, TAU); c.stroke();
    c.strokeStyle = rgba(color, .32); c.lineWidth = 1.3 * u; c.beginPath(); c.arc(0, 0, r * .58, 0, TAU); c.stroke();
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + .25; c.strokeStyle = rgba(color, .52); c.lineWidth = r * .075; c.beginPath(); c.moveTo(Math.cos(a) * r * .16, Math.sin(a) * r * .16); c.lineTo(Math.cos(a) * r * .56, Math.sin(a) * r * .56); c.stroke(); }
    c.fillStyle = 'rgba(5,9,24,.82)'; c.beginPath(); c.arc(0, 0, r * .155, 0, TAU); c.fill(); c.strokeStyle = rgba(color, .75); c.lineWidth = 2 * u; c.stroke();
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = '#f0fdff'; c.shadowColor = color; c.shadowBlur = 15 * u; c.beginPath(); c.arc(0, 0, r * .07, 0, TAU); c.fill(); c.restore();
    c.restore();
  }
  _drawGears(s) {
    const t = s.t, W = this.W, H = this.H, c = this.ctx, u = this._unit();
    const a = band(t, 112.0, 113.2, 126.8, 128.5); if (a < .008) return;
    const bp = t / BEAT, tooth = TAU / 18;
    const rot1 = bp * tooth, rot2 = -bp * (TAU / 12) + .35, rot3 = bp * (TAU / 10) + .15;
    const g1 = { x: .182 * W, y: .275 * H, r: .115 * H, n: 18 }, g2 = { x: .33 * W, y: .397 * H, r: .063 * H, n: 12 }, g3 = { x: .072 * W, y: .475 * H, r: .058 * H, n: 10 };
    this._gear(g3.x, g3.y, g3.r, g3.n, rot3, '#b08aff', a * .64);
    this._gear(g1.x, g1.y, g1.r, g1.n, rot1, '#62e7ff', a * .82);
    this._gear(g2.x, g2.y, g2.r, g2.n, rot2, '#f097ff', a * .76);
    /* dotted drive chain into the horizontal wave */
    c.save(); c.globalCompositeOperation = 'lighter';
    const x0 = g1.x + g1.r * 1.02, y0 = g1.y + g1.r * .46, x1 = W * .475, y1 = .492 * H;
    for (let i = 0; i < 24; i++) {
      const q = i / 23, x = (1 - q) * (1 - q) * x0 + 2 * (1 - q) * q * (x0 + W * .13) + q * q * x1, y = (1 - q) * (1 - q) * y0 + 2 * (1 - q) * q * (y0 - H * .055) + q * q * y1;
      const pul = .25 + .75 * Math.pow(.5 + .5 * Math.sin(t * 8.2 - q * 13), 2);
      this._dot(i % 3 === 0 ? this.sparkViolet : this.sparkCyan, x, y, 8 + 5 * pul, a * pul * .86);
    }
    c.restore();
  }

  /* ── 0:58–1:06 · slanted scrolling dot-matrix tunnel walls ─ */
  _drawTunnelType(s) {
    const t = s.t, W = this.W, H = this.H, c = this.ctx, u = this._unit();
    const a = band(t, 58.05, 58.8, 65.4, 66.5); if (a < .008) return;
    const scroll = (t - 58) * .11, span = H * .46;
    const panels = [
      { img: this.sp.dotVeil, x: .19 * W, baseY: .34 * H, rot: -.17, w: .27 * W, dir: 1, seed: 1, col: '#7ce9ff' },
      { img: this.sp.dotVeilJp, x: .81 * W, baseY: .41 * H, rot: .16, w: .31 * W, dir: -1, seed: 2, col: '#f1a3ff' }
    ];
    c.save();
    for (const p of panels) {
      const sc = p.w / p.img.width, hpx = p.img.height * sc;
      for (let k = -2; k <= 2; k++) {
        const yy = p.baseY + mod(scroll * p.dir + k * span, span * 2.5) - span * 1.25;
        if (yy < -hpx || yy > H + hpx) continue;
        const fadeEdge = Math.max(0, 1 - Math.abs(yy - H * .46) / (H * .6));
        c.save(); c.translate(p.x + Math.sin(yy * .011 + t * .7) * 13 * u, yy); c.rotate(p.rot + Math.sin(t * .27 + k) * .02); c.transform(1, 0, .14 * Math.sign(p.rot || 1), 1, 0, 0);
        c.globalCompositeOperation = 'lighter'; c.globalAlpha = a * (.3 + .28 * fadeEdge) * (.8 + .2 * Math.sin(t * 2.3 + k + p.seed));
        c.drawImage(p.img, -p.w * .5, -hpx * .5, p.w, hpx); c.restore();
      }
    }
    c.restore();
  }

  /* ── 0:50–0:58 · warm spark in the cold + cel lightning ──── */
  _drawColdSpark(s) {
    const t = s.t, W = this.W, H = this.H, c = this.ctx, u = this._unit();
    const a = band(t, 50.2, 51.05, 57.2, 57.96); if (a < .012) return;
    const hs = s.heroH * H, ex = s.heroX * W + (0.405 - .5) * hs, ey = (s.heroY + (0.466 - .5) * s.heroH) * H;
    const sx = ex + .028 * H, sy = ey + .036 * H; // a hot spark at the corner of the eye / cheek
    const beat = Math.pow(s.gridK, 2.0), pulse = 1 + .5 * beat;
    c.save(); c.globalCompositeOperation = 'lighter';
    const gr = c.createRadialGradient(sx, sy, 0, sx, sy, .085 * H * pulse);
    gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(.16, `rgba(255,230,255,${.95 * a})`); gr.addColorStop(.38, `rgba(218,160,255,${.5 * a})`); gr.addColorStop(1, 'rgba(130,90,255,0)');
    c.fillStyle = gr; c.beginPath(); c.arc(sx, sy, .085 * H * pulse, 0, TAU); c.fill();
    this._dot(this.sparkWarm, sx, sy, .075 * H * pulse, a * .95); this._dot(this.sparkWhite, sx, sy, .032 * H * pulse, a);
    c.strokeStyle = `rgba(255,240,255,${.7 * a})`; c.lineWidth = 1.5 * u; c.beginPath(); c.arc(sx - .045 * H, sy - .045 * H, .028 * H * pulse, 0, TAU); c.stroke();
    c.beginPath(); c.arc(sx - .045 * H, sy - .045 * H, .05 * H * pulse, 0, TAU); c.stroke();
    /* jagged cel lightning, redrawn every beat */
    const bIdx = Math.floor(t / BEAT + .0001), boltA = a * (.14 + .86 * beat);
    c.shadowColor = '#7eeeff'; c.shadowBlur = 18 * u; c.lineCap = 'round'; c.lineJoin = 'round';
    for (let k = 0; k < 6; k++) {
      const ex2 = W * (.04 + .92 * this._h(bIdx * 11 + k, 3)), ey2 = H * (.05 + .88 * this._h(bIdx * 11 + k, 4));
      const mx = (sx + ex2) * .5 + (this._h(bIdx * 11 + k, 5) - .5) * W * .22, my = (sy + ey2) * .5 + (this._h(bIdx * 11 + k, 6) - .5) * H * .25;
      const pts = [[sx, sy]];
      for (let j = 1; j <= 7; j++) {
        const q = j / 7, bx = (1 - q) * (1 - q) * sx + 2 * (1 - q) * q * mx + q * q * ex2, by = (1 - q) * (1 - q) * sy + 2 * (1 - q) * q * my + q * q * ey2;
        const jitter = (this._h(bIdx * 71 + k * 13 + j, 7) - .5) * H * .045 * Math.sin(q * Math.PI);
        pts.push([bx + jitter, by + (this._h(bIdx * 71 + k * 13 + j, 8) - .5) * H * .04 * Math.sin(q * Math.PI)]);
      }
      c.globalAlpha = clamp(boltA * .24, 0, 1); c.strokeStyle = '#59e4ff'; c.lineWidth = 8 * u; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
      c.globalAlpha = clamp(boltA * .88, 0, 1); c.strokeStyle = k % 3 === 0 ? '#ffffff' : '#9fefff'; c.lineWidth = (1.6 + 1.1 * this._h(k, 3)) * u; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
      if (k < 3) { const from = pts[3 + (k % 2)], to = [from[0] + (this._h(k, 21) - .5) * W * .11, from[1] + (this._h(k, 22) - .5) * H * .11]; c.globalAlpha = clamp(boltA * .62, 0, 1); c.lineWidth = 1.2 * u; c.beginPath(); c.moveTo(from[0], from[1]); c.lineTo((from[0] + to[0]) * .5 + (this._h(k, 23) - .5) * 20, (from[1] + to[1]) * .5 + (this._h(k, 24) - .5) * 20); c.lineTo(to[0], to[1]); c.stroke(); }
    }
    c.shadowBlur = 0; c.restore();
    /* 冷 / COLD flash in the background on the beat */
    const cold = this.sp.coldGlitch, cs = Math.min((.42 * W) / cold.width, .75 * u);
    this._drawCueSprite(cold, .19 * W, .385 * H, cs, a * (.2 + .8 * beat), { blend: 'screen', glitch: true, glitchAmt: .35 + beat, t, seed: 4.4, bloom: false });
  }

  /* ── 1:36–1:44 · spectrum koi + data butterflies + prism drops ─ */
  _koi(t, t0, t1, p0, p1, p2, u, maxA) {
    const raw = (t - t0) / (t1 - t0); if (raw < 0 || raw > 1.03) return;
    const c = this.ctx, p = clamp(raw, 0, 1), q = (s) => { const s2 = clamp(s, 0, 1); return [(1 - s2) * (1 - s2) * p0[0] + 2 * (1 - s2) * s2 * p1[0] + s2 * s2 * p2[0], (1 - s2) * (1 - s2) * p0[1] + 2 * (1 - s2) * s2 * p1[1] + s2 * s2 * p2[1]]; };
    const a = maxA * Math.pow(Math.sin(Math.PI * clamp(raw, 0, 1)), .42) * (1 - smooth(.93, 1.03, raw));
    if (a < .01) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    /* splash of the puddle */
    if (raw < .22) { const rr = (1 - raw / .22) * 80 * u; c.globalAlpha = a * .5; c.strokeStyle = '#8feaff'; c.lineWidth = 2 * u; c.beginPath(); c.ellipse(p0[0], p0[1], rr, rr * .3, 0, 0, TAU); c.stroke(); }
    const pos = q(p), pos2 = q(Math.min(1, p + .01)), tang = Math.atan2(pos2[1] - pos[1], pos2[0] - pos[0]);
    const nx = -Math.sin(tang), ny = Math.cos(tang), L = .235, bodyW = 34 * u;
    /* spectrum wake behind the koi */
    for (let k = 1; k <= 26; k++) {
      const qp = q(p - (k + 10) * .011); if (p - (k + 10) * .011 < -.04) break;
      const aa = a * Math.pow(1 - k / 28, 1.35) * .82; const col = this.paletteSprites[Math.floor(clamp(.1 + k * .03 + .1 * Math.sin(t * 3 + k), 0, 1) * (this.paletteSprites.length - 1))];
      this._dot(col, qp[0] + (this._h(k, 11) - .5) * 34 * u, qp[1] + (this._h(k, 12) - .5) * 24 * u, (11 + 11 * this._h(k, 13)) * u, aa);
    }
    /* luminous membrane under the dot scales */
    const map = (sx, off) => { const s = clamp(sx, 0, 1), pp = q(p + (s - .5) * L); return [pp[0] + nx * off, pp[1] + ny * off]; };
    const gp0 = map(0, 0), gp1 = map(1, 0), mg = c.createLinearGradient(gp0[0], gp0[1], gp1[0], gp1[1]);
    mg.addColorStop(0, 'rgba(255,92,220,.08)'); mg.addColorStop(.25, 'rgba(170,112,255,.45)'); mg.addColorStop(.58, 'rgba(92,222,255,.58)'); mg.addColorStop(.86, 'rgba(225,250,255,.72)'); mg.addColorStop(1, 'rgba(255,255,255,.22)');
    c.globalAlpha = a; c.fillStyle = mg; c.beginPath();
    for (let j = 0; j <= 18; j++) { const s = j / 18, off = -Math.pow(Math.sin(s * Math.PI), .58) * bodyW; const xy = map(s, off); if (j === 0) c.moveTo(xy[0], xy[1]); else c.lineTo(xy[0], xy[1]); }
    for (let j = 18; j >= 0; j--) { const s = j / 18, off = Math.pow(Math.sin(s * Math.PI), .58) * bodyW; const xy = map(s, off); c.lineTo(xy[0], xy[1]); }
    c.closePath(); c.fill();
    c.save(); c.strokeStyle = 'rgba(216,250,255,.75)'; c.lineWidth = 2.2 * u; c.shadowColor = '#64e8ff'; c.shadowBlur = 16 * u; c.stroke(); c.restore();
    /* dotted body rows */
    const rows = [-1, -.72, -.36, 0, .36, .72, 1];
    for (let ri = 0; ri < rows.length; ri++) {
      for (let j = 0; j < 23; j++) {
        const s = j / 22; const half = Math.pow(Math.sin(s * Math.PI), .58) * bodyW * .94;
        const xy = map(s, rows[ri] * half);
        const col = this.paletteSprites[Math.floor(clamp(.05 + s * .65 + ri * .04 + .08 * Math.sin(t * 2.1 + s * 7), 0, 1) * (this.paletteSprites.length - 1))];
        this._dot(col, xy[0], xy[1], (12 + 7 * Math.abs(rows[ri])) * u, a * (.44 + .44 * Math.sin(s * Math.PI)));
      }
    }
    /* flowing tail fan */
    for (let k = 0; k < 18; k++) {
      const qp = q(p - L * .47 - .026 * this._h(k, 21) - .012 * Math.sin(t * 8 + k)), an = tang + Math.PI + (this._h(k, 22) - .5) * 1.45;
      const rr = (24 + 46 * this._h(k, 23)) * u; this._dot(this.paletteSprites[Math.floor((.25 + .6 * this._h(k, 24)) * (this.paletteSprites.length - 1))], qp[0] + Math.cos(an) * rr, qp[1] + Math.sin(an) * rr * .72, (13 + 15 * this._h(k, 25)) * u, a * .86);
    }
    /* dorsal fin dots */
    for (let k = 0; k < 10; k++) {
      const s = .34 + k * .035; const xy = map(s, -(Math.pow(Math.sin(s * Math.PI), .58) * bodyW + (10 + 24 * Math.sin(k / 9 * Math.PI)) * u));
      this._dot(this.paletteSprites[Math.floor((.42 + k * .04) * (this.paletteSprites.length - 1))], xy[0], xy[1], 15 * u, a * .8);
    }
    /* eye + bright glints */
    const ep = q(p + L * .38); this._dot(this.sparkWhite, ep[0] + nx * 13 * u, ep[1] + ny * 13 * u, 25 * u, a); this._dot(this.sparkCyan, ep[0] + nx * 13 * u, ep[1] + ny * 13 * u, 40 * u, a * .36);
    c.restore();
  }
  _butterfly(cx, cy, size, phase, alpha, t, hue = 0) {
    if (alpha <= .008) return;
    const c = this.ctx, flap = .42 + .58 * Math.abs(Math.cos(phase));
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let side = -1; side <= 1; side += 2) {
      for (let ring = 0; ring < 3; ring++) for (let k = 0; k < 9; k++) {
        const an = (k / 8 - .5) * 2.5, rr = 1 - ring * .25;
        const lx = side * (size * (.18 + Math.cos(an * .9) * .6 * rr) * flap), ly = Math.sin(an) * size * (.58 + ring * .07) * rr - size * .12;
        const col = this.paletteSprites[Math.floor(clamp(.18 + hue + side * .08 + k * .035 + ring * .06 + .07 * Math.sin(t * 4 + k), 0, 1) * (this.paletteSprites.length - 1))];
        this._dot(col, cx + lx, cy + ly + Math.sin(t * 2 + k) * size * .03, (5.6 + 4.2 * rr) * Math.min(1.4, size / 22), alpha * (.34 + .44 * rr));
      }
    }
    c.globalAlpha = alpha * .95; c.strokeStyle = '#d7fbff'; c.lineWidth = Math.max(1, size * .075); c.lineCap = 'round';
    c.beginPath(); c.moveTo(cx, cy - size * .25); c.lineTo(cx + Math.sin(t * 2) * size * .04, cy + size * .32); c.stroke();
    c.beginPath(); c.moveTo(cx, cy - size * .25); c.quadraticCurveTo(cx - size * .18, cy - size * .55, cx - size * .28, cy - size * .45); c.moveTo(cx, cy - size * .25); c.quadraticCurveTo(cx + size * .18, cy - size * .55, cx + size * .28, cy - size * .45); c.lineWidth = Math.max(.8, size * .04); c.stroke();
    c.restore();
  }
  _drawCreatures(s) {
    const t = s.t, W = this.W, H = this.H, c = this.ctx, u = this._unit();
    const a = band(t, 96.15, 96.9, 103.6, 104.7); if (a < .008) return;
    /* prismatic refracted drops */
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) {
      const px = (.09 + i * .065 + .015 * Math.sin(t * .5 + i)) * W, py = (.66 + .06 * Math.sin(t * .45 + i * 2.1)) * H, rr = (12 + i * 3) * u;
      const gr = c.createRadialGradient(px - rr * .3, py - rr * .35, 0, px, py, rr * 1.25); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.3, 'rgba(98,231,255,.6)'); gr.addColorStop(.65, 'rgba(178,98,255,.35)'); gr.addColorStop(1, 'rgba(255,85,220,0)');
      c.globalAlpha = a * .65; c.fillStyle = gr; c.beginPath(); c.arc(px, py, rr * 1.25, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.4 * u; c.beginPath(); c.arc(px, py, rr, 0, TAU); c.stroke();
      c.strokeStyle = 'rgba(255,107,225,.5)'; c.beginPath(); c.arc(px + rr * .3, py + rr * .25, rr * .9, .2, 2.3); c.stroke();
    }
    c.restore();
    /* two leaping spectrum koi */
    this._koi(t, 96.35, 99.35, [.225 * W, .805 * H], [.31 * W, .455 * H], [.47 * W, .705 * H], u, a);
    this._koi(t, 100.1, 103.25, [.27 * W, .81 * H], [.44 * W, .43 * H], [.605 * W, .695 * H], u, a * .92);
    /* data butterflies */
    const bfs = [
      { bx: .22, by: .36, ax: .07, ay: .06, sp: .41, size: 34, hue: .04, ph: .2 },
      { bx: .77, by: .28, ax: .055, ay: .085, sp: .36, size: 30, hue: .42, ph: 1.3 },
      { bx: .66, by: .64, ax: .075, ay: .05, sp: .48, size: 24, hue: .25, ph: 2.4 }
    ];
    bfs.forEach((b, i) => {
      const bx = (b.bx + Math.sin(t * b.sp + b.ph) * b.ax) * W, by = (b.by + Math.cos(t * b.sp * .8 + b.ph) * b.ay) * H;
      this._butterfly(bx, by, b.size * u, t * (7.3 + i) + b.ph, a * (.72 + .25 * Math.sin(t * 2.3 + i)), t, b.hue);
    });
  }

  /* ── 2:38–2:46 · x-ray torso, static dust, pixel breath ──── */
  _drawXray(s) {
    const t = s.t, W = this.W, H = this.H, c = this.ctx, u = this._unit();
    const a = (s.xray || 0); if (a < .012) return;
    const hs = s.heroH * H, cx = s.heroX * W, hy = s.heroY * H;
    const tx = cx + .015 * W, ty = hy + hs * .235, rx = hs * .145, ry = hs * .175;
    c.save(); c.globalCompositeOperation = 'lighter';
    /* x-ray ribs inside the coat */
    c.save(); c.strokeStyle = `rgba(129,234,255,${.44 * a})`; c.shadowColor = '#47dcff'; c.shadowBlur = 12 * u; c.lineWidth = 2.2 * u; c.lineCap = 'round';
    c.beginPath(); c.moveTo(tx, ty - ry * .9); c.lineTo(tx, ty + ry * .9); c.stroke();
    for (let k = 0; k < 6; k++) {
      const yy = ty - ry * .54 + k * ry * .215, ww = rx * (.62 + .33 * Math.sin((k + 1) / 7 * Math.PI));
      for (let side = -1; side <= 1; side += 2) {
        c.beginPath(); c.moveTo(tx + side * rx * .05, yy); c.quadraticCurveTo(tx + side * ww * .74, yy - hs * .028, tx + side * ww, yy + hs * .045 + k * hs * .007); c.stroke();
      }
    }
    c.restore();
    /* flowing static dust filling the torso */
    for (let i = 0; i < 46; i++) {
      const s1 = this._h(i, 51), s2 = this._h(i, 52), s3 = this._h(i, 53), life = fract(t * (.06 + .11 * s3) + s1);
      const yy = ty + ry * (-.85 + 1.7 * life), xx = tx + (s2 * 2 - 1) * rx * .7 * Math.sqrt(Math.max(.08, 1 - Math.pow((yy - ty) / (ry * 1.05), 2)));
      c.globalAlpha = clamp(a * (.25 + .6 * Math.sin(Math.PI * life)) * (.4 + .6 * s3) * (.65 + .35 * Math.sin(t * 7 + i)), 0, 1);
      c.fillStyle = i % 4 === 0 ? '#ffffff' : (i % 3 === 0 ? '#a5f3fc' : (i % 3 === 1 ? '#c4b5fd' : '#f0abfc'));
      const ss = (1.8 + s3 * 4.2) * u; c.fillRect(xx, yy, ss, ss * (i % 5 === 0 ? 2.2 : 1));
    }
    /* soft plasma glow behind ribs */
    const rg = c.createRadialGradient(tx, ty, 0, tx, ty, rx * 1.3); rg.addColorStop(0, `rgba(92,194,255,${.14 * a})`); rg.addColorStop(.6, `rgba(133,81,255,${.08 * a})`); rg.addColorStop(1, 'rgba(40,30,100,0)');
    c.fillStyle = rg; c.fillRect(tx - rx * 1.4, ty - ry * 1.3, rx * 2.8, ry * 2.6);
    /* lip pixel-smoke & miniature butterflies */
    const mx = cx + (.365 - .5) * hs, my = (s.heroY + (.592 - .5) * s.heroH) * H;
    for (let i = 0; i < 34; i++) {
      const s1 = this._h(i, 61), s2 = this._h(i, 62), s3 = this._h(i, 63), life = fract(t * (.18 + .2 * s3) + s1);
      const px = mx + life * hs * (.14 + .13 * s2) + Math.sin(life * 5 + i) * hs * .028 + (s1 - .5) * hs * .045, py = my - life * hs * (.22 + .14 * s1) + Math.cos(life * 5 + i) * hs * .022;
      c.globalAlpha = clamp(a * Math.pow(1 - life, 1.5) * (.35 + .5 * s2) * .86, 0, 1);
      c.fillStyle = ['#d8b4fe', '#f0abfc', '#67e8f9', '#ffffff', '#a78bfa'][i % 5]; const ss = (2.2 + s3 * 5.5) * u * (1 - .3 * life); c.fillRect(px, py, ss, ss);
    }
    this._butterfly(mx + hs * .11 + Math.sin(t * 1.1) * 12 * u, my - hs * .09 - ((t * .03) % .09) * hs, 22 * u, t * 9.1, a * .72, t, .28);
    this._butterfly(mx + hs * .045 + Math.sin(t * .9 + 2) * 15 * u, my - hs * .17 - ((t * .025 + .05) % .1) * hs, 15 * u, t * 11.3 + 1, a * .58, t, .5);
    c.restore();
  }

  /* ── 2:46–2:54 · floating drops holding tiny reflections of her ─ */
  _drawFloatDrops(s) {
    const t = s.t, W = this.W, H = this.H, c = this.ctx, u = this._unit();
    const fd = clamp(s.floatDrops || 0, 0, 1); if (fd < .012) return;
    const fadeOut = 1 - smooth(172.2, 174.4, t); if (fadeOut < .006) return;
    const n = Math.round(12 * (0.65 + .35 * this.quality));
    c.save();
    for (let i = 0; i < n; i++) {
      const s1 = this._h(i, 71), s2 = this._h(i, 72), s3 = this._h(i, 73), s4 = this._h(i, 74);
      const rad = (14 + s3 * 22) * u, speed = .022 + s2 * .03, ph = fract((t - 165.3) * speed + s4);
      const x = W * (.075 + .85 * s1) + Math.sin(t * .36 + i * 1.7) * 26 * u + Math.sin(t * .9 + i) * 6 * u;
      const y = H * (.995 - ph * .86) + Math.sin(t * .5 + i * 1.3) * 13 * u;
      const a = fd * fadeOut * Math.pow(Math.sin(Math.PI * clamp(ph, 0, 1)), .42) * (.58 + .34 * s3);
      if (a < .018) continue;
      /* outer aura */
      const aura = c.createRadialGradient(x, y, rad * .4, x, y, rad * 2.5);
      aura.addColorStop(0, `rgba(112,222,255,${.2 * a})`); aura.addColorStop(.5, `rgba(137,99,255,${.11 * a})`); aura.addColorStop(1, 'rgba(60,40,160,0)');
      c.globalAlpha = 1; c.fillStyle = aura; c.beginPath(); c.arc(x, y, rad * 2.5, 0, TAU); c.fill();
      /* teardrop clip */
      c.save(); c.beginPath(); c.moveTo(x, y - rad * 1.58);
      c.quadraticCurveTo(x + rad * .26, y - rad * .82, x + rad, y - rad * .1); c.bezierCurveTo(x + rad, y + rad * .58, x + rad * .56, y + rad, x, y + rad); c.bezierCurveTo(x - rad * .56, y + rad, x - rad, y + rad * .58, x - rad, y - rad * .1); c.quadraticCurveTo(x - rad * .26, y - rad * .82, x, y - rad * 1.58); c.closePath(); c.clip();
      /* tiny different-angle reflections of her face */
      const side = .34 + .18 * s4; const qx = .265 + .34 * s2, qy = .255 + .31 * s3;
      const sx = clamp(qx - side * .5, 0, 1 - side) * this.cover.naturalWidth, sy = clamp(qy - side * .5, 0, 1 - side) * this.cover.naturalHeight, sw = side * this.cover.naturalWidth;
      c.globalAlpha = a * .92; c.drawImage(this.cover, sx, sy, sw, sw, x - rad * 1.28, y - rad * 1.28, rad * 2.56, rad * 2.56);
      /* cyan/violet water tint & gloss */
      c.globalCompositeOperation = 'screen'; const tint = c.createLinearGradient(x - rad, y - rad, x + rad, y + rad); tint.addColorStop(0, `rgba(111,230,255,${.36 * a})`); tint.addColorStop(.5, `rgba(90,80,255,${.1 * a})`); tint.addColorStop(1, `rgba(226,132,255,${.3 * a})`);
      c.fillStyle = tint; c.fillRect(x - rad * 1.4, y - rad * 1.4, rad * 2.8, rad * 2.8);
      c.fillStyle = `rgba(255,255,255,${.42 * a})`; c.beginPath(); c.ellipse(x - rad * .38, y - rad * .46, rad * .22, rad * .11, -.7, 0, TAU); c.fill();
      c.restore();
      /* glassy rim */
      c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(179,243,255,${.7 * a})`; c.lineWidth = 1.8 * u; c.shadowColor = '#5adfff'; c.shadowBlur = 13 * u;
      c.beginPath(); c.moveTo(x, y - rad * 1.58); c.quadraticCurveTo(x + rad * .26, y - rad * .82, x + rad, y - rad * .1); c.bezierCurveTo(x + rad, y + rad * .58, x + rad * .56, y + rad, x, y + rad); c.bezierCurveTo(x - rad * .56, y + rad, x - rad, y + rad * .58, x - rad, y - rad * .1); c.quadraticCurveTo(x - rad * .26, y - rad * .82, x, y - rad * 1.58); c.stroke(); c.restore();
    }
    c.restore();
  }

  /* ── 2:08–2:38 · 3D spherical spectrum wrapped around her body ─ */
  _drawSphere(s) {
    const t = s.t, W = this.W, H = this.H, c = this.ctx, u = this._unit();
    const vis = band(t, 127.8, 129.0, 156.95, 157.75); if (vis < .01) return;
    const cx = s.heroX * W, cy = s.heroY * H + s.heroH * H * .025;
    const impl = clamp(s.implode || 0, 0, 1), appear = .42 + .58 * smooth(128.0, 129.5, t);
    const hs = s.heroH * H, R = hs * .37 * (1 - .9 * impl) * appear;
    if (R < 8) return;
    const wd = s.waveData, wl = wd ? wd.length : 1;
    const spin = t * .42 + Math.pow(impl, 1.5) * 6.0 + s.bass * .15;
    const cols = ['#62e8ff', '#8eeaff', '#a7a4ff', '#c28cff', '#ee8dff', '#ff8edf', '#f5d0fe', '#ffffff'];
    const faceX = s.heroX * W - .02 * W, faceY = s.heroY * H - .012 * H, frx = hs * .165, fry = hs * .215;
    const lats = [-1.25, -0.94, -0.63, -0.31, 0, .31, .63, .94, 1.25];
    const kick = Math.min(1.25, s.kick || 0);
    c.save(); c.globalCompositeOperation = 'lighter';
    /* halo orbits */
    for (let k = 0; k < 3; k++) {
      c.save(); c.translate(cx, cy); c.rotate((k - 1) * .42 + Math.sin(t * .23 + k) * .1);
      c.globalAlpha = vis * .25 * (1 - .4 * impl); c.strokeStyle = k % 2 ? '#ab8fff' : '#66e8ff'; c.lineWidth = 1.6 * u; c.setLineDash([5 * u, 7 * u]); c.lineDashOffset = -t * 22 * u;
      c.beginPath(); c.ellipse(0, 0, R * 1.05, R * .29, 0, 0, TAU); c.stroke(); c.setLineDash([]); c.restore();
    }
    for (let pass = 0; pass < 2; pass++) {
      for (let li = 0; li < lats.length; li++) {
        const lat = lats[li], cl = Math.cos(lat), sl = Math.sin(lat);
        for (let j = 0; j < 32; j++) {
          const lon = j / 32 * TAU + spin + li * .2, z3 = cl * Math.cos(lon);
          if (pass === 0 ? z3 >= 0 : z3 < 0) continue;
          const x3 = cl * Math.sin(lon), y3 = sl;
          const px = cx + x3 * R * 1.05, py = cy + y3 * R * .94;
          const fx = (px - faceX) / frx, fy = (py - faceY) / fry;
          if (fx * fx + fy * fy < 1) continue;
          if (px < -20 || px > W + 20 || py < -20 || py > H + 20) continue;
          const amp = wd ? Math.min(1, Math.abs(wd[Math.min(wl - 1, Math.floor(j / 32 * (wl - 1)))])) : .35;
          const tw = .6 + .4 * Math.sin(t * 3.1 + li * 1.4 + j * .88);
          const sz = ((pass === 0 ? 6.4 : 3.0) + amp * (pass === 0 ? 16 : 7.5) + (li === 4 ? 3 : 0) + kick * (pass === 0 ? 4 : 1.2)) * u * (1 - .2 * impl);
          const ci = Math.min(cols.length - 1, Math.floor(((j / 32 + li * .105 + amp * .2 + t * .03) % 1 + 1) % 1 * cols.length));
          const alpha = vis * (pass === 0 ? .76 : .26) * (1 - .55 * impl) * tw;
          c.globalAlpha = clamp(alpha * .18, 0, 1); c.fillStyle = cols[ci]; c.beginPath(); c.arc(px, py, sz * 1.9, 0, TAU); c.fill();
          c.globalAlpha = clamp(alpha, 0, 1); c.beginPath(); c.arc(px, py, sz, 0, TAU); c.fill();
          if (pass === 0 && (amp > .52 || j % 4 === 0)) {
            c.globalAlpha = clamp(alpha * .76, 0, 1); c.strokeStyle = cols[ci]; c.lineWidth = Math.max(1, sz * .34);
            c.beginPath(); c.moveTo(px, py); c.lineTo(px + x3 * sz * (0.6 + amp * 1.8), py + y3 * sz * (0.6 + amp * 1.8)); c.stroke();
          }
        }
      }
    }
    /* bright core pulse behind her shoulders */
    const rg = c.createRadialGradient(cx, cy, 0, cx, cy, R * .95); rg.addColorStop(0, `rgba(102,225,255,${.09 * vis})`); rg.addColorStop(.6, `rgba(143,95,255,${.06 * vis})`); rg.addColorStop(1, 'rgba(40,20,110,0)');
    c.fillStyle = rg; c.beginPath(); c.arc(cx, cy, R * .95, 0, TAU); c.fill();
    c.restore();
  }

  /* ── 1:52–2:08 · cyan filter shockwave sweeps across the frame ─ */
  _drawShockwave(s) {
    const t = s.t, W = this.W, H = this.H, c = this.ctx, u = this._unit();
    const a = band(t, 112.15, 113.3, 127.4, 128.4); if (a < .008) return;
    const period = BAR * 2, p = fract((t - 112.2) / period);
    c.save(); c.globalCompositeOperation = 'screen';
    for (let k = 0; k < 2; k++) {
      const pp = fract(p + k * .5), x = lerp(-W * .16, W * 1.16, pp), env = Math.pow(Math.sin(Math.PI * pp), .45) * (k ? .48 : 1);
      const ww = W * (.045 + .02 * k), gg = c.createLinearGradient(x - ww, 0, x + ww, 0);
      gg.addColorStop(0, 'rgba(34,211,238,0)'); gg.addColorStop(.36, `rgba(54,217,255,${.1 * a * env})`); gg.addColorStop(.52, `rgba(164,244,255,${.3 * a * env})`); gg.addColorStop(.61, `rgba(245,254,255,${.48 * a * env})`); gg.addColorStop(.7, `rgba(143,128,255,${.19 * a * env})`); gg.addColorStop(1, 'rgba(120,90,255,0)');
      c.fillStyle = gg; c.fillRect(x - ww, 0, ww * 2, H);
      c.globalAlpha = a * env * .7; c.strokeStyle = '#c6f7ff'; c.lineWidth = 1.3 * u; c.beginPath(); c.moveTo(x + ww * .11, 0); c.lineTo(x + ww * .11, H); c.stroke();
      c.globalAlpha = a * env * .4; c.strokeStyle = '#75e8ff'; c.beginPath(); c.moveTo(x - ww * .22, 0); c.lineTo(x - ww * .22, H); c.stroke();
    }
    c.restore();
  }

  /* ── 1:52–2:08 · light wings unfolded behind the heroine ─── */
  _cutHeroFromEnv(s) {
    const c = this.ctx, W = this.W, H = this.H, cx = s.heroX * W, cy = s.heroY * H, hs = s.heroH * H;
    c.save(); c.globalCompositeOperation = 'destination-out';
    const cut = (x, y, rx, ry) => {
      c.save(); c.translate(x, y); c.scale(rx, ry);
      const g = c.createRadialGradient(0, 0, .56, 0, 0, 1.08); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.8, 'rgba(0,0,0,.97)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1.1, 0, TAU); c.fill(); c.restore();
    };
    cut(cx - .015 * W, cy - .015 * H, hs * .17, hs * .24);
    cut(cx + .015 * W, cy + hs * .225, hs * .22, hs * .255);
    c.restore();
  }
  _drawWings(s) {
    const t = s.t, W = this.W, H = this.H, c = this.ctx, u = this._unit();
    const env = band(t, 112.35, 113.6, 126.75, 128.3); if (env < .008) return;
    const open = smooth(113.0, 119.3, t) * (1 - .1 * smooth(126.2, 127.8, t));
    if (open < .012) return;
    const cx = s.heroX * W, hs = s.heroH * H, ay = s.heroY * H + hs * .175;
    const pal = this.paletteSprites, palN = pal.length;
    const nxBase = 0, nyBase = 1;
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let side = -1; side <= 1; side += 2) {
      const rootG = c.createRadialGradient(cx + side * hs * .07, ay, 0, cx + side * hs * .07, ay, hs * .28);
      rootG.addColorStop(0, `rgba(174,232,255,${.3 * env * open})`); rootG.addColorStop(.45, `rgba(154,108,255,${.13 * env * open})`); rootG.addColorStop(1, 'rgba(80,50,180,0)');
      c.globalAlpha = 1; c.fillStyle = rootG; c.fillRect(cx + side * hs * .07 - hs * .3, ay - hs * .3, hs * .6, hs * .6);
      for (let k = 0; k < 11; k++) {
        const fk = k / 10, appear = smooth(k * .05, k * .05 + .32, open); if (appear < .008) continue;
        const len = hs * (.64 - .19 * fk) * open * appear * (1 + .02 * Math.sin(t * 2.1 + k));
        const ang = side * (.23 + 1.16 * fk);
        const rx0 = cx + side * hs * (.04 + .03 * fk), ry0 = ay + hs * (.05 * (fk - .15)) + Math.sin(t * 1.4 + k * .7 + side) * hs * .014 * open;
        const tipX = rx0 + Math.sin(ang) * len, tipY = ry0 - Math.cos(ang) * len * .95;
        const ctrlX = rx0 + Math.sin(ang) * len * .5 + side * hs * .04, ctrlY = ry0 - Math.cos(ang) * len * .75 - hs * .02;
        /* luminous feather membrane (filled between the curves) */
        const ptF = (q) => { const iq = 1 - q; return [iq * iq * rx0 + 2 * iq * q * ctrlX + q * q * tipX, iq * iq * ry0 + 2 * iq * q * ctrlY + q * q * tipY]; };
        const pA = ptF(0), pB = ptF(1), fg = c.createLinearGradient(pA[0], pA[1], pB[0], pB[1]);
        fg.addColorStop(0, 'rgba(188,242,255,.42)'); fg.addColorStop(.35, k % 2 ? 'rgba(106,224,255,.3)' : 'rgba(176,144,255,.3)'); fg.addColorStop(1, 'rgba(255,118,232,.06)');
        c.globalAlpha = env * appear * .74; c.fillStyle = fg; c.beginPath();
        for (let j = 0; j <= 16; j++) { const q = j / 16, pp = ptF(q), ww = hs * .05 * Math.pow(Math.sin(q * Math.PI), .7) * (1 - .35 * q); const x = pp[0] - nxBase * ww * side, y = pp[1] - nyBase * ww * side; if (j === 0) c.moveTo(x, y); else c.lineTo(x, y); }
        for (let j = 16; j >= 0; j--) { const q = j / 16, pp = ptF(q), ww = hs * .05 * Math.pow(Math.sin(q * Math.PI), .7) * (1 - .35 * q); c.lineTo(pp[0] + nxBase * ww * side, pp[1] + nyBase * ww * side); }
        c.closePath(); c.fill();
        /* feather spine */
        c.globalAlpha = env * appear * .32; c.strokeStyle = k % 2 ? '#9cecff' : '#d8b1ff'; c.lineWidth = 1.5 * u;
        c.beginPath(); c.moveTo(rx0, ry0); c.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY); c.stroke();
        const N = 34;
        for (let j = 0; j < N; j++) {
          const q = j / (N - 1), iq = 1 - q, px = iq * iq * rx0 + 2 * iq * q * ctrlX + q * q * tipX, py = iq * iq * ry0 + 2 * iq * q * ctrlY + q * q * tipY;
          const hue = clamp(.08 + fk * .26 + q * .48 + .08 * Math.sin(t * 1.8 + k + j * .2), 0, 1);
          const tw = .46 + .54 * Math.pow(.5 + .5 * Math.sin(t * 5.3 + k * 1.5 + q * 11), 2);
          const ds = (13 + 22 * (1 - q * .48)) * u * (.72 + .2 * Math.sin(t * 3.1 + k + j * .45));
          const a = env * appear * tw * (.3 + .62 * Math.pow(q, .62) + (j === 0 ? .2 : 0));
          this._dot(pal[Math.floor(hue * (palN - 1))], px, py, ds, a);
          if (j % 4 === 1) { const ox = px + side * 8 * u * (1 - q), oy = py + 8 * u * q; this._dot(pal[Math.floor(clamp(hue + .12, 0, 1) * (palN - 1))], ox, oy, ds * .55, a * .55); }
        }
      }
    }
    c.restore();
    /* wings are meant to sit behind her: erase the env layer under the heroine so WebGL shows through */
    this._cutHeroFromEnv(s);
  }

  /* palette sprites / small glow sprites are borrowed from the FX renderer at boot */
  setSharedSprites(fx) {
    this.paletteSprites = fx.paletteSprites || [];
    this.sparkCyan = fx.spr ? fx.spr.cyan : null; this.sparkViolet = fx.spr ? fx.spr.violet : null;
    this.sparkWarm = fx.spr ? fx.spr.warm : null; this.sparkWhite = fx.spr ? fx.spr.white : null;
  }
}
