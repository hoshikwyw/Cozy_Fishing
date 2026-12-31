# COZY_fishing — World Design

Related: [Game plan](01-game-plan.md) · [Characters](02-characters.md)

## Willowmere

A small lake in a fold of low green hills, with a handful of houses on its south shore. The ferry stopped running when the bridge was built, so nobody passes through any more; people come here on purpose or not at all. The lake is said to be "older than the hills", which is not possible, and nobody minds.

**Tone words:** warm, damp, soft, lived-in, mended, unhurried.
**Never:** ruins, danger, mystery that needs solving, anything abandoned and sad. Old things here are cared for.

**Materials** (the whole world is built from these three, so every map feels like one place):
weathered grey-brown **wood**, mossy **fieldstone**, and **reed thatch**. Cloth (awnings, washing lines, flags) is the only bright thing.

## Map

```
                       N
        ·  ·  hills  ·  ·  ·  ·  ·
      ┌───────────┐
      │ MOON POND │  (night, by the hidden path)
      └─────┬─────┘
            │ willow creek, waterfall
      ┌─────┴────────┐      ┌──────────────┐
      │ WILLOW CREEK │      │   THE DEEP   │  (by rowboat)
      │ footbridge   │      │  open water  │
      └─────┬────────┘      └──────┬───────┘
            │                      │
   ┌────────┴─────┐  ┌─────────────┴┐  ┌────────────┐
   │ REED SHALLOWS│──│  HOME DOCK   │──│ LILY COVE  │
   │ boardwalk    │  │ cabin, stall │  │ boathouse  │
   └──────────────┘  └──────────────┘  └────────────┘
                       S (shore path)
```

Each place is one screen-and-a-half living map. They join by walking off an edge with a slow fade, not a loading screen.

## The six places

### 1. Home Dock (start)

- **What is here:** Wren's cabin with a crooked chimney, a short dock with one lamp post, The Kettle & Hook stall under a striped awning, a bench, a washing line, the cabin's little stone pond.
- **Moves:** washing on the line, awning edge, smoke from the chimney, lamp glow at dusk, small waves against the posts.
- **Sound:** water under the dock, the kettle, a wind chime.
- **Fish:** Dawn Minnow, Button Bream, and two more easy ones. Always something biting, so the first catch takes under a minute.
- **Opens:** from the start.

### 2. Reed Shallows

- **What is here:** a zigzag boardwalk through tall reeds, a bird hide, stepping stones, Juno's shelf of jars.
- **Moves:** reeds bend in the wind and part around Wren; dragonflies; mist lies here in the mornings.
- **Sound:** dry reed hiss, frogs, a far-off cuckoo.
- **Fish:** Reed Perch, Teacup Loach; best in mist.
- **Opens:** from the start.

### 3. Willow Creek

- **What is here:** a stream running down to the lake under a stone-and-timber footbridge, a small waterfall, great willows whose branches trail in the water, Tobias and his easel.
- **Moves:** willow curtains, falling water and spray, leaves floating downstream. Wren can walk behind the willow branches.
- **Sound:** the loudest water in the game; the music drops lowest here.
- **Fish:** Willow Trout, Silver Dace; clear weather.
- **Opens:** after the first wish for Odalys (the bridge plank is mended).

### 4. Lily Cove

- **What is here:** a sheltered bay covered in lily pads, Bram's boathouse with an upturned hull outside, a slipway, coils of rope, the rowboat.
- **Moves:** lily pads bob as fish pass under them, flowers open by day and close at dusk, a rope swing.
- **Sound:** mallet taps from the boathouse, bees.
- **Fish:** Pudding Carp, Lily Sunfish; rain is best.
- **Opens:** from the start; the rowboat after Bram's first wish.

### 5. The Deep

- **What is here:** open water seen from the rowboat, a mossy mooring post, one tiny island with a single birch. The shore is a soft band in the distance.
- **Moves:** long slow swells, cloud shadows crossing the water, fish shadows much larger than elsewhere.
- **Sound:** almost nothing: oars, water against the hull, the music at its most spacious.
- **Fish:** Humming Catfish, Mist Pike; the big, slow ones.
- **Opens:** with the mended rowboat. Night fishing here needs Bram's boat lantern.

### 6. Moon Pond

- **What is here:** a round pool in a clearing above the creek, ringed with white stones and lantern-shaped flowers that glow. Reached by Juno's hidden path, only at night.
- **Moves:** fireflies, flowers that brighten as Wren passes, the moon's reflection breaking when the float lands.
- **Sound:** crickets, one owl, single held notes.
- **Fish:** Firefly Tetra, and on a full moon the **Lantern Koi**, the last page of the journal.
- **Opens:** after Juno's second wish.

## Time of day

| Time | Length | Light | What changes |
|---|---|---|---|
| Dawn | 2 min | pink and cream, long shadows, mist on the water | minnows and dace; Odalys opens the stall |
| Day | 5 min | clear warm light | most fish; Tobias paints; Juno in the reeds |
| Dusk | 2 min | amber, lamps come on one by one | bream; neighbours gather at the dock bench |
| Night | 3 min | ink blue, lamp pools, moon on the water | catfish, tetra; Moon Pond opens; Juno hunts fireflies |

Night is never dark enough to hide the path. The moon has phases over an eight-day cycle; the full moon is the only "event" in the game and it always comes back.

## Weather

| Weather | Chance | Look | Effect |
|---|---|---|---|
| Clear | 55% | sun glints on the water | creek fish bite best |
| Mist | 25% | soft white band over the lake, distance fades | shallows and Deep specials |
| Light rain | 20% | rings on the water, darker wood, everyone under awnings | carp; Odalys gives free tea |

No storms, no wind strong enough to matter, no cold.

## Small things that make it feel alive

- Wren leaves footprints on wet boards that dry in a few seconds.
- Ducks cross the Home Dock map twice a day in a line.
- Each lamp is lit by a neighbour walking past it at dusk, not by a switch.
- Released fish swim a little circle before leaving.
- The cabin window is lit when you come home at night.

## Interface in the world

- No minimap. Signposts at each map edge are hand-painted and legible.
- The journal is a real book Wren opens; the bait is a real tin.
- Buttons shown on screen: one for the current action (cast / reel / sit / talk), one for the journal. That is all.

## Prompts for Agent Sprite Forge

Style test first (this is step M1 of the plan):

```text
Use $generate2dmap to show me one small place in four very different manners before anything
else is made: a short wooden dock on a calm lake at dusk, a cabin with a crooked chimney, a
stall with a striped awning, one lamp post, reeds, and a small angler in a mustard cap sitting
on the dock edge with a ginger cat. Seen from above at a slant. Manners: soft gouache
storybook; watercolour and ink; two-ink riso print in teal and coral; true pixel art. Calm,
warm, peaceful; no pure black or white.
```

Then the first living map:

```text
Use $generate2dmap to make a living map from above that I can walk through in the browser, in
the manner of style.png: Home Dock on Willowmere lake, at dusk and by day, made of weathered
wood, mossy fieldstone and reed thatch. Only there one finds a tea-and-bait stall under a
striped awning, a washing line that moves in the wind, and a small stone pond beside the
cabin. Water moves, reeds part around the walker, the lamp lights the dock at night.
```

The other five places reuse the second prompt with the place, time and "only there" things from this page.
