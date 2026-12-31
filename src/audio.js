// Calm music and ambience made in the browser with Web Audio: no files.
// Slow chords on a soft pad, sparse plucked notes, water, birds by day, crickets by night.
(function () {
  'use strict';

  const midi = n => 440 * Math.pow(2, (n - 69) / 12);
  // Four moods, one per time of day. Each chord: pad notes and the notes the melody may pick.
  const MOODS = {
    dawn: { gap: [3.2, 6.5], chords: [[48, 55, 64], [53, 60, 69], [45, 52, 60], [55, 62, 71]] },
    day: { gap: [1.6, 4.2], chords: [[48, 55, 64], [45, 52, 60], [53, 57, 64], [43, 55, 62]] },
    dusk: { gap: [2.4, 5.2], chords: [[53, 60, 64], [48, 55, 64], [50, 57, 65], [43, 55, 59]] },
    night: { gap: [4.5, 9], chords: [[45, 52, 59], [41, 48, 57], [48, 55, 59], [43, 50, 59]] },
  };
  const SCALE = [60, 62, 64, 67, 69, 72, 74, 76, 79]; // C major pentatonic

  let ctx = null, master, musicBus, ambBus, echo;
  let muted = false, mood = 'day', calm = 0, chordIndex = 0;
  let nextPluck = 0, nextChord = 0, nextBird = 0, padVoices = [];
  let cricketGain, waterGain, waterLevel = 0.3;

  function noiseBuffer(seconds) {
    const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) { // soft brown-ish noise
      last = (last + 0.03 * (Math.random() * 2 - 1)) / 1.03;
      d[i] = last * 3;
    }
    return buf;
  }

  function start() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = muted ? 0 : 0.9; master.connect(ctx.destination);
    musicBus = ctx.createGain(); musicBus.gain.value = 0.55; musicBus.connect(master);
    ambBus = ctx.createGain(); ambBus.gain.value = 0.5; ambBus.connect(master);

    // a long soft echo stands in for a room
    echo = ctx.createDelay(1.5); echo.delayTime.value = 0.46;
    const fb = ctx.createGain(); fb.gain.value = 0.42;
    const damp = ctx.createBiquadFilter(); damp.type = 'lowpass'; damp.frequency.value = 1700;
    echo.connect(damp); damp.connect(fb); fb.connect(echo); damp.connect(musicBus);

    // water: filtered noise that swells slowly
    const water = ctx.createBufferSource(); water.buffer = noiseBuffer(6); water.loop = true;
    const wf = ctx.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 520; wf.Q.value = 0.5;
    waterGain = ctx.createGain(); waterGain.gain.value = 0.3;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.13;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.12;
    lfo.connect(lfoGain); lfoGain.connect(waterGain.gain); lfo.start();
    water.connect(wf); wf.connect(waterGain); waterGain.connect(ambBus); water.start();

    // crickets: a high tone chopped into a slow trill, faded in at night
    const cr = ctx.createOscillator(); cr.type = 'sine'; cr.frequency.value = 4300;
    const chop = ctx.createGain(); chop.gain.value = 0;
    const trill = ctx.createOscillator(); trill.type = 'square'; trill.frequency.value = 17;
    const trillGain = ctx.createGain(); trillGain.gain.value = 0.5;
    const slow = ctx.createOscillator(); slow.frequency.value = 0.55;
    const slowGain = ctx.createGain(); slowGain.gain.value = 0.5;
    trill.connect(trillGain); trillGain.connect(chop.gain);
    slow.connect(slowGain); slowGain.connect(chop.gain);
    cricketGain = ctx.createGain(); cricketGain.gain.value = 0;
    cr.connect(chop); chop.connect(cricketGain); cricketGain.connect(ambBus);
    cr.start(); trill.start(); slow.start();

    nextChord = ctx.currentTime + 0.2;
    nextPluck = ctx.currentTime + 2;
    nextBird = ctx.currentTime + 4;
    setInterval(tick, 200);
  }

  function pad(notes, when, length) {
    padVoices = padVoices.filter(v => v.end > ctx.currentTime);
    for (const n of notes) {
      for (const detune of [-5, 6]) {
        const o = ctx.createOscillator(); o.type = 'triangle';
        o.frequency.value = midi(n); o.detune.value = detune;
        const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 650;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, when);
        g.gain.linearRampToValueAtTime(0.05, when + length * 0.4);
        g.gain.linearRampToValueAtTime(0.0001, when + length * 1.25);
        o.connect(f); f.connect(g); g.connect(musicBus);
        o.start(when); o.stop(when + length * 1.3);
        padVoices.push({ end: when + length * 1.3 });
      }
    }
  }

  // a soft kalimba-like note: a sine with a quiet overtone and a quick fade
  function pluck(note, when, vol) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(vol, when + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 2.4);
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = midi(note);
    const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = midi(note) * 3.01;
    const g2 = ctx.createGain(); g2.gain.setValueAtTime(0.18, when);
    g2.gain.exponentialRampToValueAtTime(0.001, when + 0.25);
    o.connect(g); o2.connect(g2); g2.connect(g);
    g.connect(musicBus); g.connect(echo);
    o.start(when); o2.start(when); o.stop(when + 2.5); o2.stop(when + 0.3);
  }

  function bird(when) {
    const base = 2300 + Math.random() * 1500;
    const count = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count; i++) {
      const t = when + i * (0.13 + Math.random() * 0.05);
      const o = ctx.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(base, t);
      o.frequency.exponentialRampToValueAtTime(base * (1.15 + Math.random() * 0.3), t + 0.07);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.035, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
      const p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      o.connect(g);
      if (p) { p.pan.value = Math.random() * 1.6 - 0.8; g.connect(p); p.connect(ambBus); } else g.connect(ambBus);
      o.start(t); o.stop(t + 0.12);
    }
  }

  function tick() {
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime, m = MOODS[mood];
    if (now >= nextChord - 0.3) {
      const chord = m.chords[chordIndex % m.chords.length];
      pad(chord, nextChord, 9);
      chordIndex++; nextChord += 9;
    }
    if (now >= nextPluck) {
      const chord = m.chords[(chordIndex + m.chords.length - 1) % m.chords.length];
      // prefer notes of the current chord, otherwise any pentatonic note
      const fromChord = chord.map(n => n + 12 + (Math.random() < 0.4 ? 12 : 0));
      const pool = Math.random() < 0.7 ? fromChord : SCALE;
      const note = pool[Math.floor(Math.random() * pool.length)];
      pluck(note, now + 0.05, 0.13);
      if (Math.random() < 0.3 && calm < 0.5) pluck(note + (Math.random() < 0.5 ? 7 : -5), now + 0.45, 0.07);
      const [a, b] = m.gap;
      nextPluck = now + (a + Math.random() * (b - a)) * (1 + calm * 1.6);
    }
    if (now >= nextBird) {
      if (mood === 'day' || mood === 'dawn') bird(now + 0.1);
      nextBird = now + 5 + Math.random() * 12;
    }
    const night = mood === 'night' ? 0.05 : mood === 'dusk' ? 0.02 : 0;
    cricketGain.gain.setTargetAtTime(night, now, 4);
  }

  // short sounds -------------------------------------------------------------
  function blip(freq, to, length, vol, type) {
    if (!ctx) return;
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(to, t + length);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + length);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + length + 0.02);
  }
  function splash(vol) {
    if (!ctx) return;
    const t = ctx.currentTime, s = ctx.createBufferSource(); s.buffer = noiseBuffer(0.5);
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1300; f.Q.value = 0.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
    s.connect(f); f.connect(g); g.connect(master); s.start(t);
  }

  window.Sound = {
    start,
    setMood(name) { if (MOODS[name]) mood = name; },
    // 0 = walking about, 1 = line in the water: the music thins out
    setCalm(v) { calm = v; if (ctx) musicBus.gain.setTargetAtTime(0.55 - v * 0.2, ctx.currentTime, 1.5); },
    // how loud the water is: louder beside the waterfall
    setWater(v) { if (!ctx || v === waterLevel) return; waterLevel = v; waterGain.gain.setTargetAtTime(v, ctx.currentTime, 1.2); },
    toggle() { muted = !muted; if (ctx) master.gain.setTargetAtTime(muted ? 0 : 0.9, ctx.currentTime, 0.1); return muted; },
    get muted() { return muted; },
    cast() { blip(900, 300, 0.35, 0.04, 'triangle'); },
    plop() { blip(520, 180, 0.16, 0.12); splash(0.05); },
    nibble() { blip(330, 300, 0.09, 0.14, 'triangle'); setTimeout(() => blip(330, 300, 0.09, 0.12, 'triangle'), 170); },
    click() { blip(1500, 1200, 0.03, 0.025, 'triangle'); },
    slip() { splash(0.09); blip(300, 200, 0.3, 0.05); },
    page() { splash(0.03); },
    purr() { blip(55, 50, 0.9, 0.08, 'triangle'); },
    catch() {
      if (!ctx) return;
      splash(0.1);
      const t = ctx.currentTime;
      [60, 64, 67, 72, 76].forEach((n, i) => pluck(n, t + 0.25 + i * 0.16, 0.16));
    },
  };
})();
