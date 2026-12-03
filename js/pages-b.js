(function () {
  // 6 一只好心的手
  PAGES.push({ name: '第 241 步', render: function (r, a) {
    a.hud(241); r.innerHTML = '<div class="scene"><div class="ring" aria-hidden="true"><b>8</b></div></div><div class="say"></div>'; SFX.ambience(.1);
    const e = a.echo('hand', { mode: 'pull' }), ring = r.querySelector('.ring'); let t = 8, over = false;
    e.base = .25; e.waveAt(.5, .5, 380, 1); SFX.whoosh(.5); a.shake();
    a.say(['一只手忽然抓住我的胳膊，往前拽。', '“来来来，我带你！”TA 是好心，可我的步数乱了。'], '八秒内决定');
    a.acts([{ t: '不好意思拒绝，任由 TA 拉着', f: pull }, { t: '用力抽回手', f: free }, { t: '“谢谢，我扶您的胳膊肘就好”', f: elbow }]);
    (function tick() { a.later(function () {
      if (over) return; t -= .1; ring.style.setProperty('--p', Math.max(0, t / 8)); ring.firstElementChild.textContent = Math.max(0, Math.ceil(t));
      if (t <= 0) pull(); else tick();
    }, 100); })();
    function done(l, g, m) { over = true; ring.remove(); e.opt.mode = m; e.waveAt(.5, .5, 340, 1); State.log(241, g); a.hud(241); a.say(l); a.acts([{ t: '继续走', cls: 'main', f: a.next }]); }
    function pull() { State.cost(4, -20); SFX.bad(); done(['TA 把我送到马路另一侧，松手走了。', '那不是我要去的地方。我花了四分钟，重新找回自己的路。'], '被拉去了别处', 'pull'); }
    function free() { State.cost(2, -12); done(['“我好心帮你，你什么态度！”', '我站了一会儿，把刚才的步数重新数了一遍。'], '抽回了手', 'free'); }
    function elbow() { State.cost(1, 12, 1); SFX.found(); done(['TA 愣了一下，把手臂递过来，走在我前面半步。', '这一次，是我决定往哪里走。'], '扶着手肘同行', 'elbow'); }
  } });

  // 7 全是“按钮”的手机
  PAGES.push({ name: '第 289 步', render: function (r, a) {
    a.hud(289); r.innerHTML = '<div class="scene"><div class="phone"><p aria-live="polite">读屏：乘车页面。共 6 个按钮。</p></div></div><div class="say"></div>'; SFX.ambience(.06);
    const ph = r.querySelector('.phone'), out = ph.firstElementChild, right = Math.floor(Math.random() * 6), junk = ['开屏广告', '会员中心', '领券活动', '意见反馈', '换肤商城', '热门视频'];
    let sel = -1, wrong = 0, end = false;
    a.say(['闸机口。我要打开乘车码。读屏软件念给我听的是：“按钮”“按钮”“按钮”。'], '点一下听，再点一下打开');
    function tile(i) {
      const b = document.createElement('button'); b.setAttribute('aria-label', '按钮'); ph.appendChild(b);
      b.onclick = function () {
        if (end) return;
        if (sel !== i) { sel = i; [].forEach.call(ph.querySelectorAll('button'), function (x, k) { x.classList.toggle('sel', k === i); }); SFX.speak(); out.textContent = '读屏：“按钮”。再点一下打开。'; return; }
        sel = -1; b.classList.remove('sel');
        if (i === right) {
          b.textContent = '乘车码'; b.setAttribute('aria-label', '乘车码'); b.style.background = '#f2b705'; b.style.color = '#2b2000';
          SFX.found(); out.textContent = '读屏：“请将屏幕对准闸机。”'; State.cost(1, 0);
          finish(wrong ? ['试了 ' + (wrong + 1) + ' 次，终于对了。', '设计它的人只要写上三个字：乘车码。'] : ['第一次就蒙对了。', '可明天更新版本后，又要重新猜。'], wrong ? '猜错 ' + wrong + ' 次才打开乘车码' : '蒙对了乘车码');
        } else { wrong++; b.classList.add('off'); b.disabled = true; State.cost(1, -4); a.hud(289); SFX.bad(); out.textContent = '读屏：“' + junk[i] + '”。不是它，返回。'; }
      };
    }
    for (let i = 0; i < 6; i++) tile(i);
    a.acts([{ t: '请站务员帮忙', cls: 'mid', f: function () { State.cost(3, 5, 1); SFX.speak(); finish(['“您好，我是站务员。我来带您进站，可以吗？”', 'TA 先报了身份，才伸出手臂。'], '向站务员求助'); } }]);
    function finish(l, g) { end = true; State.log(289, g); a.hud(289); a.say(l.concat(['第 290、300、312 步。到了。'])); a.acts([{ t: '现在，睁开眼睛', cls: 'main', f: a.next }]); }
  } });

  // 8 睁眼：视角反转
  const INFO = [
    { x: .58, y: .5, t: '长条叫你走，圆点叫你慢', b: ['条状的是行进盲道，指引方向；圆点状的是提示盲道，告诉人前方有变化。占住一小段，整条路就断了。', '法律写明：任何单位和个人不得非法占用无障碍设施。个人占用，逾期不改的，可处 100 元以上 500 元以下罚款。', '我能做的：停车前低头看一眼脚下。'], s: '《无障碍设计规范》GB 50763-2012 第 3.2 节；《中华人民共和国无障碍环境建设法》第二十八条、第六十五条（2023 年 9 月 1 日起施行）' },
    { x: .2, y: .3, t: '一盏会说话的红绿灯', b: ['城市中心区，以及残疾人集中就业单位、集中就读学校周边的人行横道，应当按标准安装过街音响提示装置。', '我能做的：在路口遇到视障者，说一句“绿灯了”。'], s: '《中华人民共和国无障碍环境建设法》第二十三条' },
    { x: .84, y: .22, t: '先问一句，再递手臂', b: ['先问是否需要帮忙，再问对方希望怎么带路。', '用手背轻碰对方的背部，让对方自己挽住你手肘上方，你走在前面半步。遇到台阶和路沿，提前说清是上还是下。', '我能做的：不拉、不拽，也不说“那边”。'], s: 'Vision Australia《你在支持失明或弱视的人时应从何处着手》；英国皇家盲人协会 RNIB《Guiding a blind or partially sighted person》。“不拉拽、不说那边”是本组的归纳' },
    { x: .24, y: .62, t: '给按钮写上名字', b: ['读屏软件靠文字标签认识按钮。图标没有标签，它就可能只念“按钮”。', '国家鼓励交通出行、社交通讯、金融服务等领域的网站和应用，逐步符合无障碍标准。', '我能做的：发图时顺手写一句图片描述。'], s: '《中华人民共和国无障碍环境建设法》第三十二条' }
  ];
  PAGES.push({ name: '睁开眼睛', render: function (r, a) {
    a.hud(312); r.innerHTML = '<div class="scene"><canvas class="full" role="img" aria-label="白天的街道，黄色盲道被三辆单车挡住"></canvas><canvas class="full" aria-hidden="true"></canvas></div><div class="say over"></div>';
    const cs = r.querySelectorAll('canvas'), base = cs[0], mask = cs[1], sc = a.scene(), mine = State.v.parked !== 'rack';
    const bikes = [{ z: .72, gx: .64, col: '#e0803f' }, { z: 1.15, gx: .7, col: '#5f9dbd' }, { z: 1.6, gx: .65, col: '#8ba05a' }];
    let lit = 0, open = false, mc, u = 1, n = 0, lp = null; const seen = {};
    function paint() { Art.fit(base, function (c, W, H) { Art.street(c, W, H, { bikes: bikes, lit: lit }); }); }
    function cover() {
      mc = mask.getContext('2d'); mask.width = sc.offsetWidth; mask.height = sc.offsetHeight; u = mask.width / 390;
      mc.fillStyle = '#080b0f'; mc.fillRect(0, 0, mask.width, mask.height); mc.fillStyle = '#39424c';
      for (let y = 9; y < mask.height; y += 16) for (let x = 9; x < mask.width; x += 16) { mc.beginPath(); mc.arc(x, y, 1.6, 0, 7); mc.fill(); }
      mc.globalCompositeOperation = 'destination-out'; mc.lineCap = mc.lineJoin = 'round';
    }
    paint(); cover(); a.onresize = function () { paint(); if (!open) cover(); };
    a.say(['同一条路，同一个早晨。'], '用手指擦开黑暗'); a.acts([{ t: '不方便擦？直接睁眼', cls: 'sub', f: reveal }]);
    function rub(ev) {
      if (open || (ev.type === 'pointermove' && !ev.buttons)) { lp = null; return; }
      const b = sc.getBoundingClientRect(), x = ev.clientX - b.left, y = ev.clientY - b.top; if (ev.type === 'pointerdown') lp = null;
      const p = lp || [x, y]; mc.lineWidth = 92 * u; mc.beginPath(); mc.moveTo(p[0], p[1]); mc.lineTo(x + .1, y); mc.stroke(); lp = [x, y];
      for (let i = 0; i <= 6; i++) seen[((p[0] + (x - p[0]) * i / 6) / sc.offsetWidth * 5 | 0) + '_' + ((p[1] + (y - p[1]) * i / 6) / sc.offsetHeight * 7 | 0)] = 1;
      if (Object.keys(seen).length >= 15) reveal();
    }
    sc.onpointerdown = rub; sc.onpointermove = rub;
    function reveal() {
      if (open) return; open = true; SFX.bloom(); mask.style.transition = 'opacity 1.2s'; mask.style.opacity = 0; mask.style.pointerEvents = 'none';
      a.say(['树是绿的，路是黄的。', '而那些撞疼我的东西，只是三辆单车。']);
      a.later(function () { a.acts([{ t: '走近看看最前面那辆', cls: 'main', f: near }]); }, 900);
    }
    function near() {
      a.say(mine ? ['橙色的。车锁时间：昨晚 22:41。', '<b>那是我停的。</b>我只是想“停一会儿”。'] : ['橙色的，和我昨晚骑的一样。我那辆，停进了停车框。', '<b>可这条路上，还有别人的“停一会儿”。</b>']);
      a.acts([{ t: mine ? '把我的车挪走' : '顺手把它挪走', cls: 'main', multi: true, f: shift }]);
    }
    function shift(b) {
      if (n >= 3) return;
      bikes[n].gx = [.96, .94, .93][n]; n++; SFX.cane(.5); paint();
      if (n < 3) { b.textContent = ['', '再挪一辆', '挪走最后一辆'][n]; return; }
      r.querySelector('.acts').innerHTML = ''; SFX.bloom();
      (function anim() { a.later(function () { lit = Math.min(1, lit + .04); a.hud(97 + Math.round(215 * lit)); paint(); if (lit < 1) anim(); else a.later(after, 300); }, 40); })();
    }
    function after() {
      let k = 0;
      function btn() { a.acts([{ t: '看看我的亲历报告', cls: 'main', f: a.next }]); }
      a.say(['从第 97 步到第 312 步，路又连上了。'], '点击四个圆点，看看每一步可以怎样改变'); btn();
      INFO.forEach(function (f, i) {
        const b = document.createElement('button'); b.className = 'hot'; b.textContent = i + 1; b.setAttribute('aria-label', f.t);
        b.style.left = f.x * 100 + '%'; b.style.top = f.y * 100 + '%';
        b.onclick = function () {
          SFX.click(); if (!b.classList.contains('seen')) { b.classList.add('seen'); k++; }
          a.card('<h3>' + f.t + '</h3>' + f.b.map(function (p) { return '<p>' + p + '</p>'; }).join('') + '<p class="src">来源：' + f.s + '</p>', function () {
            if (k === 4) { sc.querySelectorAll('.hot').forEach(function (n) { n.remove(); }); a.say(['2006 年抽样调查推算，我国视力残疾人约 1233 万。', '我们很少在路上遇见他们。也许是路，把人留在了家里。'], '来源：《2006 年第二次全国残疾人抽样调查主要数据公报》'); btn(); }
          });
        };
        sc.appendChild(b);
      });
    }
  } });

  // 9 个性化报告
  const PLEDGES = ['停车前，低头看一眼脚下的黄色', '路口遇到视障者，说一句“绿灯了”', '想帮忙时，先问一句，再递出手臂', '发图片时，顺手写一句图片描述'];
  PAGES.push({ name: '我的亲历报告', render: function (r, a) {
    a.light(); a.hud(null); r.classList.add('light');
    const e = State.ending(), v = State.v; let pick = -1;
    r.innerHTML = '<div class="scroll"><p class="hint">我的 312 步</p><h2>' + e.name + '</h2><p>' + e.line + '</p><div class="stat"><div><b>' + State.clock() + '</b><span>进站时间</span></div><div><b>' + v.calm + '</b><span>剩余安心</span></div><div><b>' + v.help + ' 次</b><span>得到合适的帮助</span></div></div><ol class="trail"><li><b>昨晚</b>' + (v.parked === 'rack' ? '车停进了停车框' : '车停在了盲道上') + '</li>' + v.trail.map(function (t) { return '<li><b>第 ' + t.step + ' 步</b>' + t.text + '</li>'; }).join('') + '</ol><p>' + e.desc + '</p><h3>选一件我明天就能做的事</h3><div class="pls"></div><div class="acts"></div></div>';
    const box = r.querySelector('.pls');
    PLEDGES.forEach(function (p, i) {
      const b = document.createElement('button'); b.className = 'btn pl'; b.textContent = p; b.setAttribute('aria-pressed', 'false');
      b.onclick = function () { SFX.click(); pick = i; [].forEach.call(box.children, function (x, k) { x.setAttribute('aria-pressed', k === i); }); a.acts([{ t: '生成我的同行海报', cls: 'main', multi: true, f: show }, { t: '下一页', cls: 'sub', f: a.next }]); };
      box.appendChild(b);
    });
    a.acts([{ t: '先不选，下一页', cls: 'sub', f: a.next }]);
    function show() {
      let url;
      try { url = Poster.make(PLEDGES[pick]); } catch (x) { a.card('<h3>海报没有生成</h3><p>这个浏览器不支持生成图片。请截屏保存本页，或换一个浏览器打开。</p>'); return; }
      const wx = /MicroMessenger/i.test(navigator.userAgent);
      a.card('<img alt="我的同行海报：' + e.name + '。我的约定：' + PLEDGES[pick] + '" src="' + url + '"><p style="text-align:center">长按图片即可保存' + (wx ? '' : '，也可 <a download="312步-同行海报.png" href="' + url + '" style="color:#7a5700;font-weight:700">点此下载</a>') + '</p>');
    }
  } });

  // 10 尾页
  PAGES.push({ name: '把路留出来', render: function (r, a) {
    a.light(); a.hud(null); r.classList.add('light');
    r.innerHTML = '<div class="scroll"><h2>把路留出来</h2><p>几分钟的黑暗，替代不了任何人的生活。我只想记住一件事：<b>让人停下的，常常不是眼睛，是路。</b></p><p style="margin-top:.6em">下次低头看见那条黄色，我会想起第 97 步。</p><div class="acts"><button class="btn main" id="again">换一种选择，再走一次</button></div><h3>作品信息</h3><p class="small">' + CONFIG.course + '<br>' + CONFIG.team + '<br>剧情与人物为虚构，时间、步数与安心值为叙事设定。</p><h3>数据与知识来源</h3><p class="small">国家统计局、第二次全国残疾人抽样调查领导小组《2006 年第二次全国残疾人抽样调查主要数据公报》；《中华人民共和国无障碍环境建设法》；《无障碍设计规范》GB 50763-2012；Vision Australia 与 RNIB 的引路指南。<br>国务院已决定自 2026 年 6 月起开展第三次全国残疾人抽样调查，本作沿用第二次调查数据。</p><h3>素材来源</h3><p class="small">画面由 Canvas / CSS / SVG 代码绘制，声音由 Web Audio 实时合成，二维码由项目自带代码生成。没有使用外链图片、字体、音乐或第三方程序库。文字使用设备自带字体显示。</p><h3>AI 辅助创作声明</h3><p class="small">工具：Claude Code（模型 Claude Opus 5.5，Anthropic）。<br>参与环节：选题构思与分页脚本、文案撰写、资料检索、交互与音效代码编写、画面代码绘制、自动化测试与截图、策划书初稿与排版。<br>本组提出公益方向与创作要求，并负责提交前的核对与修改。没有使用 AI 生成的照片、音乐或配音。</p></div>';
    r.querySelector('#again').onclick = function () { SFX.click(); a.restart(); };
  } });
})();
