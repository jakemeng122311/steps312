window.PAGES = [];
(function () {
  const FONT = '"PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif';
  // 画面坐标：兼容 PC 手机框
  function at(sc, ev) { const b = sc.getBoundingClientRect(); return { x: ev.clientX - b.left, y: ev.clientY - b.top }; }

  // 1 封面：昨晚
  PAGES.push({ name: '昨晚 22:40', render: function (r, a) {
    a.hud(null);
    r.innerHTML = '<div class="scene"><canvas class="full" role="img" aria-label="夜晚的街道，路灯下是我骑回来的单车"></canvas></div><div class="say over"></div>';
    const cv = r.querySelector('canvas');
    function paint() {
      Art.fit(cv, function (c, W, H) {
        Art.street(c, W, H, { night: true, plain: true, hy: .32, bikes: [{ z: 2.1, gx: .42, col: '#e0803f', s: 1.75 }] });
        Art.dotText(c, '312步', 24, 8, 104, 4.4, '#f2b705');
        c.fillStyle = '#f6f1e4'; c.font = '16px ' + FONT; c.textAlign = 'left'; c.fillText('从一个人的家，到地铁站', 28, 148);
      });
    }
    paint(); a.onresize = paint;
    a.say(['昨晚 22:40，我骑车到家。腿很酸，只想快点上楼。', '这辆单车，停哪儿？'], '建议打开声音体验');
    a.acts([
      { t: '就停脚边，明早还要骑', f: function () { State.v.parked = 'path'; a.next(); } },
      { t: '推到前面的停车框，再走两分钟', f: function () { State.v.parked = 'rack'; a.next(); } }
    ]);
  } });

  // 2 闭眼 + 摸黑寻物
  PAGES.push({ name: '闭上眼睛', render: function (r, a) {
    a.hud(null);
    r.innerHTML = '<div class="scene"><canvas class="full" aria-hidden="true"></canvas><div class="lid t"></div><div class="lid b"></div><button class="hold" aria-label="按住两秒，闭上眼睛"><span>按住<br>闭眼</span></button></div><div class="say"></div>';
    const sc = a.scene(), hold = r.querySelector('.hold'), cv = r.querySelector('canvas');
    function paint() { Art.fit(cv, function (c, W, H) { Art.street(c, W, H, { plain: true, bikes: [] }); }); }
    a.say(['第二天早上 8:20。', '请换一个人醒来。按住圆钮，慢慢闭上眼。']);
    paint(); a.onresize = paint;
    let v = 0, down = false, raf, last = 0;
    function press(e) { if (e.type === 'keydown' && e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); down = true; }
    function lift() { down = false; }
    hold.addEventListener('pointerdown', press); hold.addEventListener('keydown', press); hold.addEventListener('keyup', lift);
    addEventListener('pointerup', lift); addEventListener('pointercancel', lift);
    a.cleanup(function () { cancelAnimationFrame(raf); removeEventListener('pointerup', lift); removeEventListener('pointercancel', lift); });
    (function f(t) {
      const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
      v = Math.max(0, Math.min(1, v + (down ? dt / 1.8 : -dt)));
      sc.style.setProperty('--c', v); hold.style.setProperty('--c', v);
      if (v >= 1) { a.onresize = null; return room(); }
      raf = requestAnimationFrame(f);
    })(0);
    function room() {
      SFX.found(); sc.innerHTML = ''; a.hud(0);
      const e = a.echo('shelf');
      const items = [
        { x: .23, y: .5, t: '盲杖。它替我的手，先一步碰到地面。' },
        { x: .57, y: .52, t: '手机。它把屏幕念给我听，语速是你听不清的快。' },
        { x: .81, y: .5, t: '钥匙。永远在同一个钩子上，所以我从不找它。' }
      ];
      let got = 0, lt = 0;
      a.say(['我叫知夏，做音频剪辑，眼前只剩一点光感。', '今天 9 点有会。出门要带三样东西，都在玄关。'], '在黑暗里滑动手指，听和看回声');
      a.acts([{ t: '不方便滑动？直接伸手拿', cls: 'sub', multi: true, f: function () { const it = items.find(function (i) { return !i.got; }); if (it) take(it); } }]);
      function take(it) {
        if (it.got) return; it.got = true; got++; SFX.found(); e.waveAt(it.x, it.y, 150, 1);
        r.querySelector('.say .in').innerHTML = '<p>' + it.t + '</p><p class="hint">' + got + ' / 3</p>';
        if (got === 3) a.later(function () {
          e.base = .4; a.say(['三样都齐了。在我熟悉的地方，黑不是问题。'], '从家到地铁站，我数过很多遍：312 步');
          a.acts([{ t: '出门', cls: 'main', f: a.next }]);
        }, 1500);
      }
      function touch(ev) {
        if (ev.type === 'pointermove' && !ev.buttons) return;
        const p = at(sc, ev), now = performance.now();
        if (ev.type === 'pointerdown' || now - lt > 160) { lt = now; e.wave(p.x, p.y, 110, .9); SFX.ripple(p.x / sc.offsetWidth * 2 - 1); }
        items.forEach(function (i) { if (Math.hypot(p.x - i.x * sc.offsetWidth, (p.y - i.y * sc.offsetHeight) * .6) < sc.offsetWidth * .11) take(i); });
      }
      sc.onpointerdown = touch; sc.onpointermove = touch; e.waveAt(.5, .5, 260, .5);
    }
  } });

  // 3 盲杖行走
  PAGES.push({ name: '第 0–96 步', render: function (r, a) {
    let step = 0, n = 0, side = 1, lock = false;
    a.hud(0);
    r.innerHTML = '<div class="scene"><div class="zones"><button data-s="-1" aria-label="盲杖向左点"><span>左</span></button><button data-s="1" aria-label="盲杖向右点"><span>右</span></button></div></div><div class="say"></div>';
    SFX.ambience(.1);
    const e = a.echo('paving', { off: 0, side: 0 }), bs = [].slice.call(r.querySelectorAll('.zones button'));
    e.base = .22;
    function mark() { bs.forEach(function (b) { b.classList.toggle('next', +b.dataset.s === side && !lock); }); }
    a.say(['盲杖左一下、右一下。脚下是长条，长条是在说：直走。'], '左右交替点击，跟着路走'); mark();
    bs.forEach(function (b) { b.onclick = function () {
      const s = +b.dataset.s; if (lock) return;
      e.opt.side = s; SFX.cane(s * .7, e.opt.dots); e.waveAt(.5 + s * .22, .6, 190, 1);
      if (s !== side) return;
      side = -side; n++; step = n * 8; e.opt.off += 14; a.hud(step);
      if (n === 6) { lock = true; e.opt.dots = true; a.later(ask, 500); }
      if (n >= 12) { lock = true; a.later(hit, 600); }
      mark();
    }; });
    function ask() {
      a.say(['脚下变了，长条成了一颗颗圆点。', '它想告诉我什么？']);
      function reply(text, c) { return function () {
        State.cost(0, c); a.hud(step); c ? SFX.bad() : SFX.found(); e.waveAt(.5, .5, 300, 1); a.say(text, '继续左右交替点击');
        a.later(function () { e.opt.dots = false; lock = false; mark(); }, 500);
      }; }
      a.acts([
        { t: '前面有变化，先慢下来', f: reply('对。圆点是提醒：前面要拐弯，或有路口。我慢下来，拐过了街角。', 0) },
        { t: '没什么，照常直走', f: reply('膝盖碰上了一根石桩。原来圆点是在说：慢一点，前面有变化。', -8) }
      ]);
    }
    function hit() {
      SFX.clang(); a.shake(); e.waveAt(.5, .4, 420, 1); State.cost(2, 0); a.hud(97);
      a.say(['第 97 步。“当——”', '盲杖撞上了不该在这里的东西。']);
      a.acts([{ t: '伸手去摸', cls: 'main', f: a.next }]);
    }
  } });

  // 4 单车阻断：三条路
  PAGES.push({ name: '第 97 步', render: function (r, a) {
    a.hud(97); r.innerHTML = '<div class="scene"></div><div class="say"></div>'; SFX.ambience(.14);
    const e = a.echo('bikes'), sc = a.scene(); e.base = .1;
    sc.onpointerdown = function (ev) { const p = at(sc, ev); e.wave(p.x, p.y, 150, 1); SFX.ripple(0); };
    e.waveAt(.5, .6, 320, 1);
    a.say(['车把、链条、车筐……不止一辆单车，横在盲道上。'], '点一点黑暗，摸清它们的轮廓');
    a.acts([{ t: '绕到机动车道上走过去', f: road }, { t: '一辆一辆把它们挪开', f: move }, { t: '停下来，向路人求助', f: ask }]);
    function done(lines, log) { State.log(97, log); a.hud(97); a.say(lines); a.acts([{ t: '继续走', cls: 'main', f: a.next }]); }
    function road() {
      State.cost(1, -25); a.hud(97); e.scene = 'road'; e.base = .18; SFX.ambience(.3);
      let i = 0, miss = 0;
      (function round() {
        if (i === 2) { e.opt.s = 0; return done(miss ? ['有车镜擦过我的袖子。', '我绕过来了，腿是软的。'] : ['风贴着脸过去。两次，我都听对了。', '可走在路上，不该靠运气。'], '绕行机动车道'); }
        const s = Math.random() < .5 ? -1 : 1; let ans = false;
        e.opt.s = s; e.waveAt(.5 + s * .42, .5, 300, 1); SFX.whoosh(s * .9); SFX.horn(s * .9);
        a.say(['车声从一边逼近！往另一边躲。'], '听左右声道，或看红色回声');
        function pick(d) {
          if (ans) return; ans = true; i++;
          if (d !== -s) { miss++; State.cost(0, -10); SFX.bad(); a.shake(); a.hud(97); }
          a.later(round, 650);
        }
        a.acts([{ t: '向左躲', cls: 'mid', f: function () { pick(-1); } }, { t: '向右躲', cls: 'mid', f: function () { pick(1); } }], true);
        a.later(function () { pick(0); }, 6000);
      })();
    }
    function move() {
      e.base = .04; let left = 3;
      a.say(['沉，车锁还咬着。一辆、一辆来。'], '把三辆车拖到画面两侧（点一下也可以）');
      ['#e0803f', '#5f9dbd', '#8ba05a'].forEach(function (col, i) {
        const d = document.createElement('button'), c = document.createElement('canvas');
        d.className = 'drag'; d.setAttribute('aria-label', '挪开第 ' + (i + 1) + ' 辆单车'); c.width = 300; c.height = 220; d.appendChild(c);
        d.style.left = '27%'; d.style.top = (4 + i * 29) + '%';
        Art.bike(c.getContext('2d'), 150, 200, 2.1, col, '#9aa5ae'); sc.appendChild(d);
        let sx = null, dx = 0, moved = false;
        d.onpointerdown = function (ev) { ev.stopPropagation(); sx = ev.clientX; dx = 0; d.setPointerCapture(ev.pointerId); };
        d.onpointermove = function (ev) { if (sx == null) return; dx = ev.clientX - sx; d.style.transform = 'translateX(' + dx + 'px)'; if (Math.abs(dx) > sc.offsetWidth * .24) off(dx); };
        d.onpointerup = d.onpointercancel = function () { if (sx != null && !moved) d.style.transform = ''; sx = null; };
        d.onclick = function () { if (Math.abs(dx) < 8) off(i % 2 ? 1 : -1); };
        function off(dir) {
          if (moved) return; moved = true; sx = null; d.disabled = true; d.classList.add('gone');
          d.style.transform = 'translateX(' + (dir < 0 ? -62 : 62) + '%)'; SFX.cane(dir < 0 ? -.6 : .6); left--; State.cost(2, -4); a.hud(97);
          if (!left) a.later(function () { sc.querySelectorAll('.drag').forEach(function (n) { n.remove(); }); e.base = .25; e.scene = 'paving'; done(['三辆车，六分钟。手上全是链条油。', '路通了，只是晚了些。'], '独自挪开单车'); }, 800);
        }
      });
    }
    function ask() {
      SFX.speak(); e.waveAt(.8, .3, 260, 1);
      a.say(['“您好，请问怎么绕过去？”', '有人停下：“就那边啊，往那边走。”'], '“那边”，是哪边？');
      a.acts([
        { t: '“是我的几点钟方向？大概几步？”', f: function () { State.cost(3, 0, 1); done(['TA 想了想：“两点钟方向，六步，有个矮台阶。”', '六步。一步不差。'], '问清方向，有人指路'); } },
        { t: '“好的，谢谢”，自己摸索', f: function () { State.cost(5, -15); done(['我朝“那边”走，踩进了花坛。', '指路的人，大概已经走远了。'], '得到一句“那边”'); } }
      ]);
    }
  } });

  // 5 没有声音的路口
  PAGES.push({ name: '第 168 步', render: function (r, a) {
    a.hud(168); r.innerHTML = '<div class="scene"></div><div class="say"></div>';
    const cols = ['#e0803f', '#7fb4c9', '#e0503f'], e = a.echo('crossing', { cars: [] });
    e.base = .16; let T = 0, loud = true, fin = false, wv = 0;
    e.tick = function (dt) { // 7 秒一轮：约 4.4 秒车流，2.6 秒安静
      if (fin) return;
      T = (T + dt) % 7; loud = T < 4.4; SFX.ambience(loud ? .5 : .04); e.opt.cars = [];
      for (let i = 0; i < 3; i++) { const x = (T - i * 1.1) / 2 * 560 - 80; if (x > -90 && x < 480) e.opt.cars.push({ x: x, y: 130 + i * 46, s: .9, col: cols[i] }); }
      wv += dt; if (loud && wv > .7) { wv = 0; e.waveAt((T % 2) / 2, .5, 160, .8); SFX.whoosh((T % 2) - 1); }
    };
    a.say(['到路口了。这里的红绿灯，没有声音。', '我只能听车：声音空下来的几秒，也许是绿灯。'], '等车声和回声都暗下去，再决定');
    a.acts([{ t: '迈步过街', cls: 'main', f: go }, { t: '等一个同行的人', cls: 'mid', f: wait }]);
    function done(l, g) { fin = true; e.opt.cars = []; SFX.ambience(.08); State.log(168, g); a.hud(168); a.say(l); a.acts([{ t: '继续走', cls: 'main', f: a.next }]); }
    function go() {
      if (loud) { SFX.horn(0); a.shake(); e.waveAt(.5, .5, 400, 1); State.cost(3, -25); done(['喇叭在耳边炸开，我退了回来。', '第二次，我是跟着别人的脚步声过去的。'], '在车声里迈了步'); }
      else { SFX.found(); State.cost(2, -10); done(['我听着，数着，走到了对面。', '这一次赌对了。可每天都要赌一次。'], '听声独自过街'); }
    }
    function wait() { State.cost(5, 0, 1); SFX.speak(); done(['两分钟，五分钟。终于有人说：“绿灯了，一起走？”', '原来这盏灯，也可以由一个人说出来。'], '等来一声“绿灯了”'); }
  } });
})();
