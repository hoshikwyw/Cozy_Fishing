// Cozy Fishing: Home Dock. One canvas, no libraries.
(function () {
  'use strict';

  const W = 1248, H = 832;
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(location.search);
  const DEBUG = params.has('debug');
  const FONT = 'Georgia, "Times New Roman", serif';
  const INK = '#4a3b30', PAPER = '#f5ebd8', MUSTARD = '#e3b23c', CORAL = '#e08e79', TEAL = '#5e9c98';

  // ---------------------------------------------------------------- pictures
  const img = {};
  let loaded = 0;
  const names = Object.keys(ATLAS);
  for (const n of names) {
    img[n] = new Image();
    img[n].onload = () => { loaded++; };
    img[n].src = ATLAS[n].src;
  }

  // ------------------------------------------------------------------ helpers
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);

  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const [xi, yi] = p[i], [xj, yj] = p[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  // -------------------------------------------------------------------- world
  // The shore line, left to right. Above it is water, below it is land.
  const SHORE = [[0, 312], [160, 302], [360, 388], [530, 408], [715, 408], [880, 388], [1000, 348], [1100, 332], [1248, 332]];
  function shoreY(x) {
    for (let i = 1; i < SHORE.length; i++) {
      if (x <= SHORE[i][0]) {
        const [x0, y0] = SHORE[i - 1], [x1, y1] = SHORE[i];
        return lerp(y0, y1, (x - x0) / (x1 - x0));
      }
    }
    return SHORE[SHORE.length - 1][1];
  }
  const DOCK = { x0: 562, x1: 690, y0: 226, y1: 424 };
  const onDock = (x, y) => x >= DOCK.x0 && x <= DOCK.x1 && y >= DOCK.y0 && y <= DOCK.y1;
  const isWater = (x, y) => x > 0 && x < W && y > 20 && y < shoreY(x) - 8 &&
    !(x > DOCK.x0 - 34 && x < DOCK.x1 + 34 && y > DOCK.y0 - 14);

  // Things that cannot be walked through: the whole shape of each painted object.
  const BLOCKS = [
    [[80, 412], [160, 262], [245, 275], [350, 325], [420, 430], [394, 470], [392, 574], [250, 604], [180, 602], [84, 566]], // cabin
    [[386, 462], [432, 432], [500, 436], [540, 470], [528, 512], [470, 528], [410, 520]], // stone pond
    [[890, 340], [1044, 340], [1044, 446], [890, 446]], // bench
    [[700, 562], [775, 486], [902, 528], [954, 580], [948, 722], [884, 762], [760, 762], [700, 716], [670, 692], [670, 628]], // tea stall
    [[996, 534], [1152, 574], [1152, 692], [996, 652]], // washing line
    [[760, 420], [786, 420], [786, 442], [760, 442]], // lamp post
    [[1092, 300], [1248, 290], [1248, 378], [1098, 374]], // big rock
  ];
  function freeAt(x, y) {
    if (x < 14 || x > W - 14 || y > H - 6) return false;
    if (!(y > shoreY(x) + 8 || onDock(x, y))) return false;
    for (const b of BLOCKS) if (inPoly(x, y, b)) return false;
    return true;
  }
  const canStand = (x, y) => freeAt(x, y) && freeAt(x - 11, y) && freeAt(x + 11, y) && freeAt(x, y - 5);

  // ---------------------------------------------------------------------- fish
  // sheet, frame, name, where on this dock it bites (weights per time of day), length in cm, fight, text
  const FISH = [
    { id: 'minnow', sheet: 'fish1', f: 0, name: 'Dawn Minnow', when: { dawn: 6, day: 2 }, len: [5, 9], pull: 0.5, time: 3.5, text: 'Always first up. Tells everyone.' },
    { id: 'perch', sheet: 'fish1', f: 1, name: 'Reed Perch', when: { day: 4, dusk: 2 }, len: [16, 30], pull: 0.9, time: 5.5, text: 'Stripes for hiding, not for showing off.' },
    { id: 'carp', sheet: 'fish1', f: 2, name: 'Pudding Carp', when: { day: 1.5, dusk: 2 }, len: [38, 70], pull: 1.3, time: 8, text: 'Has never once hurried.' },
    { id: 'trout', sheet: 'fish1', f: 3, name: 'Willow Trout', when: { dawn: 2, day: 3 }, len: [22, 42], pull: 1.1, time: 6, text: 'Lives where the water talks.' },
    { id: 'bream', sheet: 'fish1', f: 4, name: 'Button Bream', when: { dusk: 6, day: 1.5, night: 1 }, len: [14, 26], pull: 0.7, time: 5, text: 'Round as a coat button and about as bothered.' },
    { id: 'loach', sheet: 'fish1', f: 5, name: 'Teacup Loach', when: { dawn: 3, night: 3 }, len: [6, 11], pull: 0.6, time: 4, text: 'Fits in one. Do not try.' },
    { id: 'sunfish', sheet: 'fish2', f: 0, name: 'Lily Sunfish', when: {}, len: [12, 22], pull: 0.7, time: 5, text: 'Naps under the pads until lunch.', place: 'Lily Cove' },
    { id: 'catfish', sheet: 'fish2', f: 1, name: 'Humming Catfish', when: { night: 2.5 }, len: [45, 95], pull: 1.4, time: 9, text: 'You feel it in the rod before you hear it.' },
    { id: 'dace', sheet: 'fish2', f: 2, name: 'Silver Dace', when: { dawn: 4 }, len: [10, 18], pull: 0.8, time: 4.5, text: 'A handful of spilled coins.' },
    { id: 'pike', sheet: 'fish2', f: 3, name: 'Mist Pike', when: {}, len: [50, 100], pull: 1.5, time: 9, text: 'Arrives with the fog and leaves with it.', place: 'the Deep' },
    { id: 'tetra', sheet: 'fish2', f: 4, name: 'Firefly Tetra', when: { night: 5 }, len: [3, 6], pull: 0.4, time: 3.5, text: 'Glows a little. Embarrassed about it.' },
    { id: 'koi', sheet: 'fish2', f: 5, name: 'Lantern Koi', when: {}, len: [60, 90], pull: 1.2, time: 10, text: 'Older than the dock. Lets you win.', place: 'Moon Pond' },
  ];

  // --------------------------------------------------------------------- save
  let journal = {};
  try { journal = JSON.parse(localStorage.getItem('cozyfishing.journal') || '{}'); } catch (e) { journal = {}; }
  const save = () => { try { localStorage.setItem('cozyfishing.journal', JSON.stringify(journal)); } catch (e) { /* private mode */ } };

  // ---------------------------------------------------------------- the clock
  const DAY_SECONDS = 720; // one day is twelve minutes
  let clock = parseFloat(params.get('t')) || 0.19; // 0..1
  // colour the map is multiplied by, through the day
  const TINT = [[0, 176, 170, 200], [0.07, 255, 208, 196], [0.18, 255, 255, 255], [0.56, 255, 255, 255],
    [0.66, 255, 206, 166], [0.75, 150, 146, 186], [0.81, 88, 106, 160], [0.95, 88, 106, 160], [1, 176, 170, 200]];
  function tintNow() {
    for (let i = 1; i < TINT.length; i++) {
      if (clock <= TINT[i][0]) {
        const a = TINT[i - 1], b = TINT[i], t = (clock - a[0]) / (b[0] - a[0]);
        return [lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3], b[3], t)];
      }
    }
    return [255, 255, 255];
  }
  const period = () => clock < 0.17 ? 'dawn' : clock < 0.6 ? 'day' : clock < 0.76 ? 'dusk' : 'night';
  const PERIOD_NAME = { dawn: 'Dawn', day: 'Day', dusk: 'Dusk', night: 'Night' };

  // --------------------------------------------------------------- characters
  const WREN_H = 96; // height on the map, in map pixels
  const wren = { x: 628, y: 470, face: 'down', flip: false, moving: false, walkT: 0, target: null };
  const cat = { x: 590, y: 500, flip: false, moving: false, t: 0, still: 0, purr: 0 };
  // where the tip of the rod is in each fishing frame, from the feet, in sheet pixels (facing right)
  const ROD_TIP = { 0: [84, -98], 1: [-48, -160], 2: [84, -134], 3: [84, -101], 4: [80, -132], 5: [80, -132],
    6: [71, -158], 7: [41, -168], 8: [64, -105], 9: [66, -109], 10: [64, -187], 11: [62, -150] };

  // fishing
  let state = 'title'; // title, walk, cast, wait, nibble, reel, card
  let stateT = 0;
  const fl = { x: 0, y: 0, tx: 0, ty: 0, sx: 0, sy: 0, fly: 0, out: false }; // the float
  let waitLeft = 0, fishNow = null, fishLen = 0, tension = 0.5, progress = 0, trouble = 0, holding = false;
  let aim = null, aimPower = 0, showJournal = false, message = '', messageT = 0, firstCatch = false;
  const shadow = { x: 0, y: 0, a: 0, on: false };
  const ripples = [];
  const say = (text, seconds) => { message = text; messageT = seconds || 3.5; };

  // ------------------------------------------------------------------- input
  const keys = {};
  let pointerDown = false;
  window.addEventListener('keydown', e => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    if (e.repeat) return;
    keys[e.key.toLowerCase()] = true;
    Sound.start();
    if (state === 'title') { begin(); return; }
    const k = e.key.toLowerCase();
    if (k === 'j') toggleJournal();
    else if (k === 'm') Sound.toggle();
    else if (k === 'escape') showJournal = false;
    else if (k === ' ' || k === 'enter') actionDown();
    else if (k === 'r' && state === 'card') closeCard(false);
  });
  window.addEventListener('keyup', e => {
    const k = e.key.toLowerCase();
    keys[k] = false;
    if (k === ' ' || k === 'enter') actionUp();
  });
  function toMap(e) {
    const r = canvas.getBoundingClientRect();
    return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height];
  }
  const BUTTONS = [
    { id: 'journal', x: W - 70, y: H - 70, r: 30 },
    { id: 'sound', x: W - 140, y: H - 70, r: 30 },
  ];
  canvas.addEventListener('pointerdown', e => {
    e.preventDefault();
    Sound.start();
    const [x, y] = toMap(e);
    if (state === 'title') { begin(); return; }
    if (showJournal) { showJournal = false; Sound.page(); return; }
    for (const b of BUTTONS) {
      if (dist(x, y, b.x, b.y) < b.r + 6) {
        if (b.id === 'journal') toggleJournal(); else Sound.toggle();
        return;
      }
    }
    if (state === 'card') { closeCard(!(x < W / 2 && y > H / 2 + 120)); return; }
    pointerDown = true;
    if (state === 'walk') {
      if (isWater(x, y)) {
        const d = dist(wren.x, wren.y - 40, x, y);
        if (d < 340 && nearWater()) startCast(x, y); else { wren.target = [x, y]; say('Walk closer to the water to cast.', 2.5); }
      } else wren.target = [x, y];
    } else actionDown();
  });
  window.addEventListener('pointerup', () => { if (pointerDown) { pointerDown = false; if (state !== 'walk') actionUp(); } });

  function begin() { state = 'walk'; stateT = 0; say('Walk to the end of the dock and cast a line.', 6); }
  function toggleJournal() { if (state === 'title') return; showJournal = !showJournal; Sound.page(); }

  function actionDown() {
    if (showJournal) { showJournal = false; return; }
    if (state === 'walk') { aim = { on: true }; aimPower = 0; }
    else if (state === 'wait') { reelIn('Reeled in. No hurry.'); }
    else if (state === 'nibble') { startReel(); holding = true; }
    else if (state === 'reel') holding = true;
    else if (state === 'card' && stateT > 0.6) closeCard(true);
  }
  function actionUp() {
    holding = false;
    if (state === 'walk' && aim) {
      const spot = aimSpot();
      aim = null;
      if (spot) startCast(spot[0], spot[1]); else say('Walk closer to the water to cast.', 2.5);
    }
  }

  // ------------------------------------------------------------------ fishing
  function nearWater() {
    for (let a = 0; a < 8; a++) {
      const ang = a * Math.PI / 4;
      if (isWater(wren.x + Math.cos(ang) * 110, wren.y - 20 + Math.sin(ang) * 110)) return true;
    }
    return false;
  }
  // Where a keyboard cast lands: the way she faces first, then any water within reach.
  function aimSpot() {
    const d = 110 + aimPower * 170;
    const f = { up: -Math.PI / 2, down: Math.PI / 2, side: wren.flip ? Math.PI : 0 }[wren.face];
    const tries = [0, -0.5, 0.5, -1, 1, -1.57, 1.57, -2.3, 2.3, 3.14].map(o => f + o);
    for (const ang of tries) {
      const x = wren.x + Math.cos(ang) * d, y = wren.y - 20 + Math.sin(ang) * d * 0.8;
      if (isWater(x, y)) return [x, y];
    }
    return null;
  }
  function startCast(x, y) {
    const d = dist(wren.x, wren.y - 40, x, y), max = 300;
    if (d > max) { x = wren.x + (x - wren.x) * max / d; y = wren.y - 40 + (y - wren.y + 40) * max / d; }
    if (!isWater(x, y)) { say('Walk closer to the water to cast.', 2.5); return; }
    fl.tx = x; fl.ty = y; fl.out = false; fl.fly = 0;
    wren.flip = x < wren.x; wren.face = 'side'; wren.target = null; wren.moving = false;
    state = 'cast'; stateT = 0; Sound.cast();
  }
  function pickFish() {
    const p = period();
    const pool = FISH.filter(f => f.when[p]);
    let total = pool.reduce((s, f) => s + f.when[p], 0), r = Math.random() * total;
    for (const f of pool) { r -= f.when[p]; if (r <= 0) return f; }
    return pool[0];
  }
  function startWait(seconds) {
    state = 'wait'; stateT = 0; waitLeft = seconds;
    if (!fishNow) fishNow = pickFish();
    const ang = rand(0, Math.PI * 2);
    shadow.x = fl.x + Math.cos(ang) * 150; shadow.y = Math.min(fl.y + Math.sin(ang) * 60, shoreY(fl.x) - 30);
    shadow.on = true; shadow.a = 0;
  }
  function startReel() {
    state = 'reel'; stateT = 0; tension = 0.5; progress = 0; trouble = 0;
    fishLen = Math.round(rand(fishNow.len[0], fishNow.len[1]) * 10) / 10;
  }
  function reelIn(text) {
    state = 'walk'; stateT = 0; fl.out = false; shadow.on = false; fishNow = null; holding = false;
    if (text) say(text, 2.5);
  }
  function caught() {
    state = 'card'; stateT = 0; fl.out = false; shadow.on = false; holding = false;
    firstCatch = !journal[fishNow.id];
    cat.purr = 2.5; Sound.catch(); setTimeout(() => Sound.purr(), 900);
  }
  function closeCard(keep) {
    if (stateT < 0.6) return;
    const j = journal[fishNow.id] || { count: 0, best: 0, kept: 0 };
    j.count++; j.best = Math.max(j.best, fishLen); if (keep) j.kept++;
    journal[fishNow.id] = j; save();
    say(keep ? `${fishNow.name} goes in the basket.` : `${fishNow.name} swims a little circle and is gone.`, 3.5);
    if (!keep) Sound.plop();
    reelIn('');
  }

  // --------------------------------------------------------------- small life
  const glints = [];
  for (let i = 0; i < 70; i++) {
    let x, y, n = 0;
    do { x = rand(10, W - 10); y = rand(24, 400); n++; } while (!isWater(x, y) && n < 40);
    glints.push({ x, y, w: rand(14, 46), ph: rand(0, 6.28), sp: rand(0.3, 0.9) });
  }
  const smoke = [];
  const flies = [];
  for (let i = 0; i < 16; i++) flies.push({ x: rand(40, W - 40), y: rand(330, H - 60), ph: rand(0, 6.28), sp: rand(0.3, 0.8) });
  const LIGHTS = [[741, 296, 150, 1], [213, 498, 70, 0.7], [323, 404, 60, 0.6], [712, 598, 80, 0.8]]; // x, y, radius, strength

  // -------------------------------------------------------------------- update
  let time = 0;
  function update(dt) {
    time += dt; stateT += dt;
    if (messageT > 0) messageT -= dt;
    if (state === 'title') return;
    clock = (clock + dt / DAY_SECONDS) % 1;
    Sound.setMood(period());
    Sound.setCalm(state === 'wait' || state === 'nibble' ? 1 : state === 'reel' ? 0.6 : 0);

    if (state === 'walk' && !showJournal) moveWren(dt);
    else wren.moving = false;
    if (aim) aimPower = Math.min(1, aimPower + dt / 1.1);

    if (state === 'cast') {
      if (stateT > 0.45 && !fl.out) {
        fl.out = true; fl.fly = 0;
        const tip = rodTip(2); fl.sx = tip[0]; fl.sy = tip[1];
      }
      if (fl.out) {
        fl.fly = Math.min(1, fl.fly + dt / 0.6);
        fl.x = lerp(fl.sx, fl.tx, fl.fly);
        fl.y = lerp(fl.sy, fl.ty, fl.fly) - Math.sin(fl.fly * Math.PI) * 70;
        if (fl.fly >= 1) { Sound.plop(); ripple(fl.x, fl.y, 1); startWait(rand(4, 9)); }
      }
    } else if (state === 'wait') {
      waitLeft -= dt;
      shadow.a = Math.min(0.3, shadow.a + dt * 0.1);
      // the shadow circles, then comes in for the last few seconds
      const pull = waitLeft < 3 ? 0.9 : 0.12;
      shadow.x += (fl.x - shadow.x) * pull * dt + Math.cos(time * 0.7) * 14 * dt;
      shadow.y += (fl.y + 8 - shadow.y) * pull * dt + Math.sin(time * 0.9) * 8 * dt;
      if (Math.random() < dt * 0.25) ripple(fl.x, fl.y, 0.5);
      if (waitLeft <= 0) { state = 'nibble'; stateT = 0; Sound.nibble(); ripple(fl.x, fl.y, 1); }
    } else if (state === 'nibble') {
      if (Math.random() < dt * 3) ripple(fl.x, fl.y, 0.7);
      if (stateT > 1.4 && stateT - dt <= 1.4) Sound.nibble();
      if (stateT > 3.2) startWait(rand(2, 4.5)); // missed it: the same fish comes back
    } else if (state === 'reel') {
      const f = fishNow;
      const tug = 0.35 + 0.35 * f.pull * (0.6 + 0.4 * Math.sin(stateT * 1.3) + 0.3 * Math.sin(stateT * 2.9 + 1));
      tension += (holding ? tug : -0.42) * dt;
      tension = clamp(tension, 0, 1);
      const good = tension > 0.28 && tension < 0.78;
      if (good) { if (holding) progress += dt / f.time; trouble = Math.max(0, trouble - dt * 0.6); }
      else trouble += dt;
      if (holding && Math.random() < dt * 9) Sound.click();
      if (Math.random() < dt * 2.5) ripple(fl.x, fl.y, 0.8);
      // the fish swims from side to side and is drawn slowly in
      const tip = rodTip(6), back = clamp(progress, 0, 1);
      fl.x = lerp(fl.tx, tip[0] + (wren.flip ? -40 : 40), back * 0.75) + Math.sin(stateT * 1.7) * 26 * (1 - back);
      fl.y = lerp(fl.ty, Math.min(fl.ty, tip[1] + 90), back * 0.6) + Math.cos(stateT * 1.1) * 8;
      shadow.x = fl.x; shadow.y = fl.y + 6; shadow.a = 0.34;
      if (progress >= 1) caught();
      else if (trouble > 2.4) {
        Sound.slip(); ripple(fl.x, fl.y, 1.4);
        say(tension >= 0.78 ? 'Too tight. It slipped off, and it will be back.' : 'Too slack. It slipped off, and it will be back.', 3.5);
        fl.x = fl.tx; fl.y = fl.ty; fishNow = null; holding = false; startWait(rand(3, 6));
      }
    }

    updateCat(dt);

    for (const r of ripples) r.t += dt;
    while (ripples.length && ripples[0].t > 2.2) ripples.shift();
    if (Math.random() < dt * 2.2) smoke.push({ x: 207 + rand(-4, 4), y: 280, t: 0, life: rand(4, 6), s: rand(5, 9) });
    for (const s of smoke) { s.t += dt; s.y -= 11 * dt; s.x += (7 + Math.sin(time + s.s) * 4) * dt; }
    while (smoke.length && smoke[0].t > smoke[0].life) smoke.shift();
  }

  function ripple(x, y, size) { ripples.push({ x, y, t: 0, size }); }

  function moveWren(dt) {
    let dx = 0, dy = 0;
    if (keys.arrowleft || keys.a) dx -= 1;
    if (keys.arrowright || keys.d) dx += 1;
    if (keys.arrowup || keys.w) dy -= 1;
    if (keys.arrowdown || keys.s) dy += 1;
    if (dx || dy) wren.target = null;
    else if (wren.target) {
      const tx = wren.target[0] - wren.x, ty = wren.target[1] - wren.y, d = Math.hypot(tx, ty);
      if (d < 5) wren.target = null; else { dx = tx / d; dy = ty / d; }
    }
    wren.moving = false;
    if (!dx && !dy) return;
    const len = Math.hypot(dx, dy), speed = 104;
    const sx = dx / len * speed * dt, sy = dy / len * speed * dt * 0.85;
    let moved = false;
    if (canStand(wren.x + sx, wren.y + sy)) { wren.x += sx; wren.y += sy; moved = true; }
    else if (sx && canStand(wren.x + sx, wren.y)) { wren.x += sx; moved = true; }
    else if (sy && canStand(wren.x, wren.y + sy)) { wren.y += sy; moved = true; }
    if (!moved) { wren.target = null; return; }
    wren.moving = true; wren.walkT += dt;
    if (Math.abs(dx) >= Math.abs(dy) * 0.8) { wren.face = 'side'; wren.flip = dx < 0; }
    else wren.face = dy < 0 ? 'up' : 'down';
  }

  function updateCat(dt) {
    cat.t += dt;
    if (cat.purr > 0) cat.purr -= dt;
    // Pebble keeps a little behind Wren and settles when she does
    const side = wren.flip ? 1 : -1;
    const gx = wren.x + side * 52, gy = wren.y + 14;
    const d = dist(cat.x, cat.y, gx, gy);
    const far = cat.moving ? 12 : (state === 'walk' ? 90 : 60);
    cat.moving = false;
    if (d > far) {
      const sp = 92 * dt, nx = cat.x + (gx - cat.x) / d * sp, ny = cat.y + (gy - cat.y) / d * sp;
      if (canStand(nx, ny)) { cat.x = nx; cat.y = ny; cat.moving = true; }
      else if (canStand(nx, cat.y)) { cat.x = nx; cat.moving = true; }
      else if (canStand(cat.x, ny)) { cat.y = ny; cat.moving = true; }
      if (cat.moving) cat.flip = gx < cat.x;
      else if (d > 260 && canStand(gx, gy)) { cat.x = gx; cat.y = gy; } // never lost: she just turns up
    }
    if (cat.moving) cat.still = 0; else { cat.still += dt; cat.flip = wren.x < cat.x; }
  }

  // ---------------------------------------------------------------------- draw
  function frame(sheet, f, x, y, scale, flip, squash) {
    const a = ATLAS[sheet];
    const sx = (f % a.cols) * a.cw, sy = Math.floor(f / a.cols) * a.ch;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(flip ? -scale : scale, scale * (squash || 1));
    ctx.drawImage(img[sheet], sx, sy, a.cw, a.ch, -a.ax, -a.ay, a.cw, a.ch);
    ctx.restore();
  }
  const walkScale = () => WREN_H / (ATLAS.wrenWalk.ref - 4);
  const fishScale = () => WREN_H / ATLAS.wrenFish.ref;

  function wrenFishFrame() {
    if (state === 'cast') return stateT < 0.15 ? 0 : stateT < 0.45 ? 1 : stateT < 0.75 ? 2 : 3;
    const sitting = onDock(wren.x, wren.y);
    if (state === 'wait') return sitting ? 8 + (Math.floor(time * 0.5) % 2) : 4 + (Math.floor(time * 0.4) % 2);
    if (state === 'nibble') return sitting ? 9 : 5;
    if (state === 'reel') return tension > 0.6 ? 7 : 6;
    if (state === 'card') return stateT < 0.35 ? 10 : 11;
    return 4;
  }
  function rodTip(f) {
    const t = ROD_TIP[f === undefined ? wrenFishFrame() : f], s = fishScale();
    return [wren.x + (wren.flip ? -1 : 1) * t[0] * s, wren.y + t[1] * s];
  }

  function shadowBlob(x, y, w) {
    ctx.fillStyle = 'rgba(40,50,45,0.2)';
    ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.32, 0, 0, 6.3); ctx.fill();
  }

  function drawWren() {
    shadowBlob(wren.x, wren.y - 1, 21);
    if (state === 'walk' || state === 'title') {
      const row = wren.face === 'down' ? 0 : wren.face === 'side' ? 1 : 2;
      const f = wren.moving ? Math.floor(wren.walkT * 6.5) % 4 : 0;
      const breathe = wren.moving ? 1 : 1 + Math.sin(time * 1.9) * 0.012;
      const bob = wren.moving ? Math.abs(Math.sin(wren.walkT * 6.5 * Math.PI / 2)) * -1.5 : 0;
      frame('wrenWalk', row * 4 + f, wren.x, wren.y + bob, walkScale(), wren.flip && row === 1, breathe);
    } else {
      const breathe = 1 + Math.sin(time * 1.7) * 0.01;
      frame('wrenFish', wrenFishFrame(), wren.x, wren.y, fishScale(), wren.flip, breathe);
    }
  }
  function drawCat() {
    const s = 0.39;
    shadowBlob(cat.x, cat.y - 1, 17);
    let f, squash = 1;
    if (cat.moving) f = 4 + (Math.floor(cat.t * 5) % 2);
    else if (cat.purr > 0) f = 7;
    else if (state === 'nibble' || state === 'reel') f = 3;
    else if (state === 'wait') f = 2;
    else if (cat.still > 40) f = 6;
    else if (cat.still > 6) f = 1;
    else f = 2;
    if (!cat.moving) squash = 1 + Math.sin(time * 2.3) * 0.018;
    // the painted cat faces right when walking and when sitting
    frame('pebble', f, cat.x, cat.y, s, cat.flip, squash);
  }

  function drawWater() {
    ctx.save();
    ctx.lineCap = 'round';
    for (const g of glints) {
      const a = 0.5 + 0.5 * Math.sin(time * g.sp + g.ph);
      const x = g.x + Math.sin(time * 0.2 + g.ph) * 10;
      ctx.strokeStyle = `rgba(255,255,250,${0.05 + a * 0.16})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(x - g.w / 2 * a, g.y); ctx.quadraticCurveTo(x, g.y - 1.5, x + g.w / 2 * a, g.y); ctx.stroke();
    }
    // water laps at the dock posts
    for (const [px, py] of [[559, 205], [689, 205], [546, 290], [700, 290]]) {
      const t = (time * 0.5 + px * 0.01) % 1;
      ctx.strokeStyle = `rgba(255,255,250,${0.22 * (1 - t)})`;
      ctx.beginPath(); ctx.ellipse(px, py + 14, 10 + t * 16, 3 + t * 5, 0, 0, 6.3); ctx.stroke();
    }
    for (const r of ripples) {
      const t = r.t / 2.2;
      ctx.strokeStyle = `rgba(255,255,250,${0.5 * (1 - t)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(r.x, r.y + 2, (6 + t * 34) * r.size, (2 + t * 11) * r.size, 0, 0, 6.3); ctx.stroke();
    }
    if (shadow.on && shadow.a > 0.01) {
      const size = fishNow ? clamp(fishNow.len[1] / 3.2, 9, 30) : 14;
      ctx.fillStyle = `rgba(30,55,70,${shadow.a})`;
      ctx.beginPath(); ctx.ellipse(shadow.x, shadow.y, size, size * 0.34, Math.sin(time) * 0.3, 0, 6.3); ctx.fill();
    }
    ctx.restore();
  }

  function drawLineAndFloat() {
    if (!fl.out) return;
    const tip = rodTip();
    let fy = fl.y;
    if (state === 'wait') fy += Math.sin(time * 2) * 1.5;
    if (state === 'nibble') fy += 3 + Math.sin(stateT * 14) * 2.5;
    const sag = state === 'reel' ? lerp(40, 2, tension) : state === 'cast' ? 6 : 34;
    ctx.strokeStyle = 'rgba(70,60,50,0.55)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(tip[0], tip[1]);
    ctx.quadraticCurveTo((tip[0] + fl.x) / 2, (tip[1] + fy) / 2 + sag, fl.x, fy - 4); ctx.stroke();
    ctx.fillStyle = PAPER; ctx.beginPath(); ctx.arc(fl.x, fy - 1, 4, 0, 6.3); ctx.fill();
    ctx.fillStyle = CORAL; ctx.beginPath(); ctx.arc(fl.x, fy - 3.4, 4, Math.PI, 0); ctx.fill();
  }

  function drawWorld() {
    ctx.drawImage(img.map, 0, 0, W, H);
    drawWater();
    for (const s of smoke) {
      const t = s.t / s.life;
      ctx.fillStyle = `rgba(245,240,230,${0.26 * Math.sin(Math.PI * Math.min(1, t * 1.1))})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.s + t * 12, 0, 6.3); ctx.fill();
    }
    // whoever stands further down the picture is drawn later
    const things = [{ y: wren.y, draw: drawWren }, { y: cat.y, draw: drawCat },
      { y: 440, draw: () => ctx.drawImage(img.lamp, ATLAS.lamp.x, ATLAS.lamp.y) }];
    things.sort((a, b) => a.y - b.y);
    for (const t of things) t.draw();
    drawLineAndFloat();

    // the colour of the hour
    const [r, g, b] = tintNow();
    const dark = 1 - (r + g + b) / 765;
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
    ctx.fillRect(0, 0, W, H);
    // lamps and windows
    if (dark > 0.04) {
      ctx.globalCompositeOperation = 'screen';
      const k = clamp(dark * 2.4, 0, 1);
      for (const [x, y, rad, strength] of LIGHTS) {
        const flick = 1 + Math.sin(time * 5 + x) * 0.03;
        const gr = ctx.createRadialGradient(x, y, 2, x, y, rad * flick);
        gr.addColorStop(0, `rgba(255,214,140,${0.8 * k * strength})`);
        gr.addColorStop(0.35, `rgba(255,190,110,${0.3 * k * strength})`);
        gr.addColorStop(1, 'rgba(255,180,100,0)');
        ctx.fillStyle = gr; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
      if (dark > 0.3) {
        for (const f of flies) {
          const x = f.x + Math.sin(time * f.sp + f.ph) * 40, y = f.y + Math.cos(time * f.sp * 1.3 + f.ph) * 22;
          const a = Math.max(0, Math.sin(time * 1.6 + f.ph * 3)) * k;
          ctx.fillStyle = `rgba(240,240,150,${a * 0.9})`;
          ctx.beginPath(); ctx.arc(x, y, 1.8, 0, 6.3); ctx.fill();
          ctx.fillStyle = `rgba(240,240,150,${a * 0.2})`;
          ctx.beginPath(); ctx.arc(x, y, 6, 0, 6.3); ctx.fill();
        }
      }
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  // ----------------------------------------------------------------------- UI
  function pill(text, x, y, size, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha === undefined ? 1 : alpha;
    ctx.font = `${size || 22}px ${FONT}`;
    const w = ctx.measureText(text).width + 44, h = (size || 22) + 24;
    ctx.fillStyle = 'rgba(245,235,216,0.92)';
    roundRect(x - w / 2, y - h / 2, w, h, h / 2); ctx.fill();
    ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 1);
    ctx.restore();
  }
  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function fishPicture(f, x, y, maxW, maxH, known) {
    const a = ATLAS[f.sheet], k = Math.min(maxW / a.cw, maxH / a.ch);
    const sx = (f.f % a.cols) * a.cw, sy = Math.floor(f.f / a.cols) * a.ch;
    ctx.save();
    if (!known) { if ('filter' in ctx) ctx.filter = 'brightness(0)'; ctx.globalAlpha = 0.16; }
    ctx.drawImage(img[f.sheet], sx, sy, a.cw, a.ch, x - a.cw * k / 2, y - a.ch * k / 2, a.cw * k, a.ch * k);
    ctx.restore();
  }

  function drawUI() {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (state === 'title') {
      ctx.fillStyle = 'rgba(39,54,74,0.45)'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = PAPER; ctx.font = `italic 92px ${FONT}`;
      ctx.fillText('Cozy Fishing', W / 2, 118);
      ctx.font = `24px ${FONT}`;
      ctx.fillText('a quiet lake, a dock, and no hurry at all', W / 2, 182);
      pill('Click or press any key to begin', W / 2, H - 104, 22, 0.75 + Math.sin(time * 2) * 0.2);
      ctx.fillStyle = 'rgba(245,235,216,0.85)'; ctx.font = `17px ${FONT}`;
      ctx.fillText('Walk: arrow keys or click   ·   Cast and reel: Space or click the water   ·   Journal: J   ·   Sound: M', W / 2, H - 46);
      return;
    }

    // the hour
    ctx.save();
    ctx.fillStyle = 'rgba(245,235,216,0.88)'; roundRect(22, 22, 132, 44, 22); ctx.fill();
    const night = period() === 'night';
    ctx.fillStyle = night ? '#8a96b8' : MUSTARD; ctx.beginPath(); ctx.arc(46, 44, 11, 0, 6.3); ctx.fill();
    if (night) { ctx.fillStyle = 'rgba(245,235,216,0.95)'; ctx.beginPath(); ctx.arc(51, 40, 10, 0, 6.3); ctx.fill(); }
    ctx.fillStyle = INK; ctx.font = `20px ${FONT}`; ctx.textAlign = 'left';
    ctx.fillText(PERIOD_NAME[period()], 68, 45);
    ctx.restore();

    // two round buttons
    for (const b of BUTTONS) {
      ctx.fillStyle = 'rgba(245,235,216,0.9)'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.3); ctx.fill();
      ctx.strokeStyle = INK; ctx.fillStyle = INK; ctx.lineWidth = 2.2; ctx.lineJoin = 'round';
      if (b.id === 'journal') {
        ctx.strokeRect(b.x - 12, b.y - 14, 24, 28);
        ctx.beginPath(); ctx.moveTo(b.x - 6, b.y - 14); ctx.lineTo(b.x - 6, b.y + 14); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(b.x + 3, b.y, 6, 3, 0, 0, 6.3); ctx.fill();
      } else {
        ctx.beginPath(); ctx.moveTo(b.x - 13, b.y - 5); ctx.lineTo(b.x - 6, b.y - 5); ctx.lineTo(b.x + 2, b.y - 12);
        ctx.lineTo(b.x + 2, b.y + 12); ctx.lineTo(b.x - 6, b.y + 5); ctx.lineTo(b.x - 13, b.y + 5); ctx.closePath(); ctx.fill();
        if (Sound.muted) { ctx.beginPath(); ctx.moveTo(b.x + 7, b.y - 6); ctx.lineTo(b.x + 15, b.y + 6); ctx.moveTo(b.x + 15, b.y - 6); ctx.lineTo(b.x + 7, b.y + 6); ctx.stroke(); }
        else { ctx.beginPath(); ctx.arc(b.x + 3, b.y, 9, -0.8, 0.8); ctx.stroke(); }
      }
    }

    // aiming
    if (aim) {
      const spot = aimSpot();
      if (spot) {
        ctx.strokeStyle = 'rgba(245,235,216,0.9)'; ctx.lineWidth = 2; ctx.setLineDash([5, 6]);
        ctx.beginPath(); ctx.ellipse(spot[0], spot[1], 16, 7, 0, 0, 6.3); ctx.stroke(); ctx.setLineDash([]);
      }
    }

    // the line: a soft bar with a comfortable middle
    if (state === 'reel') {
      const bx = W / 2 - 170, by = H - 132, bw = 340, bh = 18;
      ctx.fillStyle = 'rgba(245,235,216,0.92)'; roundRect(bx - 16, by - 40, bw + 32, bh + 106, 20); ctx.fill();
      ctx.fillStyle = INK; ctx.font = `17px ${FONT}`; ctx.textAlign = 'center';
      ctx.fillText('slack', bx + 30, by - 17); ctx.fillText('tight', bx + bw - 30, by - 17);
      ctx.fillStyle = 'rgba(74,59,48,0.16)'; roundRect(bx, by, bw, bh, 9); ctx.fill();
      ctx.fillStyle = 'rgba(94,156,152,0.55)'; roundRect(bx + bw * 0.28, by, bw * 0.5, bh, 9); ctx.fill();
      const good = tension > 0.28 && tension < 0.78;
      ctx.fillStyle = good ? MUSTARD : CORAL;
      ctx.beginPath(); ctx.arc(bx + bw * tension, by + bh / 2, 13, 0, 6.3); ctx.fill();
      ctx.strokeStyle = PAPER; ctx.lineWidth = 3; ctx.stroke();
      // how far the fish has come
      ctx.fillStyle = 'rgba(74,59,48,0.16)'; roundRect(bx, by + 30, bw, 8, 4); ctx.fill();
      ctx.fillStyle = TEAL; roundRect(bx, by + 30, Math.max(8, bw * clamp(progress, 0, 1)), 8, 4); ctx.fill();
    }

    // one line of help
    let help = '';
    if (state === 'walk' && !showJournal) help = nearWater() ? 'Hold Space and let go to cast, or click the water' : '';
    else if (state === 'wait') help = 'Waiting.  Watch the float.';
    else if (state === 'nibble') help = 'A nibble!  Press Space or click';
    else if (state === 'reel') help = 'Hold to reel, let go to rest.  Keep it in the green.';
    if (messageT > 0 && state !== 'card') pill(message, W / 2, 56, 21, Math.min(1, messageT));
    if (help && state !== 'reel') pill(help, W / 2, H - 52, 20, 0.92);
    if (state === 'reel') { ctx.fillStyle = INK; ctx.font = `17px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(help, W / 2, H - 66); }

    if (state === 'card') drawCard();
    if (showJournal) drawJournal();
  }

  function drawCard() {
    const t = clamp(stateT / 0.5, 0, 1), ease = 1 - Math.pow(1 - t, 3);
    const w = 470, h = 500, x = W / 2 - w / 2, y = H / 2 - h / 2 + (1 - ease) * 40;
    ctx.save();
    ctx.globalAlpha = ease;
    ctx.fillStyle = 'rgba(39,54,74,0.35)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = PAPER; roundRect(x, y, w, h, 26); ctx.fill();
    ctx.strokeStyle = 'rgba(138,106,82,0.5)'; ctx.lineWidth = 2; roundRect(x + 12, y + 12, w - 24, h - 24, 18); ctx.stroke();
    ctx.fillStyle = 'rgba(127,184,176,0.3)'; roundRect(x + 40, y + 78, w - 80, 190, 16); ctx.fill();
    fishPicture(fishNow, W / 2, y + 173 + Math.sin(time * 2) * 3, w - 130, 160, true);
    ctx.textAlign = 'center'; ctx.fillStyle = INK;
    if (firstCatch) { ctx.fillStyle = CORAL; ctx.font = `italic 19px ${FONT}`; ctx.fillText('a new page in the journal', W / 2, y + 50); ctx.fillStyle = INK; }
    else { ctx.font = `italic 19px ${FONT}`; ctx.fillStyle = 'rgba(74,59,48,0.6)'; ctx.fillText('you caught', W / 2, y + 50); ctx.fillStyle = INK; }
    ctx.font = `36px ${FONT}`; ctx.fillText(fishNow.name, W / 2, y + 310);
    ctx.font = `20px ${FONT}`; ctx.fillStyle = 'rgba(74,59,48,0.7)';
    ctx.fillText(`${fishLen} cm`, W / 2, y + 346);
    ctx.font = `italic 20px ${FONT}`; ctx.fillStyle = INK;
    ctx.fillText(`“${fishNow.text}”`, W / 2, y + 388);
    // two choices
    ctx.font = `20px ${FONT}`;
    ctx.fillStyle = 'rgba(74,59,48,0.12)'; roundRect(x + 40, y + h - 80, 180, 48, 24); ctx.fill();
    ctx.fillStyle = MUSTARD; roundRect(x + w - 220, y + h - 80, 180, 48, 24); ctx.fill();
    ctx.fillStyle = INK;
    ctx.fillText('Let it go  (R)', x + 130, y + h - 55);
    ctx.fillText('Keep  (Space)', x + w - 130, y + h - 55);
    ctx.restore();
  }

  function drawJournal() {
    const w = 980, h = 660, x = W / 2 - w / 2, y = H / 2 - h / 2;
    ctx.fillStyle = 'rgba(39,54,74,0.45)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#8a6a52'; roundRect(x - 10, y - 10, w + 20, h + 20, 30); ctx.fill();
    ctx.fillStyle = PAPER; roundRect(x, y, w, h, 22); ctx.fill();
    ctx.textAlign = 'center'; ctx.fillStyle = INK;
    ctx.font = `italic 38px ${FONT}`; ctx.fillText('Fishing Journal', W / 2, y + 52);
    const got = FISH.filter(f => journal[f.id]).length;
    ctx.font = `18px ${FONT}`; ctx.fillStyle = 'rgba(74,59,48,0.65)';
    ctx.fillText(`${got} of ${FISH.length} found   ·   click or press J to close`, W / 2, y + 88);
    const cols = 4, cw = (w - 60) / cols, chh = 172;
    FISH.forEach((f, i) => {
      const cx = x + 30 + (i % cols) * cw + cw / 2, cy = y + 120 + Math.floor(i / cols) * chh;
      const j = journal[f.id];
      ctx.fillStyle = j ? 'rgba(127,184,176,0.22)' : 'rgba(74,59,48,0.06)';
      roundRect(cx - cw / 2 + 8, cy, cw - 16, chh - 12, 14); ctx.fill();
      fishPicture(f, cx, cy + 58, cw - 60, 92, !!j);
      ctx.textAlign = 'center';
      if (j) {
        ctx.fillStyle = INK; ctx.font = `19px ${FONT}`; ctx.fillText(f.name, cx, cy + 122);
        ctx.fillStyle = 'rgba(74,59,48,0.65)'; ctx.font = `15px ${FONT}`;
        ctx.fillText(`caught ${j.count}   ·   best ${j.best} cm`, cx, cy + 144);
      } else {
        ctx.fillStyle = 'rgba(74,59,48,0.5)'; ctx.font = `italic 17px ${FONT}`;
        const times = Object.keys(f.when).map(p => PERIOD_NAME[p].toLowerCase());
        ctx.fillText('? ? ?', cx, cy + 122);
        ctx.font = `italic 15px ${FONT}`;
        ctx.fillText(f.place ? `lives at ${f.place}` : `bites at ${times.join(' and ')}`, cx, cy + 144);
      }
    });
  }

  function drawDebug() {
    ctx.strokeStyle = 'red'; ctx.lineWidth = 2;
    for (const b of BLOCKS) { ctx.beginPath(); b.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.stroke(); }
    ctx.strokeStyle = 'blue'; ctx.beginPath(); SHORE.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
    ctx.strokeStyle = 'yellow'; ctx.strokeRect(DOCK.x0, DOCK.y0, DOCK.x1 - DOCK.x0, DOCK.y1 - DOCK.y0);
    ctx.fillStyle = 'rgba(0,255,255,0.35)';
    for (let x = 8; x < W; x += 16) for (let y = 8; y < H; y += 16) if (isWater(x, y)) ctx.fillRect(x - 2, y - 2, 4, 4);
    ctx.fillStyle = 'rgba(255,255,0,0.5)';
    for (let x = 8; x < W; x += 16) for (let y = 8; y < H; y += 16) if (canStand(x, y)) ctx.fillRect(x - 2, y - 2, 4, 4);
  }

  // ------------------------------------------------------------- size and loop
  let pixel = 1;
  function resize() {
    const k = Math.min(window.innerWidth / W, window.innerHeight / H) * 0.98;
    canvas.style.width = Math.floor(W * k) + 'px'; canvas.style.height = Math.floor(H * k) + 'px';
    pixel = Math.min(2, Math.max(1, k * (window.devicePixelRatio || 1)));
    canvas.width = Math.round(W * pixel); canvas.height = Math.round(H * pixel);
  }
  window.addEventListener('resize', resize); resize();

  // Scenes for checking the game by eye: index.html?demo=wait&t=0.85
  function demo(kind) {
    state = 'walk';
    if (kind === 'walk') { wren.x = 480; wren.y = 640; wren.face = 'side'; cat.x = 420; cat.y = 655; return; }
    wren.x = 626; wren.y = 262; wren.face = 'side'; wren.flip = false; cat.x = 590; cat.y = 280;
    fl.x = fl.tx = 860; fl.y = fl.ty = 200; fl.out = true; fishNow = FISH[kind === 'card' ? 2 : 1]; fishLen = 24.5;
    if (kind === 'journal') { journal = { minnow: { count: 3, best: 8.2 }, perch: { count: 1, best: 24.5 }, bream: { count: 2, best: 19 } }; reelIn(''); showJournal = true; return; }
    if (kind === 'card') { caught(); stateT = 2; firstCatch = true; return; }
    if (kind === 'reel') { startReel(); progress = 0.45; return; }
    startWait(999);
  }

  let last = 0;
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    ctx.setTransform(pixel, 0, 0, pixel, 0, 0);
    ctx.imageSmoothingQuality = 'high';
    if (loaded < names.length) {
      ctx.fillStyle = '#27364a'; ctx.fillRect(0, 0, W, H);
    } else {
      update(dt);
      drawWorld();
      if (DEBUG) drawDebug();
      drawUI();
    }
    requestAnimationFrame(loop);
  }
  if (params.get('demo')) demo(params.get('demo'));
  requestAnimationFrame(loop);
})();
