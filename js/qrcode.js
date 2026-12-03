// 原创精简二维码编码器：字节模式、纠错等级 M、版本 1–10
(function () {
  const TOTAL = [0, 26, 44, 70, 100, 134, 172, 196, 242, 292, 346], ECC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26],
    BLK = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5], ALIGN = [0, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  const EXP = [], LOG = [];
  for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
  function mul(a, b) { return a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0; }
  function rs(data, n) {
    let g = [1];
    for (let i = 0; i < n; i++) { const r = new Array(g.length + 1).fill(0); g.forEach(function (c, j) { r[j] ^= c; r[j + 1] ^= mul(c, EXP[i]); }); g = r; }
    const rem = data.concat(new Array(n).fill(0));
    for (let i = 0; i < data.length; i++) { const f = rem[i]; if (f) for (let j = 0; j < g.length; j++) rem[i + j] ^= mul(g[j], f); }
    return rem.slice(data.length);
  }
  function bch(v, poly, len) { let d = v << len; const pl = Math.floor(Math.log2(poly)); for (let i = Math.floor(Math.log2(d || 1)); i >= pl; i--) if (d >> i & 1) d ^= poly << (i - pl); return v << len | d; }
  function encode(text) {
    const bytes = Array.from(new TextEncoder().encode(text));
    let ver = 1;
    for (; ver <= 10; ver++) if (bytes.length * 8 + 4 + (ver < 10 ? 8 : 16) <= (TOTAL[ver] - ECC[ver] * BLK[ver]) * 8) break;
    if (ver > 10) throw new Error('网址过长');
    const cap = TOTAL[ver] - ECC[ver] * BLK[ver], bits = [];
    function put(v, n) { for (let i = n - 1; i >= 0; i--) bits.push(v >> i & 1); }
    put(4, 4); put(bytes.length, ver < 10 ? 8 : 16); bytes.forEach(function (b) { put(b, 8); });
    put(0, Math.min(4, cap * 8 - bits.length)); while (bits.length % 8) bits.push(0);
    const cw = []; for (let i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8).join(''), 2));
    for (let p = 0; cw.length < cap; p ^= 1) cw.push(p ? 17 : 236);
    const nb = BLK[ver], short = Math.floor(cap / nb), long = cap % nb, blocks = [], eccs = [];
    let k = 0;
    for (let i = 0; i < nb; i++) { const l = short + (i >= nb - long ? 1 : 0), b = cw.slice(k, k + l); k += l; blocks.push(b); eccs.push(rs(b, ECC[ver])); }
    const all = [];
    for (let i = 0; i <= short; i++) blocks.forEach(function (b) { if (i < b.length) all.push(b[i]); });
    for (let i = 0; i < ECC[ver]; i++) eccs.forEach(function (b) { all.push(b[i]); });
    const n = 17 + ver * 4, m = [], fn = [];
    for (let i = 0; i < n; i++) { m.push(new Array(n).fill(0)); fn.push(new Array(n).fill(false)); }
    function set(r, c, v) { if (r >= 0 && c >= 0 && r < n && c < n) { m[r][c] = v ? 1 : 0; fn[r][c] = true; } }
    [[3, 3], [3, n - 4], [n - 4, 3]].forEach(function (p) { for (let r = -4; r <= 4; r++) for (let c = -4; c <= 4; c++) { const d = Math.max(Math.abs(r), Math.abs(c)); set(p[0] + r, p[1] + c, d !== 2 && d !== 4); } });
    for (let i = 8; i < n - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    ALIGN[ver].forEach(function (a) { ALIGN[ver].forEach(function (b) { if (fn[a][b] && !(a === 6 && b > 6 && b < n - 9) && !(b === 6 && a > 6 && a < n - 9)) return; for (let r = -2; r <= 2; r++) for (let c = -2; c <= 2; c++) set(a + r, b + c, Math.max(Math.abs(r), Math.abs(c)) !== 1); }); });
    function format(mask) {
      const f = bch(mask, 0x537, 10) ^ 0x5412; // 等级 M 的标识为 00
      for (let i = 0; i < 15; i++) {
        const b = f >> i & 1;
        if (i < 6) set(i, 8, b); else if (i < 8) set(i + 1, 8, b); else if (i === 8) set(8, 7, b); else set(8, 14 - i, b);
        if (i < 8) set(8, n - 1 - i, b); else set(n - 15 + i, 8, b);
      }
      set(n - 8, 8, 1);
    }
    format(0);
    if (ver >= 7) { const v = bch(ver, 0x1f25, 12); for (let i = 0; i < 18; i++) { const b = v >> i & 1, r = Math.floor(i / 3), c = n - 11 + i % 3; set(r, c, b); set(c, r, b); } }
    let bi = 0, up = true;
    for (let c = n - 1; c > 0; c -= 2) {
      if (c === 6) c--;
      for (let i = 0; i < n; i++) { const r = up ? n - 1 - i : i; for (let j = 0; j < 2; j++) if (!fn[r][c - j]) { m[r][c - j] = bi < all.length * 8 ? all[bi >> 3] >> (7 - bi % 8) & 1 : 0; bi++; } }
      up = !up;
    }
    const MASK = [function (r, c) { return (r + c) % 2; }, function (r) { return r % 2; }, function (r, c) { return c % 3; }, function (r, c) { return (r + c) % 3; }, function (r, c) { return (Math.floor(r / 2) + Math.floor(c / 3)) % 2; }, function (r, c) { return r * c % 2 + r * c % 3; }, function (r, c) { return (r * c % 2 + r * c % 3) % 2; }, function (r, c) { return ((r + c) % 2 + r * c % 3) % 2; }];
    function flip(k) { for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (!fn[r][c] && MASK[k](r, c) === 0) m[r][c] ^= 1; }
    function score() {
      let s = 0, dark = 0;
      for (let t = 0; t < 2; t++) for (let i = 0; i < n; i++) {
        let run = 0, prev = -1, line = '';
        for (let j = 0; j < n; j++) { const v = t ? m[j][i] : m[i][j]; line += v; if (v === prev) { run++; if (run === 5) s += 3; else if (run > 5) s++; } else { prev = v; run = 1; } if (!t) dark += v; }
        for (let j = 0; j <= n - 11; j++) { const q = line.substr(j, 11); if (q === '10111010000' || q === '00001011101') s += 40; }
      }
      for (let r = 0; r < n - 1; r++) for (let c = 0; c < n - 1; c++) { const v = m[r][c]; if (v === m[r][c + 1] && v === m[r + 1][c] && v === m[r + 1][c + 1]) s += 3; }
      return s + Math.floor(Math.abs(dark * 100 / n / n - 50) / 5) * 10;
    }
    let best = 0, bs = Infinity;
    for (let k = 0; k < 8; k++) { format(k); flip(k); const s = score(); flip(k); if (s < bs) { bs = s; best = k; } }
    format(best); flip(best);
    return m;
  }
  window.QR = {
    encode: encode,
    draw: function (ctx, text, x, y, size) {
      const m = encode(text), q = 4, cell = size / (m.length + q * 2);
      ctx.fillStyle = '#fff'; ctx.fillRect(x, y, size, size); ctx.fillStyle = '#12161c';
      m.forEach(function (row, r) { row.forEach(function (v, c) { if (v) ctx.fillRect(Math.floor(x + (c + q) * cell), Math.floor(y + (r + q) * cell), Math.ceil(cell), Math.ceil(cell)); }); });
    }
  };
})();
