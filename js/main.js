(function () {
  const $ = function (s) { return document.querySelector(s); };
  const stage = $('#stage'), page = $('#page'), modal = $('#modal');
  let idx = 0, snaps = [], cleanups = [], token = 0;
  function layout() {
    const W = innerWidth, H = innerHeight, pc = W >= 600 && H >= 420;
    document.body.classList.toggle('pc', pc); document.body.classList.toggle('wide', W > 1080);
    let w = W, h = H;
    if (pc) { h = Math.min(H - 56, 832); w = Math.round(h * 9 / 16); }
    stage.style.width = w + 'px'; stage.style.height = h + 'px';
    stage.style.setProperty('--u', Math.max(.82, Math.min(w / 390, h / 690, 1.25)).toFixed(3));
    if (api.onresize) api.onresize();
  }
  function closeModal() { modal.hidden = true; modal.innerHTML = ''; }
  const api = {
    // 离开页面后，旧页面的定时任务自动作废
    later: function (fn, ms) { const t = token; setTimeout(function () { if (t === token) fn(); }, ms); },
    cleanup: function (fn) { cleanups.push(fn); },
    hud: function (step) { $('#hudMid').innerHTML = step == null ? '' : '<span>第 <b>' + step + '</b> / 312 步</span><span>' + State.clock() + '</span><span>安心 <b>' + State.v.calm + '</b></span>'; },
    say: function (lines, hint) {
      page.querySelector('.say').innerHTML = '<div class="in" aria-live="polite">' + [].concat(lines).map(function (l) { return '<p>' + l + '</p>'; }).join('') + (hint ? '<p class="hint">' + hint + '</p>' : '') + '</div><div class="acts"></div>';
    },
    acts: function (list, row) {
      const a = page.querySelector('.acts'); a.innerHTML = ''; a.classList.toggle('row', !!row);
      list.forEach(function (o) {
        const b = document.createElement('button'); let used = false;
        b.className = 'btn ' + (o.cls || ''); b.textContent = o.t;
        b.onclick = function () { if (used) return; used = !o.multi; SFX.click(); o.f(b); };
        a.appendChild(b);
      });
    },
    scene: function () { return page.querySelector('.scene'); },
    echo: function (name, opt) {
      const sc = api.scene(), c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); sc.insertBefore(c, sc.firstChild);
      const e = Art.Echo(c, name, opt); cleanups.push(e.stop); return e;
    },
    shake: function () {
      const p = page.firstElementChild; p.classList.remove('shake'); void p.offsetWidth; p.classList.add('shake');
      if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(60);
    },
    next: function () { go(idx + 1); },
    card: function (html, done) {
      modal.hidden = false;
      modal.innerHTML = '<div class="card" role="dialog" aria-modal="true">' + html + '<div class="acts"><button class="btn main" id="mClose">知道了</button></div></div>';
      $('#mClose').onclick = function () { SFX.click(); closeModal(); if (done) done(); };
      $('#mClose').focus({ preventScroll: true });
    },
    restart: function () { State.reset(); snaps = []; go(0); },
    light: function () { stage.classList.add('lit'); }
  };
  function clean() { token++; cleanups.forEach(function (f) { f(); }); cleanups = []; api.onresize = null; SFX.ambience(0); closeModal(); }
  function go(i) {
    if (i < 0 || i >= PAGES.length) return;
    clean(); idx = i; snaps[i] = State.snap(); // 进页存档，返回时读档
    const p = PAGES[i]; stage.classList.remove('lit');
    page.innerHTML = '<div class="pg"></div>'; p.render(page.firstElementChild, api);
    $('#btnBack').disabled = i === 0;
    const pr = $('#progress'); pr.setAttribute('aria-valuenow', i + 1); pr.setAttribute('aria-valuetext', '第 ' + (i + 1) + ' 页，共 10 页，' + p.name);
    pr.innerHTML = PAGES.map(function (_, k) { return '<i class="' + (k <= i ? 'on' : '') + '"></i>'; }).join('');
    document.title = '312步｜' + p.name;
  }
  $('#btnBack').onclick = function () { if (idx > 0) { SFX.click(); State.load(snaps[idx - 1]); go(idx - 1); } };
  $('#btnReplay').onclick = function () { SFX.click(); api.restart(); };
  function muteIcon() {
    const m = SFX.isMuted(), b = $('#btnMute');
    b.setAttribute('aria-pressed', m); b.setAttribute('aria-label', m ? '打开声音' : '关闭声音');
    b.innerHTML = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8v4h3l4 3.5v-11L6 8z" fill="currentColor"/>' + (m ? '<path d="M13.5 8l4 4m0-4l-4 4"/>' : '<path d="M13 7.5a3.5 3.5 0 010 5M15.3 5.2a6.8 6.8 0 010 9.6"/>') + '</svg>';
  }
  $('#btnMute').onclick = function () { SFX.toggle(); muteIcon(); };
  muteIcon();
  addEventListener('resize', layout);
  document.addEventListener('contextmenu', function (e) { if (e.target.tagName !== 'IMG') e.preventDefault(); });
  layout(); go(0);
  window.__h5 = { page: function () { return idx; } };
})();
