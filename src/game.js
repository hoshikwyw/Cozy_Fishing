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

  // buildings and furniture she can step behind: each is cut into narrow strips, so that every
  // strip can be drawn in front of or behind a character by comparing where they stand
  for (const list of Object.values(OCCLUDERS)) {
    for (const o of list) {
      o.img = new Image(); o.img.src = o.src;
      o.strips = [];
      const per = 4; // columns per strip
      for (let i = 0; i < o.cols.length; i += per) {
        const part = o.cols.slice(i, i + per).filter(Boolean);
        if (part.length) o.strips.push({ sx: i * o.step, w: per * o.step, y: Math.max(...part.map(c => c[0])) });
      }
    }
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
  const homeWater = (x, y) => x > 0 && x < W && y > 20 && y < shoreY(x) - 8 &&
    !(x > DOCK.x0 - 34 && x < DOCK.x1 + 34 && y > DOCK.y0 - 14);

  // Things that cannot be walked through: the whole shape of each painted object.
  const BLOCKS = [
    [[386, 462], [432, 432], [500, 436], [540, 470], [528, 512], [470, 528], [410, 520]], // stone pond
    [[996, 534], [1152, 574], [1152, 692], [996, 652]], // washing line
    [[760, 420], [786, 420], [786, 442], [760, 442]], // lamp post
    [[1092, 300], [1248, 290], [1248, 378], [1098, 374]], // big rock
  ];

  // ---- Reed Shallows: a zigzag boardwalk, stepping stones and a tiny islet
  function lineY(pts, x) {
    for (let i = 1; i < pts.length; i++) {
      if (x <= pts[i][0]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return lerp(y0, y1, (x - x0) / (x1 - x0)); }
    }
    return pts[pts.length - 1][1];
  }
  function nearLine(x, y, pts, r) {
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay;
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1);
      if (Math.hypot(x - ax - dx * t, y - ay - dy * t) < r) return true;
    }
    return false;
  }
  const R_SHORE = [[0, 540], [370, 540], [400, 525], [478, 550], [565, 592], [900, 590], [1000, 585], [1100, 562], [1160, 545], [1248, 540]];
  const R_BOARDS = [
    [[430, 296], [622, 192], [722, 236], [560, 314]], // upper stretch
    [[618, 190], [737, 134], [878, 188], [758, 246]], // the platform at the end
    [[426, 300], [560, 312], [800, 402], [815, 426], [650, 428], [430, 322]], // middle stretch
    [[650, 428], [815, 426], [812, 438], [580, 612], [470, 560], [478, 546]], // lower stretch, down to the grass
  ];
  const R_STONES = [[1108, 578], [1100, 530], [1072, 500], [1095, 467], [1058, 447], [1025, 425], [995, 402]];
  const reedsDeck = (x, y) => R_BOARDS.some(b => inPoly(x, y, b)) || nearLine(x, y, R_STONES, 20) ||
    Math.hypot((x - 992) / 62, (y - 394) / 20) < 1;
  const reedsLand = (x, y) => y > lineY(R_SHORE, x) + 8 || reedsDeck(x, y);
  // open pools a line can be cast into
  const R_POOLS = [
    [[770, 262], [890, 200], [1000, 300], [1248, 310], [1248, 520], [1150, 520], [1100, 560], [900, 560], [880, 470], [830, 440]],
    [[560, 20], [1248, 20], [1248, 70], [900, 80], [880, 150], [740, 120], [640, 160], [600, 90]],
    [[0, 200], [330, 190], [420, 230], [420, 290], [330, 330], [290, 300], [0, 290]],
  ];
  const reedsWater = (x, y) => R_POOLS.some(b => inPoly(x, y, b)) && !reedsLand(x, y) &&
    !reedsLand(x - 16, y) && !reedsLand(x + 16, y) && !reedsLand(x, y - 12) && !reedsLand(x, y + 12);

  // ------------------------------------------------------------------- places
  // exits: walking off that edge between y0 and y1 leads to another place, or is closed for now
  const PLACES = {
    home: {
      id: 'home', name: 'Home Dock', img: 'map',
      land: (x, y) => y > shoreY(x) + 8 || onDock(x, y), deck: onDock, water: homeWater, blocks: BLOCKS,
      lights: [[741, 296, 150, 1], [213, 498, 70, 0.7], [323, 404, 60, 0.6], [712, 598, 80, 0.8]], // x, y, radius, strength
      laps: [[559, 205], [689, 205], [546, 290], [700, 290]], clumps: [],
      exits: [{ side: 'left', y0: 630, y1: 775, to: 'reeds', x: W - 46, y: 632 },
        { side: 'right', y0: 400, y1: 545, closed: 'The path to Lily Cove is still being cleared. Another day.' }],
    },
    reeds: {
      id: 'reeds', name: 'Reed Shallows', img: 'reedsMap',
      land: reedsLand, deck: reedsDeck, water: reedsWater,
      blocks: [
        [[722, 585], [880, 600], [880, 682], [848, 685], [722, 655]], // Juno's shelf of jars
        [[893, 632], [985, 632], [985, 672], [893, 672]], // rock
      ],
      lights: [[800, 608, 80, 0.55]], // the jars glow a little
      laps: [[757, 262], [862, 212], [800, 468], [498, 520]],
      clumps: [[430, 578, 0, 0.8], [640, 612, 0, 0.72], [956, 600, 0, 0.8], [1204, 562, 0, 0.74], [52, 590, 1, 0.8]], // x, y, picture, size
      dragonflies: [[900, 330], [300, 250], [700, 90], [1120, 420], [520, 400]],
      exits: [{ side: 'right', y0: 550, y1: 725, to: 'home', x: 46, y: 696 },
        { side: 'left', y0: 600, y1: 745, to: 'creek', x: W - 46, y: 572 }],
    },
  };

  // ---- Willow Creek: two banks, a footbridge between them, a waterfall and its pool
  const C_LEFT = [[0, 300], [300, 300], [400, 345], [545, 360], [560, 440], [545, 476], [512, 490], [432, 528], [470, 545], [470, 598], [400, 618], [300, 642], [180, 698], [0, 755]];
  const C_RIGHT = [[900, 236], [932, 236], [932, 330], [1248, 330], [1248, 826], [612, 826], [625, 780], [650, 700], [705, 658], [770, 648], [862, 572],
    [885, 545], [895, 510], [890, 450], [840, 430], [790, 412], [705, 355], [700, 335], [775, 300], [880, 255]];
  const C_BRIDGE = [[432, 528], [512, 490], [547, 474], [620, 480], [689, 497], [762, 524], [858, 570], [766, 646], [741, 636], [668, 598], [592, 567], [521, 544]];
  const C_WATER = [[330, 200], [890, 200], [905, 520], [775, 660], [640, 826], [0, 826], [0, 760], [470, 600], [560, 440], [545, 360], [400, 345], [330, 280]];
  const creekDeck = (x, y) => inPoly(x, y, C_BRIDGE);
  const creekLand = (x, y) => inPoly(x, y, C_LEFT) || inPoly(x, y, C_RIGHT) || creekDeck(x, y);
  const creekWater = (x, y) => inPoly(x, y, C_WATER) && !creekLand(x, y) &&
    !creekLand(x - 16, y) && !creekLand(x + 16, y) && !creekLand(x, y - 12) && !creekLand(x, y + 12);
  // the near rail of the bridge is painted again over anyone standing on the deck: posts [x, top, bottom], beam height at each post
  const C_POSTS = [[451, 479, 554, 496], [521, 488, 563, 502], [592, 504, 579, 516], [668, 530, 611, 545], [741, 566, 650, 582]];
  const creekOverlays = [];
  C_POSTS.forEach(([x, top, bottom, beam], i) => {
    creekOverlays.push({ y: bottom, poly: [[x - 9, top], [x + 9, top], [x + 9, bottom], [x - 9, bottom]] });
    const next = C_POSTS[i + 1] || [760, 0, bottom, 592], prev = i ? null : [436, 0, bottom, 492];
    for (const o of [next, prev]) {
      if (!o) continue;
      creekOverlays.push({ y: Math.max(bottom, o[2]), poly: [[x, beam - 7], [o[0], o[3] - 7], [o[0], o[3] + 8], [x, beam + 8]] });
    }
  });
  PLACES.creek = {
    id: 'creek', name: 'Willow Creek', img: 'creekMap',
    land: creekLand, deck: creekDeck, water: creekWater,
    blocks: [
      [[55, 380], [125, 380], [140, 470], [40, 470]], // left willow
      [[1120, 330], [1185, 330], [1210, 445], [1100, 445]], // right willow
      [[170, 420], [250, 420], [250, 452], [170, 452]], [[395, 368], [470, 368], [470, 402], [395, 402]], [[628, 748], [722, 748], [722, 800], [628, 800]], // rocks
      [[910, 540], [950, 540], [950, 564], [910, 564]], // the easel
    ],
    lights: [], laps: [[480, 588], [720, 652], [742, 322], [660, 344]],
    clumpSheet: 'creekProps', clumps: [[306, 566, 3, 0.5], [1016, 668, 3, 0.55], [1090, 424, 3, 0.5]], // ferns
    curtains: [[985, 150, 1, 470], [1212, 168, 1, 470], [252, 138, 1, 480], [28, 150, 1, 480]], // hanging willow branches: x, y of the top, size, drawn in front of anyone above this line
    props: [['creekProps', 2, 930, 560, 0.5]], // Tobias's easel
    overlays: creekOverlays, fall: true, waterSound: 0.8,
    dragonflies: [[620, 270], [300, 740]],
    exits: [{ side: 'right', y0: 480, y1: 665, to: 'reeds', x: 46, y: 680 },
      { side: 'left', y0: 440, y1: 610, closed: 'A narrow path climbs away through the ferns. Juno says it only goes somewhere at night.' }],
  };
  let place = PLACES[params.get('place')] || PLACES.home;
  const isWater = (x, y) => place.water(x, y);
  function freeAt(x, y) {
    if (x < 8 || x > W - 8 || y > H - 6) return false;
    if (!place.land(x, y)) return false;
    for (const b of place.blocks) if (inPoly(x, y, b)) return false;
    for (const o of OCCLUDERS[place.img] || []) {
      if (x < o.x || x >= o.x + o.w) continue;
      const c = o.cols[Math.floor((x - o.x) / o.step)];
      if (c && c[1] && y >= c[1] && y <= c[0] + 2) return false;
    }
    return true;
  }
  const canStand = (x, y) => freeAt(x, y) && freeAt(x - 8, y) && freeAt(x + 8, y) && freeAt(x, y - 4);

  // ---------------------------------------------------------------------- fish
  // sheet, frame, name, where on this dock it bites (weights per time of day), length in cm, fight, text
  const FISH = [
    { id: 'minnow', sheet: 'fish1', f: 0, name: 'Dawn Minnow', when: { home: { dawn: 6, day: 2 }, reeds: { dawn: 2 } }, len: [5, 9], pull: 0.5, time: 3.5, text: 'Always first up. Tells everyone.' },
    { id: 'perch', sheet: 'fish1', f: 1, name: 'Reed Perch', when: { reeds: { dawn: 2, day: 5, dusk: 3 }, home: { day: 2, dusk: 1 } }, len: [16, 30], pull: 0.9, time: 5.5, text: 'Stripes for hiding, not for showing off.' },
    { id: 'carp', sheet: 'fish1', f: 2, name: 'Pudding Carp', when: { home: { day: 1.5, dusk: 2 } }, len: [38, 70], pull: 1.3, time: 8, text: 'Has never once hurried.' },
    { id: 'trout', sheet: 'fish1', f: 3, name: 'Willow Trout', when: { creek: { dawn: 3, day: 5, dusk: 1 }, home: { day: 1.5 } }, len: [22, 42], pull: 1.1, time: 6, text: 'Lives where the water talks.' },
    { id: 'bream', sheet: 'fish1', f: 4, name: 'Button Bream', when: { home: { dusk: 6, day: 1.5, night: 1 } }, len: [14, 26], pull: 0.7, time: 5, text: 'Round as a coat button and about as bothered.' },
    { id: 'loach', sheet: 'fish1', f: 5, name: 'Teacup Loach', when: { reeds: { dawn: 4, dusk: 1, night: 4 }, home: { night: 2 } }, len: [6, 11], pull: 0.6, time: 4, text: 'Fits in one. Do not try.' },
    { id: 'tench', sheet: 'fish3', f: 0, name: 'Bulrush Tench', when: { reeds: { day: 3, dusk: 4, night: 2 } }, len: [25, 45], pull: 1.2, time: 7, text: 'Moves like it is thinking about something else.' },
    { id: 'darter', sheet: 'fish3', f: 1, name: 'Dragonfly Darter', when: { reeds: { dawn: 3, day: 4 } }, len: [4, 7], pull: 0.5, time: 3.5, text: 'Gone before you finish saying its name.' },
    { id: 'barbel', sheet: 'fish4', f: 0, name: 'Bridge Barbel', when: { creek: { day: 3, dusk: 4, night: 4 } }, len: [30, 60], pull: 1.2, time: 7.5, text: 'Keeps to the shade under the bridge. Has opinions about it.' },
    { id: 'grayling', sheet: 'fish4', f: 1, name: 'Waterfall Grayling', when: { creek: { dawn: 3, day: 2, dusk: 3 } }, len: [25, 45], pull: 1.0, time: 6, text: 'Wears its best fin every day, in case.' },
    { id: 'sunfish', sheet: 'fish2', f: 0, name: 'Lily Sunfish', when: {}, len: [12, 22], pull: 0.7, time: 5, text: 'Naps under the pads until lunch.', place: 'Lily Cove' },
    { id: 'catfish', sheet: 'fish2', f: 1, name: 'Humming Catfish', when: { home: { night: 2.5 } }, len: [45, 95], pull: 1.4, time: 9, text: 'You feel it in the rod before you hear it.' },
    { id: 'dace', sheet: 'fish2', f: 2, name: 'Silver Dace', when: { creek: { dawn: 5, day: 1 }, home: { dawn: 4 } }, len: [10, 18], pull: 0.8, time: 4.5, text: 'A handful of spilled coins.' },
    { id: 'pike', sheet: 'fish2', f: 3, name: 'Mist Pike', when: {}, len: [50, 100], pull: 1.5, time: 9, text: 'Arrives with the fog and leaves with it.', place: 'the Deep' },
    { id: 'tetra', sheet: 'fish2', f: 4, name: 'Firefly Tetra', when: { home: { night: 5 }, reeds: { night: 2 } }, len: [3, 6], pull: 0.4, time: 3.5, text: 'Glows a little. Embarrassed about it.' },
    { id: 'koi', sheet: 'fish2', f: 5, name: 'Lantern Koi', when: {}, len: [60, 90], pull: 1.2, time: 10, text: 'Older than the dock. Lets you win.', place: 'Moon Pond' },
  ];

  // --------------------------------------------------------------------- save
  let journal = {};
  try { journal = JSON.parse(localStorage.getItem('cozyfishing.journal') || '{}'); } catch (e) { journal = {}; }
  // the story so far: fish in the basket, who has been met, which wish each neighbour is on, gifts received
  const store = { basket: {}, met: {}, wish: {}, asked: {}, items: [] };
  try { Object.assign(store, JSON.parse(localStorage.getItem('cozyfishing.story') || '{}')); } catch (e) { /* start fresh */ }
  const save = () => {
    if (params.get('demo')) return; // demo scenes never touch the real save
    try {
      localStorage.setItem('cozyfishing.journal', JSON.stringify(journal));
      localStorage.setItem('cozyfishing.story', JSON.stringify(store));
    } catch (e) { /* private mode */ }
  };
  const has = item => store.items.includes(item);
  const basketCount = () => Object.values(store.basket).reduce((a, b) => a + b, 0);

  // ------------------------------------------------------------------- gifts
  // f = picture in the items sheet
  const ITEMS = {
    bread: { f: 4, name: 'Bread bait', from: 'Odalys', text: 'Fish come a little sooner.' },
    worms: { f: 3, name: 'Tin of worms', from: 'Odalys', text: 'The bigger fish take an interest.' },
    tea: { f: 8, name: 'Cup of tea', from: 'Odalys', text: 'Still warm. Somehow always still warm.' },
    oar: { f: 10, name: 'An oar', from: 'Bram', text: 'For the rowboat, when she is mended.' },
    lantern: { f: 6, name: 'Boat lantern', from: 'Bram', text: 'Night fish come sooner to its light.' },
    jar: { f: 5, name: 'Firefly jar', from: 'Juno', text: 'Your float glows softly after dark.' },
    map: { f: 15, name: 'Juno\'s map', from: 'Juno', text: 'A dotted line to a pond that is only there at night.' },
    painting: { f: 13, name: 'Small painting', from: 'Tobias', text: 'The dock at dusk. The one he kept.' },
    lily: { f: 12, name: 'White lily', from: 'Tobias', text: 'From the cove. It has not wilted yet.' },
  };

  // -------------------------------------------------------------- neighbours
  // want: a fish id, or 'any'. Each wish is asked once, hinted at after that, and thanked with a gift.
  const NPCS = [
    { id: 'odalys', name: 'Odalys', f: 0, x: 640, y: 742, size: 1, when: ['dawn', 'day', 'dusk'],
      hello: ['Oh! You must be the one who took the cabin. I am Odalys. Tea on this side, bait on that side.',
        'Forty years and I have never once mixed them up. Well. Once.'],
      wishes: [
        { want: 'any', gift: 'bread',
          ask: ['Bring me a fish, dear. Any fish. I like to know what the lake is up to today.'],
          hint: 'Any fish will do. Keep one in your basket and bring it over.',
          thanks: ['A {fish}! So that is the lake\'s mood today.', 'Here, take some of my bread bait. They come quicker for it. So do I.'] },
        { want: 'dace', gift: 'worms',
          ask: ['The soup wants something silver in it. A Silver Dace. They only show themselves at dawn, the vain things.'],
          hint: 'A Silver Dace, for the soup. Dawn is the hour.',
          thanks: ['Look at that. Like a handful of spilled coins.', 'Take the worm tin. The big slow ones cannot resist it.'] },
        { want: 'catfish', gift: 'tea',
          ask: ['One more thing and then I will stop asking. Probably.',
            'There is a fish out there that hums. You feel it in the rod first. Only at night. I should like to hear it again.'],
          hint: 'The Humming Catfish. Night time, and patience.',
          thanks: ['...There. Do you hear it? Like a kettle just before it sings.',
            'Sit down. Have a cup. You have earned the good one, with the blue flowers.'] },
      ],
      chat: ['The carp like it at dusk. Same as me.',
        'If Old Tall is standing in the shallows, the fishing is good. That bird has never been wrong.',
        'Bream at dusk, minnows at dawn, and tea whenever.',
        'No hurry, dear. The lake is not going anywhere.'] },
    { id: 'bram', name: 'Bram', f: 1, x: 1080, y: 456, size: 1, when: ['day', 'dusk'],
      hello: ['Mm.', 'Bram. I rowed the ferry here, until they built the bridge. Now I mend boats nobody is in a hurry for.', 'Suits me.'],
      wishes: [
        { want: 'perch', gift: 'oar',
          ask: ['Used to see Reed Perch all along this shore. Stripes like a deckchair.', 'Bring me one, would you. Just to see they are still about.'],
          hint: 'A Reed Perch. Daytime, mostly. No rush. Never is.',
          thanks: ['There he is. Still stripy.', 'Here. An oar. The boat it belongs to is not mended yet, but that is the boat\'s problem.'] },
        { want: 'carp', gift: 'lantern',
          ask: ['When I was young I lost a Pudding Carp off this very dock. Big as a pillow.', 'I should like to look one in the eye again. They come round at dusk.'],
          hint: 'A Pudding Carp. Dusk is best. It will take its time, and so should you.',
          thanks: ['...Hello, old friend. Or his grandson.', 'Take my boat lantern. The night fish do not mind its light. They come sooner for it, if anything.'] },
      ],
      chat: ['Fine evening. Or it will be.', 'The boat? She will be mended when she is mended.', 'Mm.'] },
    { id: 'juno', name: 'Juno', f: 2, x: 318, y: 676, size: 0.86, when: ['day', 'night'], spots: { day: ['reeds', 688, 672] },
      hello: ['Hi! I am Juno. I collect things in jars. This one has a beetle. This one has fog. This one has a bit of Tuesday.',
        'Is that your cat? Does it know it is round?'],
      wishes: [
        { want: 'minnow', gift: 'jar',
          ask: ['Can you catch me the very first fish of the morning? The Dawn Minnow. I want to ask it what it is like being first.'],
          hint: 'The Dawn Minnow! It is up really early. Dawn early.',
          thanks: ['It is SO small. Hello. Hello!', 'You can have my second-best firefly jar. Tie it by your float and it glows at night.'] },
        { want: 'tetra', gift: 'map',
          ask: ['There is a fish that glows. Only a little, and only at night. Odalys says I made it up.', 'I did not make it up. Did I?'],
          hint: 'The glowing one! It only comes at night. I am allowed to stay up for it.',
          thanks: ['I KNEW IT. I knew it I knew it.', 'I drew you a map. It goes to a pond that is only there at night. I have not finished the path yet, though.'] },
      ],
      chat: ['Why do fish never blink?', 'I tried to put the moon in a jar. It keeps getting out.', 'Your cat let me pat it. Four times.'] },
    { id: 'tobias', name: 'Tobias', f: 3, x: 1150, y: 422, size: 0.97, when: ['dawn', 'day', 'dusk'], spots: { day: ['creek', 986, 564] },
      hello: ['Oh, hello. Do not mind me. I am Tobias. I paint the lake.',
        'The same view, every day. Every evening I wipe it off. The light was better in my head.'],
      wishes: [
        { want: 'bream', gift: 'painting',
          ask: ['I am missing a colour. A sort of pewter grey, with a little gold around the eye.', 'A Button Bream has it exactly. Might I borrow one to look at? They come at dusk.'],
          hint: 'A Button Bream, for the grey. Dusk, I think. I am in no hurry. I have been on this sky since April.',
          thanks: ['That is it. That is exactly it. How does a fish get to be that colour when I cannot?', 'Here. I kept one, once. The dock at dusk. I should like you to have it.'] },
        { want: 'trout', gift: 'lily',
          ask: ['Now it is the green that is wrong. Not grass green. Softer. Sage.', 'The Willow Trout wears it on its back.'],
          hint: 'A Willow Trout. Mornings and daytime.',
          thanks: ['Yes. Yes, there it is. Thank you.', 'I picked this at the cove this morning. It seemed like it should go to someone.'] },
      ],
      chat: ['The light is nearly right. It is always nearly right.', 'Do you ever just watch the water? Of course you do. You fish.',
        'I think I will keep today\'s. ...No. No, I will not.'] },
  ];
  for (const n of NPCS) { n.alpha = 0; n.hx = n.x; n.hy = n.y; n.where = null; }
  // [place, x, y] for this time of day, or null when they are at home in bed
  const spotOf = (n, p) => n.when.includes(p) ? (n.spots && n.spots[p]) || ['home', n.hx, n.hy] : null;
  // put everyone where they belong at once (on arriving somewhere)
  function settle() {
    for (const n of NPCS) {
      const spot = spotOf(n, period());
      if (spot && spot[0] === place.id) { n.x = spot[1]; n.y = spot[2]; n.where = place.id; n.alpha = 1; } else { n.alpha = 0; n.where = null; }
    }
  }
  const NPC_SCALE = 0.37;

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
  let talk = null, gift = null, journalPage = 0;
  const hearts = [];
  // Old Tall, the heron, stands in the shallows right of the dock when nobody is near
  const heron = { x: 940, y: 356, hx: 940, hy: 356, a: 0, mode: 'away', t: 0, next: 8 };
  const heronHere = () => place.id === 'home' && (heron.mode === 'stand' || heron.mode === 'stalk' || heron.mode === 'strike');
  const strolling = () => state === 'walk' || state === 'title' || state === 'talk' || state === 'gift' || state === 'travel';
  let travel = null;

  // ------------------------------------------------------------------ talking
  const npcDist = n => Math.hypot(n.x - wren.x, (n.y - wren.y) * 1.5);
  function nearNpc() {
    let best = null, bd = 82;
    for (const n of NPCS) if (n.alpha > 0.8 && npcDist(n) < bd) { best = n; bd = npcDist(n); }
    return best;
  }
  // a neighbour in the way only stops her walking closer, never walking away
  function npcInWay(x, y) {
    for (const n of NPCS) {
      if (n.alpha < 0.5) continue;
      const d = Math.hypot(n.x - x, (n.y - y) * 2);
      if (d < 22 && d < Math.hypot(n.x - wren.x, (n.y - wren.y) * 2)) return true;
    }
    return false;
  }
  const canGo = (x, y) => canStand(x, y) && !npcInWay(x, y);
  function fishFor(wish) {
    if (wish.want === 'any') return Object.keys(store.basket).sort((a, b) => store.basket[b] - store.basket[a]).find(k => store.basket[k] > 0) || null;
    return store.basket[wish.want] > 0 ? wish.want : null;
  }
  // has this neighbour something new to say?
  function hasNews(n) {
    const i = store.wish[n.id] || 0, w = n.wishes[i];
    if (!store.met[n.id]) return true;
    if (!w) return false;
    return store.asked[n.id] !== i + 1 || !!fishFor(w);
  }
  function startTalk(n) {
    wren.target = null; wren.goTalk = null; wren.moving = false; aim = null;
    if (Math.abs(n.x - wren.x) > Math.abs(n.y - wren.y) * 0.8) { wren.face = 'side'; wren.flip = n.x < wren.x; }
    else wren.face = n.y < wren.y ? 'up' : 'down';
    const i = store.wish[n.id] || 0, w = n.wishes[i];
    let lines, after = null;
    if (!store.met[n.id]) { lines = n.hello.concat(w.ask); store.met[n.id] = true; store.asked[n.id] = i + 1; }
    else if (!w) lines = [n.chat[Math.floor(Math.random() * n.chat.length)]];
    else if (store.asked[n.id] !== i + 1) { lines = w.ask; store.asked[n.id] = i + 1; }
    else {
      const fish = fishFor(w);
      if (!fish) lines = [w.hint];
      else {
        const name = FISH.find(f => f.id === fish).name;
        lines = w.thanks.map(t => t.replace('{fish}', name));
        after = () => {
          store.basket[fish]--; store.items.push(w.gift); store.wish[n.id] = i + 1; save();
          gift = ITEMS[w.gift]; state = 'gift'; stateT = 0; Sound.catch();
        };
      }
    }
    talk = { npc: n, lines, i: 0, after }; state = 'talk'; stateT = 0; save(); Sound.page();
  }
  function advanceTalk() {
    const line = talk.lines[talk.i];
    if (stateT * 48 < line.length) { stateT = 999; return; }
    talk.i++; stateT = 0; Sound.click();
    if (talk.i >= talk.lines.length) {
      const after = talk.after; talk = null; state = 'walk';
      if (after) after();
    }
  }
  function petCat() {
    cat.purr = 2.2; Sound.purr();
    for (let i = 0; i < 3; i++) hearts.push({ x: cat.x + rand(-12, 12), y: cat.y - 40, t: -i * 0.25 });
  }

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
    if (showJournal && (k === 'tab' || k === 'arrowleft' || k === 'arrowright')) { e.preventDefault(); journalPage = 1 - journalPage; Sound.page(); return; }
    if (k === 'j') toggleJournal();
    else if (k === 'p' && state === 'walk') petCat();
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
  // ---- the screen: the world is seen through a camera that follows Wren, and the
  // interface has its own scale, so that text stays readable on a phone
  let pixel = 1, SW = W, SH = H, UW = W, UH = H, uiS = 1, fitK = 1;
  const cam = { x: 0, y: 0, s: 1, ready: false };
  let touch = params.has('touch') || !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
  function resize() {
    SW = window.innerWidth; SH = window.innerHeight;
    canvas.style.width = SW + 'px'; canvas.style.height = SH + 'px';
    pixel = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(SW * pixel); canvas.height = Math.round(SH * pixel);
    const contain = Math.min(SW / W, SH / H), cover = Math.max(SW / W, SH / H);
    cam.s = Math.min(cover, Math.max(contain, 0.66)); // the whole map if it fits at a readable size, otherwise zoomed in
    uiS = clamp(Math.min(SW / 700, SH / 520), 0.4, 1.3);
    UW = SW / uiS; UH = SH / uiS; cam.ready = false;
  }
  window.addEventListener('resize', resize); window.addEventListener('orientationchange', resize); resize();
  function updateCamera(dt) {
    const vw = SW / cam.s, vh = SH / cam.s;
    const fx = fl.out ? (wren.x + fl.x) / 2 : wren.x, fy = (fl.out ? (wren.y + fl.y) / 2 : wren.y) - 50;
    const tx = vw >= W ? (W - vw) / 2 : clamp(fx - vw / 2, 0, W - vw);
    const ty = vh >= H ? (H - vh) / 2 : clamp(fy - vh / 2, 0, H - vh);
    if (!cam.ready) { cam.x = tx; cam.y = ty; cam.ready = true; }
    else { const k = Math.min(1, dt * 4); cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k; }
  }

  // what the big touch button would do just now ('' = nothing, so it is hidden)
  function actionLabel() {
    if (showJournal) return '';
    if (state === 'walk') return nearNpc() ? 'Talk' : nearWater() ? 'Cast' : '';
    return { wait: 'Reel in', nibble: 'Hook!', reel: 'Reel' }[state] || '';
  }
  function buttons() {
    const list = [{ id: 'journal', x: UW - 56, y: 56, r: 32 }, { id: 'sound', x: UW - 132, y: 56, r: 32 }];
    const label = touch && actionLabel();
    if (label) list.push({ id: 'action', x: UW - 100, y: UH - 104, r: 62, label });
    return list;
  }
  let actionHeld = false;
  canvas.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (e.pointerType === 'touch') touch = true;
    Sound.start();
    const r = canvas.getBoundingClientRect(), cx = e.clientX - r.left, cy = e.clientY - r.top;
    const ux = cx / uiS, uy = cy / uiS;             // where that is on the interface
    const x = cx / cam.s + cam.x, y = cy / cam.s + cam.y; // and in the world
    if (state === 'title') { begin(); return; }
    if (showJournal) {
      const jx = (ux - UW / 2) / fitK + UW / 2, jy = (uy - UH / 2) / fitK + UH / 2;
      if (jy > UH / 2 - 330 && jy < UH / 2 - 220 && Math.abs(jx - UW / 2) < 300) journalPage = jx < UW / 2 ? 0 : 1; else showJournal = false;
      Sound.page(); return;
    }
    for (const b of buttons()) {
      if (dist(ux, uy, b.x, b.y) > b.r + 8) continue;
      if (b.id === 'journal') toggleJournal(); else if (b.id === 'sound') Sound.toggle(); else { actionHeld = true; actionDown(); }
      return;
    }
    if (state === 'card') { closeCard(!(ux < UW / 2 && uy > UH / 2 + 120 * fitK)); return; }
    pointerDown = true;
    if (state === 'walk') {
      const who = NPCS.find(n => n.alpha > 0.8 && Math.abs(x - n.x) < 38 && y < n.y + 10 && y > n.y - 114);
      if (who) {
        if (npcDist(who) < 82) startTalk(who); else { wren.target = [who.x + (wren.x < who.x ? -40 : 40), who.y + 6]; wren.goTalk = who; }
      } else if (Math.abs(x - cat.x) < 30 && y < cat.y + 8 && y > cat.y - 54 && dist(wren.x, wren.y, cat.x, cat.y) < 130) petCat();
      else if (isWater(x, y)) {
        const d = dist(wren.x, wren.y - 40, x, y);
        if (d < 340 && nearWater()) startCast(x, y); else { wren.target = [x, y]; say('Walk closer to the water to cast.', 2.5); }
      } else wren.target = [x, y];
    } else if (!(touch && state === 'wait')) actionDown(); // on a phone a stray tap must not reel the line in
  });
  function pointerEnd() {
    if (actionHeld) { actionHeld = false; actionUp(); }
    else if (pointerDown) { pointerDown = false; if (state !== 'walk') actionUp(); }
  }
  window.addEventListener('pointerup', pointerEnd); window.addEventListener('pointercancel', pointerEnd);
  window.addEventListener('contextmenu', e => e.preventDefault());

  function begin() { state = 'walk'; stateT = 0; say('Walk to the end of the dock and cast a line.', 6); }
  function toggleJournal() { if (state === 'title') return; showJournal = !showJournal; Sound.page(); }

  function actionDown() {
    if (showJournal) { showJournal = false; return; }
    if (state === 'talk') advanceTalk();
    else if (state === 'gift') { if (stateT > 0.6) { state = 'walk'; gift = null; } }
    else if (state === 'walk') { const n = nearNpc(); if (n) startTalk(n); else { aim = { on: true }; aimPower = 0; } }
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
    const here = f => (f.when[place.id] || {})[p] || 0;
    const pool = FISH.filter(here);
    const weight = f => here(f) * (has('worms') && f.pull >= 1.1 ? 2 : 1);
    let total = pool.reduce((s, f) => s + weight(f), 0), r = Math.random() * total;
    for (const f of pool) { r -= weight(f); if (r <= 0) return f; }
    return pool[0];
  }
  function startWait(seconds) {
    let k = 1;
    if (has('bread')) k *= 0.75;
    if (heronHere()) k *= 0.85;
    if (has('lantern') && period() === 'night') k *= 0.7;
    state = 'wait'; stateT = 0; waitLeft = seconds * k;
    if (!fishNow) fishNow = pickFish();
    const ang = rand(0, Math.PI * 2);
    shadow.x = fl.x + Math.cos(ang) * 150; shadow.y = fl.y + Math.sin(ang) * 40;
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
    journal[fishNow.id] = j;
    if (keep) store.basket[fishNow.id] = (store.basket[fishNow.id] || 0) + 1;
    save();
    say(keep ? `${fishNow.name} goes in the basket.` : `${fishNow.name} swims a little circle and is gone.`, 3.5);
    if (!keep) Sound.plop();
    reelIn('');
  }

  // --------------------------------------------------------------- small life
  for (const pl of Object.values(PLACES)) {
    pl.glints = [];
    for (let i = 0; i < 80; i++) {
      let x, y, n = 0;
      do { x = rand(10, W - 10); y = rand(24, 560); n++; } while (!pl.water(x, y) && n < 40);
      if (n < 40) pl.glints.push({ x, y, w: rand(14, 46), ph: rand(0, 6.28), sp: rand(0.3, 0.9) });
    }
    for (const c of pl.clumps) c.push(0); // how far each clump is bent just now
  }
  const smoke = [];
  const flies = [];
  for (let i = 0; i < 16; i++) flies.push({ x: rand(40, W - 40), y: rand(330, H - 60), ph: rand(0, 6.28), sp: rand(0.3, 0.8) });

  // -------------------------------------------------------------------- update
  let time = 0;
  function update(dt) {
    time += dt; stateT += dt;
    if (messageT > 0) messageT -= dt;
    if (state === 'title') return;
    clock = (clock + dt / DAY_SECONDS) % 1;
    Sound.setMood(period());
    Sound.setWater(place.waterSound || 0.3);
    Sound.setCalm(state === 'wait' || state === 'nibble' ? 1 : state === 'reel' ? 0.6 : 0);

    if (state === 'travel') {
      travel.t += dt;
      if (!travel.done && travel.t >= 0.5) {
        const e = travel.exit;
        place = PLACES[e.to]; wren.x = e.x; wren.y = e.y; cat.x = e.x + (e.x < W / 2 ? -26 : 26); cat.y = e.y + 12;
        settle(); smoke.length = 0; ripples.length = 0;
        heron.mode = 'away'; heron.a = 0; heron.t = 0; heron.next = 6;
        travel.done = true; cam.ready = false; say(place.name, 3);
      }
      if (travel.t >= 1) { state = 'walk'; stateT = 0; travel = null; }
    }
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
    updateNeighbours(dt);
    for (const h of hearts) h.t += dt;
    while (hearts.length && hearts[0].t > 1.6) hearts.shift();

    for (const r of ripples) r.t += dt;
    while (ripples.length && ripples[0].t > 2.2) ripples.shift();
    if (place.id === 'home' && Math.random() < dt * 2.2) smoke.push({ x: 207 + rand(-4, 4), y: 280, t: 0, life: rand(4, 6), s: rand(5, 9) });
    for (const s of smoke) { s.t += dt; s.y -= 11 * dt; s.x += (7 + Math.sin(time + s.s) * 4) * dt; }
    while (smoke.length && smoke[0].t > smoke[0].life) smoke.shift();
  }

  function ripple(x, y, size) { ripples.push({ x, y, t: 0, size }); }

  function updateNeighbours(dt) {
    const p = period();
    for (const n of NPCS) {
      const spot = spotOf(n, p), right = spot && spot[0] === place.id;
      if (right && n.alpha <= 0) { n.x = spot[1]; n.y = spot[2]; n.where = place.id; }
      const here = (right && n.where === place.id && n.x === spot[1] && n.y === spot[2]) || (talk && talk.npc === n);
      n.alpha = clamp(n.alpha + (here ? dt : -dt) * 0.6, 0, 1);
    }
    if (wren.goTalk && state === 'walk') {
      if (wren.goTalk.alpha < 0.8) wren.goTalk = null;
      else if (npcDist(wren.goTalk) < 78) startTalk(wren.goTalk);
    }
    // the heron
    const d = dist(wren.x, wren.y, heron.hx, heron.hy), wanted = p !== 'night' && place.id === 'home';
    heron.t += dt;
    if (heron.mode === 'away') {
      heron.a = Math.max(0, heron.a - dt);
      if (wanted && d > 240 && heron.t > heron.next) { heron.mode = 'stand'; heron.t = 0; heron.next = rand(6, 14); heron.x = heron.hx; heron.y = heron.hy; }
    } else if (heron.mode === 'fly') {
      heron.x -= 120 * dt; heron.y -= 80 * dt; heron.a = Math.max(0, heron.a - dt * 0.7);
      if (heron.a <= 0) { heron.mode = 'away'; heron.t = 0; heron.next = rand(25, 45); }
    } else {
      heron.a = Math.min(1, heron.a + dt * 0.6);
      if (d < 135 || !wanted) { heron.mode = 'fly'; heron.t = 0; ripple(heron.x, heron.y, 1.2); }
      else if (heron.mode === 'stand' && heron.t > heron.next) { heron.mode = 'stalk'; heron.t = 0; }
      else if (heron.mode === 'stalk' && heron.t > 1.6) { heron.mode = 'strike'; heron.t = 0; ripple(heron.x - 52, heron.y - 6, 1); }
      else if (heron.mode === 'strike' && heron.t > 0.7) { heron.mode = 'stand'; heron.t = 0; heron.next = rand(8, 18); }
    }
  }

  function moveWren(dt) {
    let dx = 0, dy = 0;
    if (keys.arrowleft || keys.a) dx -= 1;
    if (keys.arrowright || keys.d) dx += 1;
    if (keys.arrowup || keys.w) dy -= 1;
    if (keys.arrowdown || keys.s) dy += 1;
    if (dx || dy) { wren.target = null; wren.goTalk = null; }
    else if (wren.target) {
      const tx = wren.target[0] - wren.x, ty = wren.target[1] - wren.y, d = Math.hypot(tx, ty);
      if (d < 5) wren.target = null; else { dx = tx / d; dy = ty / d; }
    }
    wren.moving = false;
    if (!dx && !dy) return;
    // if the way is blocked, try a little to either side, so she slides round things instead of stopping
    const heading = Math.atan2(dy, dx), step = 104 * dt, side = wren.side || 1;
    let moved = false;
    for (const off of [0, 0.4 * side, -0.4 * side, 0.8 * side, -0.8 * side, 1.25 * side, -1.25 * side]) {
      const a = heading + off, k = off ? 0.92 : 1;
      const nx = wren.x + Math.cos(a) * step * k, ny = wren.y + Math.sin(a) * step * k * 0.85;
      if (!canGo(nx, ny)) continue;
      wren.x = nx; wren.y = ny; moved = true;
      if (off) wren.side = Math.sign(off);
      break;
    }
    // a clicked spot that cannot be reached is given up after a moment
    if (wren.target) {
      if (wren.target !== wren.lastTarget) { wren.lastTarget = wren.target; wren.bestD = Infinity; wren.stuck = 0; }
      const d = dist(wren.x, wren.y, wren.target[0], wren.target[1]);
      if (d < wren.bestD - 1.5) { wren.bestD = d; wren.stuck = 0; } else wren.stuck += dt;
      if (wren.stuck > 0.8) { wren.target = null; wren.goTalk = null; }
    }
    if (!moved) { wren.target = null; return; }
    wren.moving = true; wren.walkT += dt;
    for (const e of place.exits) {
      const atEdge = e.side === 'left' ? wren.x < 24 : wren.x > W - 24;
      if (!atEdge || wren.y < e.y0 || wren.y > e.y1) continue;
      if (e.to) { travel = { exit: e, t: 0, done: false }; state = 'travel'; wren.target = null; wren.goTalk = null; }
      else { say(e.closed, 3); wren.x = e.side === 'left' ? 26 : W - 26; wren.target = null; }
    }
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
    const sitting = place.deck(wren.x, wren.y);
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
    if (strolling()) {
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
    for (const g of place.glints) {
      const a = 0.5 + 0.5 * Math.sin(time * g.sp + g.ph);
      const x = g.x + Math.sin(time * 0.2 + g.ph) * 10;
      ctx.strokeStyle = `rgba(255,255,250,${0.05 + a * 0.16})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(x - g.w / 2 * a, g.y); ctx.quadraticCurveTo(x, g.y - 1.5, x + g.w / 2 * a, g.y); ctx.stroke();
    }
    // water laps at the dock posts
    for (const [px, py] of place.laps) {
      const t = (time * 0.5 + px * 0.01) % 1;
      ctx.strokeStyle = `rgba(255,255,250,${0.22 * (1 - t)})`;
      ctx.beginPath(); ctx.ellipse(px, py + 14, 10 + t * 16, 3 + t * 5, 0, 0, 6.3); ctx.stroke();
    }
    if (place.fall) {
      for (let i = 0; i < 22; i++) { // streaks of falling water
        const x = 424 + (i * 37) % 96, y = 96 + (time * (70 + (i % 5) * 9) + i * 31) % 92;
        ctx.strokeStyle = `rgba(255,255,255,${0.18 + 0.2 * Math.sin(i * 1.7) ** 2})`; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 1, y + 13); ctx.stroke();
      }
      for (let i = 0; i < 9; i++) { // foam where it lands
        const a = 0.5 + 0.5 * Math.sin(time * 3 + i * 2.1);
        ctx.fillStyle = `rgba(255,255,255,${0.12 + a * 0.2})`;
        ctx.beginPath(); ctx.arc(432 + i * 12 + Math.sin(time * 2 + i) * 3, 197 + (i % 3) * 5, 5 + a * 4, 0, 6.3); ctx.fill();
      }
      for (let i = 0; i < 3; i++) { // rings spreading across the pool
        const t = (time * 0.28 + i / 3) % 1;
        ctx.strokeStyle = `rgba(255,255,250,${0.3 * (1 - t)})`; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(486, 222, 30 + t * 150, 8 + t * 44, 0, 0, Math.PI); ctx.stroke();
      }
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
    ctx.drawImage(img[place.img], 0, 0, W, H);
    drawWater();
    for (const s of smoke) {
      const t = s.t / s.life;
      ctx.fillStyle = `rgba(245,240,230,${0.26 * Math.sin(Math.PI * Math.min(1, t * 1.1))})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.s + t * 12, 0, 6.3); ctx.fill();
    }
    // whoever stands further down the picture is drawn later
    const things = [{ y: wren.y, draw: drawWren }, { y: cat.y, draw: drawCat },
      ];
    if (place.id === 'home') things.push({ y: 440, draw: () => ctx.drawImage(img.lamp, ATLAS.lamp.x, ATLAS.lamp.y) });
    // reeds that sway, and lean away from whoever brushes past
    for (const c of place.clumps) {
      things.push({ y: c[1], draw: () => {
        const sheet = place.clumpSheet || 'reedProps', a = ATLAS[sheet], dx = wren.x - c[0], near = Math.abs(dx) < 50 && Math.abs(wren.y - c[1]) < 34;
        const want = near ? (dx > 0 ? -1 : 1) * 0.16 * (1 - Math.abs(dx) / 50) : 0;
        c[4] += (want - c[4]) * 0.12;
        ctx.save(); ctx.translate(c[0], c[1]);
        ctx.rotate(Math.sin(time * 1.1 + c[0]) * 0.03 + c[4]); ctx.scale(c[3], c[3]);
        ctx.drawImage(img[sheet], c[2] * a.cw, 0, a.cw, a.ch, -a.ax, -a.ay + 6, a.cw, a.ch);
        ctx.restore();
      } });
    }
    for (const c of place.curtains || []) {
      things.push({ y: c[3], draw: () => {
        const a = ATLAS.creekProps, h = a.sizes[1][1];
        ctx.save(); ctx.translate(c[0], c[1]);
        ctx.rotate(Math.sin(time * 0.8 + c[0]) * 0.045); ctx.scale(c[2], c[2]);
        ctx.drawImage(img.creekProps, a.cw, 0, a.cw, a.ch, -a.ax, -(a.ay - h), a.cw, a.ch);
        ctx.restore();
      } });
    }
    for (const [sheet, f, x, y, size] of place.props || []) things.push({ y, draw: () => frame(sheet, f, x, y, size) });
    for (const o of OCCLUDERS[place.img] || []) {
      for (const st of o.strips) things.push({ y: st.y, draw: () => ctx.drawImage(o.img, st.sx, 0, st.w + 1, o.h, o.x + st.sx, o.y, st.w + 1, o.h) });
    }
    for (const o of place.overlays || []) {
      things.push({ y: o.y, draw: () => {
        ctx.save(); ctx.beginPath();
        o.poly.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
        ctx.closePath(); ctx.clip(); ctx.drawImage(img[place.img], 0, 0, W, H); ctx.restore();
      } });
    }
    for (const n of NPCS) {
      if (n.alpha <= 0.01) continue;
      things.push({ y: n.y, draw: () => {
        ctx.globalAlpha = n.alpha;
        shadowBlob(n.x, n.y - 1, 24 * n.size);
        frame('neighbours', n.f, n.x, n.y, NPC_SCALE * n.size, false, 1 + Math.sin(time * 1.6 + n.x) * 0.01);
        ctx.globalAlpha = 1;
      } });
    }
    if (heron.a > 0.01 && place.id === 'home') {
      ctx.globalAlpha = heron.a;
      const hf = { stand: 0, stalk: 1, strike: 2, fly: 3, away: 3 }[heron.mode];
      if (heronHere()) {
        const t = (time * 0.4) % 1;
        ctx.strokeStyle = `rgba(255,255,250,${0.3 * (1 - t)})`; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.ellipse(heron.x, heron.y - 2, 8 + t * 14, 3 + t * 4, 0, 0, 6.3); ctx.stroke();
      }
      frame('heron', hf, heron.x, heron.y, 0.6, true, heron.mode === 'stand' ? 1 + Math.sin(time * 1.2) * 0.008 : 1);
      ctx.globalAlpha = 1;
    }
    things.sort((a, b) => a.y - b.y);
    for (const t of things) t.draw();
    drawLineAndFloat();
    if (place.dragonflies && period() !== 'night') {
      place.dragonflies.forEach(([ax, ay], i) => {
        const t = time * (0.5 + i * 0.07) + i * 9;
        const x = ax + Math.sin(t) * 70 + Math.sin(t * 3.3) * 10, y = ay + Math.cos(t * 0.8) * 30 + Math.sin(t * 2.7) * 6;
        const dir = Math.cos(t) > 0 ? 1 : -1;
        ctx.strokeStyle = 'rgba(60,130,135,0.9)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(x - 5 * dir, y); ctx.lineTo(x + 4 * dir, y); ctx.stroke();
        ctx.strokeStyle = `rgba(255,255,255,${0.35 + 0.3 * Math.sin(time * 40 + i)})`; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x - 5, y - 3); ctx.lineTo(x + 5, y - 3); ctx.moveTo(x - 4, y + 2); ctx.lineTo(x + 4, y + 2); ctx.stroke();
      });
    }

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
      const lights = has('lantern') ? place.lights.concat([[wren.x, wren.y - 46, 130, 0.75]]) : place.lights; // she carries Bram's lantern
      for (const [x, y, rad, strength] of lights) {
        const flick = 1 + Math.sin(time * 5 + x) * 0.03;
        const gr = ctx.createRadialGradient(x, y, 2, x, y, rad * flick);
        gr.addColorStop(0, `rgba(255,214,140,${0.8 * k * strength})`);
        gr.addColorStop(0.35, `rgba(255,190,110,${0.3 * k * strength})`);
        gr.addColorStop(1, 'rgba(255,180,100,0)');
        ctx.fillStyle = gr; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
      if (fl.out && has('jar')) {
        const gr = ctx.createRadialGradient(fl.x, fl.y, 1, fl.x, fl.y, 34);
        gr.addColorStop(0, `rgba(240,240,150,${0.7 * k})`); gr.addColorStop(1, 'rgba(240,240,150,0)');
        ctx.fillStyle = gr; ctx.fillRect(fl.x - 34, fl.y - 34, 68, 68);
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

  // things drawn over the world but fixed to it: speech marks, hearts, the aiming ring
  function drawMarks() {
    // a small mark over a neighbour with something new to say
    if (state === 'walk' && !showJournal) {
      for (const n of NPCS) {
        if (n.alpha < 0.8 || !hasNews(n)) continue;
        const by = n.y - 124 * n.size + Math.sin(time * 2.4 + n.x) * 3;
        ctx.fillStyle = 'rgba(245,235,216,0.95)'; ctx.beginPath(); ctx.arc(n.x, by, 13, 0, 6.3); ctx.fill();
        ctx.beginPath(); ctx.moveTo(n.x - 5, by + 11); ctx.lineTo(n.x, by + 19); ctx.lineTo(n.x + 5, by + 11); ctx.fill();
        ctx.fillStyle = CORAL;
        for (const o of [-6, 0, 6]) { ctx.beginPath(); ctx.arc(n.x + o, by, 2.2, 0, 6.3); ctx.fill(); }
      }
    }
    for (const h of hearts) {
      if (h.t < 0) continue;
      const a = 1 - h.t / 1.6, x = h.x + Math.sin(h.t * 4) * 4, y = h.y - h.t * 26;
      ctx.fillStyle = `rgba(224,142,121,${a})`;
      ctx.beginPath(); ctx.arc(x - 3.5, y, 4.2, 0, 6.3); ctx.arc(x + 3.5, y, 4.2, 0, 6.3); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - 7.4, y + 1.6); ctx.lineTo(x, y + 10); ctx.lineTo(x + 7.4, y + 1.6); ctx.fill();
    }

    // aiming
    if (aim) {
      const spot = aimSpot();
      if (spot) {
        ctx.strokeStyle = 'rgba(245,235,216,0.9)'; ctx.lineWidth = 2; ctx.setLineDash([5, 6]);
        ctx.beginPath(); ctx.ellipse(spot[0], spot[1], 16, 7, 0, 0, 6.3); ctx.stroke(); ctx.setLineDash([]);
      }
    }

  }

  // run a drawing function shrunk, if need be, to fit the screen (cards and the journal)
  function fitted(needW, needH, draw) {
    fitK = Math.min(1, (UW - 16) / needW, (UH - 16) / needH);
    ctx.save(); ctx.translate(UW / 2, UH / 2); ctx.scale(fitK, fitK); ctx.translate(-UW / 2, -UH / 2);
    draw(); ctx.restore();
  }

  function drawUI() {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (travel) { ctx.fillStyle = `rgba(39,54,74,${clamp(1 - Math.abs(travel.t - 0.5) * 2, 0, 1)})`; ctx.fillRect(-4000, -4000, UW + 8000, UH + 8000); }
    if (state === 'title') {
      ctx.fillStyle = 'rgba(39,54,74,0.45)'; ctx.fillRect(-4000, -4000, UW + 8000, UH + 8000);
      ctx.fillStyle = PAPER; ctx.font = `italic 92px ${FONT}`;
      ctx.fillText('Cozy Fishing', UW / 2, 118);
      ctx.font = `24px ${FONT}`;
      ctx.fillText('a quiet lake, a dock, and no hurry at all', UW / 2, 182);
      pill(touch ? 'Tap to begin' : 'Click or press any key to begin', UW / 2, UH - 104, 22, 0.75 + Math.sin(time * 2) * 0.2);
      ctx.fillStyle = 'rgba(245,235,216,0.85)'; ctx.font = `17px ${FONT}`;
      ctx.fillText(touch ? 'Tap to walk   ·   Tap the water to cast   ·   Hold to reel'
        : 'Walk: arrow keys or click   ·   Cast and reel: Space or click the water   ·   Journal: J   ·   Sound: M', UW / 2, UH - 46);
      if (touch && SH > SW) pill('Turn your phone sideways for a wider view', UW / 2, UH - 170, 18, 0.85);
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

    const inBasket = basketCount();
    if (inBasket) {
      ctx.save();
      ctx.fillStyle = 'rgba(245,235,216,0.88)'; roundRect(22, 76, 132, 40, 20); ctx.fill();
      ctx.fillStyle = INK; ctx.font = `18px ${FONT}`; ctx.textAlign = 'left';
      ctx.fillText(`Basket   ${inBasket}`, 40, 97);
      ctx.restore();
    }

    // two round buttons
    for (const b of buttons()) {
      if (b.id === 'action') { // the big button for thumbs
        ctx.fillStyle = holding || aim ? 'rgba(227,178,60,1)' : 'rgba(227,178,60,0.88)'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.3); ctx.fill();
        ctx.strokeStyle = 'rgba(245,235,216,0.9)'; ctx.lineWidth = 4; ctx.stroke();
        ctx.fillStyle = INK; ctx.font = `24px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(b.label, b.x, b.y + 1);
        continue;
      }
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

    // the line: a soft bar with a comfortable middle
    if (state === 'reel') {
      const bx = UW / 2 - 170, by = UH - 132, bw = 340, bh = 18;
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
    const beside = state === 'walk' ? nearNpc() : null;
    const way = state === 'walk' && place.exits.find(e => e.to && wren.y > e.y0 && wren.y < e.y1 && (e.side === 'left' ? wren.x < 150 : wren.x > W - 150));
    if (beside && !showJournal) help = touch ? `Tap ${beside.name} to talk` : `Space: talk to ${beside.name}`;
    else if (way && !showJournal) help = way.side === 'left' ? `←  ${PLACES[way.to].name}` : `${PLACES[way.to].name}  →`;
    else if (state === 'walk' && !showJournal) help = nearWater() ? (touch ? 'Tap the water to cast' : 'Hold Space and let go to cast, or click the water') : '';
    else if (state === 'wait') help = 'Waiting.  Watch the float.';
    else if (state === 'nibble') help = touch ? 'A nibble!  Tap!' : 'A nibble!  Press Space or click';
    else if (state === 'reel') help = 'Hold to reel, let go to rest.  Keep it in the green.';
    if (messageT > 0 && state !== 'card' && state !== 'gift') pill(message, UW / 2, 56, 21, Math.min(1, messageT));
    if (help && state !== 'reel') pill(help, UW / 2, UH - 52, 20, 0.92);
    if (state === 'reel') { ctx.fillStyle = INK; ctx.font = `17px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(help, UW / 2, UH - 66); }

    if (state === 'card') fitted(500, 530, drawCard);
    if (state === 'talk') drawTalk();
    if (state === 'gift') fitted(460, 430, drawGift);
    if (showJournal) fitted(1010, 690, journalPage ? drawKeepsakes : drawJournal);
  }

  function wrapText(text, x, y, maxW, lineH, countOnly) {
    let line = '', lines = 1;
    for (const word of text.split(' ')) {
      if (ctx.measureText(line + word).width > maxW && line) {
        if (!countOnly) ctx.fillText(line.trimEnd(), x, y);
        y += lineH; line = ''; lines++;
      }
      line += word + ' ';
    }
    if (!countOnly) ctx.fillText(line.trimEnd(), x, y);
    return lines;
  }
  function itemPicture(item, x, y, size, known) {
    const a = ATLAS.items, k = size / a.cw;
    ctx.save();
    if (!known) { if ('filter' in ctx) ctx.filter = 'brightness(0)'; ctx.globalAlpha = 0.14; }
    ctx.drawImage(img.items, (item.f % a.cols) * a.cw, Math.floor(item.f / a.cols) * a.ch, a.cw, a.ch, x - size / 2, y - a.ch * k / 2, size, a.ch * k);
    ctx.restore();
  }

  function drawTalk() {
    const n = talk.npc, wide = UW > 900, margin = UW > 1100 ? 150 : 16, x = margin, w = UW - margin * 2;
    const tx = x + (wide ? 232 : 150), tw = x + w - 44 - tx, line = talk.lines[talk.i];
    ctx.font = `22px ${FONT}`;
    const h = Math.max(168, 100 + wrapText(line, 0, 0, tw, 30, true) * 30);
    // keep the panel off whoever is speaking
    const y = (n.y - cam.y) * cam.s / uiS > UH * 0.5 ? 84 : UH - h - 26;
    ctx.fillStyle = 'rgba(245,235,216,0.96)'; roundRect(x, y, w, h, 24); ctx.fill();
    ctx.strokeStyle = 'rgba(138,106,82,0.45)'; ctx.lineWidth = 2; roundRect(x + 9, y + 9, w - 18, h - 18, 17); ctx.stroke();
    frame('neighbours', n.f, x + (wide ? 112 : 76), y + h - 14, (wide ? 0.82 : 0.56) * n.size, false, 1 + Math.sin(time * 1.6) * 0.008);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = TEAL; ctx.font = `italic 23px ${FONT}`; ctx.fillText(n.name, tx, y + 46);
    ctx.fillStyle = INK; ctx.font = `22px ${FONT}`;
    const shown = line.slice(0, Math.floor(stateT * 48));
    wrapText(shown, tx, y + 82, tw, 30);
    if (shown.length >= line.length) {
      ctx.fillStyle = `rgba(74,59,48,${0.45 + Math.sin(time * 4) * 0.25})`;
      ctx.beginPath(); ctx.moveTo(x + w - 46, y + h - 40); ctx.lineTo(x + w - 30, y + h - 40); ctx.lineTo(x + w - 38, y + h - 29); ctx.fill();
    }
    ctx.textBaseline = 'middle';
  }

  function drawGift() {
    const t = clamp(stateT / 0.5, 0, 1), ease = 1 - Math.pow(1 - t, 3);
    const w = 430, h = 400, x = UW / 2 - w / 2, y = UH / 2 - h / 2 + (1 - ease) * 40;
    ctx.save();
    ctx.globalAlpha = ease;
    ctx.fillStyle = 'rgba(39,54,74,0.35)'; ctx.fillRect(-4000, -4000, UW + 8000, UH + 8000);
    ctx.fillStyle = PAPER; roundRect(x, y, w, h, 26); ctx.fill();
    ctx.strokeStyle = 'rgba(138,106,82,0.5)'; ctx.lineWidth = 2; roundRect(x + 12, y + 12, w - 24, h - 24, 18); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = CORAL; ctx.font = `italic 19px ${FONT}`; ctx.fillText(`a gift from ${gift.from}`, UW / 2, y + 50);
    ctx.fillStyle = 'rgba(227,178,60,0.22)'; ctx.beginPath(); ctx.arc(UW / 2, y + 160, 82, 0, 6.3); ctx.fill();
    itemPicture(gift, UW / 2, y + 160 + Math.sin(time * 2) * 3, 140, true);
    ctx.fillStyle = INK; ctx.font = `34px ${FONT}`; ctx.fillText(gift.name, UW / 2, y + 286);
    ctx.font = `italic 20px ${FONT}`; ctx.fillText(gift.text, UW / 2, y + 326);
    ctx.fillStyle = 'rgba(74,59,48,0.55)'; ctx.font = `16px ${FONT}`; ctx.fillText(touch ? 'Tap' : 'Space or click', UW / 2, y + h - 36);
    ctx.restore();
  }

  function journalFrame(title, sub) {
    const w = 980, h = 660, x = UW / 2 - w / 2, y = UH / 2 - h / 2;
    ctx.fillStyle = 'rgba(39,54,74,0.45)'; ctx.fillRect(-4000, -4000, UW + 8000, UH + 8000);
    ctx.fillStyle = '#8a6a52'; roundRect(x - 10, y - 10, w + 20, h + 20, 30); ctx.fill();
    ctx.fillStyle = PAPER; roundRect(x, y, w, h, 22); ctx.fill();
    ctx.textAlign = 'center';
    // two tabs
    ['Fish', 'Keepsakes'].forEach((name, i) => {
      const tx = UW / 2 + (i ? 150 : -150), on = journalPage === i;
      ctx.font = `${on ? 'italic 36px' : '24px'} ${FONT}`;
      ctx.fillStyle = on ? INK : 'rgba(74,59,48,0.45)';
      ctx.fillText(name, tx, y + 50);
      if (on) { ctx.fillStyle = MUSTARD; roundRect(tx - 50, y + 72, 100, 4, 2); ctx.fill(); }
    });
    ctx.font = `17px ${FONT}`; ctx.fillStyle = 'rgba(74,59,48,0.6)';
    ctx.fillText(sub, UW / 2, y + 100);
    return [x, y, w, h];
  }

  function drawKeepsakes() {
    const all = Object.keys(ITEMS);
    const [x, y, w] = journalFrame('Keepsakes', `${store.items.length} of ${all.length} given   ·   ${touch ? 'tap a title to turn the page, tap elsewhere to close' : 'Tab to turn the page   ·   J to close'}`);
    const cols = 3, cw = (w - 60) / cols, chh = 172;
    all.forEach((id, i) => {
      const item = ITEMS[id], known = has(id);
      const cx = x + 30 + (i % cols) * cw + cw / 2, cy = y + 126 + Math.floor(i / cols) * chh;
      ctx.fillStyle = known ? 'rgba(227,178,60,0.16)' : 'rgba(74,59,48,0.06)';
      roundRect(cx - cw / 2 + 8, cy, cw - 16, chh - 12, 14); ctx.fill();
      itemPicture(item, cx - cw / 2 + 78, cy + 80, 96, known);
      ctx.textAlign = 'left';
      if (known) {
        ctx.fillStyle = INK; ctx.font = `20px ${FONT}`; ctx.fillText(item.name, cx - cw / 2 + 140, cy + 50);
        ctx.fillStyle = 'rgba(74,59,48,0.7)'; ctx.font = `italic 15px ${FONT}`;
        ctx.textBaseline = 'alphabetic'; wrapText(item.text, cx - cw / 2 + 140, cy + 84, cw - 166, 20); ctx.textBaseline = 'middle';
        ctx.fillStyle = TEAL; ctx.font = `15px ${FONT}`; ctx.fillText(`from ${item.from}`, cx - cw / 2 + 140, cy + 136);
      } else {
        ctx.fillStyle = 'rgba(74,59,48,0.5)'; ctx.font = `italic 18px ${FONT}`; ctx.fillText('? ? ?', cx - cw / 2 + 140, cy + 70);
        ctx.font = `italic 15px ${FONT}`; ctx.fillText(`${item.from} has a wish`, cx - cw / 2 + 140, cy + 98);
      }
    });
  }

  function drawCard() {
    const t = clamp(stateT / 0.5, 0, 1), ease = 1 - Math.pow(1 - t, 3);
    const w = 470, h = 500, x = UW / 2 - w / 2, y = UH / 2 - h / 2 + (1 - ease) * 40;
    ctx.save();
    ctx.globalAlpha = ease;
    ctx.fillStyle = 'rgba(39,54,74,0.35)'; ctx.fillRect(-4000, -4000, UW + 8000, UH + 8000);
    ctx.fillStyle = PAPER; roundRect(x, y, w, h, 26); ctx.fill();
    ctx.strokeStyle = 'rgba(138,106,82,0.5)'; ctx.lineWidth = 2; roundRect(x + 12, y + 12, w - 24, h - 24, 18); ctx.stroke();
    ctx.fillStyle = 'rgba(127,184,176,0.3)'; roundRect(x + 40, y + 78, w - 80, 190, 16); ctx.fill();
    fishPicture(fishNow, UW / 2, y + 173 + Math.sin(time * 2) * 3, w - 130, 160, true);
    ctx.textAlign = 'center'; ctx.fillStyle = INK;
    if (firstCatch) { ctx.fillStyle = CORAL; ctx.font = `italic 19px ${FONT}`; ctx.fillText('a new page in the journal', UW / 2, y + 50); ctx.fillStyle = INK; }
    else { ctx.font = `italic 19px ${FONT}`; ctx.fillStyle = 'rgba(74,59,48,0.6)'; ctx.fillText('you caught', UW / 2, y + 50); ctx.fillStyle = INK; }
    ctx.font = `36px ${FONT}`; ctx.fillText(fishNow.name, UW / 2, y + 310);
    ctx.font = `20px ${FONT}`; ctx.fillStyle = 'rgba(74,59,48,0.7)';
    ctx.fillText(`${fishLen} cm`, UW / 2, y + 346);
    ctx.font = `italic 20px ${FONT}`; ctx.fillStyle = INK;
    ctx.fillText(`“${fishNow.text}”`, UW / 2, y + 388);
    // two choices
    ctx.font = `20px ${FONT}`;
    ctx.fillStyle = 'rgba(74,59,48,0.12)'; roundRect(x + 40, y + h - 80, 180, 48, 24); ctx.fill();
    ctx.fillStyle = MUSTARD; roundRect(x + w - 220, y + h - 80, 180, 48, 24); ctx.fill();
    ctx.fillStyle = INK;
    ctx.fillText(touch ? 'Let it go' : 'Let it go  (R)', x + 130, y + h - 55);
    ctx.fillText(touch ? 'Keep' : 'Keep  (Space)', x + w - 130, y + h - 55);
    ctx.restore();
  }

  function drawJournal() {
    const got = FISH.filter(f => journal[f.id]).length;
    const [x, y, w] = journalFrame('Fish', `${got} of ${FISH.length} found   ·   ${touch ? 'tap a title to turn the page, tap elsewhere to close' : 'Tab to turn the page   ·   J to close'}`);
    const cols = 6, cw = (w - 60) / cols, chh = 172;
    FISH.forEach((f, i) => {
      const cx = x + 30 + (i % cols) * cw + cw / 2, cy = y + 126 + Math.floor(i / cols) * chh;
      const j = journal[f.id];
      ctx.fillStyle = j ? 'rgba(127,184,176,0.22)' : 'rgba(74,59,48,0.06)';
      roundRect(cx - cw / 2 + 6, cy, cw - 12, chh - 12, 14); ctx.fill();
      fishPicture(f, cx, cy + 58, cw - 30, 80, !!j);
      ctx.textAlign = 'center';
      if (j) {
        ctx.fillStyle = INK; ctx.font = `16px ${FONT}`; ctx.fillText(f.name, cx, cy + 122);
        ctx.fillStyle = 'rgba(74,59,48,0.65)'; ctx.font = `13px ${FONT}`;
        ctx.fillText(`${j.count} caught  ·  ${j.best} cm`, cx, cy + 143);
        if (store.basket[f.id]) { // how many are in the basket
          ctx.fillStyle = MUSTARD; ctx.beginPath(); ctx.arc(cx + cw / 2 - 24, cy + 18, 12, 0, 6.3); ctx.fill();
          ctx.fillStyle = INK; ctx.font = `14px ${FONT}`; ctx.fillText(store.basket[f.id], cx + cw / 2 - 24, cy + 19);
        }
      } else {
        ctx.fillStyle = 'rgba(74,59,48,0.5)'; ctx.font = `italic 17px ${FONT}`;
        const pid = Object.keys(f.when)[0];
        const times = pid ? Object.keys(f.when[pid]).map(p => PERIOD_NAME[p].toLowerCase()).join(', ') : '';
        ctx.fillText(f.place ? '? ? ?' : PLACES[pid].name, cx, cy + 122);
        ctx.font = `italic 13px ${FONT}`;
        ctx.fillText(f.place ? `lives at ${f.place}` : times, cx, cy + 143);
      }
    });
  }

  function drawDebug() {
    ctx.strokeStyle = 'red'; ctx.lineWidth = 2;
    for (const b of place.blocks) { ctx.beginPath(); b.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,0,0,0.35)';
    for (const o of OCCLUDERS[place.img] || []) o.cols.forEach((c, i) => { if (c && c[1]) ctx.fillRect(o.x + i * o.step, c[1], o.step, c[0] - c[1]); });
    ctx.fillStyle = 'rgba(0,255,255,0.35)';
    for (let x = 8; x < W; x += 16) for (let y = 8; y < H; y += 16) if (isWater(x, y)) ctx.fillRect(x - 2, y - 2, 4, 4);
    ctx.fillStyle = 'rgba(255,255,0,0.5)';
    for (let x = 8; x < W; x += 16) for (let y = 8; y < H; y += 16) if (canStand(x, y)) ctx.fillRect(x - 2, y - 2, 4, 4);
  }

  // ------------------------------------------------------------- size and loop
  // Scenes for checking the game by eye: index.html?demo=wait&t=0.85
  function demo(kind) {
    state = 'walk';
    settle();
    if (kind === 'reeds') { wren.x = +params.get('wx') || 600; wren.y = +params.get('wy') || 660; cat.x = wren.x - 50; cat.y = wren.y + 10; return; }
    if (kind === 'reedwait') { wren.x = 790; wren.y = 205; cat.x = 740; cat.y = 215; fl.x = fl.tx = 980; fl.y = fl.ty = 262; fl.out = true; fishNow = FISH[6]; startWait(999); return; }
    if (kind === 'talk') { wren.x = 596; wren.y = 716; heron.mode = 'stand'; heron.a = 1; store.met = {}; startTalk(NPCS[0]); stateT = 9; return; }
    if (kind === 'gift') { gift = ITEMS.jar; state = 'gift'; stateT = 2; return; }
    if (kind === 'keepsakes') { store.items = ['bread', 'oar', 'jar', 'painting']; showJournal = true; journalPage = 1; return; }
    if (kind === 'walk') { wren.x = 480; wren.y = 640; wren.face = 'side'; cat.x = 420; cat.y = 655; return; }
    wren.x = 626; wren.y = 262; wren.face = 'side'; wren.flip = false; cat.x = 590; cat.y = 280;
    fl.x = fl.tx = 860; fl.y = fl.ty = 200; fl.out = true; fishNow = FISH[kind === 'card' ? 2 : 1]; fishLen = 24.5;
    if (kind === 'journal') { journal = { minnow: { count: 3, best: 8.2 }, perch: { count: 1, best: 24.5 }, bream: { count: 2, best: 19 } }; reelIn(''); showJournal = true; return; }
    if (kind === 'card') { caught(); stateT = 2; firstCatch = true; return; }
    if (kind === 'reel') { startReel(); progress = 0.45; return; }
    startWait(999);
  }

  let last = 0, simulate = +params.get('sim') || 0;
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#27364a'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (loaded >= names.length) {
      update(dt);
      if (simulate) { for (let i = 0; i < simulate; i++) update(1 / 60); simulate = 0; } // for testing: skip ahead
      updateCamera(dt);
      const k = pixel * cam.s;
      ctx.setTransform(k, 0, 0, k, -cam.x * k, -cam.y * k);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
      drawWorld();
      if (DEBUG) drawDebug();
      drawMarks();
      ctx.restore();
      ctx.setTransform(pixel * uiS, 0, 0, pixel * uiS, 0, 0);
      drawUI();
    }
    requestAnimationFrame(loop);
  }
  if (params.get('demo')) demo(params.get('demo'));
  for (const k of (params.get('hold') || '').split(',')) if (k) keys[k] = true; // for testing: keys held from the start
  requestAnimationFrame(loop);
})();
