// 全部画面由 Canvas 代码绘制。同一套 scene 函数既能画成完整色彩，也能被采样成「盲道圆点」
(function () {
  const TAU = Math.PI * 2, Y = '#f2b705';
  function poly(c, pts, fill) { c.beginPath(); pts.forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.closePath(); c.fillStyle = fill; c.fill(); }
  function rr(c, x, y, w, h, r, fill) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); c.fillStyle = fill; c.fill(); }
  function line(c, a, b, w, col) { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.stroke(); }
  function circ(c, x, y, r, fill, stroke, w) { c.beginPath(); c.arc(x, y, r, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.stroke(); } }

  function bike(c, x, y, s, col, tire) {
    c.save(); c.translate(x, y); c.scale(s, s);
    tire = tire || '#22262b';
    [-34, 34].forEach(function (wx) { circ(c, wx, -24, 22, null, tire, 5); circ(c, wx, -24, 3, tire); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 6; line(c, [wx - Math.cos(a) * 19, -24 - Math.sin(a) * 19], [wx + Math.cos(a) * 19, -24 + Math.sin(a) * 19], 0.8, tire); } });
    line(c, [-34, -24], [-12, -58], 5, col); line(c, [-12, -58], [26, -62], 5, col); line(c, [-4, -24], [26, -62], 5, col);
    line(c, [-34, -24], [-4, -24], 5, col); line(c, [-4, -24], [-14, -64], 5, col); line(c, [34, -24], [24, -76], 5, col);
    rr(c, -28, -72, 28, 8, 4, tire); line(c, [24, -76], [12, -82], 4, tire); rr(c, 24, -78, 24, 18, 3, col); circ(c, -4, -24, 6, tire);
    c.restore();
  }
  function tree(c, x, y, s, leaf, trunk) { rr(c, x - 5 * s, y - 80 * s, 10 * s, 80 * s, 3 * s, trunk); [[0, -120, 42], [-28, -95, 30], [28, -98, 32], [4, -84, 34]].forEach(function (p) { circ(c, x + p[0] * s, y + p[1] * s, p[2] * s, leaf); }); }
  function car(c, x, y, s, col) { c.save(); c.translate(x, y); c.scale(s, s); rr(c, -60, -34, 120, 26, 10, col); poly(c, [[-38, -32], [-22, -56], [26, -56], [44, -32]], col); poly(c, [[-28, -34], [-18, -50], [0, -50], [0, -34]], '#cfe3ea'); poly(c, [[6, -34], [6, -50], [22, -50], [34, -34]], '#cfe3ea'); [-34, 34].forEach(function (w) { circ(c, w, -8, 12, '#22262b'); circ(c, w, -8, 5, '#9aa3a8'); }); c.restore(); }

  // 一点透视街道。o: night / bikes[{z,gx,col,mine}] / lit(0–1 点亮长度) / plain(隐藏盲道)
  function street(c, W, H, o) {
    o = o || {};
    const vx = W * 0.54, vy = H * (o.hy || 0.4), n = o.night;
    function g(gx, z) { const k = 1 / (1 + z); return [vx + (gx - 0.5) * W * 1.5 * k + (W * 0.5 - vx) * k, vy + (H - vy) * 1.08 * k]; }
    const sky = c.createLinearGradient(0, 0, 0, vy + 20);
    sky.addColorStop(0, n ? '#0f1a2c' : '#7cc4df'); sky.addColorStop(1, n ? '#2b3a52' : '#e9f3ea');
    c.fillStyle = sky; c.fillRect(0, 0, W, vy + 40);
    if (n) circ(c, W * 0.9, H * 0.22, 11, '#e9e2c4'); else { circ(c, W * 0.2, H * 0.13, 30, '#fff3c4'); [[0.66, 0.1], [0.4, 0.2]].forEach(function (p) { [0, 24, 46].forEach(function (d, i) { circ(c, W * p[0] + d, H * p[1], [12, 18, 12][i], 'rgba(255,255,255,.85)'); }); }); }
    // 远楼
    [[0, .2, .16], [.14, .27, .12], [.25, .17, .14], [.38, .22, .09], [.6, .2, .1]].forEach(function (b, i) { const top = vy - H * b[1] * .8; c.fillStyle = n ? ['#1b273b', '#202e45'][i % 2] : ['#a9c7c9', '#bdd3cc'][i % 2]; c.fillRect(W * b[0], top, W * b[2], vy - top + 30); for (let y = top + 10; y < vy - 10; y += 14) for (let x = 8; x < W * b[2] - 8; x += 13) { c.fillStyle = n ? (y > H * .24 && (x * 7 + y * 3 | 0) % 5 === 0 ? '#e9c46a' : '#26364f') : '#d6e5e1'; c.fillRect(W * b[0] + x, y, 6, 7); } });
    // 地面：马路、人行道
    c.fillStyle = n ? '#1d232c' : '#767f85'; c.fillRect(0, vy, W, H - vy);
    poly(c, [g(.2, 0), g(1.6, 0), g(1.6, 40), g(.2, 40)], n ? '#333a44' : '#d9d4c7');
    poly(c, [g(.17, 0), g(.2, 0), g(.2, 40), g(.17, 40)], n ? '#4b535e' : '#f3efe4');
    for (let z = 0; z < 9; z += .28) { const a = g(.2, z), b = g(1.4, z); line(c, a, b, .8, n ? 'rgba(255,255,255,.05)' : 'rgba(90,80,60,.16)'); }
    // 路面虚线
    for (let z = 0; z < 8; z += .7) poly(c, [g(-.22, z), g(-.19, z), g(-.19, z + .3), g(-.22, z + .3)], n ? '#4b535e' : '#f5f5ef');
    if (!n) { car(c, g(-.02, 1.1)[0], g(0, 1.1)[1], .55, '#d95d4e'); car(c, g(0, 3)[0], g(0, 3)[1], .26, '#3f7fb0'); }
    // 右侧店铺
    poly(c, [[W, 0], [W, H * 1.02], g(1.02, 1.1), [g(1.02, 1.1)[0], H * .1]], n ? '#28303d' : '#e6b89c');
    poly(c, [[g(1.02, 1.1)[0], H * .1], g(1.02, 1.1), g(1.02, 5), [g(1.02, 5)[0], vy - H * .1]], n ? '#222a36' : '#d99f83');
    poly(c, [g(1.02, .62), [g(1.02, .62)[0], vy - 10], [g(1.02, 1)[0], vy - 4], g(1.02, 1)], n ? '#e9c46a' : '#5e8f8f');
    // 树与地铁牌
    [[.27, 5], [.27, 2.6], [.27, 1.25]].forEach(function (t) { const p = g(t[0], t[1]); tree(c, p[0], p[1], 2.1 / (1 + t[1]), n ? '#1d3a36' : '#6ba368', n ? '#1a2024' : '#7a5a43'); });
    const m = g(.72, 5.5); rr(c, m[0] - 2, m[1] - 62, 4, 62, 1, n ? '#667' : '#51606a'); rr(c, m[0] - 17, m[1] - 88, 34, 30, 6, '#1f5fa8'); c.fillStyle = '#fff'; c.font = 'bold 13px sans-serif'; c.textAlign = 'center'; c.fillText('地铁', m[0], m[1] - 68);
    // 盲道
    if (!o.plain) {
      const base = n ? '#4a4638' : '#f2b705', bar = n ? '#5a5443' : '#c98f00';
      poly(c, [g(.6, 0), g(.72, 0), g(.72, 30), g(.6, 30)], base);
      for (let i = 0; i < 4; i++) { const a = .615 + i * .027; poly(c, [g(a, 0), g(a + .011, 0), g(a + .011, 12), g(a, 12)], bar); }
      for (let z = 0; z < 8; z += .18) line(c, g(.6, z), g(.72, z), 1.2, bar);
      if (o.lit) { const zf = Math.pow(o.lit, 3) * 18; poly(c, [g(.6, 0), g(.72, 0), g(.72, zf), g(.6, zf)], 'rgba(255,240,150,.5)'); }
    }
    (o.bikes || []).slice().sort(function (a, b) { return b.z - a.z; }).forEach(function (b) { const p = g(b.gx, b.z); c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(p[0], p[1], 85 / (1 + b.z), 9 / (1 + b.z), 0, 0, TAU); c.fill(); bike(c, p[0], p[1], (b.s || 1) * 1.75 / (1 + b.z), b.col, n ? '#0b0e12' : '#22262b'); });
    if (n) { // 路灯
      const x = W * .3, l = c.createRadialGradient(x, H * .3, 4, x, H * .55, H * .5); l.addColorStop(0, 'rgba(255,214,130,.55)'); l.addColorStop(1, 'rgba(255,214,130,0)');
      poly(c, [[x - 8, H * .29], [x + 8, H * .29], [x + 190, H], [x - 130, H]], l); line(c, [x - 26, H * .7], [x - 26, H * .27], 5, '#0c1118'); line(c, [x - 26, H * .27], [x, H * .28], 4, '#0c1118'); rr(c, x - 12, H * .277, 24, 8, 4, '#ffe2a0');
    }
    return g;
  }

  // 黑暗场景（透明底，供采样成圆点）
  const scenes = {
    shelf: function (c, W, H) {
      rr(c, 20, H * .62, W - 40, 12, 4, '#7d8894'); line(c, [40, H * .64], [40, H], 7, '#59636e'); line(c, [W - 40, H * .64], [W - 40, H], 7, '#59636e');
      line(c, [W * .15, H * .95], [W * .3, H * .12], 8, '#f4f4ee'); line(c, [W * .15, H * .95], [W * .168, H * .85], 9, '#e0503f');
      rr(c, W * .45, H * .4, 48, 84, 9, '#7fb4c9'); rr(c, W * .45 + 5, H * .4 + 8, 38, 66, 3, '#37525d');
      circ(c, W * .8, H * .42, 17, null, Y, 7); line(c, [W * .8, H * .47], [W * .8, H * .6], 7, Y); line(c, [W * .8, H * .59], [W * .85, H * .59], 6, Y); line(c, [W * .8, H * .55], [W * .84, H * .55], 6, Y);
    },
    paving: function (c, W, H, o) {
      const dots = o && o.dots, off = (o && o.off || 0) % 40;
      for (let i = 0; i < 5; i++) { const bx = W * .5 + (i - 2) * 50, tx = W * .5 + (i - 2) * 13; if (!dots) poly(c, [[bx - 13, H], [bx + 13, H], [tx + 4, H * .08], [tx - 4, H * .08]], Y); else for (let j = 0; j < 8; j++) { const t = j / 8, y = H * (.96 - t * .85), x = bx + (tx - bx) * t; circ(c, x, y, 15 - t * 11, Y); } }
      if (!dots) for (let k = 0; k < 9; k++) { const t = (k * 40 + off) / 360, y = H * .08 + t * t * H * .92; c.clearRect(0, y, W, 3 + t * 6); }
      const s = o && o.side || 0, hx = W * .5 + s * 88; line(c, [W * .5, H + 10], [hx, H * .52], 8, '#f4f4ee'); line(c, [hx, H * .52], [hx - s * 5, H * .6], 9, '#e0503f');
    },
    bikes: function (c, W, H) { for (let i = 0; i < 5; i++) { const x = W * .5 + (i - 2) * 40; poly(c, [[x - 10, H], [x + 10, H], [x + 8, H * .72], [x - 8, H * .72]], Y); } bike(c, W * .62, H * .5, 1.25, '#5f9dbd', '#8b97a1'); bike(c, W * .36, H * .72, 1.6, '#e0803f', '#aab4bb'); },
    road: function (c, W, H, o) { for (let i = 0; i < 5; i++) rr(c, W * .5 - 8, i * H / 5 + 12, 16, 40, 3, '#59636e'); line(c, [W * .08, 0], [W * .08, H], 5, '#59636e'); line(c, [W * .92, 0], [W * .92, H], 5, '#59636e'); if (o && o.s) { for (let i = 0; i < 4; i++) circ(c, W * .5 + o.s * W * .42, H * .5, 24 + i * 28, null, ['#e0503f', '#d96f3f', '#c98f4f', '#8b97a1'][i], 8); } },
    crossing: function (c, W, H, o) {
      for (let i = 0; i < 6; i++) { const y = H * (.46 + i * .095); poly(c, [[W * .2 - i * 12, y], [W * .8 + i * 12, y], [W * .8 + i * 14, y + 14], [W * .2 - i * 14, y + 14]], '#aeb8bd'); }
      rr(c, W * .86, H * .1, 12, H * .5, 2, '#59636e'); rr(c, W * .8, H * .06, 44, 70, 8, '#59636e');
      const p = o && o.p || 0; (o && o.cars || []).forEach(function (k) { car(c, k.x, k.y, k.s, k.col); }); return p;
    },
    hand: function (c, W, H, o) {
      const t = o && o.mode || 'pull';
      circ(c, W * .28, H * .24, 30, '#7fb4c9'); rr(c, W * .18, H * .33, 78, H * .7, 26, '#7fb4c9');
      circ(c, W * .72, H * .18, 34, '#e0a070'); rr(c, W * .6, H * .29, 92, H * .75, 28, '#e0a070');
      if (t === 'pull') { line(c, [W * .34, H * .42], [W * .5, H * .5], 22, '#9cc9da'); line(c, [W * .63, H * .38], [W * .48, H * .5], 24, '#f0b98c'); circ(c, W * .48, H * .5, 18, '#e0503f'); }
      else if (t === 'free') { line(c, [W * .3, H * .42], [W * .3, H * .66], 22, '#9cc9da'); line(c, [W * .68, H * .38], [W * .68, H * .64], 22, '#f0b98c'); }
      else { line(c, [W * .65, H * .38], [W * .58, H * .56], 24, '#f0b98c'); line(c, [W * .58, H * .56], [W * .7, H * .66], 22, '#f0b98c'); line(c, [W * .34, H * .42], [W * .58, H * .53], 20, '#9cc9da'); circ(c, W * .58, H * .53, 15, Y); }
    }
  };

  // 回声画布：涟漪扫过时点亮圆点，随后慢慢暗下去
  function Echo(canvas, name, opt) {
    opt = opt || {};
    const ctx = canvas.getContext('2d'), off = document.createElement('canvas'), oc = off.getContext('2d', { willReadFrequently: true });
    const G = 7, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, dpr = 1, u = 1, cols = 0, rows = 0, glow = [], waves = [], raf = 0, last = 0, dead = false;
    const self = { opt: opt, scene: name };
    function size() {
      const W = canvas.clientWidth, H = canvas.clientHeight; if (!W || !H) return;
      if (W === w && H === h) return;
      w = W; h = H; dpr = Math.min(2, devicePixelRatio || 1); canvas.width = w * dpr; canvas.height = h * dpr; u = w / 390;
      cols = Math.ceil(390 / G); rows = Math.ceil(h / u / G); off.width = cols; off.height = rows; glow = new Float32Array(cols * rows);
    }
    self.wave = function (x, y, r, power) { waves.push({ x: x / u, y: y / u, r: 0, max: r || 170, p: power || 1 }); };
    self.waveAt = function (fx, fy, r, p) { self.wave(fx * w, fy * h, r, p); };
    self.size = function () { return { w: w, h: h }; };
    function frame(t) {
      if (dead) return; raf = requestAnimationFrame(frame);
      const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; size(); if (!w) return;
      if (self.tick) self.tick(dt, t / 1000);
      oc.setTransform(1, 0, 0, 1, 0, 0); oc.clearRect(0, 0, cols, rows); oc.setTransform(1 / G, 0, 0, 1 / G, 0, 0);
      scenes[self.scene](oc, 390, h / u, self.opt);
      const px = oc.getImageData(0, 0, cols, rows).data, base = self.base == null ? .07 : self.base;
      waves.forEach(function (k) { k.r += dt * 330; });
      waves = waves.filter(function (k) { return k.r < k.max + 40; });
      ctx.setTransform(dpr * u, 0, 0, dpr * u, 0, 0); ctx.clearRect(0, 0, 390, h / u);
      const decay = Math.exp(-dt * 1.1);
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const k = j * cols + i, x = i * G + G / 2, y = j * G + G / 2; let a = glow[k] * decay;
        for (let n = 0; n < waves.length; n++) { const q = waves[n], d = Math.hypot(x - q.x, y - q.y); if (d < q.max && Math.abs(d - q.r) < 20) a = Math.max(a, q.p * (1 - d / q.max * .6)); }
        glow[k] = a; const al = px[k * 4 + 3];
        if (al > 60) { const v = Math.min(1, base + a); ctx.globalAlpha = v; ctx.fillStyle = 'rgb(' + px[k * 4] + ',' + px[k * 4 + 1] + ',' + px[k * 4 + 2] + ')'; ctx.beginPath(); ctx.arc(x, y, 1.5 + v * 1.4, 0, TAU); ctx.fill(); }
        else if (a > .05) { ctx.globalAlpha = a * .13; ctx.fillStyle = '#cfe3ea'; ctx.beginPath(); ctx.arc(x, y, 1.1, 0, TAU); ctx.fill(); }
      }
      ctx.globalAlpha = 1;
    }
    self.stop = function () { dead = true; cancelAnimationFrame(raf); };
    if (reduce) self.base = .45;
    size(); raf = requestAnimationFrame(frame);
    return self;
  }
  function fit(canvas, paint) { // 普通画布按 390 宽虚拟坐标绘制
    const W = canvas.clientWidth, H = canvas.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!W) return;
    canvas.width = W * d; canvas.height = H * d; const c = canvas.getContext('2d'), u = W / 390; c.setTransform(d * u, 0, 0, d * u, 0, 0); return paint(c, 390, H / u);
  }
  // 把文字变成盲道圆点
  function dotText(c, text, x, y, size, gap, col, weight) {
    const o = document.createElement('canvas'), w = Math.ceil(size * text.length * 1.05), h = Math.ceil(size * 1.2); o.width = w; o.height = h; const k = o.getContext('2d');
    k.font = (weight || 900) + ' ' + size + 'px "PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif'; k.textBaseline = 'middle'; k.fillText(text, 0, h / 2);
    const tw = k.measureText(text).width, d = k.getImageData(0, 0, w, h).data; c.fillStyle = col;
    for (let j = gap / 2; j < h; j += gap) for (let i = gap / 2; i < w; i += gap) if (d[((j | 0) * w + (i | 0)) * 4 + 3] > 120) { c.beginPath(); c.arc(x + i, y + j, gap * .4, 0, TAU); c.fill(); }
    return tw;
  }
  window.Art = { street: street, bike: bike, Echo: Echo, fit: fit, dotText: dotText, scenes: scenes, poly: poly, rr: rr, line: line, circ: circ };
})();
