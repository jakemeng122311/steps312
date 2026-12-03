// 全部声音由 Web Audio 实时合成；首次触屏后才创建 AudioContext，符合自动播放规则
(function () {
  let ctx, master, amb, muted = false, noiseBuf;
  function init() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.6;
      master.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended' && !document.hidden) ctx.resume().catch(function () {});
    return true;
  }
  ['pointerdown', 'touchend', 'keydown'].forEach(function (e) { document.addEventListener(e, init, { passive: true }); });
  document.addEventListener('visibilitychange', function () {
    if (!ctx) return;
    (document.hidden ? ctx.suspend() : ctx.resume()).catch(function () {});
  });
  function out(pan) {
    if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; p.connect(master); return p; }
    return master;
  }
  function tone(f, dur, o) {
    if (!ctx || muted) return;
    o = o || {};
    const t = ctx.currentTime + (o.at || 0), osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(f, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(o.vol || 0.2, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(out(o.pan)); osc.start(t); osc.stop(t + dur + 0.02);
  }
  function noise(dur, freq, o) {
    if (!ctx || muted) return;
    o = o || {};
    const t = ctx.currentTime + (o.at || 0), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = o.q || 1.2;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(o.vol || 0.3, t + (o.attack || 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(out(o.pan)); s.start(t, Math.random()); s.stop(t + dur + 0.02);
  }
  window.SFX = {
    click: function () { tone(620, 0.07, { vol: 0.08 }); },
    ripple: function (pan) { tone(330, 0.25, { vol: 0.05, pan: pan }); },
    cane: function (pan, dots) {
      if (dots) { for (let i = 0; i < 4; i++) noise(0.05, 1700, { at: i * 0.07, vol: 0.28, pan: pan }); }
      else noise(0.2, 2600, { vol: 0.22, pan: pan });
      tone(190, 0.07, { vol: 0.12, pan: pan, type: 'triangle' });
    },
    clang: function () { [411, 617, 1033].forEach(function (f) { tone(f, 0.9, { vol: 0.16, type: 'triangle' }); }); noise(0.12, 900, { vol: 0.5 }); },
    horn: function (pan) { [392, 494].forEach(function (f) { tone(f, 0.6, { vol: 0.12, type: 'sawtooth', pan: pan }); }); },
    whoosh: function (pan) { noise(0.9, 520, { vol: 0.5, attack: 0.4, pan: pan, q: 0.7 }); },
    found: function () { tone(523, 0.25, { vol: 0.12 }); tone(784, 0.4, { at: 0.12, vol: 0.12 }); },
    bad: function () { tone(180, 0.3, { to: 110, vol: 0.2, type: 'triangle' }); },
    speak: function () { tone(880, 0.05, { vol: 0.07 }); tone(660, 0.05, { at: 0.07, vol: 0.07 }); },
    bloom: function () { [262, 330, 392, 523].forEach(function (f, i) { tone(f, 1.8, { at: i * 0.15, vol: 0.1 }); }); },
    ambience: function (level) { // 环境车流声，0 为停止
      if (!ctx) return;
      if (!amb) {
        const s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
        amb = ctx.createGain(); amb.gain.value = 0;
        s.buffer = noiseBuf; s.loop = true; f.type = 'lowpass'; f.frequency.value = 420;
        s.connect(f); f.connect(amb); amb.connect(master); s.start();
      }
      amb.gain.setTargetAtTime(level, ctx.currentTime, 0.15);
    },
    isMuted: function () { return muted; },
    toggle: function () { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.6; return muted; }
  };
})();
