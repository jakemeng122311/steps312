(function () {
  const F = '"PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif';
  function wrap(c, text, x, y, w, lh) {
    let l = '';
    Array.from(text).forEach(function (ch) { if (c.measureText(l + ch).width > w && !/[，。、！？”：]/.test(ch)) { c.fillText(l, x, y); y += lh; l = ch; } else l += ch; });
    c.fillText(l, x, y); return y + lh;
  }
  function make(pledge) {
    const W = 750, H = 1334, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d'), v = State.v, e = State.ending();
    c.fillStyle = '#f6f1e4'; c.fillRect(0, 0, W, H);
    c.save(); c.beginPath(); c.rect(0, 0, W, 560); c.clip(); c.scale(W / 390, W / 390); Art.street(c, 390, 292, { bikes: [], lit: 1 }); c.restore();
    c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, 120); c.lineTo(0, 380); c.closePath(); c.fillStyle = '#12161c'; c.fill();
    Art.dotText(c, '312步', 46, 14, 160, 7, '#f2b705');
    c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = '#f6f1e4'; c.font = '27px ' + F; c.fillText('我走过的一条盲道', 52, 236);
    c.fillStyle = '#2a261d'; c.font = '900 54px ' + F; c.fillText(e.name, 54, 644);
    c.font = '29px ' + F; let y = wrap(c, e.line, 54, 698, 580, 42);
    c.font = '25px ' + F; c.fillStyle = '#6a6250'; c.fillText('进站 ' + State.clock() + '　　剩余安心 ' + v.calm + '　　合适的帮助 ' + v.help + ' 次', 54, y + 6);
    // 轨迹：每根黄条代表 4 步，红条是我做选择的地方
    y += 46; const pts = {}; v.trail.forEach(function (t) { pts[Math.round(t.step / 312 * 77)] = 1; });
    for (let i = 0; i < 78; i++) { const p = pts[i]; c.fillStyle = p ? '#e0503f' : '#f2b705'; c.fillRect(54 + i * 8.25, p ? y - 10 : y, 5, p ? 46 : 26); }
    y += 80;
    v.trail.forEach(function (t) { c.font = '700 25px ' + F; c.fillStyle = '#7a5700'; c.fillText('第 ' + t.step + ' 步', 54, y); c.font = '25px ' + F; c.fillStyle = '#2a261d'; c.fillText(t.text, 180, y); y += 40; });
    c.fillStyle = '#f2b705'; c.fillRect(0, 1094, W, 240); c.fillStyle = '#2b2000';
    const url = CONFIG.siteUrl || (/^https?:$/.test(location.protocol) ? location.href.split(/[?#]/)[0] : '');
    c.font = '25px ' + F; c.fillText('我的约定', 54, 1148);
    c.font = '900 36px ' + F; wrap(c, pledge, 54, 1200, url ? 440 : 642, 48);
    c.font = '24px ' + F; c.fillText(url ? '扫码，亲自走一遍' : '互动公益 H5《312步》', 54, 1302);
    if (url) QR.draw(c, url, 530, 1122, 184);
    return cv.toDataURL('image/png');
  }
  window.Poster = { make: make };
})();
