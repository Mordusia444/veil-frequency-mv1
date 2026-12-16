/* ═══════════════════════════════════════════════════════════════
   10 · TIMELINE — VEIL FREQUENCY / ヴェイル・フリークエンシー
   180.00 s · 124 BPM · 93 bars · 11 scenes
   No lyric lines live here: only pulse windows, scene state and
   environment-typography cues. The film never renders subtitles.
   ═══════════════════════════════════════════════════════════════ */
const DURATION = 180;
const BPM = 124;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;

const SECTIONS = [
  { id: 'void',    start: 0,   end: 5,   name: 'BLACK RAIN' },
  { id: 'puddle',  start: 5,   end: 11,  name: 'PUDDLE ECHO' },
  { id: 'intro',   start: 11,  end: 18,  name: 'COVER REVEAL' },
  { id: 'verse1',  start: 18,  end: 42,  name: 'NEON BLEED', cues: [18, 22, 26, 30, 34, 36, 38, 40, 42] },
  { id: 'pre1',    start: 42,  end: 58,  name: 'BETWEEN WORLDS', cues: [42, 46, 50, 54, 58] },
  { id: 'chorus1', start: 58,  end: 88,  name: 'UNSEEN', cues: [58, 62.2, 66.6, 70.8, 75, 79, 83.2, 87.6, 88] },
  { id: 'verse2',  start: 88,  end: 112, name: 'NAMELESS COLOR', cues: [88, 91, 94, 96, 100, 104, 108, 110, 112] },
  { id: 'pre2',    start: 112, end: 128, name: 'LIGHT WINGS', cues: [112, 116, 120, 124, 128] },
  { id: 'chorus2', start: 128, end: 158, name: 'GHOST IN THE MAZE', cues: [128, 132.2, 136.6, 140.8, 145, 149, 153.2, 157.6, 158] },
  { id: 'bridge',  start: 158, end: 172, name: 'STATIC / AIR', cues: [158, 161.5, 165, 166, 168.5, 172] },
  { id: 'outro',   start: 172, end: 180, name: 'THE LAST PIXEL' }
];
SECTIONS.forEach((sec, idx) => {
  sec.index = idx;
  if (!sec.cues) sec.cues = [sec.start, sec.end];
});

function sectionIndexAt(t) {
  t = clamp(t, 0, DURATION - 0.0001);
  for (let i = SECTIONS.length - 1; i >= 0; i--) if (t >= SECTIONS[i].start) return i;
  return 0;
}

/** Beat markers at which the renderer flashes exactly two cel-sketch frames. */
const CEL_TRIGGERS = [
  20.15, 22.05, 26.85, 30.45, 35.05, 37.35,
  50.9, 52.35, 54.5, 56.85,
  60.45, 64.1, 67.25, 69.15, 71.55, 73.3, 75.2, 77.0, 79.5, 81.1, 84.25, 86.1,
  89.2, 91.2, 95.3, 97.15, 97.45, 97.75, 98.6, 99.35, 100.05, 101.1, 102.4, 103.15, 105.15, 107.65, 109.95, 111.2,
  113.1, 115.55, 117.0, 119.45, 121.0, 123.3, 125.55, 127.0,
  128.45, 129.55, 131.15, 133.05, 134.5, 135.3, 137.1, 138.25, 139.7, 141.0, 142.25, 143.15, 144.5, 146.05, 147.3, 148.1, 150.3, 151.2, 152.35, 153.9, 155.15, 156.3,
  159.1, 160.35, 162.6, 163.15, 164.7, 166.1, 167.35, 168.9, 169.6, 170.8,
  173.15, 174.1, 175.3, 176.2, 177.15
];

class TimelineDirector {
  baseState(t, f) {
    const beatPos = t / BEAT, beatPhase = fract(beatPos), beatInBar = Math.floor(beatPos) % 4, bar = Math.floor(t / BAR);
    const gridK = Math.exp(-beatPhase * 5.4) * (beatInBar === 0 ? 1 : 0.84);
    const halfK = Math.exp(-fract(t / (BEAT * 2)) * 4.6);
    const bass = clamp((f && f.bass) || 0, 0, 1.6), mid = clamp((f && f.mid) || 0, 0, 1.6), high = clamp((f && f.high) || 0, 0, 1.6);
    const energy = clamp(0.45 * bass + 0.35 * mid + 0.2 * high, 0, 1.45);
    const sIdx = sectionIndexAt(t), section = SECTIONS[sIdx];
    const s = {
      t, u: t - section.start, dur: section.end - section.start, sectionIndex: sIdx, section, sectionId: section.id,
      beatPhase, beatInBar, bar, gridK, halfK, bass, mid, high, energy, live: !!(f && f.live), waveData: (f && f.wave) || null,
      kick: clamp(0.58 * gridK + 0.82 * bass + 0.14 * mid, 0, 1.45),
      /* WebGL defaults */
      heroX: 0.615, heroY: 0.49, heroH: 1.0, heroAlpha: 1, heroReveal: 1, halo: 0.5, dissolve: 0, breath: 0.35,
      bgDim: 0.76, sky: 0, exposure: 0.97, fade: 1, flash: 0,
      mirror: 0, mirrorHero: 0, foldY: 0.59, foldWarp: 0.4, kaleido: 0, tunnel: 0, fractal: 0, fractalZoom: 1, ghost: 0,
      chroma: 0.0008, staticAmt: 0.02, iris: 0, tide: 0, grain: 0.024, vignette: 0.65, titleDots: 0, titleRow: 0, warm: 0,
      panX: 0, panY: 0, bgZoom: 1, air: 0, cold: 0, glitch: 0, fisheye: 0, sketch: 0, scan: 0.14, flipX: 0,
      /* Canvas FX defaults */
      waveY: 0.49, waveGain: 1, waveGlow: 1, waveReveal: 1, waveFreq: 1, waveWhite: 0.25,
      rainSpeed: 1, rainAlpha: 0.75, rainLight: 0, rainBend: 0, rainNeedle: 0, rainPixel: 0,
      fog: 0.5, fogShift: 0, sparks: 0.2, sparksMode: 0, fire: 0, dust: 0, watchers: 0, bleed: 0,
      ripples: 0, rippleX: 0.14, rippleY: 0.665, eq: 0, maze: 0, charge: 0, horizonGlow: 0, horizonY: 0.58,
      hoverDrops: 0, whisper: 0, fxOpacity: 1, ring: 0, calm: 0, burst: 0, implode: 0, shockwave: 0,
      floatDrops: 0, finalRipple: 0, finalWhite: 0, finalBlack: 0, laser: 0, dotRain: 0, xray: 0,
      zoom: 1, shakeX: 0, shakeY: 0
    };
    this['scene_' + section.id](s, t - section.start, t, section);
    s.waveY = s.heroY;
    s.foldY = clamp(s.foldY, 0.2, 0.92);
    s.fxOpacity = clamp(s.fxOpacity, 0, 1);
    s.fade = clamp(s.fade, 0, 1);
    s.exposure = clamp(s.exposure, 0, 1.25);
    s.zoom = clamp(s.zoom, 1, 1.09);
    return s;
  }

  _w(cues, i, t, f = 0.32) {
    const a = cues[i], b = cues[i + 1];
    if (a == null || b == null) return 0;
    return Math.min(smooth(a, a + f, t), 1 - smooth(b - f, b - 0.02, t));
  }

  /* ── 0:00–0:05 · black rain, laser & pixel burst ────────── */
  scene_void(s, u, t) {
    s.fade = 0; s.bgDim = 0; s.exposure = 0; s.heroAlpha = 0; s.heroReveal = 0; s.halo = 0;
    s.waveReveal = 0; s.waveGain = 0; s.waveGlow = 0; s.titleDots = 0;
    s.fog = 0; s.sparks = 0.08; s.sparksMode = 0; s.rainAlpha = 0; s.rainLight = 0;
    s.laser = smooth(0.05, 1.36, u) * (1 - smooth(1.46, 1.74, u));
    s.dotRain = smooth(1.40, 1.92, u);
    s.rainAlpha = 0.32 * s.dotRain;
    s.rainSpeed = 1.0; s.rainLight = 0.2;
    s.glitch = 0.85 * Math.exp(-Math.pow((u - 1.52) / 0.085, 2)) + 0.07 * band(u, 2.0, 2.3, 4.6, 4.95) * (0.5 + 0.5 * Math.sin(u * 11.0));
    s.scan = 0.26; s.sparks = 0.1 + 0.15 * s.dotRain;
    s.zoom = 1.0; s.shakeX = 0; s.shakeY = 0;
  }

  /* ── 0:05–0:11 · macro puddle & reflection world ────────── */
  scene_puddle(s, u, t) {
    const up = smooth(4.9, 6.0, u);               // camera begins rising at 9.9 s
    s.fade = up * 0.95; s.bgDim = 0.08 + 0.6 * up; s.exposure = 0.75 + 0.2 * up; s.heroAlpha = 0;
    s.laser = 0; s.dotRain = 0; s.rainAlpha = 0; s.rainLight = 0; s.scan = 0.24;
    s.waveReveal = 0; s.waveGain = 0; s.waveGlow = 0; s.titleDots = 0; s.fog = 0.08;
    s.heroReveal = 0.36 * up; s.heroAlpha = 0.45 * up; s.heroY = 0.525; s.heroH = 1.02; s.heroX = 0.62 + 0.015 * up;
    s.halo = 0.3 * up; s.sparks = 0.05;
    s.glitch = 0.06 * band(u, 0.2, 0.4, 4.6, 5.0);
  }

  /* ── 0:11–0:18 · cover emergence & dot wordmark ─────────── */
  scene_intro(s, u, t) {
    const reveal = smooth(0.8, 6.2, u), lift = smoother(0.2, 6.2, u), e = s.energy;
    s.heroX = 0.625 + 0.01 * Math.sin(u * 0.23);
    s.heroY = lerp(0.535, 0.49, lift);
    s.heroH = lerp(1.025, 1.0, lift);
    s.heroReveal = (0.32 + 0.68 * reveal) * 0.999 + 0.001;
    s.heroAlpha = 0.42 + 0.58 * smooth(0.0, 2.2, u);
    s.halo = 0.28 + 0.34 * reveal;
    s.breath = 0.45;
    s.bgDim = 0.34 + 0.43 * smooth(0.2, 4.6, u);
    s.exposure = 0.82 + 0.16 * smooth(0.0, 4.0, u);
    s.fade = 1;
    s.fog = 0.34 + 0.46 * smooth(0.6, 5.4, u);
    s.fogShift = 0.06 * Math.sin(u * 0.5);
    s.scan = 0.17;
    s.waveReveal = smooth(0.45, 6.6, u);
    s.waveGain = 0.3 + 0.78 * smooth(0.4, 5.6, u) + 0.1 * e;
    s.waveGlow = 0.5 + 0.8 * smooth(1.5, 6.5, u);
    s.waveFreq = 0.82 + 0.5 * smooth(3, 7, u);
    s.waveWhite = 0.18 + 0.38 * smooth(2.6, 6.6, u);
    s.rainAlpha = 0.55 + 0.22 * smooth(0, 4, u); s.rainSpeed = 1.0; s.rainLight = 0.08 * reveal;
    s.sparks = 0.12 + 0.26 * smooth(1.5, 5.5, u); s.sparksMode = 0;
    s.chroma = 0.0005 + 0.0012 * smooth(1.5, 5.5, u) + 0.0007 * s.energy;
    s.staticAmt = 0.028 + 0.02 * smooth(2, 6, u);
    s.titleDots = 0.29 * smooth(1.1, 4.4, u) * (1 - 0.15 * smooth(6.4, 7.0, u));
    s.titleRow = 0;
    s.horizonGlow = 0.2 * smooth(4.8, 7.0, u);
    s.horizonY = s.heroY;
    s.glitch = 0.05 * (0.5 + 0.5 * Math.sin(u * 5.3)) * smooth(0, 3, u);
    s.fisheye = 0.05 * smooth(3.5, 7, u);
    s.panX = 0; s.panY = 0; s.bgZoom = 1.0 + 0.03 * smooth(0, 7, u);
    s.zoom = 1.004 + 0.006 * s.gridK * 0.35;
  }

  /* ── 0:18–0:42 · Verse I ───────────────────────────────── */
  scene_verse1(s, u, t, sec) {
    const e = s.energy;
    const c0 = sec.cues;
    const w0 = this._w(c0, 0, t, 0.7), w1 = this._w(c0, 2, t, 0.8), w2 = this._w(c0, 4, t, 0.8), w3 = this._w(c0, 6, t, 0.3);
    const bend = band(t, 26.2, 27.8, 33.2, 34.25);
    const portalW = band(t, 34.1, 35.4, 41.3, 42.35);
    const humW = band(t, 38.0, 38.7, 41.5, 42.25);
    const breathW = band(t, 39.3, 40.0, 41.7, 42.3);
    const hoverW = band(t, 39.2, 40.0, 41.9, 42.3);
    const q = smooth(18, 34, t);
    s.heroX = 0.618 - 0.024 * w0 - 0.006 * q + 0.012 * bend * Math.sin(t * 0.35) + 0.012 * portalW;
    s.heroY = 0.494 + 0.006 * Math.sin(t * 0.31) - 0.008 * portalW + 0.004 * Math.sin(t * 0.7) * breathW;
    s.heroH = 1.0 - 0.045 * w0 + 0.028 * q - 0.01 * bend + 0.035 * Math.sin(Math.PI * portalW) + 0.008 * s.gridK * portalW;
    s.heroReveal = 1; s.heroAlpha = 1;
    s.halo = 0.46 + 0.1 * Math.sin(t * 0.47) + 0.15 * e + 0.1 * bend + 0.12 * breathW;
    s.breath = 0.35 + 0.45 * breathW;
    s.bgDim = 0.75 + 0.035 * smooth(18, 34, t) - 0.07 * bend - 0.12 * portalW;
    s.exposure = 0.95 + 0.04 * smooth(18, 26, t) - 0.06 * bend + 0.02 * e + 0.05 * portalW - 0.04 * Math.sin(Math.PI * portalW);
    s.fade = 1;
    s.fog = 0.47 + 0.09 * Math.sin(u * 0.5) + 0.2 * w0 + 0.1 * bend + 0.26 * breathW + 0.08 * w3;
    s.fogShift = -0.15 * w0 - 0.08 * bend + 0.16 * portalW;
    s.waveGain = 0.82 + 0.22 * e + 0.18 * s.bass + 0.1 * s.gridK + 0.12 * bend + 0.14 * portalW;
    s.waveGlow = 0.84 + 0.24 * e + 0.15 * bend + 0.22 * humW;
    s.waveFreq = 0.92 + 0.2 * e + 0.3 * bend + 0.35 * portalW;
    s.waveWhite = 0.16 + 0.1 * smooth(18, 34, t) + 0.14 * portalW + 0.2 * humW;
    s.rainAlpha = 0.77; s.rainSpeed = lerp(1.0, 0.16, bend) + 0.02 * Math.sin(t * 0.4);
    s.rainLight = 0.0 + 0.12 * bend; s.rainBend = bend;
    s.chroma = 0.0006 + 0.0017 * s.mid + 0.0022 * bend + 0.001 * humW;
    s.ghost = 0.22 * bend + 0.08 * w0;
    s.kaleido = 0; s.tunnel = 0; s.fractal = 0; s.iris = 0;
    s.air = 0.95 * bend;
    s.panX = 0.055 * w0 - 0.035 * smooth(18, 26, t) - 0.02 * smooth(34, 42, t);
    s.panY = 0.0;
    s.bgZoom = 1.025 + 0.03 * smooth(34, 42, t) - 0.02 * smooth(18, 26, t);
    s.mirror = smooth(37.6, 39.5, t) * (0.28 + 0.1 * smooth(39.5, 42, t));
    s.foldY = 0.61 - 0.02 * smooth(37.8, 42, t);
    s.foldWarp = 0.35;
    s.mirrorHero = 0;
    s.ripples = portalW * (0.38 + 0.24 * Math.min(1, s.bass + 0.25)) + 0.15 * humW;
    s.rippleX = lerp(0.45, 0.14, humW); s.rippleY = lerp(0.77, 0.665, humW);
    s.hoverDrops = hoverW;
    s.horizonGlow = 0.12 + 0.16 * portalW + 0.13 * humW;
    s.horizonY = s.foldY;
    s.sparks = 0.14 + 0.2 * e + 0.36 * hoverW + 0.3 * bend * s.gridK;
    s.sparksMode = 0;
    s.titleDots = 0.29 * (1 - smooth(0.0, 1.3, u));
    s.titleRow = 0;
    s.charge = 0; s.cold = 0; s.shockwave = 0; s.glitch = 0.04 * bend * Math.sin(t * 13.0) ** 4 + 0.05 * w3;
    s.fisheye = 0.07 * bend + 0.06 * portalW;
    s.scan = 0.16 + 0.08 * w0 + 0.06 * bend;
    s.zoom = 1.008 + 0.007 * s.gridK * (0.4 + 0.6 * portalW) + 0.006 * bend;
    s.shakeX = 0; s.shakeY = 0;
  }

  /* ── 0:42–0:58 · Pre-Chorus I ──────────────────────────── */
  scene_pre1(s, u, t, sec) {
    const c0 = sec.cues;
    const first = band(t, 42, 42.6, 49.5, 50.4), second = band(t, 50.0, 50.7, 57.8, 58.02);
    const rp = Math.pow(smooth(50.0, 58.0, t), 1.45);
    const k = Math.min(1.1, s.kick);
    s.heroX = 0.61 + 0.008 * Math.sin(t * 0.34) + 0.012 * rp;
    s.heroY = 0.49 + 0.006 * Math.sin(t * 0.7) + 0.008 * Math.sin(t * 1.2) * rp;
    s.heroH = 1.03 - 0.035 * smooth(50, 58, t) + 0.022 * k * rp + 0.007 * Math.sin(t * 0.8);
    s.heroReveal = 1; s.heroAlpha = 1;
    s.halo = 0.62 + 0.3 * first + 0.42 * rp + 0.12 * s.gridK * rp;
    s.breath = 0.4;
    s.bgDim = 0.69 + 0.07 * first - 0.05 * rp;
    s.mirror = (0.3 + 0.64 * smooth(42.0, 44.8, t)) * (1 - 0.08 * smooth(56.8, 58.0, t));
    s.mirrorHero = 0.06 * (1 - first);
    s.foldY = 0.585 - 0.05 * smooth(44, 56, t);
    s.foldWarp = 0.36 + 0.5 * smooth(46, 57, t);
    s.fog = 0.43 - 0.16 * first - 0.24 * rp;
    s.fogShift = -0.16 * rp;
    s.rainSpeed = lerp(1.0, -2.75, smooth(50.1, 53.4, t));
    s.rainAlpha = 0.74 + 0.16 * rp;
    s.rainLight = 0.12 * first + 0.2 * rp;
    s.rainNeedle = smooth(50.3, 53.2, t);
    s.rainBend = 0;
    s.waveGain = 1.05 + 0.56 * first + 0.42 * rp + 0.28 * k * rp + 0.12 * s.energy;
    s.waveGlow = 1.08 + 0.58 * first + 0.75 * rp + 0.25 * k;
    s.waveFreq = 1.05 + 0.45 * first + 2.25 * rp;
    s.waveWhite = 0.25 + 0.16 * first + 0.45 * rp;
    s.chroma = 0.001 + 0.0022 * first + 0.003 * rp + 0.003 * k * rp;
    s.exposure = 0.955 + 0.03 * first + 0.07 * rp + 0.14 * Math.pow(smooth(55.2, 58.0, t), 2.2);
    s.flash = 0.065 * Math.pow(smooth(56.75, 58.0, t), 3) + 0.02 * s.gridK * rp;
    s.horizonGlow = 0.46 + 0.2 * first + 0.45 * rp + 0.24 * s.gridK * rp;
    s.horizonY = s.foldY;
    s.sparks = 0.25 + 0.3 * first + 0.65 * rp; s.sparksMode = 1;
    s.ghost = 0.08 * first + 0.16 * rp;
    s.kaleido = 0; s.fractal = 0; s.tunnel = 0.12 * band(t, 55.2, 57.2, 58, 58.6);
    s.staticAmt = 0.03 + 0.04 * first + 0.06 * rp;
    s.cold = smooth(50.2, 52.4, t) * (1 - 0.25 * smooth(57.2, 58.0, t));
    s.charge = rp * 0.96;
    s.shockwave = 0;
    s.titleDots = 0.17 * first * (1 - smooth(48.8, 50.2, t));
    s.titleRow = 0;
    s.iris = 0; s.tide = 0; s.air = 0;
    s.glitch = 0.05 * first + 0.08 * rp * Math.pow(s.gridK, 3) + 0.045 * second * Math.max(0, Math.sin(t * 9.0));
    s.fisheye = 0.07 * rp;
    s.scan = 0.2 + 0.13 * second;
    s.foldY = clamp(s.foldY, 0.5, 0.61);
    s.zoom = 1.012 + 0.016 * k * rp + 0.007 * rp + 0.005 * first * s.gridK;
    s.shakeX = 0.8 * k * rp * Math.sin(t * 60.0); s.shakeY = 0.6 * k * rp * Math.cos(t * 67.0);
  }

  /* ── 0:58–1:28 · Chorus I ──────────────────────────────── */
  scene_chorus1(s, u, t, sec) {
    const e = s.energy, c0 = sec.cues;
    const k = clamp(0.55 * s.kick + 0.45 * (0.45 * s.bass + 0.55 * s.gridK), 0, 1.25);
    const kick = clamp(k * 0.92 + 0.16 * e, 0, 1.3);
    const impact = Math.exp(-u * 2.9);
    const wA = this._w(c0, 0, t, 0.6), wB = this._w(c0, 2, t, 0.45), wC = this._w(c0, 4, t, 0.45), wD = this._w(c0, 6, t, 0.5);
    const wB1 = this._w(c0, 1, t, 0.5), wB2 = this._w(c0, 2, t, 0.5), wB3 = this._w(c0, 3, t, 0.5), wB4 = this._w(c0, 4, t, 0.5), wB5 = this._w(c0, 5, t, 0.5), wB6 = this._w(c0, 6, t, 0.6);
    const close = smooth(58.0, 60.25, t) * (1 - smooth(62.0, 63.7, t));
    const pull = wB3 * smooth(70.8, 72.3, t) * (1 - smooth(74.3, 75.1, t));
    const coldTail = 0;
    s.heroX = 0.61 + (0.635 - 0.61) * close + 0.028 * wB5 * 0.5 * Math.sin((t - 79) * 1.45) - 0.01 * wD + 0.012 * Math.sin(t * 0.37) * (1 - close);
    s.heroY = 0.49 + (0.605 - 0.49) * close - 0.038 * pull + 0.006 * Math.sin(t * 0.7) + 0.005 * kick * (1 - close);
    s.heroH = 1.03 + 2.02 * close + 0.032 * kick * (1 - close * 0.7) + 0.012 * Math.sin(u * 0.8) * (1 - close) - 0.042 * pull - 0.028 * wB5 + 0.03 * close * (1 - smooth(58.6, 61.5, t)) * 0.0;
    s.heroReveal = 1; s.heroAlpha = 1;
    s.halo = 0.9 + 0.25 * e + 0.22 * impact + 0.15 * close;
    s.breath = 0.35;
    s.bgDim = lerp(0.43, 0.55, wB) + 0.05 * e - 0.04 * impact - 0.03 * wD;
    s.kaleido = (0.38 + 0.30 * smooth(58.0, 61.0, t)) * (1 - 0.55 * wB) * (1 - 0.35 * wD) + 0.14 * wC;
    s.tunnel = (0.88 + 0.16 * s.high) * (1 - 0.45 * wB) * (1 - 0.5 * wD) + 0.16 * wC;
    s.fractal = 0.48 * smooth(58.0, 60.4, t) * (1 - 0.45 * wB) * (1 - 0.7 * wD) + 0.15 * wC + 0.18 * wB4 * smooth(75, 77, t);
    s.fractalZoom = 1.0 + 0.07 * Math.sin(u * 0.33) + 0.06 * kick;
    s.ghost = 0.28 + 0.16 * wB1 + 0.58 * wB5 * 0.55 + 0.2 * wC - 0.12 * wD;
    s.chroma = 0.003 + 0.0062 * kick + 0.004 * impact + 0.003 * wC;
    s.waveGain = 1.52 + 0.48 * kick + 0.2 * e + 0.22 * impact - 0.1 * wD + 0.15 * wB;
    s.waveGlow = 1.48 + 0.46 * e + 0.5 * impact;
    s.waveFreq = 1.55 + 0.8 * s.high + 0.2 * Math.sin(u * 0.6);
    s.waveWhite = 0.31 + 0.2 * e + 0.14 * impact + 0.18 * wD;
    s.rainSpeed = 1.15 + 0.1 * Math.sin(t * 0.8) - (2.1 * smooth(70.8, 72.3, t) * (1 - smooth(74.4, 75.4, t)));
    s.rainLight = 0.55 + 0.2 * wA * 0.3;
    s.rainAlpha = 0.72; s.rainNeedle = 0.0;
    s.fog = 0.34 + 0.12 * e + 0.3 * wB4 * smooth(75, 77, t) + 0.14 * wD + 0.06 * wB5;
    s.fogShift = -0.22 * wB4 * smooth(75, 77, t) + 0.08 * wD;
    s.exposure = 0.945 + 0.05 * kick + 0.17 * impact - 0.05 * pull + 0.04 * wB4 + 0.035 * (1 - Math.exp(-u * 3));
    s.flash = 0.21 * impact;
    s.titleDots = (0.29 + 0.05 * Math.sin(u * 1.7) ** 2) * (1 - 0.42 * close) * (1 - 0.55 * wB) * (1 - 0.55 * wD) + 0.08 * wD;
    s.titleRow = Math.floor(beatAtBar(t) / 2) % 2; // alternates EN / JP wordmark every two bars
    s.eq = 0.9 * wB * (1 - 0.35 * wD);
    s.fire = wB4 * smooth(75.0, 76.0, t) * (1 - smooth(78.3, 79.1, t));
    s.warm = s.fire;
    s.maze = wB5;
    s.ring = wB6 * smooth(83.2, 84.5, t);
    s.calm = wB6;
    s.horizonGlow = 0.26 * impact + 0.1 * s.gridK * impact;
    s.horizonY = s.heroY;
    s.sparks = 0.45 + 0.3 * e + 0.2 * impact + 0.15 * wD;
    s.sparksMode = (wB > 0.35) ? 1 : 2;
    s.staticAmt = 0.022 + 0.018 * wB1 + 0.02 * wB5;
    s.iris = 0; s.sky = 0; s.mirror = 0; s.mirrorHero = 0; s.cold = 0; s.air = 0;
    s.glitch = 0.22 * impact + 0.12 * wB1 * Math.max(0, Math.sin(t * 11.0)) + 0.08 * wB5 * s.gridK;
    s.fisheye = 0.16 * smooth(60.0, 62.3, t) * (1 - smooth(62.9, 64.2, t)) + 0.035 * kick * (1 - close);
    s.scan = 0.2 + 0.12 * wB5;
    s.zoom = 1.016 + 0.032 * kick + 0.02 * impact;
    s.shakeX = (Math.sin(t * 57.3) * 2.3 * kick + Math.sin(t * 91.7) * 1.5 * impact) * (1 - 0.6 * close);
    s.shakeY = Math.cos(t * 63.9) * 1.7 * kick * (1 - 0.6 * close);
  }

  /* ── 1:28–1:52 · Verse II ──────────────────────────────── */
  scene_verse2(s, u, t, sec) {
    const e = s.energy, q = smooth(88, 112, t);
    const bleedW = band(t, 88.0, 88.5, 95.2, 97.2);
    const irisW = band(t, 96.0, 96.8, 103.4, 104.6);
    const tideW = band(t, 103.7, 105.4, 110.4, 112.3);
    const eyeW = band(t, 104.4, 105.6, 111.3, 112.6);
    s.heroX = 0.648 + 0.035 * q + Math.sin(t * 0.25) * 0.012 + 0.008 * Math.sin(u * 0.8) * tideW;
    s.heroY = 0.495 + 0.004 * Math.sin(u * 0.5) - 0.008 * irisW + 0.008 * Math.sin(u * 0.9) * tideW;
    s.heroH = 1.01 - 0.105 * q + 0.008 * s.gridK - 0.02 * eyeW;
    s.heroReveal = 1; s.heroAlpha = 1;
    s.halo = 0.5 + 0.14 * e + 0.16 * irisW + 0.1 * bleedW;
    s.breath = 0.35;
    s.bgDim = 0.83 + 0.055 * q - 0.06 * tideW - 0.04 * eyeW;
    s.kaleido = 0; s.tunnel = 0; s.fractal = 0; s.mirror = 0; s.mirrorHero = 0;
    s.ghost = 0.06 + 0.08 * irisW + 0.08 * tideW;
    s.waveGain = 0.8 + 0.2 * e + 0.14 * s.gridK + 0.05 * Math.sin(t * 0.7);
    s.waveGlow = 0.86 + 0.24 * e + 0.14 * irisW;
    s.waveFreq = 0.92 + 0.12 * e + 0.2 * irisW;
    s.waveWhite = 0.15 + 0.18 * irisW + 0.1 * tideW;
    s.rainAlpha = 0.82; s.rainSpeed = 0.96 + 0.08 * Math.sin(u * 0.45); s.rainLight = 0.12 + 0.25 * irisW;
    s.fog = 0.5 + 0.12 * Math.sin(u * 0.55 - 1) + 0.12 * tideW + 0.08 * eyeW;
    s.fogShift = 0.08 * Math.sin(u * 0.4) + 0.12 * irisW + 0.2 * tideW;
    s.iris = irisW * 0.96 + tideW * 0.06;
    s.tide = tideW * (0.72 + 0.2 * Math.sin(u * 1.25));
    s.bleed = bleedW;
    s.watchers = 0.0;
    s.exposure = 0.94 + 0.04 * e + 0.06 * irisW - 0.055 * eyeW;
    s.flash = 0.07 * Math.exp(-u * 3.6);
    s.chroma = 0.0007 + 0.0014 * s.mid + 0.0015 * irisW + 0.001 * eyeW;
    s.ripples = 0.38 * band(t, 96.0, 96.5, 103.3, 104.1);
    s.rippleX = 0.25; s.rippleY = 0.765;
    s.sparks = 0.14 + 0.2 * e + 0.26 * irisW + 0.18 * tideW;
    s.sparksMode = 0;
    s.staticAmt = 0.02 + 0.03 * eyeW;
    s.horizonGlow = 0.06 + 0.12 * irisW;
    s.horizonY = s.heroY;
    s.titleDots = 0;
    s.panX = 0; s.panY = 0; s.bgZoom = 1.0;
    s.glitch = 0.07 * irisW * Math.max(0, Math.sin(t * 6.7)) ** 4 + 0.09 * eyeW * (0.5 + 0.5 * Math.sin(t * 2.3)) + 0.12 * Math.exp(-Math.pow((t - 104.3) / 0.12, 2));
    s.fisheye = 0.03 * irisW;
    s.scan = 0.17 + 0.08 * irisW + 0.1 * eyeW;
    s.cold = 0; s.air = 0; s.shockwave = 0; s.charge = 0;
    s.zoom = 1.01 + 0.004 * s.gridK + 0.008 * Math.sin(Math.PI * irisW) * 0.5;
  }

  /* ── 1:52–2:08 · Pre-Chorus II ─────────────────────────── */
  scene_pre2(s, u, t, sec) {
    const rp = Math.pow(smooth(112.0, 128.0, t), 1.3), k = Math.min(1.12, s.kick);
    s.heroX = 0.608 + 0.012 * Math.sin(t * 0.33) * rp + 0.006 * Math.sin(u * 0.5);
    s.heroY = 0.492 - 0.016 * rp + 0.007 * Math.sin(u * 1.1) * rp;
    s.heroH = 1.03 - 0.035 * rp + 0.022 * k * rp + 0.006 * Math.sin(u * 0.7);
    s.heroReveal = 1; s.heroAlpha = 1;
    s.halo = 0.62 + 0.42 * rp + 0.12 * s.gridK;
    s.breath = 0.4;
    s.bgDim = 0.74 - 0.06 * rp;
    s.mirror = 0; s.mirrorHero = 0; s.foldY = 0.56; s.foldWarp = 0.3;
    s.fog = 0.46 - 0.27 * rp;
    s.fogShift = -0.22 * rp;
    s.rainSpeed = lerp(1.0, -2.65, smooth(112.2, 117.4, t));
    s.rainAlpha = 0.73 + 0.15 * rp;
    s.rainLight = 0.16 + 0.45 * rp;
    s.rainNeedle = 0.15 + 0.55 * rp;
    s.rainBend = 0;
    s.waveGain = 1.05 + 0.88 * rp + 0.32 * k * rp + 0.1 * s.energy;
    s.waveGlow = 1.02 + 0.9 * rp + 0.3 * k;
    s.waveFreq = 1.08 + 2.8 * rp + 0.16 * s.high;
    s.waveWhite = 0.24 + 0.52 * rp;
    s.rainPixel = 0; s.rainBend = 0;
    s.exposure = 0.955 + 0.11 * rp + 0.15 * Math.pow(smooth(126.2, 128.0, t), 2.2);
    s.flash = 0.06 * Math.pow(smooth(127.25, 128.0, t), 3) + 0.02 * s.gridK * rp;
    s.chroma = 0.001 + 0.0034 * rp + 0.0038 * k * rp;
    s.horizonGlow = 0.4 + 0.54 * rp + 0.25 * s.gridK;
    s.horizonY = 0.575 - 0.05 * rp;
    s.sparks = 0.34 + 0.66 * rp; s.sparksMode = 3;
    s.ghost = 0.12 * rp;
    s.kaleido = 0.1 * band(t, 125.2, 127.2, 128, 128.4); s.fractal = 0.18 * band(t, 125.2, 127.2, 128, 128.4);
    s.tunnel = 0.26 * band(t, 125.4, 127.2, 128, 128.4);
    s.staticAmt = 0.036 + 0.06 * rp;
    s.cold = 0.22 * rp;
    s.charge = rp * 0.92;
    s.shockwave = rp;
    s.titleDots = 0.2 * smooth(119.5, 126.5, t) * (1 - 0.25 * smooth(126.8, 128.0, t));
    s.titleRow = 0;
    s.iris = 0.1 * rp; s.tide = 0.12 * Math.sin(u * 1.2) * rp; s.air = 0;
    s.glitch = 0.045 * rp * Math.pow(s.gridK, 2) + 0.06 * band(t, 127.0, 127.5, 128, 128.1);
    s.fisheye = 0.09 * rp;
    s.scan = 0.17 + 0.09 * rp;
    s.zoom = 1.012 + 0.018 * k * rp + 0.008 * rp;
    s.shakeX = 0.7 * k * rp * Math.sin(t * 61.0); s.shakeY = 0.5 * k * rp * Math.cos(t * 73.0);
  }

  /* ── 2:08–2:38 · Chorus II ─────────────────────────────── */
  scene_chorus2(s, u, t, sec) {
    const e = s.energy, c0 = sec.cues;
    const k = clamp((0.58 * s.kick + 0.42 * (0.45 * s.bass + 0.55 * s.gridK)) * 0.94 + 0.16 * e, 0, 1.34);
    const impact = Math.exp(-u * 2.65);
    const w = []; for (let i = 0; i < 7; i++) w[i] = this._w(c0, i, t, 0.5);
    const wA = w[0], wB = w[1], wC = w[2], wD = w[3], wE = w[4], wF = w[5], wG = w[6];
    const pull = wD * smooth(140.8, 142.3, t) * (1 - smooth(144.3, 145.1, t));
    const implode = Math.pow(smooth(153.2, 157.05, t), 1.5);
    const calm = wG;
    const flipIn = smooth(131.9, 132.45, t) * (1 - smooth(136.12, 136.68, t));
    const mazeW = wF;
    s.heroX = 0.588 + Math.sin(t * 0.4) * 0.012 * (1 - implode) + mazeW * 0.038 * Math.sin((t - 149.0) * 1.65) - calm * 0.012 + (0.615 - 0.588) * implode;
    s.heroY = lerp(0.49, 0.492, 1) + 0.006 * Math.sin(t * 0.7) - 0.04 * pull + 0.006 * k * (1 - implode) + 0.008 * calm * Math.sin(t * 1.0);
    s.heroH = lerp(1.03 + 0.034 * k + 0.014 * Math.sin(u * 0.85) - 0.045 * pull - 0.042 * mazeW, 1.0, implode) + 0.008 * calm * Math.sin(t * 0.8);
    s.heroReveal = 1; s.heroAlpha = 1 - 0.02 * calm;
    s.halo = 1.0 + 0.3 * e + 0.26 * impact - 0.2 * calm;
    s.breath = 0.35 + 0.1 * calm;
    s.bgDim = 0.3 + 0.05 * e + 0.12 * calm - 0.03 * pull + 0.08 * implode;
    s.fractal = clamp((0.85 + 0.16 * s.high + 0.1 * Math.min(1.1, k) + 0.07 * impact - 0.25 * calm) * (1 - 0.86 * implode) + 0.13 * wE, 0, 1.1);
    s.fractalZoom = 1.0 + 0.075 * Math.sin(u * 0.35) + 0.055 * k;
    s.kaleido = (0.67 + 0.12 * e + 0.12 * mazeW - 0.16 * calm) * (1 - 0.92 * implode);
    s.tunnel = (0.63 + 0.14 * s.high + 0.14 * mazeW - 0.22 * calm) * (1 - 0.92 * implode);
    s.ghost = (0.54 + 0.28 * wB + 0.3 * mazeW - 0.2 * calm) * (1 - 0.72 * implode);
    s.chroma = 0.0034 + 0.006 * Math.min(1.1, k) + 0.004 * impact + 0.002 * wB;
    s.waveGain = 1.86 + 0.48 * k + 0.22 * e + 0.2 * impact - 0.42 * calm - 0.18 * implode;
    s.waveGlow = 1.72 + 0.5 * e + 0.5 * impact - 0.3 * calm;
    s.waveFreq = 1.82 + 0.95 * s.high + 0.22 * Math.sin(u * 0.8);
    s.waveWhite = 0.42 + 0.2 * e + 0.14 * impact + 0.07 * wE + 0.18 * calm;
    s.rainSpeed = 1.95 + 0.5 * s.high - 3.55 * smooth(140.8, 142.2, t) * (1 - smooth(144.3, 145.5, t));
    s.rainAlpha = 0.82; s.rainLight = 0.9 + 0.22 * k; s.rainPixel = 0.96; s.rainNeedle = 0;
    s.fog = 0.27 + 0.15 * e + 0.28 * wE + 0.15 * calm + 0.36 * calm * smooth(154.5, 157.25, t) * (1 - 0.35 * implode);
    s.fogShift = -0.22 * wE + 0.1 * calm;
    s.exposure = 0.94 + 0.05 * Math.min(1.1, k) + 0.15 * impact + 0.03 * wE - 0.055 * pull + 0.04 * calm - 0.04 * implode;
    s.flash = 0.21 * impact + 0.018 * s.gridK * wE;
    s.titleDots = (0.28 + 0.06 * Math.sin(u * 2.0) ** 2 - 0.12 * calm) * (1 - 0.82 * implode);
    const rowByCue = [0, 1, 2, 3, 0, 2, 3, 3];
    s.titleRow = rowByCue[Math.max(0, Math.min(6, w.indexOf(Math.max(...w))))] + (calm > 0.2 ? 0 : 0);
    if (wE > 0.3) s.titleRow = 0;
    s.eq = 0.88 * wC * (1 - 0.5 * implode) + 0.35 * wF;
    s.fire = wE * smooth(145.0, 146.0, t) * (1 - smooth(148.3, 149.1, t));
    s.warm = s.fire;
    s.pull = pull;
    s.maze = mazeW * (1 - implode);
    s.implode = implode;
    s.calm = calm;
    s.ring = calm * smooth(153.2, 154.6, t);
    s.burst = Math.exp(-Math.pow((t - 157.28) / 0.17, 2));
    s.shockwave = 0.35 * wA + 0.25 * impact * 0.3 + 0.3 * wE * 0;
    s.horizonGlow = 0.24 * impact + 0.1 * s.gridK * impact;
    s.horizonY = s.heroY;
    s.sparks = 0.64 + 0.3 * e + 0.22 * impact; s.sparksMode = (wC > 0.3) ? 1 : 4;
    s.staticAmt = 0.018 + 0.02 * wB + 0.02 * mazeW + 0.05 * implode;
    s.iris = (0.12 * wB + 0.09 * calm) * (1 - implode); s.sky = 0; s.mirror = 0; s.mirrorHero = 0; s.cold = 0; s.air = 0;
    s.xray = 0;
    s.flipX = flipIn;
    s.glitch = 0.22 * impact + 0.13 * wB * Math.max(0, Math.sin(t * 9.3)) + 0.09 * mazeW * s.gridK + 0.14 * s.burst + 0.08 * wE * Math.pow(s.gridK, 2);
    s.fisheye = 0.14 * impact + 0.045 * k * (1 - calm) + 0.03 * wB + 0.01 * calm;
    s.scan = 0.2 + 0.12 * mazeW;
    s.zoom = 1.02 + 0.033 * k * (1 - 0.45 * implode) + 0.02 * impact + 0.01 * calm * Math.sin(t * 1.1);
    s.shakeX = (Math.sin(t * 64.2) * 2.5 * k + Math.sin(t * 103.1) * 1.6 * impact) * (1 - 0.75 * implode) * (1 - 0.5 * calm);
    s.shakeY = Math.cos(t * 71.5) * 2.0 * k * (1 - 0.75 * implode) * (1 - 0.5 * calm);
  }

  /* ── 2:38–2:52 · Bridge ────────────────────────────────── */
  scene_bridge(s, u, t, sec) {
    const settle = smooth(0, 2.1, u), ascend = smooth(0, 14, u);
    const diss = Math.pow(smooth(0.2, 13.15, u), 1.06);
    const lift = smooth(165.7, 172.0, t);
    s.heroX = 0.61 + 0.026 * Math.sin(u * 0.35) + 0.012 * ascend;
    s.heroY = lerp(0.492, 0.458, smooth(0.5, 14, u));
    s.heroH = lerp(1.04, 0.93, smoother(0, 14, u));
    s.heroReveal = 1; s.heroAlpha = 1;
    s.halo = 0.5 * (1 - diss) + 0.22 + 0.08 * s.halfK;
    s.breath = 0.35 + 0.16 * (1 - ascend);
    s.bgDim = lerp(0.3, 0.085, smooth(0, 3.4, u)) + 0.035 * ascend;
    s.sky = 0.86 + 0.12 * smooth(0, 3.0, u);
    s.fractal = (1 - settle) * 0.54;
    s.kaleido = (1 - settle) * 0.66;
    s.tunnel = (1 - settle) * 0.62;
    s.ghost = 0.4 * (1 - smooth(0, 2.1, u));
    s.dissolve = diss;
    s.mirror = 0; s.mirrorHero = 0; s.iris = 0.1 * (1 - settle);
    s.waveGain = lerp(0.9, 0.52, smooth(0, 4.2, u)) + 0.1 * s.halfK;
    s.waveFreq = 0.82 + 0.12 * Math.sin(u * 0.5) - 0.14 * ascend;
    s.waveGlow = 0.86 - 0.17 * ascend + 0.15 * s.halfK;
    s.waveWhite = 0.5 + 0.27 * ascend;
    s.fog = 0.38 + 0.14 * Math.sin(u * 0.6) + 0.34 * diss;
    s.fogShift = 0.34 + 0.1 * Math.sin(u * 0.33);
    s.rainSpeed = lerp(0.75, -0.28, smooth(0, 3.2, u)) * (0.66 + 0.23 * s.halfK);
    s.rainAlpha = 0.52 - 0.1 * ascend; s.rainLight = 0.05; s.rainNeedle = 0; s.rainPixel = 0; s.rainBend = 0;
    s.staticAmt = 0.3 + 0.2 * Math.pow(Math.sin(u * 0.62 + 0.3), 2) * (1 - 0.3 * ascend) + 0.12 * diss;
    s.chroma = 0.0009 + 0.0015 * s.mid + 0.0006 * diss;
    s.exposure = 0.94 - 0.055 * ascend + 0.04 * s.halfK;
    s.flash = 0.05 * (1 - settle);
    s.titleDots = 0; s.eq = 0; s.bleed = 0; s.watchers = 0; s.fire = 0; s.warm = 0; s.ring = 0; s.calm = 0;
    s.sparks = 0.2 + 0.3 * diss; s.sparksMode = 5;
    s.dust = diss * 0.96;
    s.xray = band(t, 158.2, 159.3, 165.5, 166.6);
    s.floatDrops = smooth(165.9, 168.4, t);
    s.cold = 0.18 + 0.08 * ascend;
    s.air = 0; s.fisheye = 0.02 * (1 - settle);
    s.glitch = 0.06 * (1 - settle) + 0.11 * s.halfK * Math.sin(Math.PI * (u / 14)) ** 0.6 + 0.04 * band(u, 6.0, 6.3, 13.8, 14.0);
    s.scan = 0.6 + 0.22 * smooth(0, 2, u);
    s.zoom = 1.018 - 0.01 * ascend + 0.006 * s.halfK;
    s.shakeX = 0; s.shakeY = 0;
    s.charge = 0; s.horizonGlow = 0.08 * (1 - settle); s.horizonY = s.heroY;
    s.sky = 0.86 + 0.12 * smooth(0, 3.0, u);
  }

  /* ── 2:52–3:00 · Outro ─────────────────────────────────── */
  scene_outro(s, u, t, sec) {
    const heart = pulseGauss(u, 0.42, 0.22) + 0.72 * pulseGauss(u, 1.62, 0.25) + 0.9 * pulseGauss(u, 2.86, 0.23) + 0.62 * pulseGauss(u, 3.55, 0.26) + 0.72 * pulseGauss(u, 4.86, 0.24) + 0.46 * pulseGauss(u, 5.62, 0.3);
    const rev = smooth(3.65, 5.35, u);               // cover returns 175.65 → 177.35
    const rising = smooth(0.2, 2.5, u);               // street returns
    const dropImpact = 5.55;                          // 177.55 s
    const ripple = smooth(dropImpact, 6.85, u);
    const white = smooth(5.56, 6.62, u) * (1 - smooth(6.42, 7.15, u));
    const black = smooth(6.15, 7.55, u);
    s.sky = Math.max(0.04, 1.02 - 0.96 * rising);
    s.bgDim = 0.24 + 0.17 * rising + 0.22 * rev;
    s.heroX = 0.615; s.heroY = 0.49; s.heroH = 1.0;
    s.heroAlpha = 0.06 + 0.94 * smooth(3.8, 5.15, u);
    s.heroReveal = Math.max(0.0, rev * 0.999) * (u > 3.6 ? 1 : 0);
    s.halo = 0.36 * rev;
    s.breath = 0.35 + 0.25 * rev;
    s.fade = 1;
    s.exposure = 0.82 + 0.12 * rising + 0.08 * rev;
    s.flash = 0.0;
    s.mirror = 0; s.mirrorHero = 0; s.kaleido = 0; s.tunnel = 0; s.fractal = 0; s.ghost = 0; s.iris = 0; s.tide = 0;
    s.fog = 0.13 + 0.14 * rising + 0.15 * rev + 0.25 * smooth(5.35, 5.55, u) * (1 - smooth(5.7, 6.6, u));
    s.fogShift = 0.4;
    s.rainSpeed = lerp(0.4, 0.92, smooth(0, 2.6, u));
    s.rainAlpha = 0.28 + 0.16 * rising + 0.1 * rev; s.rainLight = 0.04; s.rainPixel = 0; s.rainNeedle = 0;
    s.rainAlpha *= (1 - 0.8 * smooth(5.5, 6.2, u));
    s.waveY = 0.5; // but recomputed to heroY below; heroY is .49 at end
    s.waveGain = 0.36 + 0.14 * rising + 0.14 * heart + 0.12 * rev + 0.06 * ripple;
    s.waveGlow = 0.56 + 0.18 * rising + 0.26 * heart + 0.22 * rev;
    s.waveFreq = 0.64 - 0.28 * smooth(0, 7.2, u) + 0.04 * Math.sin(u * 0.9);
    s.waveWhite = 0.6 + 0.26 * rising + 0.14 * rev;
    s.waveReveal = 1;
    s.titleDots = 0.055 * rising * (1 - smooth(3.4, 4.4, u)) + 0.07 * band(u, 4.3, 5.2, 5.6, 6.1);
    s.titleRow = 0;
    s.sparks = 0.05 + 0.16 * smooth(0, 2.5, u) + 0.08 * heart + 0.1 * (1 - black);
    s.sparksMode = 6;
    s.dust = 0; s.floatDrops = 1 - smooth(0.2, 2.6, u); s.xray = 0; s.fire = 0; s.eq = 0; s.bleed = 0; s.watchers = 0;
    s.ripples = 0.0;
    s.horizonGlow = 0.02 + 0.05 * heart + 0.04 * rev;
    s.horizonY = s.heroY;
    s.charge = 0; s.shockwave = 0; s.implode = 0; s.ring = 0; s.calm = 0; s.burst = 0;
    s.glitch = 0.02 * band(u, 0, 0.4, 3.8, 4.4) + 0.02 * rev;
    s.cold = 0.15 * (1 - rising);
    s.fisheye = 0.02 + 0.03 * rev;
    s.scan = 0.35 - 0.19 * rising;
    s.zoom = 1.004 + 0.008 * heart + 0.014 * rev * 0.6 + 0.018 * ripple;
    s.shakeX = 0; s.shakeY = 0;
    s.finalRipple = ripple;
    s.finalWhite = white;
    s.finalBlack = black;
    s.heart = heart;
    s.fxOpacity = 1;
    s.waveY = s.heroY;
  }
}

/** Beat number inside a 4-beat bar (already includes global beat offset). */
function beatAtBar(t) { return Math.floor(t / BEAT); }
