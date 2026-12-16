/* ═══════════════════════════════════════════════════════════════
   40 · WEBGL2 SCENE RENDERER
   Single full-screen fragment shader compositing:
   procedural city plate → sky bridge → Julia fractal → arp tunnel →
   iridescent tide → dot-matrix wordmark → feathered cover portrait
   (with reveal, ghost echoes, dissolve) → fold mirror → bloom seams,
   chromatic aberration, static, grain, vignette, flash and fade.
   ═══════════════════════════════════════════════════════════════ */
const GL_VERT = `#version 300 es
precision highp float;
layout(location=0) in vec2 aPos;
out vec2 vUv;
void main(){
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const GL_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;

uniform vec2 uRes;
uniform vec2 uMouse;
uniform float uTime;
uniform float uAspect;
uniform sampler2D uBg;
uniform sampler2D uCover;
uniform sampler2D uDots;

uniform float uHeroX, uHeroY, uHeroH, uHeroAlpha, uHeroReveal, uHalo, uDissolve, uBreath;
uniform float uBgDim, uSky, uExposure, uFade, uFlash;
uniform float uMirror, uMirrorHero, uFold, uFoldWarp, uKaleido, uTunnel, uFractal, uFractalZoom, uGhost;
uniform float uChroma, uStatic, uIris, uTide, uGrain, uVignette, uTitleDots, uTitleRow, uWarm;
uniform float uPanX, uPanY, uBgZoom, uAir, uCold, uGlitch, uFisheye, uSketch, uScan, uFlipX;

const float TAU = 6.28318530718;
const float PI = 3.14159265359;

float hash21(vec2 p){
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i), b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0)), d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm(vec2 p){
  float a = 0.5, s = 0.0;
  for(int i = 0; i < 4; i++){
    s += a * vnoise(p);
    p = p * 2.03 + vec2(11.7, 3.1);
    a *= 0.5;
  }
  return s;
}
vec3 pal(float t){
  t = fract(t) * 4.0;
  vec3 c0 = vec3(0.03, 0.42, 0.70);
  vec3 c1 = vec3(0.16, 0.78, 0.99);
  vec3 c2 = vec3(0.72, 0.30, 1.00);
  vec3 c3 = vec3(1.00, 0.32, 0.78);
  vec3 c4 = vec3(1.00, 0.88, 1.00);
  if(t < 1.0) return mix(c0, c1, t);
  if(t < 2.0) return mix(c1, c2, t - 1.0);
  if(t < 3.0) return mix(c2, c3, t - 2.0);
  return mix(c3, c4, t - 3.0);
}
vec3 bgTap(vec2 q){
  vec2 uv = vec2(clamp(q.x / uAspect, 0.0, 1.0), clamp(1.0 - q.y, 0.0, 1.0));
  return texture(uBg, uv).rgb;
}
vec3 coverTap(vec2 q){
  vec2 uv = vec2(clamp(q.x, 0.0, 1.0), clamp(1.0 - q.y, 0.0, 1.0));
  return texture(uCover, uv).rgb;
}
vec2 airWarp(vec2 q){
  if(uAir <= 0.001) return q;
  vec2 lc = vec2(uHeroX * uAspect, uHeroY - 0.015);
  vec2 dd = q - lc; dd.x *= 0.88;
  float rr = length(dd) / 0.37;
  if(rr < 1.0){
    float f = 1.0 - uAir * 0.225 * (1.0 - rr * rr);
    q = lc + (q - lc) * f;
  }
  return q;
}

void main(){
  vec2 uv = vUv;
  float A = uAspect;
  vec2 center = vec2(A * 0.5, 0.5);
  float origY = 1.0 - uv.y;
  vec2 p = vec2(uv.x * A, origY);            // top-down, aspect-corrected
  float t = uTime;

  /* CRT horizontal tearing (per-row, sampled before everything else) */
  if(uGlitch > 0.001){
    float gRow = floor(origY * 30.0), gTick = floor(t * 19.0);
    float gh = hash21(vec2(gRow * 1.37 + 4.0, gTick * 0.71));
    float gon = step(0.66, hash21(vec2(gRow * 3.11, gTick * 0.37)));
    p.x += (gh - 0.5) * 0.14 * uGlitch * gon;
  }
  /* fisheye / space-bend */
  if(uFisheye > 0.001){
    vec2 fd = p - center;
    float fr2 = min(1.15, dot(fd, fd));
    p = center + fd * (1.0 - uFisheye * 0.24 * (1.0 - fr2 * 0.86));
  }
  vec2 dir = p - center;
  /* fold mirror: background always, portrait only when uMirrorHero > 0 */
  float below = smoothstep(uFold - 0.0005, uFold + 0.0005, p.y);
  float seamRipple = sin(p.x * 43.0 + t * 2.1) * 0.0024 + sin(p.x * 19.0 - t * 1.3) * 0.0016;
  float mirrorOff = (2.0 * uFold - 2.0 * p.y + seamRipple * uFoldWarp) * below;
  vec2 pBase = p;
  vec2 pH = vec2(pBase.x, pBase.y + mirrorOff * clamp(uMirror * uMirrorHero, 0.0, 1.2));
  p.y += mirrorOff * clamp(uMirror, 0.0, 1.2);
  p = airWarp(p);
  pH = airWarp(pH);

  /* ── background coordinates: parallax, tide, kaleidoscope ── */
  vec2 pB = (p - center) / max(0.5, uBgZoom) + center;
  pB += vec2(uPanX, uPanY);
  pB.x += -uMouse.x * 0.010 + sin(p.y * 5.3 + t * 0.27) * 0.004 * uTide;
  pB.y += -uMouse.y * 0.007 + uTide * 0.022 * sin(p.x * 5.4 + t * 1.25 + sin(p.y * 6.0 + t * 0.3));
  if(uKaleido > 0.001){
    vec2 d = p - center;
    float r = length(d) + 1e-4;
    float a = atan(d.y, d.x);
    float sec = TAU / 6.0;
    float rot = t * 0.085 + sin(t * 0.19) * 0.3 + uMouse.x * 0.03;
    float la = abs(mod(a + rot, sec) - sec * 0.5);
    float rr = r * (1.0 + 0.055 * sin(t * 0.36 + uFoldWarp) - 0.045 * uKaleido);
    vec2 kb = center + vec2(cos(la + rot * 0.22), sin(la + rot * 0.22)) * rr;
    pB = mix(pB, kb, clamp(uKaleido, 0.0, 1.0));
  }
  vec2 mv = normalize(dir + vec2(1e-5, 0.00002));
  float ca = max(uChroma + uGlitch * 0.0028, 0.0002);
  vec3 city;
  city.r = bgTap(pB + mv * ca).r;
  city.g = bgTap(pB).g;
  city.b = bgTap(pB - mv * ca).b;

  /* ── bridge sky: deep night, violet nebula, cold stars ──── */
  vec3 night = mix(vec3(0.008, 0.012, 0.034), vec3(0.045, 0.033, 0.105), smoothstep(0.12, 0.82, p.y));
  float neb = fbm(vec2(p.x * 2.1 + t * 0.012, p.y * 3.4 - t * 0.009));
  float neb2 = fbm(vec2(p.x * 4.3 - t * 0.02, p.y * 5.1 + 7.3));
  night += vec3(0.24, 0.13, 0.42) * pow(neb, 2.3) * smoothstep(0.12, 0.8, p.y) * 0.62;
  night += vec3(0.06, 0.16, 0.28) * pow(neb2, 2.8) * (1.0 - smoothstep(0.45, 1.0, p.y)) * 0.38;
  vec2 sg = p * vec2(150.0, 92.0);
  vec2 gi = floor(sg), gf = fract(sg) - 0.5;
  float sh = hash21(gi);
  float star = smoothstep(0.972, 1.0, sh) * pow(max(0.0, 1.0 - length(gf) * 2.0), 7.0);
  star *= (0.65 + 0.35 * sin(t * 2.2 + sh * 53.0)) * (1.0 - smoothstep(0.25, 0.82, p.y));
  night += vec3(0.78, 0.86, 1.0) * star * 1.5;
  vec2 sg2 = p * vec2(44.0, 28.0);
  vec2 gf2 = fract(sg2) - 0.5;
  float s2 = smoothstep(0.991, 1.0, hash21(floor(sg2))) * (1.0 - smoothstep(0.04, 0.28, length(gf2))) * (1.0 - smoothstep(0.2, 0.7, p.y));
  night += vec3(0.8, 0.7, 1.0) * s2 * 0.7;

  vec3 bg = mix(city * uBgDim, night, clamp(uSky, 0.0, 1.0));

  /* violet backlight behind the heroine */
  vec2 hl = (p - vec2(uHeroX * A, uHeroY - 0.07)) * vec2(0.92, 1.3);
  float back = exp(-pow(length(hl) * 2.6, 2.0));
  bg += mix(vec3(0.08, 0.035, 0.22), vec3(0.035, 0.12, 0.24), smoothstep(0.2, 0.8, p.y)) * back * (0.2 + 0.36 * uHalo);

  /* ── arp tunnel: logarithmic wire rings & radial spokes ── */
  if(uTunnel > 0.001){
    vec2 q = p - center;
    float r = length(q) + 1e-4;
    float a = atan(q.y, q.x);
    float tw = t * (0.8 + 0.22 * sin(t * 0.23));
    float rr = log(r + 0.025) + 0.065 * sin(a * 4.0 + t * 0.6);
    float rings = pow(0.5 + 0.5 * sin(rr * 23.0 - tw * 2.1 + sin(a * 8.0 + t * 0.35) * 1.15), 14.0);
    float spokes = smoothstep(0.91, 0.992, abs(sin(a * 6.0 + rr * 2.2 - tw * 0.95)));
    float spokes2 = smoothstep(0.965, 0.998, abs(sin(a * 12.0 - rr * 1.4 + tw * 0.55))) * 0.5;
    float fade = smoothstep(0.025, 0.13, r) * (1.0 - smoothstep(0.55, 1.08, r));
    vec3 tc = mix(vec3(0.07, 0.72, 1.0), vec3(0.86, 0.3, 1.0), 0.5 + 0.5 * sin(a * 3.0 + rr * 2.0 - tw * 0.6));
    tc = mix(tc, vec3(1.0, 0.68, 0.96), rings * 0.45);
    float val = (rings * 0.72 + spokes * 0.29 + spokes2) * fade + exp(-r * 9.0) * 0.42;
    bg += tc * val * uTunnel * 0.82;
  }

  /* ── psychedelic arp fractal (Julia set bloom) ──────────── */
  if(uFractal > 0.001){
    vec2 z = (p - center) * vec2(2.25, 2.1) / max(0.7, uFractalZoom) + vec2(-0.035, 0.015);
    float ra = t * 0.055;
    z = mat2(cos(ra), -sin(ra), sin(ra), cos(ra)) * z;
    vec2 c = vec2(-0.745 + 0.085 * sin(t * 0.17), 0.186 + 0.055 * cos(t * 0.23));
    float hit = 0.0, sm = 0.0;
    for(int i = 0; i < 30; i++){
      z = vec2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + c;
      float m = dot(z, z);
      if(m > 18.0){ sm = float(i) + 1.0 - log2(max(0.001, log(m) * 0.5)); hit = 1.0; break; }
    }
    float f = clamp(sm / 30.0, 0.0, 1.0);
    vec3 fc = pal(0.56 + f * 1.35 + t * 0.045 + 0.12 * sin(t * 0.21));
    fc *= 0.12 + 1.15 * f * f;
    fc += vec3(0.9, 0.55, 1.0) * pow(f, 5.0) * 0.28;
    fc += vec3(0.06, 0.2, 0.32) * (1.0 - hit) * 0.35;
    bg = bg * (1.0 - 0.43 * uFractal) + fc * uFractal * 0.82;
  }

  /* cyan ignition behind the haze line */
  if(uWarm > 0.001){
    float wg = exp(-pow(length((p - center) * vec2(0.8, 1.2) + vec2(0.05, 0.1)) * 2.1, 2.0));
    bg += vec3(0.04, 0.46, 0.6) * wg * uWarm * 0.35;
  }

  /* ── iridescent fluid for “a color with no name” ────────── */
  if(uIris > 0.001){
    vec2 ip = p * vec2(1.7, 2.5);
    float f1 = fbm(ip * 1.45 + vec2(t * 0.11, -t * 0.07));
    float f2 = fbm(ip * 2.5 + vec2(-t * 0.07, t * 0.09) + f1 * 2.2);
    vec3 ir = pal(f1 * 1.3 + f2 * 0.85 + t * 0.055 + p.x * 0.075);
    float ink = smoothstep(0.24, 0.72, f2);
    bg = mix(bg, bg * 0.58 + ir * (0.28 + 0.38 * ink), clamp(uIris, 0.0, 1.0) * 0.7);
  }

  /* ── giant dot-matrix wordmark, always behind the portrait ─ */
  if(uTitleDots > 0.001){
    float pt = 1.0 + 0.03 * sin(t * 1.75);
    float titleRow = floor(clamp(uTitleRow, 0.0, 3.0) + 0.5);
    vec2 dp = p - vec2(A * 0.5, 0.345 + 0.008 * sin(t * 0.9));
    vec2 duv = dp / vec2(A * 0.86 * pt, 0.112 * pt) + vec2(0.5);
    if(duv.x > 0.0 && duv.x < 1.0 && duv.y > 0.0 && duv.y < 1.0){
      vec2 tuv = vec2(duv.x, 1.0 - (titleRow + duv.y) / 4.0);
      vec4 dt = texture(uDots, tuv);
      float shimmer = 0.58 + 0.42 * sin(t * 1.2 + duv.x * 4.0);
      vec3 tint = mix(vec3(1.0, 0.46, 0.92), vec3(0.34, 0.88, 1.0), smoothstep(0.12, 0.9, duv.x));
      bg += dt.rgb * dt.a * uTitleDots * (0.85 + 0.55 * tint) * shimmer;
    }
  }

  /* ── the heroine: feathered cover portrait with life ────── */
  vec2 ctr = vec2(uHeroX * A, uHeroY);
  vec2 hq = (pH - ctr) / uHeroH + 0.5;
  hq.x += uMouse.x * 0.007;
  hq.y += uMouse.y * 0.005;
  if(uFlipX > 0.001){
    float fc = cos(clamp(uFlipX, 0.0, 1.0) * PI);
    float fsx = max(0.12, abs(fc));
    hq.x = 0.5 + (hq.x - 0.5) / fsx;
    if(fc < 0.0) hq.x = 1.0 - hq.x;
  }
  float bscale = 1.0 - 0.003 * uBreath * sin(t * 0.95);
  vec2 hb = (hq - 0.5) * bscale + 0.5;
  hb.y += 0.0022 * uBreath * sin(t * 0.95);
  float dHead = length((hb - vec2(0.545, 0.465)) / vec2(0.315, 0.305));
  float dBody = length((hb - vec2(0.580, 0.890)) / vec2(0.370, 0.320));
  float d = min(dHead, dBody);
  float mask = 1.0 - smoothstep(0.875, 1.065, d);
  float bounds = step(0.0, hb.x) * step(hb.x, 1.0) * step(0.0, hb.y) * step(hb.y, 1.0);

  float revNoise = fbm(hb * 3.2 + vec2(0.0, t * 0.02));
  float revField = uHeroReveal * 1.05 - (1.0 - hb.y) * 0.46 - 0.17 + (revNoise - 0.5) * 0.28;
  float revealA = smoothstep(0.0, 0.18, revField) * smoothstep(0.0, 0.04, uHeroReveal);

  float dn = fbm(hb * 7.0 + vec2(t * 0.018, -t * 0.028)) + 0.28 * fbm(hb * 19.0 - vec2(t * 0.03, t * 0.01));
  float dth = uDissolve * 2.05 - 0.66 + (1.0 - hb.y) * 0.24;
  float dissA = smoothstep(dth - 0.105, dth + 0.13, dn) * (1.0 - smoothstep(0.972, 0.999, uDissolve));
  float baseA = mask * bounds * revealA * dissA;
  float alpha = baseA * uHeroAlpha;

  vec3 hcol = vec3(0.0);
  if(alpha > 0.0005){
    vec2 hd = normalize(p - ctr + vec2(0.00002));
    vec2 ho = hd * ca * 1.15;
    hcol.r = coverTap(hb + ho).r;
    hcol.g = coverTap(hb).g;
    hcol.b = coverTap(hb - ho).b;
    hcol = pow(max(hcol, vec3(0.0)), vec3(0.955));
    hcol *= vec3(1.035, 1.0, 1.06);
  }

  /* echo ghosts behind the solid portrait */
  vec3 ghosts = vec3(0.0);
  if(uGhost > 0.001 && uHeroAlpha > 0.001){
    for(int k = 1; k <= 3; k++){
      float fk = float(k);
      float sign = (k == 1) ? 1.0 : ((k == 2) ? -1.0 : 1.0);
      vec2 gq = hb + vec2(sign * (0.020 + 0.006 * fk) + 0.004 * sin(t * 2.3 + fk), 0.005 * fk * sin(t * 1.6 + fk * 1.7));
      float gd = min(length((gq - vec2(0.545, 0.465)) / vec2(0.315, 0.305)), length((gq - vec2(0.580, 0.890)) / vec2(0.370, 0.320)));
      float gm = (1.0 - smoothstep(0.875, 1.05, gd)) * bounds;
      vec3 gc = coverTap(gq);
      float lum = dot(gc, vec3(0.299, 0.587, 0.114));
      vec3 tint = (k == 1) ? vec3(0.24, 0.88, 1.0) : ((k == 2) ? vec3(1.0, 0.32, 0.94) : vec3(0.66, 0.52, 1.0));
      ghosts += mix(vec3(lum), gc, 0.32) * tint * gm * (0.42 / fk);
    }
    ghosts *= uGhost * revealA * dissA * uHeroAlpha;
  }

  /* soft halo hugging the silhouette, coloured cyan→violet */
  float haloBand = (1.0 - smoothstep(0.95, 1.52, d)) * (1.0 - mask) * bounds * revealA * dissA;
  vec3 haloCol = mix(vec3(0.82, 0.31, 1.0), vec3(0.22, 0.76, 1.0), smoothstep(0.26, 0.86, hb.y));
  vec3 col = bg;
  col += haloCol * haloBand * (0.34 * uHalo + 0.045 * uHeroAlpha);
  col += ghosts;
  col = mix(col, hcol, clamp(alpha, 0.0, 1.0));

  /* extra grazing light on the face & hair edge */
  col += hcol * haloBand * 0.16 * uHalo;

  /* ── seam light: a taut cyan/violet energy line ─────────── */
  float seamCore = exp(-pow((origY - uFold) * 95.0, 2.0));
  float seamWide = exp(-pow((origY - uFold) * 19.0, 2.0));
  vec3 seamCol = mix(vec3(0.2, 0.8, 1.0), vec3(0.86, 0.45, 1.0), 0.5 + 0.5 * sin(p.x * 3.0 + t * 0.7));
  float seamAmt = clamp(uMirror, 0.0, 1.2);
  col += seamCol * (seamCore * 0.62 + seamWide * 0.16) * seamAmt;

  /* light bleeding up from the mirror fold */
  col += seamCol * 0.05 * seamWide * seamAmt;

  /* ── film grade ─────────────────────────────────────────── */
  vec2 vd = (uv - 0.5) * vec2(1.1, 1.12);
  float vig = 1.0 - smoothstep(0.3, 0.83, length(vd));
  col *= mix(1.0, 0.34 + 0.66 * vig, clamp(uVignette, 0.0, 1.0));
  col *= uExposure;

  if(uFlash > 0.0005){
    col += vec3(0.68, 0.84, 1.0) * uFlash * (1.0 - 0.22 * dot(col, vec3(0.333)));
  }

  /* cold cyan grade for the “spark inside the cold” beat */
  if(uCold > 0.001){
    float cl = dot(col, vec3(0.299, 0.587, 0.114));
    vec3 coldCol = cl * vec3(0.5, 0.9, 1.14) + col * vec3(0.2, 0.28, 0.36);
    coldCol += vec3(0.03, 0.13, 0.2) * (0.35 + 0.65 * cl);
    col = mix(col, coldCol, clamp(uCold, 0.0, 1.0));
  }

  /* CRT scanlines, slow rolling refresh bar and sub-pixel aperture grille */
  if(uScan > 0.001){
    float sc = 0.5 + 0.5 * sin(gl_FragCoord.y * 1.68);
    col *= 1.0 - uScan * 0.19 * sc;
    float grille = 0.5 + 0.5 * sin(gl_FragCoord.x * 2.094 + 0.7);
    col *= 1.0 - uScan * 0.035 * grille;
    float roll = fract(origY * 0.72 - t * 0.11);
    col += vec3(0.33, 0.78, 0.96) * smoothstep(0.986, 1.0, roll) * uScan * 0.09;
  }

  /* two-frame Japanese cel / cyan line-art flash */
  if(uSketch > 0.001){
    float lum = dot(col, vec3(0.299, 0.587, 0.114));
    vec2 edg = vec2(dFdx(lum), dFdy(lum));
    float edge = clamp(length(edg) * 7.2, 0.0, 1.0);
    float q = step(0.46, lum) * 0.38 + step(0.68, lum) * 0.33 + step(0.86, lum) * 0.29;
    vec3 sk = mix(vec3(0.012, 0.03, 0.075), mix(vec3(0.06, 0.62, 0.86), vec3(0.94, 0.99, 1.0), smoothstep(0.55, 0.88, q)), smoothstep(0.04, 0.22, q));
    sk += vec3(0.82, 0.97, 1.0) * edge * 0.8;
    sk += (hash21(gl_FragCoord.xy * 0.7 + t * 13.0) - 0.5) * 0.045;
    col = mix(col, sk, clamp(uSketch, 0.0, 1.0));
  }

  /* white-violet static grain (strongest in the bridge) */
  if(uStatic > 0.001){
    vec2 px = gl_FragCoord.xy;
    float tick = floor(t * 27.0);
    float n1 = hash21(floor(px * 0.62) + tick * vec2(13.7, 7.1));
    float n2 = hash21(floor(px * 0.24) + tick * vec2(3.1, 9.7));
    float streak = step(0.87, hash21(vec2(floor(px.y * 0.7), tick * 2.3))) * step(0.55, hash21(vec2(floor(px.x * 0.05 + t * 31.0), tick)));
    col += vec3(0.86, 0.8, 1.0) * ((n1 - 0.5) * 0.38 + smoothstep(0.77, 1.0, n1) * 0.45 + streak * 0.25) * uStatic;
  }

  col += (hash21(gl_FragCoord.xy + fract(t) * vec2(113.1, 71.7)) - 0.5) * uGrain;
  col *= uFade;

  col = clamp(col, 0.0, 1.0);
  col = pow(col, vec3(0.985));
  outColor = vec4(col, 1.0);
}`;

class SceneRenderer {
  constructor(canvas, coverImg, bgCanvas, dotCanvas) {
    this.canvas = canvas;
    this.gl = null; this.ok = false;
    this.uniforms = {};
    this.width = 0; this.height = 0; this.dpr = 1;
    this._init(coverImg, bgCanvas, dotCanvas);
  }

  _compile(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(sh);
      gl.deleteShader(sh);
      throw new Error('Shader compile error: ' + log);
    }
    return sh;
  }

  _init(coverImg, bgCanvas, dotCanvas) {
    let gl;
    try {
      gl = this.canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    } catch (e) { gl = null; }
    if (!gl) { console.warn('[VeilFrequency] WebGL2 unavailable — using 2D fallback stage.'); return; }
    try {
      const vs = this._compile(gl, gl.VERTEX_SHADER, GL_VERT);
      const fs = this._compile(gl, gl.FRAGMENT_SHADER, GL_FRAG);
      const prog = gl.createProgram();
      gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('Program link error: ' + gl.getProgramInfoLog(prog));
      gl.deleteShader(vs); gl.deleteShader(fs);
      this.program = prog; gl.useProgram(prog);

      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

      this._tex = (unit, source) => {
        const tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        try { gl.generateMipmap(gl.TEXTURE_2D); } catch (e) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); }
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        return tex;
      };
      this._tex(0, bgCanvas);
      this._tex(1, coverImg);
      this._tex(2, dotCanvas);
      gl.uniform1i(gl.getUniformLocation(prog, 'uBg'), 0);
      gl.uniform1i(gl.getUniformLocation(prog, 'uCover'), 1);
      gl.uniform1i(gl.getUniformLocation(prog, 'uDots'), 2);

      const names = ['uRes','uMouse','uTime','uAspect','uHeroX','uHeroY','uHeroH','uHeroAlpha','uHeroReveal','uHalo','uDissolve','uBreath',
        'uBgDim','uSky','uExposure','uFade','uFlash','uMirror','uMirrorHero','uFold','uFoldWarp','uKaleido','uTunnel','uFractal','uFractalZoom','uGhost',
        'uChroma','uStatic','uIris','uTide','uGrain','uVignette','uTitleDots','uTitleRow','uWarm',
        'uPanX','uPanY','uBgZoom','uAir','uCold','uGlitch','uFisheye','uSketch','uScan','uFlipX'];
      names.forEach((n) => { this.uniforms[n] = gl.getUniformLocation(prog, n); });
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      gl.clearColor(0.008, 0.012, 0.035, 1);
      this.gl = gl; this.ok = true;
    } catch (err) {
      console.error('[VeilFrequency] WebGL init failed:', err);
      this.ok = false; this.gl = null;
    }
  }

  resize(cssW, cssH, dpr) {
    this.width = Math.max(1, cssW); this.height = Math.max(1, cssH); this.dpr = dpr;
    if (!this.ok) return;
    const w = Math.max(1, Math.round(cssW * dpr)), h = Math.max(1, Math.round(cssH * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
    this.gl.viewport(0, 0, w, h);
    if (this.uniforms.uRes) this.gl.uniform2f(this.uniforms.uRes, w, h);
  }

  render(s, mouseX, mouseY, shaderTime) {
    if (!this.ok) return;
    const gl = this.gl, u = this.uniforms, t = shaderTime;
    gl.useProgram(this.program);
    gl.uniform2f(u.uMouse, mouseX, mouseY);
    gl.uniform1f(u.uTime, t);
    gl.uniform1f(u.uAspect, this.width / this.height);
    const map = {
      uHeroX: 'heroX', uHeroY: 'heroY', uHeroH: 'heroH', uHeroAlpha: 'heroAlpha', uHeroReveal: 'heroReveal',
      uHalo: 'halo', uDissolve: 'dissolve', uBreath: 'breath', uBgDim: 'bgDim', uSky: 'sky', uExposure: 'exposure',
      uFade: 'fade', uFlash: 'flash', uMirror: 'mirror', uMirrorHero: 'mirrorHero', uFold: 'foldY', uFoldWarp: 'foldWarp', uKaleido: 'kaleido',
      uTunnel: 'tunnel', uFractal: 'fractal', uFractalZoom: 'fractalZoom', uGhost: 'ghost', uChroma: 'chroma',
      uStatic: 'staticAmt', uIris: 'iris', uTide: 'tide', uGrain: 'grain', uVignette: 'vignette',
      uTitleDots: 'titleDots', uTitleRow: 'titleRow', uWarm: 'warm',
      uPanX: 'panX', uPanY: 'panY', uBgZoom: 'bgZoom', uAir: 'air', uCold: 'cold', uGlitch: 'glitch',
      uFisheye: 'fisheye', uSketch: 'sketch', uScan: 'scan', uFlipX: 'flipX'
    };
    for (const k in map) gl.uniform1f(u[k], s[map[k]] == null ? 0 : s[map[k]]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}
