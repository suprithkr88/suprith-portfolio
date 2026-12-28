/* The sound of bristles on canvas, made from filtered noise. Off until you turn it on. */
window.Sound = (() => {
  let ctx, gain, band, on = false;
  function start() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const n = ctx.sampleRate * 2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let last = 0;
    for (let i = 0; i < n; i++) { last = last * .82 + (Math.random() * 2 - 1) * .18; d[i] = last * 3; }
    const s = ctx.createBufferSource(); s.buffer = b; s.loop = true;
    band = ctx.createBiquadFilter(); band.type = 'bandpass'; band.frequency.value = 2200; band.Q.value = .7; gain = ctx.createGain(); gain.gain.value = 0;
    s.connect(band).connect(gain).connect(ctx.destination); s.start();
  }
  return {
    toggle() { if (!ctx) start(); on = !on; ctx.resume(); return on; },
    update(a, t) {
      if (!ctx) return;
      const swish = .55 + .45 * Math.sin(t * 9) * Math.sin(t * 3.7 + 1);
      gain.gain.setTargetAtTime(on ? a * swish * .22 : 0, ctx.currentTime, .05); band.frequency.setTargetAtTime(1500 + 1800 * a * swish, ctx.currentTime, .06);
    },
  };
})();

window.Music = (() => {
  const chords = [
    [130.81, 164.81, 196, 246.94],
    [110, 130.81, 164.81, 196],
    [87.31, 110, 130.81, 164.81],
    [98, 123.47, 146.83, 196],
  ];
  const melody = [
    [523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 987.77, 783.99],
    [440, 523.25, 659.25, 523.25, 493.88, 523.25, 783.99, 659.25],
    [349.23, 440, 523.25, 440, 392, 440, 659.25, 523.25],
    [392, 493.88, 587.33, 493.88, 440, 493.88, 783.99, 587.33],
  ];
  let ctx, master, pads = [], on = false, startedAt = 0, nextNoteAt = 0, chordIndex = -1;

  function start() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1500;
    filter.connect(master);
    pads = Array.from({ length: 4 }, () => {
      const oscillator = ctx.createOscillator();
      const level = ctx.createGain();
      oscillator.type = 'sine';
      level.gain.value = 0.035;
      oscillator.connect(level).connect(filter);
      oscillator.start();
      return oscillator;
    });
  }

  function pluck(frequency, when) {
    const oscillator = ctx.createOscillator();
    const envelope = ctx.createGain();
    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(frequency, when);
    envelope.gain.setValueAtTime(0.0001, when);
    envelope.gain.exponentialRampToValueAtTime(0.18, when + 0.025);
    envelope.gain.exponentialRampToValueAtTime(0.0001, when + 0.38);
    oscillator.connect(envelope).connect(master);
    oscillator.start(when);
    oscillator.stop(when + 0.4);
  }

  return {
    toggle() {
      if (!ctx) start();
      on = !on;
      ctx.resume();
      master.gain.setTargetAtTime(on ? 0.2 : 0, ctx.currentTime, 0.3);
      if (on) {
        startedAt = ctx.currentTime;
        nextNoteAt = ctx.currentTime;
        chordIndex = -1;
      }
      return on;
    },
    update() {
      if (!ctx || !on || ctx.state !== 'running') return;
      const elapsed = ctx.currentTime - startedAt;
      const nextChord = Math.floor(elapsed / 3.2) % chords.length;
      if (nextChord !== chordIndex) {
        chords[nextChord].forEach((frequency, index) => {
          pads[index].frequency.setTargetAtTime(frequency, ctx.currentTime, 0.25);
        });
        chordIndex = nextChord;
      }
      if (ctx.currentTime < nextNoteAt) return;
      const note = Math.floor(elapsed / 0.4) % melody[nextChord].length;
      pluck(melody[nextChord][note], ctx.currentTime + 0.035);
      nextNoteAt = ctx.currentTime + 0.4;
    },
  };
})();
