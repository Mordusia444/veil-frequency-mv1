/* ═══════════════════════════════════════════════════════════════
   30 · BACKGROUND BUILDER
   A one-time, fully procedural painting of a rain-slick London street:
   violet storm sky, distant gothic clock tower & spires, red-brick
   terraces in perspective, glowing sash windows, neon signs, lamps,
   wet asphalt and layered neon reflections. The texture is then handed
   to the WebGL scene for live light, mirror, tunnel & fractal processing.
   ═══════════════════════════════════════════════════════════════ */
const BackgroundBuilder = {
  createCanvas(w, h) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
  },

  buildCity(w = 1920, h = 1080) {
    const c = this.createCanvas(w, h), ctx = c.getContext('2d');
    const rand = mulberry32(124180);
    const W = w, H = h, hor = 0.605 * H, vpx = 0.5 * W;
    const R = (hex, a) => rgba(hex, a);

    /* local helpers */
    const softEllipse = (target, x, y, rx, ry, stops, alpha = 1, mode = 'source-over') => {
      target.save();
      target.globalCompositeOperation = mode;
      target.globalAlpha = alpha;
      target.translate(x, y); target.scale(rx, ry);
      const g = target.createRadialGradient(0, 0, 0, 0, 0, 1);
      stops.forEach(([o, col]) => g.addColorStop(o, col));
      target.fillStyle = g;
      target.beginPath(); target.arc(0, 0, 1, 0, TAU); target.fill();
      target.restore();
    };
    const poly = (pts, fill, stroke = null, lw = 1) => {
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
    };
    const rr = (x, y, ww, hh, r) => { ctx.beginPath(); ctx.roundRect(x, y, ww, hh, r); };
    const lineGlow = (x1, y1, x2, y2, color, lw = 2, blur = 12) => {
      ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round';
      ctx.shadowColor = color; ctx.shadowBlur = blur;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
    };

    /* ── 1 · Storm sky ─────────────────────────────────────── */
    const sky = ctx.createLinearGradient(0, 0, 0, hor + 50);
    sky.addColorStop(0, '#02030d'); sky.addColorStop(0.24, '#060a1e'); sky.addColorStop(0.52, '#121333');
    sky.addColorStop(0.79, '#1d1643'); sky.addColorStop(1, '#33235f');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, hor + 90);

    softEllipse(ctx, 0.62 * W, 0.24 * H, 0.42 * W, 0.2 * H, [[0, 'rgba(97,65,180,.30)'], [0.55, 'rgba(56,38,132,.14)'], [1, 'rgba(10,8,30,0)']], 1, 'screen');
    softEllipse(ctx, 0.20 * W, 0.4 * H, 0.28 * W, 0.14 * H, [[0, 'rgba(30,108,170,.22)'], [0.6, 'rgba(25,58,130,.1)'], [1, 'rgba(10,8,30,0)']], 1, 'screen');
    softEllipse(ctx, 0.86 * W, 0.48 * H, 0.3 * W, 0.2 * H, [[0, 'rgba(150,50,188,.22)'], [0.55, 'rgba(70,32,132,.12)'], [1, 'rgba(10,8,30,0)']], 1, 'screen');
    softEllipse(ctx, 0.47 * W, 0.57 * H, 0.42 * W, 0.12 * H, [[0, 'rgba(120,60,200,.25)'], [0.6, 'rgba(44,34,110,.1)'], [1, 'rgba(8,8,24,0)']], 1, 'screen');

    /* layered storm clouds */
    for (let i = 0; i < 54; i++) {
      const x = rand() * W, y = lerp(0.04, 0.56, rand()) * H;
      const rx = lerp(0.06, 0.2, rand()) * W, ry = lerp(0.012, 0.05, rand()) * H;
      const tint = rand();
      const col = tint < 0.48 ? '95,78,168' : tint < 0.8 ? '55,82,150' : '160,84,190';
      softEllipse(ctx, x, y, rx, ry, [[0, `rgba(${col},.12)`], [0.55, `rgba(${col},.05)`], [1, `rgba(${col},0)`]], 1, 'screen');
    }
    /* stars — sparse, cold, small */
    for (let i = 0; i < 180; i++) {
      const x = rand() * W, y = Math.pow(rand(), 1.7) * hor * 0.76;
      const a = 0.12 + rand() * 0.35, r = 0.5 + rand() * 1.1;
      ctx.fillStyle = `rgba(202,218,255,${a})`;
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    }

    /* ── 2 · Far skyline with gothic silhouettes ───────────── */
    const farBase = hor + 8;
    ctx.fillStyle = '#080d22';
    ctx.fillRect(0, farBase - 38, W, 62);

    /* Big Ben-like clock tower, left-of-centre so the portrait never covers it */
    const drawClockTower = (cx, baseY, scale = 1) => {
      const tw = 78 * scale, th = 388 * scale;
      const towerTop = baseY - th;
      ctx.save();
      const tg = ctx.createLinearGradient(cx - tw, towerTop, cx + tw, baseY);
      tg.addColorStop(0, '#1a1d42'); tg.addColorStop(0.46, '#0c122d'); tg.addColorStop(1, '#070a1c');
      ctx.fillStyle = tg; ctx.fillRect(cx - tw * 0.5, towerTop, tw, th + 6);
      ctx.fillStyle = 'rgba(167,139,250,.22)'; ctx.fillRect(cx - tw * 0.5, towerTop, 3 * scale, th);
      ctx.fillStyle = 'rgba(34,211,238,.14)'; ctx.fillRect(cx + tw * 0.5 - 2 * scale, towerTop, 2 * scale, th);
      /* stone courses */
      ctx.strokeStyle = 'rgba(142,160,215,.11)'; ctx.lineWidth = 1.3 * scale;
      for (let y = towerTop + 24 * scale; y < baseY; y += 28 * scale) { ctx.beginPath(); ctx.moveTo(cx - tw * 0.5, y); ctx.lineTo(cx + tw * 0.5, y); ctx.stroke(); }
      /* little lit windows */
      for (let r = 0; r < 6; r++) for (let k = -1; k <= 1; k += 2) {
        if ((r + (k > 0 ? 1 : 0) + Math.floor(rand() * 3)) % 3 === 0) {
          const wy = towerTop + 64 * scale + r * 30 * scale;
          ctx.fillStyle = (r % 3 === 0) ? 'rgba(255,190,118,.56)' : 'rgba(255,211,141,.34)';
          ctx.fillRect(cx + k * tw * 0.22 - 3 * scale, wy, 6 * scale, 14 * scale);
        }
      }
      /* upper belfry section */
      const uw = tw * 1.22, uh = 86 * scale, uy = towerTop - 26 * scale;
      const ug = ctx.createLinearGradient(cx - uw * 0.5, uy, cx + uw * 0.5, uy + uh);
      ug.addColorStop(0, '#242450'); ug.addColorStop(0.5, '#121838'); ug.addColorStop(1, '#080c21');
      ctx.fillStyle = ug; ctx.fillRect(cx - uw * 0.5, uy, uw, uh);
      ctx.strokeStyle = 'rgba(181,172,255,.25)'; ctx.lineWidth = 2 * scale; ctx.strokeRect(cx - uw * 0.5, uy, uw, uh);
      /* pinnacles */
      ctx.fillStyle = '#171b3e';
      for (const sx of [-0.5, -0.25, 0.25, 0.5]) {
        ctx.beginPath(); ctx.moveTo(cx + sx * uw - 6 * scale, uy); ctx.lineTo(cx + sx * uw, uy - 24 * scale); ctx.lineTo(cx + sx * uw + 6 * scale, uy); ctx.closePath(); ctx.fill();
      }
      /* clock face */
      const fx = cx, fy = uy + uh * 0.48, fr = 30 * scale;
      softEllipse(ctx, fx, fy, fr * 3.5, fr * 3.5, [[0, 'rgba(255,218,150,.35)'], [0.38, 'rgba(255,185,94,.15)'], [1, 'rgba(255,170,80,0)']], 1, 'screen');
      const cg = ctx.createRadialGradient(fx - fr * 0.2, fy - fr * 0.2, 0, fx, fy, fr);
      cg.addColorStop(0, '#fff7dd'); cg.addColorStop(0.55, '#ffd895'); cg.addColorStop(1, '#dc9d58');
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(fx, fy, fr, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,221,168,.7)'; ctx.lineWidth = 4 * scale; ctx.beginPath(); ctx.arc(fx, fy, fr + 4 * scale, 0, TAU); ctx.stroke();
      ctx.strokeStyle = '#2b1e24'; ctx.lineCap = 'round';
      ctx.lineWidth = 4 * scale; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy - fr * 0.65); ctx.stroke();
      ctx.lineWidth = 3 * scale; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + fr * 0.48, fy + fr * 0.2); ctx.stroke();
      ctx.fillStyle = '#2b1e24'; ctx.beginPath(); ctx.arc(fx, fy, 4.2 * scale, 0, TAU); ctx.fill();
      for (let k = 0; k < 12; k++) {
        const a = k / 12 * TAU, r1 = fr * 0.82, r2 = fr * 0.94;
        ctx.strokeStyle = 'rgba(66,44,36,.68)'; ctx.lineWidth = 1.8 * scale;
        ctx.beginPath(); ctx.moveTo(fx + Math.cos(a) * r1, fy + Math.sin(a) * r1); ctx.lineTo(fx + Math.cos(a) * r2, fy + Math.sin(a) * r2); ctx.stroke();
      }
      /* gothic spire */
      const sg = ctx.createLinearGradient(cx - uw * 0.6, uy - 160 * scale, cx + uw * 0.6, uy);
      sg.addColorStop(0, '#1d1e48'); sg.addColorStop(0.55, '#101632'); sg.addColorStop(1, '#070a1d');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.moveTo(cx - uw * 0.52, uy); ctx.lineTo(cx - uw * 0.27, uy - 72 * scale); ctx.lineTo(cx, uy - 176 * scale);
      ctx.lineTo(cx + uw * 0.27, uy - 72 * scale); ctx.lineTo(cx + uw * 0.52, uy); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(179,156,255,.24)'; ctx.lineWidth = 1.5 * scale; ctx.stroke();
      /* finial & red aircraft lamp */
      ctx.fillStyle = '#1a1e43'; ctx.fillRect(cx - 1.5 * scale, uy - 196 * scale, 3 * scale, 24 * scale);
      softEllipse(ctx, cx, uy - 194 * scale, 14 * scale, 14 * scale, [[0, 'rgba(255,90,120,.95)'], [0.35, 'rgba(255,70,110,.45)'], [1, 'rgba(255,60,100,0)']], 1, 'screen');
      ctx.fillStyle = '#ffb8c5'; ctx.beginPath(); ctx.arc(cx, uy - 194 * scale, 2.3 * scale, 0, TAU); ctx.fill();
      ctx.restore();
    };
    drawClockTower(0.215 * W, farBase, 1.0);

    /* background silhouette buildings & secondary spires */
    const farShapes = [
      [0.00, 0.31, 0.06, 0.33], [0.055, 0.275, 0.065, 0.39], [0.125, 0.22, 0.052, 0.46], [0.268, 0.255, 0.065, 0.42],
      [0.33, 0.29, 0.05, 0.33], [0.365, 0.245, 0.05, 0.39], [0.41, 0.32, 0.055, 0.28], [0.465, 0.28, 0.06, 0.34],
      [0.545, 0.30, 0.05, 0.30], [0.60, 0.25, 0.06, 0.38], [0.66, 0.29, 0.055, 0.34], [0.72, 0.22, 0.055, 0.44],
      [0.775, 0.27, 0.045, 0.38], [0.83, 0.17, 0.058, 0.5], [0.895, 0.25, 0.06, 0.39], [0.955, 0.3, 0.05, 0.34]
    ];
    farShapes.forEach(([x, top, ww, hh], i) => {
      const bx = x * W, by = farBase - top * H * 0.55 - 20, bw = ww * W, bh = by - (farBase - hh * H * 0.7);
      const g = ctx.createLinearGradient(bx, by - bh * 0.25, bx, farBase);
      g.addColorStop(0, '#111638'); g.addColorStop(1, '#070b1e');
      ctx.fillStyle = g; ctx.fillRect(bx, by - bh, bw, bh + 26);
      /* gothic roof */
      if (i % 3 === 0 || i === 6 || i === 7 || i === 13) {
        const apexY = by - bh - (i === 13 ? 150 : 75 + rand() * 55);
        ctx.fillStyle = '#0a1028';
        ctx.beginPath(); ctx.moveTo(bx - 4, by - bh); ctx.lineTo(bx + bw * 0.5, apexY); ctx.lineTo(bx + bw + 4, by - bh); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(160,150,255,.18)'; ctx.lineWidth = 1.4; ctx.stroke();
        if (i === 13) {
          softEllipse(ctx, bx + bw * 0.5, apexY + 28, 48, 48, [[0, 'rgba(213,144,255,.35)'], [1, 'rgba(168,85,247,0)']], 0.8, 'screen');
          lineGlow(bx + bw * 0.5 - 7, apexY + 14, bx + bw * 0.5 + 7, apexY + 34, 'rgba(216,180,254,.7)', 1.6, 9);
          lineGlow(bx + bw * 0.5 + 7, apexY + 14, bx + bw * 0.5 - 7, apexY + 34, 'rgba(216,180,254,.7)', 1.6, 9);
        }
      }
      /* scattered dim windows */
      for (let wy = by - bh + 16; wy < farBase - 24; wy += 17) {
        for (let wx = bx + 8; wx < bx + bw - 8; wx += 15) {
          if (rand() < 0.26) {
            ctx.fillStyle = rand() < 0.8 ? `rgba(255,196,126,${0.16 + rand() * 0.4})` : `rgba(115,223,255,${0.2 + rand() * 0.35})`;
            ctx.fillRect(wx, wy, 4.5, 6.5);
          }
        }
      }
    });
    /* tiny dome & satellite masts in the vanishing point gap */
    ctx.fillStyle = '#0b1027';
    ctx.beginPath(); ctx.ellipse(0.535 * W, hor - 34, 54, 32, 0, Math.PI, TAU); ctx.fill();
    ctx.fillRect(0.535 * W - 2, hor - 94, 4, 30);
    softEllipse(ctx, 0.535 * W, hor - 96, 22, 22, [[0, 'rgba(255,150,190,.65)'], [1, 'rgba(255,100,150,0)']], 1, 'screen');

    /* horizon haze */
    softEllipse(ctx, W * 0.5, hor - 2, W * 0.55, H * 0.12, [[0, 'rgba(121,85,220,.36)'], [0.48, 'rgba(71,52,155,.18)'], [1, 'rgba(40,25,90,0)']], 1, 'screen');

    /* ── 3 · Perspektive red-brick terraces ────────────────── */
    const facadeSpecs = [
      { side: -1, edgeX: -0.055 * W, farX: 0.438 * W, topNear: -0.15 * H, botNear: 1.16 * H, topFar: hor - 0.09 * H, botFar: hor + 0.055 * H },
      { side: 1, edgeX: 1.055 * W, farX: 0.562 * W, topNear: -0.11 * H, botNear: 1.18 * H, topFar: hor - 0.085 * H, botFar: hor + 0.05 * H }
    ];
    const neonSources = [];
    facadeSpecs.forEach((f, fi) => {
      const s = f.side, p = 0.62;
      const xOf = (sv) => lerp(f.edgeX, f.farX, Math.pow(sv, p));
      const topOf = (sv) => lerp(f.topNear, f.topFar, Math.pow(sv, p));
      const botOf = (sv) => lerp(f.botNear, f.botFar, Math.pow(sv, p));
      const at = (sv, v) => [xOf(sv), lerp(topOf(sv), botOf(sv), v)];
      const wallPts = [[f.edgeX, f.topNear], [f.farX, f.topFar], [f.farX, f.botFar], [f.edgeX, f.botNear]];
      ctx.save();
      ctx.beginPath(); wallPts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
      const wg = ctx.createLinearGradient(f.edgeX, 0, f.farX, 0);
      wg.addColorStop(0, fi === 0 ? '#3d1a29' : '#2d162c');
      wg.addColorStop(0.34, '#321727');
      wg.addColorStop(0.68, '#22142c');
      wg.addColorStop(1, '#14132b');
      ctx.fillStyle = wg; ctx.fill();
      ctx.clip();

      /* broad painterly colour washes on the brickwork */
      softEllipse(ctx, xOf(0.14), lerp(topOf(0.14), botOf(0.14), 0.72), W * 0.16, H * 0.25, [[0, 'rgba(217,70,239,.22)'], [0.55, 'rgba(168,85,247,.09)'], [1, 'rgba(168,85,247,0)']], 1, 'screen');
      softEllipse(ctx, xOf(0.25), lerp(topOf(0.25), botOf(0.25), 0.55), W * 0.11, H * 0.2, [[0, 'rgba(6,182,212,.22)'], [0.6, 'rgba(6,182,212,.06)'], [1, 'rgba(6,182,212,0)']], 1, 'screen');
      softEllipse(ctx, xOf(0.24), lerp(topOf(0.24), botOf(0.24), 0.12), W * 0.2, H * 0.1, [[0, 'rgba(12,10,36,.6)'], [1, 'rgba(12,10,36,0)']], 1, 'source-over');

      /* horizontal mortar courses */
      for (let v = 0.055; v < 0.99; v += 0.043) {
        const y0 = lerp(f.topNear, f.botNear, v), y1 = lerp(f.topFar, f.botFar, v);
        ctx.strokeStyle = (Math.round(v / 0.043) % 2 === 0) ? 'rgba(225,124,132,.125)' : 'rgba(16,8,22,.24)';
        ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(f.edgeX, y0); ctx.lineTo(f.farX, y1); ctx.stroke();
      }
      /* alternating vertical joints */
      for (let row = 0; row < 22; row++) {
        const v0 = 0.055 + row * 0.043, v1 = v0 + 0.043, odd = (row % 2) * 0.5;
        for (let j = 0; j < 32; j++) {
          const sv = (j + odd) / 32;
          if (sv <= 0.002 || sv >= 0.998) continue;
          const [ax, ay] = at(sv, v0), [bx, by] = at(sv, v1);
          ctx.strokeStyle = 'rgba(226,131,134,.065)'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
        }
      }
      /* rain-damp streaks */
      for (let i = 0; i < 22; i++) {
        const sv = rand() * 0.85 + 0.015, v0 = rand() * 0.4 + 0.05, v1 = v0 + rand() * 0.22 + 0.04;
        const [ax, ay] = at(sv, v0), [bx, by] = at(sv, v1);
        const st = ctx.createLinearGradient(ax, ay, bx, by);
        st.addColorStop(0, 'rgba(5,7,20,0)'); st.addColorStop(0.4, 'rgba(5,7,20,.22)'); st.addColorStop(1, 'rgba(5,7,20,0)');
        ctx.strokeStyle = st; ctx.lineWidth = 1 + rand() * 2.5; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
      }

      /* pilasters & cornices */
      const bayEdges = [0.008, 0.085, 0.175, 0.272, 0.377, 0.486, 0.598, 0.71, 0.815, 0.91, 0.99];
      bayEdges.forEach((sv, i) => {
        const yt = topOf(sv), yb = botOf(sv);
        const pg = ctx.createLinearGradient(0, yt, 0, yb);
        pg.addColorStop(0, 'rgba(8,8,24,.56)'); pg.addColorStop(0.55, 'rgba(15,8,24,.3)'); pg.addColorStop(1, 'rgba(6,7,19,.62)');
        ctx.fillStyle = pg; ctx.fillRect(xOf(sv) - 4, yt, 8, yb - yt);
        ctx.fillStyle = 'rgba(221,146,165,.12)'; ctx.fillRect(xOf(sv) - 5, yt, 1.5, yb - yt);
      });
      poly([[f.edgeX, lerp(f.topNear, f.botNear, 0.016)], [f.farX, lerp(f.topFar, f.botFar, 0.016)], [f.farX, lerp(f.topFar, f.botFar, 0.06)], [f.edgeX, lerp(f.topNear, f.botNear, 0.06)]], 'rgba(8,8,24,.58)');
      lineGlow(f.edgeX, lerp(f.topNear, f.botNear, 0.018), f.farX, lerp(f.topFar, f.botFar, 0.018), 'rgba(214,163,255,.16)', 1.5, 6);
      poly([[f.edgeX, lerp(f.topNear, f.botNear, 0.865)], [f.farX, lerp(f.topFar, f.botFar, 0.865)], [f.farX, botOf(1)], [f.edgeX, botOf(0)]], 'rgba(6,7,20,.46)');

      /* glowing sash windows */
      const rows = [[0.115, 0.285], [0.34, 0.52], [0.585, 0.765], [0.815, 0.9]];
      for (let b = 0; b < bayEdges.length - 1; b++) {
        const s0 = bayEdges[b], s1 = bayEdges[b + 1];
        for (let r = 0; r < rows.length - 1; r++) {
          if ((b + r + fi * 2) % 9 === 4 && r < 2) continue;
          const sl = lerp(s0, s1, 0.23), sr = lerp(s0, s1, 0.77);
          const vTop = rows[r][0] + 0.02, vBot = rows[r][1] - 0.02;
          const P = [at(sl, vTop), at(sr, vTop), at(sr, vBot), at(sl, vBot)];
          const roll = rand();
          let style = 'dark';
          if (roll < 0.23) style = 'warm'; else if (roll < 0.36) style = 'amber'; else if (roll < 0.48) style = 'cyan'; else if (roll < 0.54) style = 'pink';
          const topMid = at(lerp(sl, sr, 0.5), vTop), botMid = at(lerp(sl, sr, 0.5), vBot);
          const g = ctx.createLinearGradient(topMid[0], topMid[1], botMid[0], botMid[1]);
          if (style === 'warm') { g.addColorStop(0, 'rgba(255,229,177,.92)'); g.addColorStop(0.5, 'rgba(255,188,112,.76)'); g.addColorStop(1, 'rgba(192,105,76,.62)'); }
          else if (style === 'amber') { g.addColorStop(0, 'rgba(255,176,112,.78)'); g.addColorStop(1, 'rgba(151,68,52,.56)'); }
          else if (style === 'cyan') { g.addColorStop(0, 'rgba(173,240,255,.8)'); g.addColorStop(1, 'rgba(46,126,190,.5)'); }
          else if (style === 'pink') { g.addColorStop(0, 'rgba(255,168,238,.82)'); g.addColorStop(1, 'rgba(115,62,180,.54)'); }
          else { g.addColorStop(0, 'rgba(24,34,62,.9)'); g.addColorStop(0.55, 'rgba(7,12,29,.9)'); g.addColorStop(1, 'rgba(5,8,20,.94)'); }
          ctx.save();
          if (style !== 'dark') { ctx.shadowColor = style === 'warm' || style === 'amber' ? 'rgba(255,160,84,.50)' : style === 'cyan' ? 'rgba(80,210,255,.55)' : 'rgba(236,110,235,.55)'; ctx.shadowBlur = 16; }
          poly(P, g); ctx.restore();
          /* sash bars + stone frame */
          ctx.save();
          ctx.strokeStyle = 'rgba(7,10,23,.9)'; ctx.lineWidth = 3.2; ctx.lineJoin = 'round';
          ctx.beginPath(); P.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.stroke();
          ctx.strokeStyle = 'rgba(9,11,23,.76)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo((P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2); ctx.lineTo((P[3][0] + P[2][0]) / 2, (P[3][1] + P[2][1]) / 2); ctx.stroke();
          const vv = 0.42;
          const l0 = [lerp(P[0][0], P[3][0], vv), lerp(P[0][1], P[3][1], vv)], l1 = [lerp(P[1][0], P[2][0], vv), lerp(P[1][1], P[2][1], vv)];
          ctx.beginPath(); ctx.moveTo(l0[0], l0[1]); ctx.lineTo(l1[0], l1[1]); ctx.stroke();
          /* glint on glass */
          if (style !== 'dark') {
            const gl = ctx.createLinearGradient(P[0][0], P[0][1], P[2][0], P[2][1]);
            gl.addColorStop(0, 'rgba(255,255,255,.24)'); gl.addColorStop(0.38, 'rgba(255,255,255,.05)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
            poly(P, gl);
          }
          ctx.restore();
          /* sill */
          ctx.strokeStyle = 'rgba(224,158,173,.2)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(P[3][0] - 3, P[3][1] + 2); ctx.lineTo(P[2][0] + 3, P[2][1] + 2); ctx.stroke();
        }
      }

      /* neon signs bolted to the brickwork */
      const drawSign = (x, y, sw, sh, text, color, opts = {}) => {
        const vertical = !!opts.vertical, fs = opts.fs || sh * 0.55;
        ctx.save();
        softEllipse(ctx, x + sw / 2, y + sh / 2, sw * (vertical ? 1.6 : 1.2), Math.max(sh, sw * 0.3) * 1.8, [[0, R(color, 0.26)], [0.55, R(color, 0.08)], [1, R(color, 0)]], 1, 'screen');
        rr(x, y, sw, sh, Math.min(12, sh * 0.28)); ctx.fillStyle = 'rgba(4,7,20,.84)'; ctx.fill();
        ctx.strokeStyle = R(color, 0.7); ctx.lineWidth = 1.8; ctx.shadowColor = color; ctx.shadowBlur = 18; ctx.stroke();
        ctx.shadowBlur = 18; ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `600 ${fs}px "Space Grotesk", "Segoe UI", Arial, sans-serif`;
        if (vertical) {
          const chars = Array.from(text); const step = (sh - 16) / chars.length;
          chars.forEach((ch, i) => { ctx.fillStyle = i % 3 === 1 ? '#ffffff' : color; ctx.fillText(ch, x + sw / 2, y + 10 + step * (i + 0.5)); });
        } else {
          ctx.fillStyle = '#ffffff'; ctx.shadowBlur = 9; ctx.fillText(text, x + sw / 2, y + sh / 2 + 1);
          ctx.fillStyle = color; ctx.shadowBlur = 22; ctx.globalAlpha = 0.65; ctx.fillText(text, x + sw / 2, y + sh / 2 + 1);
        }
        ctx.restore();
        neonSources.push({ x: x + sw / 2, y: y + sh, color, width: Math.max(sw * 0.3, 22), alpha: 0.36 });
      };
      if (fi === 0) {
        drawSign(0.024 * W, 0.322 * H, 0.168 * W, 0.042 * H, 'VEIL FM · 124.0', '#5fe7ff', { fs: 21 });
        drawSign(0.031 * W, 0.54 * H, 0.095 * W, 0.039 * H, 'NIGHT', '#ff6be6', { fs: 21 });
        drawSign(0.256 * W, 0.385 * H, 0.033 * W, 0.17 * H, 'VEIL', '#c78bff', { vertical: true, fs: 19 });
        drawSign(0.19 * W, 0.61 * H, 0.07 * W, 0.034 * H, 'OPEN', '#ffce91', { fs: 17 });
        /* hanging lantern spheres on the near brick column */
        for (let i = 0; i < 4; i++) {
          const lx = 0.118 * W + i * 0.085 * W, ly = 0.42 * H + i * 0.034 * H;
          const col = i % 2 ? '#ffd18a' : '#ff7ddb';
          softEllipse(ctx, lx, ly, 48, 48, [[0, R(col, 0.55)], [0.35, R(col, 0.2)], [1, R(col, 0)]], 1, 'screen');
          ctx.fillStyle = '#fff2da'; ctx.beginPath(); ctx.arc(lx, ly, 3.4, 0, TAU); ctx.fill();
          neonSources.push({ x: lx, y: ly + 12, color: col, width: 22, alpha: 0.22 });
        }
      } else {
        drawSign(0.795 * W, 0.255 * H, 0.142 * W, 0.039 * H, 'STATIC', '#c38cff', { fs: 20 });
        drawSign(0.922 * W, 0.53 * H, 0.058 * W, 0.039 * H, '24H', '#62e9ff', { fs: 18 });
        drawSign(0.866 * W, 0.63 * H, 0.078 * W, 0.035 * H, 'DREAM', '#ff6be6', { fs: 17 });
        for (let i = 0; i < 3; i++) {
          const lx = 0.885 * W - i * 0.07 * W, ly = 0.41 * H + i * 0.03 * H;
          const col = i % 2 ? '#71eaff' : '#ffcc8a';
          softEllipse(ctx, lx, ly, 40, 40, [[0, R(col, 0.5)], [0.35, R(col, 0.18)], [1, R(col, 0)]], 1, 'screen');
          ctx.fillStyle = '#fff5e2'; ctx.beginPath(); ctx.arc(lx, ly, 3, 0, TAU); ctx.fill();
          neonSources.push({ x: lx, y: ly + 12, color: col, width: 20, alpha: 0.2 });
        }
      }
      ctx.restore();
    });

    /* dark mist curling around the far end of the street */
    softEllipse(ctx, 0.5 * W, hor + 16, 0.25 * W, 0.09 * H, [[0, 'rgba(171,120,255,.25)'], [0.6, 'rgba(80,55,170,.12)'], [1, 'rgba(20,18,55,0)']], 1, 'screen');

    /* ── 4 · Wet asphalt & reflections ─────────────────────── */
    const road = [[vpx - 0.058 * W, hor + 0.018 * H], [vpx + 0.058 * W, hor + 0.018 * H], [1.21 * W, 1.09 * H], [-0.21 * W, 1.09 * H]];
    ctx.save();
    ctx.beginPath(); road.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
    const rg = ctx.createLinearGradient(0, hor, 0, H);
    rg.addColorStop(0, '#1b1735'); rg.addColorStop(0.22, '#101128'); rg.addColorStop(0.6, '#080b1b'); rg.addColorStop(1, '#03050e');
    ctx.fillStyle = rg; ctx.fill(); ctx.clip();

    /* faint perspective slabs */
    for (let j = -14; j <= 14; j++) {
      ctx.strokeStyle = 'rgba(163,160,233,.06)'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(vpx + j * 4, hor + 12); ctx.lineTo(vpx + j * 0.17 * W, H + 20); ctx.stroke();
    }
    for (let k = 1; k < 11; k++) {
      const tt = k / 11, y = lerp(hor + 12, H, Math.pow(tt, 1.7));
      ctx.strokeStyle = `rgba(161,161,232,${0.035 + 0.055 * tt})`; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    /* lane dashes (perspective) */
    for (let k = 0; k < 10; k++) {
      const t0 = Math.pow(k / 10, 1.9), t1 = Math.pow((k + 0.46) / 10, 1.9);
      const y0 = lerp(hor + 16, H * 1.02, t0), y1 = lerp(hor + 16, H * 1.02, t1);
      const w0 = lerp(1.5, 15, t0), w1 = lerp(1.5, 22, t1);
      poly([[vpx - w0, y0], [vpx + w0, y0], [vpx + w1, y1], [vpx - w1, y1]], `rgba(203,201,250,${0.3 - k * 0.018})`);
    }
    /* kerb edges */
    lineGlow(vpx - 0.056 * W, hor + 18, -0.16 * W, 1.05 * H, 'rgba(108,218,255,.22)', 3, 12);
    lineGlow(vpx + 0.056 * W, hor + 18, 1.16 * W, 1.05 * H, 'rgba(213,126,255,.24)', 3, 12);

    /* broad wet reflections dropped from the neon sources */
    const reflectionSources = [
      { x: 0.075 * W, color: '#ffb36f', hw: 0.07 * W, alpha: 0.22 }, { x: 0.165 * W, color: '#ff5fdf', hw: 0.065 * W, alpha: 0.28 },
      { x: 0.25 * W, color: '#54dfff', hw: 0.085 * W, alpha: 0.28 }, { x: 0.32 * W, color: '#f36ee8', hw: 0.05 * W, alpha: 0.2 },
      { x: 0.47 * W, color: '#9272ff', hw: 0.075 * W, alpha: 0.24 }, { x: 0.57 * W, color: '#40d7ff', hw: 0.09 * W, alpha: 0.27 },
      { x: 0.67 * W, color: '#e35be0', hw: 0.075 * W, alpha: 0.23 }, { x: 0.78 * W, color: '#a16dff', hw: 0.065 * W, alpha: 0.24 },
      { x: 0.9 * W, color: '#ff9a6c', hw: 0.07 * W, alpha: 0.2 }
    ];
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    reflectionSources.forEach((src, idx) => {
      const topY = idx % 3 === 0 ? H * 0.51 : hor + 24;
      const gg = ctx.createLinearGradient(0, topY, 0, H);
      gg.addColorStop(0, rgba(src.color, 0)); gg.addColorStop(0.16, rgba(src.color, src.alpha * 0.45));
      gg.addColorStop(0.5, rgba(src.color, src.alpha * 0.75)); gg.addColorStop(0.84, rgba(src.color, src.alpha * 0.35)); gg.addColorStop(1, rgba(src.color, 0));
      ctx.fillStyle = gg;
      ctx.beginPath();
      ctx.moveTo(src.x - src.hw * 0.22, topY); ctx.lineTo(src.x + src.hw * 0.22, topY);
      ctx.quadraticCurveTo(src.x + src.hw * 0.8, H * 0.71, src.x + src.hw * 1.35, H * 1.02);
      ctx.lineTo(src.x - src.hw * 1.35, H * 1.02);
      ctx.quadraticCurveTo(src.x - src.hw * 0.8, H * 0.71, src.x - src.hw * 0.22, topY);
      ctx.closePath(); ctx.fill();
    });
    ctx.restore();

    /* pools + horizontal ripple glints */
    softEllipse(ctx, 0.255 * W, 0.795 * H, 0.155 * W, 0.042 * H, [[0, 'rgba(57,202,245,.2)'], [0.55, 'rgba(48,95,185,.12)'], [1, 'rgba(8,10,25,0)']], 1, 'screen');
    softEllipse(ctx, 0.73 * W, 0.845 * H, 0.17 * W, 0.05 * H, [[0, 'rgba(227,84,236,.18)'], [0.6, 'rgba(105,55,180,.1)'], [1, 'rgba(8,10,25,0)']], 1, 'screen');
    softEllipse(ctx, 0.48 * W, 0.72 * H, 0.1 * W, 0.028 * H, [[0, 'rgba(147,126,250,.2)'], [1, 'rgba(8,10,25,0)']], 1, 'screen');
    const glintColors = ['#58e3ff', '#f06ae6', '#9b7bff', '#ffad73', '#ffffff', '#38bdf8', '#d946ef'];
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 180; i++) {
      const tt = Math.pow(rand(), 0.72), y = lerp(hor + 16, H * 1.03, tt);
      const spread = lerp(0.035, 0.47, tt);
      const x = vpx + (rand() * 2 - 1) * spread * W;
      const ww = lerp(4, 115, tt) * (0.22 + rand() * 0.8), hh = lerp(1, 4.4, tt) * (0.5 + rand() * 0.9);
      const col = glintColors[Math.floor(rand() * glintColors.length)];
      ctx.fillStyle = rgba(col, (0.06 + rand() * 0.26) * (1 - tt * 0.35));
      ctx.beginPath(); ctx.ellipse(x, y, ww, hh, 0, 0, TAU); ctx.fill();
    }
    ctx.restore();

    /* micro-highlights and rain-splash rings on the road */
    for (let i = 0; i < 26; i++) {
      const tt = 0.15 + rand() * 0.8, y = lerp(hor + 24, H, tt), x = clamp(vpx + (rand() - 0.5) * W * lerp(0.08, 0.95, tt), 10, W - 10);
      const rx = lerp(5, 38, tt) * (0.5 + rand()), ry = rx * 0.24;
      ctx.strokeStyle = `rgba(179,228,255,${0.07 + rand() * 0.16})`; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x, y, rx * 0.55, ry * 0.55, 0, 0, TAU); ctx.stroke();
    }

    softEllipse(ctx, vpx, hor + 32, 0.22 * W, 0.075 * H, [[0, 'rgba(172,130,255,.34)'], [0.55, 'rgba(67,86,190,.15)'], [1, 'rgba(10,12,34,0)']], 1, 'screen');
    ctx.restore();

    /* bright sparkle line where the road meets the vanishing point */
    lineGlow(vpx - 0.052 * W, hor + 25, vpx + 0.052 * W, hor + 25, 'rgba(192,240,255,.5)', 2, 16);
    softEllipse(ctx, vpx, hor + 32, 0.15 * W, 0.05 * H, [[0, 'rgba(205,244,255,.32)'], [0.5, 'rgba(130,150,255,.15)'], [1, 'rgba(40,40,110,0)']], 1, 'screen');

    /* ── 5 · Street lamps & halos ──────────────────────────── */
    const lampPost = (x, y, baseY, col, size = 1, armDir = 1) => {
      ctx.save();
      ctx.strokeStyle = 'rgba(6,9,22,.92)'; ctx.lineWidth = 6 * size; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, baseY); ctx.stroke();
      ctx.strokeStyle = 'rgba(116,131,192,.3)'; ctx.lineWidth = 1.2 * size;
      ctx.beginPath(); ctx.moveTo(x - 2 * size, y); ctx.lineTo(x - 2 * size, baseY); ctx.stroke();
      ctx.strokeStyle = 'rgba(7,10,23,.95)'; ctx.lineWidth = 5 * size;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x, y - 26 * size, x + armDir * 34 * size, y - 27 * size); ctx.stroke();
      const lx = x + armDir * 36 * size, ly = y - 24 * size;
      softEllipse(ctx, lx, ly, 122 * size, 122 * size, [[0, R(col, 0.74)], [0.12, R(col, 0.52)], [0.34, R(col, 0.2)], [0.7, R(col, 0.06)], [1, R(col, 0)]], 1, 'screen');
      softEllipse(ctx, lx, ly + 100 * size, 40 * size, 125 * size, [[0, R(col, 0.15)], [1, R(col, 0)]], 1, 'screen');
      ctx.fillStyle = '#fff8ea'; ctx.beginPath(); ctx.ellipse(lx, ly, 9 * size, 5.5 * size, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(6,8,20,.9)'; ctx.lineWidth = 3 * size; ctx.beginPath(); ctx.ellipse(lx, ly - 1, 12 * size, 8 * size, 0, Math.PI, TAU); ctx.stroke();
      ctx.restore();
      neonSources.push({ x: lx, y: ly + 16, color: col, width: 28 * size, alpha: 0.3 });
    };
    lampPost(0.078 * W, 0.285 * H, 0.68 * H, '#ffd79a', 1.05, 1);
    lampPost(0.295 * W, 0.412 * H, 0.64 * H, '#ffe0b0', 0.62, 1);
    lampPost(0.902 * W, 0.3 * H, 0.68 * H, '#a9eaff', 0.95, -1);
    lampPost(0.72 * W, 0.445 * H, 0.635 * H, '#92dcff', 0.55, -1);

    /* overhead cables with tiny cold bulbs */
    ctx.save();
    ctx.strokeStyle = 'rgba(5,8,22,.72)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-20, 0.115 * H); ctx.quadraticCurveTo(0.46 * W, 0.32 * H, W + 20, 0.12 * H); ctx.stroke();
    ctx.strokeStyle = 'rgba(6,9,23,.55)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-20, 0.17 * H); ctx.quadraticCurveTo(0.52 * W, 0.36 * H, W + 20, 0.175 * H); ctx.stroke();
    for (let i = 0; i < 17; i++) {
      const tt = 0.035 + i * 0.057;
      const x = tt * W, y = (1 - tt) * (1 - tt) * 0.115 * H + 2 * (1 - tt) * tt * 0.32 * H + tt * tt * 0.12 * H + 5;
      const col = i % 4 === 0 ? '#ffd18f' : i % 3 === 0 ? '#ff8fe5' : '#9beaff';
      softEllipse(ctx, x, y + 4, 11, 11, [[0, R(col, 0.85)], [0.32, R(col, 0.35)], [1, R(col, 0)]], 1, 'screen');
      ctx.fillStyle = '#fff9ee'; ctx.beginPath(); ctx.arc(x, y + 4, 1.8, 0, TAU); ctx.fill();
    }
    ctx.restore();

    /* low drifting ground fog */
    softEllipse(ctx, 0.14 * W, 0.655 * H, 0.27 * W, 0.08 * H, [[0, 'rgba(151,90,216,.23)'], [0.55, 'rgba(85,58,155,.1)'], [1, 'rgba(20,20,60,0)']], 1, 'screen');
    softEllipse(ctx, 0.82 * W, 0.65 * H, 0.25 * W, 0.075 * H, [[0, 'rgba(58,143,205,.2)'], [0.55, 'rgba(72,48,150,.1)'], [1, 'rgba(20,20,60,0)']], 1, 'screen');
    softEllipse(ctx, 0.5 * W, 0.64 * H, 0.33 * W, 0.07 * H, [[0, 'rgba(167,113,255,.18)'], [0.6, 'rgba(94,62,190,.08)'], [1, 'rgba(20,20,60,0)']], 1, 'screen');

    /* ── 6 · Atmosphere, vignette, grain ───────────────────── */
    const bottom = ctx.createLinearGradient(0, H * 0.7, 0, H);
    bottom.addColorStop(0, 'rgba(2,4,14,0)'); bottom.addColorStop(1, 'rgba(2,3,11,.72)');
    ctx.fillStyle = bottom; ctx.fillRect(0, H * 0.7, W, H * 0.3);
    const top = ctx.createLinearGradient(0, 0, 0, H * 0.2);
    top.addColorStop(0, 'rgba(1,2,9,.62)'); top.addColorStop(1, 'rgba(1,2,9,0)');
    ctx.fillStyle = top; ctx.fillRect(0, 0, W, H * 0.2);
    const vg = ctx.createRadialGradient(W * 0.5, H * 0.49, H * 0.25, W * 0.5, H * 0.5, W * 0.69);
    vg.addColorStop(0, 'rgba(0,1,8,0)'); vg.addColorStop(0.64, 'rgba(0,1,9,.24)'); vg.addColorStop(1, 'rgba(0,1,8,.78)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 7000; i++) {
      const x = rand() * W, y = rand() * H, a = rand() * 0.045;
      ctx.fillStyle = rand() < 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a * 1.6})`;
      ctx.fillRect(x, y, 1, 1);
    }
    return c;
  },

  /** Four dot-matrix wordmarks stacked as an atlas: EN / JP / MAZE / UNSEEN. */
  buildDotTitleAtlas(w = 1400, rowH = 176) {
    const rows = [
      { text: 'VEIL FREQUENCY', font: '700 130px "Outfit","Arial Black",sans-serif', gap: 16 },
      { text: 'ヴェイル・フリークエンシー', font: '800 112px "Yu Gothic UI","Meiryo","Microsoft YaHei",sans-serif', gap: 8 },
      { text: 'MAZE / 迷宮', font: '800 128px "Yu Gothic UI","Meiryo","Microsoft YaHei",sans-serif', gap: 14 },
      { text: 'UNSEEN × IN-BETWEEN', font: '700 114px "Outfit","Yu Gothic UI",sans-serif', gap: 10 }
    ];
    const c = this.createCanvas(w, rowH * rows.length), ctx = c.getContext('2d');
    const tmp = this.createCanvas(w, rowH), tctx = tmp.getContext('2d');
    const cols = ['#f5d0fe', '#d9a6ff', '#a5b4fc', '#67e8f9', '#ffffff', '#e879f9'];
    ctx.clearRect(0, 0, w, rowH * rows.length);
    rows.forEach((row, ri) => {
      tctx.clearRect(0, 0, w, rowH); tctx.fillStyle = '#fff'; tctx.textBaseline = 'middle'; tctx.textAlign = 'left';
      tctx.font = row.font;
      const chars = Array.from(row.text); let total = 0;
      const widths = chars.map((ch) => { const ww = tctx.measureText(ch).width; const adv = (ch === ' ' ? row.gap * 0.55 : ww + row.gap); total += adv; return ww; });
      total -= row.gap;
      const scaleX = (w - 62) / Math.max(1, total);
      tctx.save(); tctx.translate(31, rowH * 0.49); tctx.scale(scaleX, 1.0);
      let x = 0;
      for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        if (ch !== ' ') tctx.fillText(ch, x, 0);
        x += row.gap ? (ch === ' ' ? row.gap * 0.55 : widths[i] + row.gap) : 0;
      }
      tctx.restore();
      const data = tctx.getImageData(0, 0, w, rowH).data;
      const y0 = ri * rowH, step = 4;
      for (let yy = 2; yy < rowH; yy += step) for (let xx = 2; xx < w; xx += step) {
        const alpha = data[(yy * w + xx) * 4 + 3];
        if (alpha > 88) {
          const r = 1.58 + ((xx * 7 + yy * 13) % 5) * 0.13;
          ctx.fillStyle = cols[(Math.floor(xx / w * 7) + Math.floor(yy / step) * 2 + ri) % cols.length];
          ctx.beginPath(); ctx.arc(xx + ((yy / step) % 2 ? step * 0.24 : -step * 0.12), y0 + yy, r, 0, TAU); ctx.fill();
        }
      }
    });
    return c;
  },

  /** Painterly macro plate for the 0:05–0:11 puddle / phone-box / reflected London beat. */
  buildPuddlePlate(w = 1600, h = 900) {
    const c = this.createCanvas(w, h), ctx = c.getContext('2d');
    const rand = mulberry32(124551);
    const W = w, H = h, waterline = 0.455 * H, cx = 0.54 * W, cy = 0.635 * H;
    const soft = (x, y, rx, ry, stops, alpha = 1, mode = 'screen') => {
      ctx.save(); ctx.globalCompositeOperation = mode; ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.scale(rx, ry);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); stops.forEach(([o, col]) => g.addColorStop(o, col));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill(); ctx.restore();
    };
    const rr = (x, y, ww, hh, r) => { ctx.beginPath(); ctx.roundRect(x, y, ww, hh, r); };

    /* dark night & wet air */
    let g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#02030b'); g.addColorStop(0.32, '#070a1c'); g.addColorStop(0.455, '#161537'); g.addColorStop(0.52, '#09162b'); g.addColorStop(1, '#02040d');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    soft(0.18 * W, 0.26 * H, 0.28 * W, 0.26 * H, [[0, 'rgba(64,96,198,.3)'], [0.55, 'rgba(37,54,140,.14)'], [1, 'rgba(10,12,35,0)']], 1, 'screen');
    soft(0.74 * W, 0.34 * H, 0.3 * W, 0.24 * H, [[0, 'rgba(158,54,202,.28)'], [0.55, 'rgba(92,42,156,.13)'], [1, 'rgba(10,12,35,0)']], 1, 'screen');
    soft(0.5 * W, 0.44 * H, 0.55 * W, 0.11 * H, [[0, 'rgba(103,89,220,.3)'], [0.6, 'rgba(47,50,136,.13)'], [1, 'rgba(10,12,35,0)']], 1, 'screen');

    /* out-of-focus London: Big Ben-like tower & spires right of centre */
    ctx.save();
    const tx = 0.725 * W, ty = waterline + 5, tw = 0.068 * W, th = 0.255 * H;
    const tg = ctx.createLinearGradient(tx - tw, ty - th, tx + tw, ty);
    tg.addColorStop(0, '#151d45'); tg.addColorStop(0.45, '#0a1330'); tg.addColorStop(1, '#070b1d');
    ctx.fillStyle = tg; ctx.fillRect(tx - tw / 2, ty - th, tw, th);
    ctx.strokeStyle = 'rgba(153,190,255,.22)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx - tw / 2, ty - th); ctx.lineTo(tx - tw / 2, ty); ctx.stroke();
    ctx.fillStyle = '#1d234d'; ctx.fillRect(tx - tw * .66, ty - th - 62, tw * 1.32, 68);
    ctx.strokeStyle = 'rgba(181,179,255,.25)'; ctx.lineWidth = 2; ctx.strokeRect(tx - tw * .66, ty - th - 62, tw * 1.32, 68);
    soft(tx, ty - th - 26, 88, 88, [[0, 'rgba(255,214,145,.52)'], [0.42, 'rgba(255,170,94,.19)'], [1, 'rgba(255,150,70,0)']]);
    const cg = ctx.createRadialGradient(tx - 7, ty - th - 34, 0, tx, ty - th - 26, 25);
    cg.addColorStop(0, '#fff7de'); cg.addColorStop(0.6, '#ffd18e'); cg.addColorStop(1, '#d89753');
    ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(tx, ty - th - 26, 25, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#2d2028'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(tx, ty - th - 26); ctx.lineTo(tx, ty - th - 43); ctx.stroke(); ctx.beginPath(); ctx.moveTo(tx, ty - th - 26); ctx.lineTo(tx + 13, ty - th - 20); ctx.stroke();
    ctx.fillStyle = '#111a3c'; ctx.beginPath(); ctx.moveTo(tx - tw * .52, ty - th - 62); ctx.lineTo(tx, ty - th - 154); ctx.lineTo(tx + tw * .52, ty - th - 62); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(178,160,255,.26)'; ctx.lineWidth = 2; ctx.stroke();
    soft(tx, ty - th - 151, 20, 20, [[0, 'rgba(255,104,138,.95)'], [0.4, 'rgba(255,70,110,.4)'], [1, 'rgba(255,60,100,0)']]);
    for (let r = 0; r < 5; r++) for (let k = -1; k <= 1; k += 2) {
      if ((r + (k > 0 ? 1 : 0)) % 2 === 0) { ctx.fillStyle = 'rgba(255,204,135,.6)'; ctx.fillRect(tx + k * tw * .24 - 3, ty - th + 70 + r * 44, 6, 17); }
    }
    /* blurred secondary towers */
    [[0.9, 0.26, 0.05, 0.26], [0.835, 0.31, 0.04, 0.21], [0.38, 0.33, 0.05, 0.18], [0.47, 0.36, 0.045, 0.15], [0.08, 0.3, 0.05, 0.2]].forEach(([px, pt, pw, ph], i) => {
      const X = px * W, Y = waterline, ww = pw * W, hh = ph * H;
      ctx.fillStyle = i % 2 ? 'rgba(10,16,38,.72)' : 'rgba(13,19,46,.68)'; ctx.fillRect(X - ww / 2, Y - hh, ww, hh);
      ctx.beginPath(); ctx.moveTo(X - ww * .56, Y - hh); ctx.lineTo(X, Y - hh - (i === 0 ? 125 : 70)); ctx.lineTo(X + ww * .56, Y - hh); ctx.closePath(); ctx.fill();
    });
    ctx.restore();

    /* wet sidewalk on the near side + the red telephone box */
    g = ctx.createLinearGradient(0, waterline - 24, 0, waterline + 20);
    g.addColorStop(0, 'rgba(6,8,18,0)'); g.addColorStop(0.5, 'rgba(14,16,35,.8)'); g.addColorStop(1, 'rgba(5,8,18,0)');
    ctx.fillStyle = g; ctx.fillRect(0, waterline - 24, W, 46);
    const bx = 0.155 * W, bw = 0.083 * W, bh = 0.31 * H, by = waterline - bh + 6;
    soft(bx + bw / 2, by + bh * .45, bw * 2.7, bh * 1.05, [[0, 'rgba(255,52,92,.3)'], [0.48, 'rgba(182,27,64,.14)'], [1, 'rgba(70,20,60,0)']]);
    ctx.save();
    const pg = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
    pg.addColorStop(0, '#c11d36'); pg.addColorStop(0.36, '#8e1329'); pg.addColorStop(0.78, '#5d1024'); pg.addColorStop(1, '#2a0c1b');
    rr(bx, by + 30, bw, bh - 34, 7); ctx.fillStyle = pg; ctx.fill(); ctx.strokeStyle = 'rgba(255,125,146,.34)'; ctx.lineWidth = 2.5; ctx.stroke();
    /* domed roof & crown */
    ctx.fillStyle = '#771429'; ctx.beginPath(); ctx.ellipse(bx + bw / 2, by + 32, bw * .52, 28, 0, Math.PI, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,150,168,.35)'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.fillStyle = '#9a1930'; rr(bx + bw * .37, by - 16, bw * .26, 28, 5); ctx.fill();
    ctx.fillStyle = 'rgba(255,190,200,.65)'; ctx.fillRect(bx + bw * .47, by - 9, bw * .06, 13);
    /* glowing window panes */
    for (let ry = 0; ry < 4; ry++) for (let col = 0; col < 2; col++) {
      const wx = bx + bw * .13 + col * bw * .385, wy = by + 54 + ry * (bh - 110) / 4.3, ww = bw * .335, wh = (bh - 125) / 4.5;
      const wg = ctx.createLinearGradient(wx, wy, wx, wy + wh);
      wg.addColorStop(0, ry === 0 && col === 0 ? 'rgba(255,236,188,.94)' : 'rgba(255,196,117,.74)'); wg.addColorStop(1, 'rgba(208,83,78,.42)');
      rr(wx, wy, ww, wh, 3); ctx.fillStyle = wg; ctx.fill();
      ctx.strokeStyle = 'rgba(58,10,23,.8)'; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.strokeStyle = 'rgba(63,13,24,.78)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.stroke();
      for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(wx, wy + k * wh / 4); ctx.lineTo(wx + ww, wy + k * wh / 4); ctx.stroke(); }
      if (ry === 0 && col === 0) soft(wx + ww / 2, wy + wh / 2, ww * 2.4, wh * 2.2, [[0, 'rgba(255,218,150,.55)'], [1, 'rgba(255,170,90,0)']]);
    }
    /* dark lightbox display (text is drawn dynamically on top) */
    rr(bx + bw * .085, by + 70, bw * .83, 31, 3); ctx.fillStyle = 'rgba(7,8,20,.94)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,214,180,.35)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore();
    /* puddle waterline reflections */
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    soft(bx + bw / 2, waterline + 58, bw * 1.3, 85, [[0, 'rgba(255,55,93,.33)'], [0.55, 'rgba(196,32,74,.12)'], [1, 'rgba(110,25,60,0)']]);
    ctx.restore();

    /* the puddle itself */
    ctx.save();
    ctx.beginPath(); ctx.ellipse(0.515 * W, 0.70 * H, 0.47 * W, 0.365 * H, 0, 0, TAU); ctx.clip();
    g = ctx.createLinearGradient(0, waterline - 20, 0, H);
    g.addColorStop(0, '#0b1b36'); g.addColorStop(0.28, '#0b1a35'); g.addColorStop(0.64, '#080e22'); g.addColorStop(1, '#03050f');
    ctx.fillStyle = g; ctx.fillRect(0, waterline - 30, W, H);

    /* inverted tower reflection (lighter, broken by ripples) */
    const spireMirror = ctx.createLinearGradient(0, waterline, 0, waterline + 0.39 * H);
    spireMirror.addColorStop(0, 'rgba(15,24,54,.8)'); spireMirror.addColorStop(0.55, 'rgba(8,15,35,.46)'); spireMirror.addColorStop(1, 'rgba(5,8,22,0)');
    ctx.fillStyle = spireMirror;
    ctx.beginPath(); ctx.moveTo(tx - tw / 2, waterline); ctx.lineTo(tx - tw / 2, waterline + th - 40); ctx.lineTo(tx, waterline + th + 68); ctx.lineTo(tx + tw / 2, waterline + th - 40); ctx.lineTo(tx + tw / 2, waterline); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(163,185,255,.12)'; ctx.beginPath(); ctx.moveTo(tx - tw / 2, waterline); ctx.lineTo(tx - tw / 2, waterline + th - 40); ctx.lineTo(tx, waterline + th + 68); ctx.lineTo(tx + tw / 2, waterline + th - 40); ctx.lineTo(tx + tw / 2, waterline); ctx.closePath(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(163,185,255,.17)'; ctx.stroke();
    /* clock glow mirrored, wobbly */
    for (let k = 0; k < 8; k++) {
      const yy = waterline + 42 + k * 12, ww = 42 - k * 2.4, xx = tx + Math.sin(k * 1.4) * 6;
      ctx.fillStyle = `rgba(255,191,112,${0.24 - k * 0.023})`; ctx.beginPath(); ctx.ellipse(xx, yy, ww, 4.2, 0, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,190,112,.25)';
    for (let r = 0; r < 5; r++) for (let k = -1; k <= 1; k += 2) { if ((r + (k > 0 ? 1 : 0)) % 2 === 0) ctx.fillRect(tx + k * tw * .24 - 3, waterline + 18 + r * 17, 7, 3); }

    /* inverted phone box reflection */
    ctx.save();
    ctx.translate(bx + bw / 2, waterline);
    ctx.scale(1, -1);
    const rg = ctx.createLinearGradient(0, 0, 0, bh);
    rg.addColorStop(0, 'rgba(202,36,62,.55)'); rg.addColorStop(0.42, 'rgba(141,27,51,.34)'); rg.addColorStop(1, 'rgba(68,15,38,0)');
    rr(-bw / 2, 0, bw, bh * 0.82, 8); ctx.fillStyle = rg; ctx.fill();
    for (let ry = 0; ry < 4; ry++) for (let col = 0; col < 2; col++) {
      const wx = -bw * .36 + col * bw * .385, wy = 54 + ry * (bh - 110) / 4.3, ww = bw * .335, wh = (bh - 125) / 4.5;
      ctx.fillStyle = `rgba(255,169,111,${0.34 - ry * 0.055})`; rr(wx, wy, ww, wh, 4); ctx.fill();
    }
    ctx.restore();

    /* long neon smear ribbons in the water */
    const rib = (x, col, width, y0, y1, a) => {
      const rgr = ctx.createLinearGradient(0, y0, 0, y1);
      rgr.addColorStop(0, rgba(col, 0)); rgr.addColorStop(0.15, rgba(col, a * .8)); rgr.addColorStop(0.62, rgba(col, a * .38)); rgr.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = rgr; ctx.fillRect(x - width / 2, y0, width, y1 - y0);
      for (let i = 0; i < 8; i++) { ctx.fillStyle = rgba(col, a * (0.14 + rand() * .22)); ctx.beginPath(); ctx.ellipse(x + (rand() - .5) * width * 2.2, lerp(y0, y1, rand()), width * (0.2 + rand() * .6), 2 + rand() * 2.5, 0, 0, TAU); ctx.fill(); }
    };
    rib(0.848 * W, '#9c62ff', 44, waterline + 8, 0.93 * H, 0.34);
    rib(0.848 * W, '#54e7ff', 12, waterline + 18, 0.78 * H, 0.26);
    rib(0.573 * W, '#d973f4', 34, waterline + 5, 0.87 * H, 0.25);
    rib(0.30 * W, '#ff5e83', 23, waterline + 10, 0.79 * H, 0.18);
    rib(0.44 * W, '#3ac9f5', 18, waterline + 12, 0.72 * H, 0.17);
    rib(0.93 * W, '#ffb15d', 20, waterline + 12, 0.75 * H, 0.18);

    /* broken horizontal glints */
    for (let i = 0; i < 170; i++) {
      const tt = Math.pow(rand(), 0.75), yy = waterline + tt * (H - waterline) * .88;
      const xx = (0.06 + rand() * .9) * W, ww = (8 + rand() * 86) * (0.4 + tt), hh = 1 + rand() * 3.2;
      const col = ['#6fe9ff', '#f08eff', '#bd91ff', '#ffb26d', '#ffffff', '#ff72b6'][Math.floor(rand() * 6)];
      ctx.fillStyle = rgba(col, (0.06 + rand() * .26) * (1 - tt * .3)); ctx.beginPath(); ctx.ellipse(xx, yy, ww, hh, 0, 0, TAU); ctx.fill();
    }

    /* mirrored gothic skyline & extra river-of-light ribbons inside the puddle */
    ctx.save();
    ctx.beginPath(); ctx.ellipse(0.515 * W, 0.70 * H, 0.47 * W, 0.365 * H, 0, 0, TAU); ctx.clip();
    const mir = [[.255,.13,.052,.18],[.32,.09,.04,.12],[.565,.11,.062,.2],[.625,.07,.042,.14],[.79,.12,.055,.19],[.855,.16,.045,.24],[.925,.10,.05,.16]];
    mir.forEach(([mx,mw,mt,mh],i)=>{
      const X=mx*W, Y=waterline, ww=mw*W, hh=mt*H;
      const lg=ctx.createLinearGradient(0,Y,0,Y+hh); lg.addColorStop(0, i%2?'rgba(32,30,82,.62)':'rgba(24,37,84,.66)'); lg.addColorStop(.14,'rgba(13,23,55,.52)'); lg.addColorStop(.8,'rgba(7,12,31,.18)'); lg.addColorStop(1,'rgba(5,8,22,0)');
      ctx.fillStyle=lg; ctx.fillRect(X-ww*.5,Y,ww,hh);
      ctx.beginPath(); ctx.moveTo(X-ww*.56,Y); ctx.lineTo(X,Y+hh*.84); ctx.lineTo(X+ww*.56,Y); ctx.closePath(); ctx.fill();
      for(let r=0;r<4;r++) for(let k=-1;k<=1;k+=2){ if((r+i+(k>0?1:0))%3===0){ ctx.fillStyle=`rgba(255,196,128,${.3-r*.055})`; ctx.fillRect(X+k*ww*.22-3,Y+16+r*hh*.16,6,3); } }
    });
    for(let k=0;k<26;k++){ const yy=waterline+20+k*10.5, xx=(.12+k*.031)*W; ctx.fillStyle=`rgba(118,230,255,${.12-k*.003})`; ctx.beginPath(); ctx.ellipse(xx+Math.sin(k*1.9)*18,yy,(28+k*3.2),2.1,0,0,TAU); ctx.fill(); }
    soft(.62*W, .60*H, .17*W, .1*H, [[0,'rgba(68,205,255,.13)'],[.55,'rgba(116,89,255,.07)'],[1,'rgba(40,30,120,0)']]);
    ctx.restore();

    /* static circular water rings around the drop point */
    for (let k = 0; k < 6; k++) {
      const rx = (0.05 + k * 0.062) * W, ry = rx * 0.29;
      ctx.strokeStyle = `rgba(152,221,255,${0.11 - k * 0.012})`; ctx.lineWidth = 2 - k * 0.16;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.stroke();
      if (k < 3) { ctx.strokeStyle = `rgba(203,155,255,${0.1 - k * 0.02})`; ctx.beginPath(); ctx.ellipse(cx, cy, rx * .97, ry * .97, 0.12, 0, TAU); ctx.stroke(); }
    }
    soft(cx, cy, 0.11 * W, 0.07 * H, [[0, 'rgba(121,219,255,.28)'], [0.55, 'rgba(118,86,220,.13)'], [1, 'rgba(30,30,90,0)']]);
    ctx.restore();

    /* elliptical puddle rim highlight and wet foreground */
    ctx.save();
    ctx.strokeStyle = 'rgba(141,213,255,.2)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0.515 * W, 0.70 * H, 0.472 * W, 0.368 * H, 0, Math.PI * 1.02, Math.PI * 1.94); ctx.stroke();
    ctx.fillStyle = 'rgba(1,2,9,.46)'; ctx.beginPath(); ctx.ellipse(0.515 * W, 0.70 * H, 0.472 * W, 0.368 * H, 0, 0.02, Math.PI * 0.98, true); ctx.lineTo(0, H); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 40; i++) {
      const x = rand() * W, y = waterline + rand() * 48 + Math.pow(rand(), 2) * H * 0.06;
      ctx.fillStyle = `rgba(177,206,255,${0.04 + rand() * 0.09})`; ctx.beginPath(); ctx.ellipse(x, y, 8 + rand() * 60, 1 + rand() * 2, 0, 0, TAU); ctx.fill();
    }
    ctx.restore();

    /* distant bokeh & top rain haze */
    for (let i = 0; i < 26; i++) {
      const x = rand() * W, y = rand() * waterline * .75, r = 8 + rand() * 34;
      const col = rand() < 0.5 ? 'rgba(104,208,255,' : (rand() < 0.5 ? 'rgba(249,139,229,' : 'rgba(177,146,255,');
      soft(x, y, r * 2, r * 2, [[0, col + '0.22)'], [0.5, col + '0.08)'], [1, col + '0)']]);
    }
    const top = ctx.createLinearGradient(0, 0, 0, H * 0.18);
    top.addColorStop(0, 'rgba(1,2,8,.68)'); top.addColorStop(1, 'rgba(1,2,8,0)'); ctx.fillStyle = top; ctx.fillRect(0, 0, W, H * .18);
    const vig = ctx.createRadialGradient(W * .52, H * .56, H * .2, W * .52, H * .56, W * .67);
    vig.addColorStop(0, 'rgba(0,1,8,0)'); vig.addColorStop(0.66, 'rgba(0,1,8,.25)'); vig.addColorStop(1, 'rgba(0,1,8,.8)');
    ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 4800; i++) { const x = rand() * W, y = rand() * H, a = rand() * 0.04; ctx.fillStyle = rand() < .5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a * 1.5})`; ctx.fillRect(x, y, 1, 1); }
    return c;
  }
};
