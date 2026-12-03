// 状态与结局：四个关键路段的选择会改变「时间」「安心值」「同行次数」
(function () {
  const DEADLINE = 16; // 8:20 出发，8:36 之前进站才算准时
  function fresh() { return { parked: '', used: 0, calm: 100, help: 0, trail: [] }; }
  const S = { v: fresh(), DEADLINE: DEADLINE };
  S.reset = function () { S.v = fresh(); };
  S.snap = function () { return JSON.stringify(S.v); };
  S.load = function (j) { S.v = JSON.parse(j); };
  S.cost = function (min, calm, help) {
    S.v.used += min;
    S.v.calm = Math.max(0, Math.min(100, S.v.calm + calm));
    S.v.help += help || 0;
  };
  S.log = function (step, text) { S.v.trail.push({ step: step, text: text }); };
  S.clock = function () { const m = 20 + S.v.used; return '8:' + (m < 10 ? '0' : '') + m; };
  const ENDINGS = {
    late: { name: '迟到的人', line: '我没有走错一步。是路，一次次断了。', desc: '我花在绕路、挪车和等待上的时间，没有人替我补上。' },
    together: { name: '有人同行', line: '我没有变得更快，只是路上多了一句“需要帮忙吗”。', desc: '先问一声，再伸出手臂。好的帮助，让我仍然走在自己的路上。' },
    drained: { name: '准时，却已耗尽', line: '没有人知道，我准时的代价是什么。', desc: '我赶上了车，可手心的汗一直到公司才干。' },
    alone: { name: '独自抵达', line: '我可以自己走到。我只是需要路还在。', desc: '我记得每一步。只要路不被占，312 步就只是 312 步。' }
  };
  // 判定顺序就是价值排序：先看是否被耽误，再看有没有人同行，最后看付出了多少心力
  S.endingKey = function (v) {
    if (v.used >= DEADLINE) return 'late';
    if (v.help >= 2) return 'together';
    if (v.calm < 50) return 'drained';
    return 'alone';
  };
  S.ending = function () { return ENDINGS[S.endingKey(S.v)]; };
  S.ENDINGS = ENDINGS;
  window.State = S;
})();
