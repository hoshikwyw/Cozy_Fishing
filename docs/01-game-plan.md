# COZY_fishing — Game Plan

Working title: **COZY_fishing** (shown in game as "Cozy Fishing").
Related: [Characters](02-characters.md) · [World](03-world.md)

## 1. The game in one breath

You live in a small cabin on a quiet lake. You walk to the water, cast a line, and wait.
Fish come when they come. Neighbours wave. The light changes. Nothing can go wrong.

- **Genre:** cozy fishing and collecting, single player
- **View:** from above at a slant (a "living map": grass, water, trees and lamps move)
- **Platform:** browser, one HTML page; keyboard, mouse and touch
- **Session:** 5 to 20 minutes, stop any time, the game saves by itself
- **Feeling:** calm, warm, unhurried, a little sleepy

## 2. Design pillars

Every feature is checked against these four. If it breaks one, it is cut.

| Pillar | What it means in practice |
|---|---|
| **Nothing can be lost** | No fail screen, no energy bar, no hunger, no debt, no timers. A fish that slips away comes back later. |
| **Waiting is the play** | The wait between cast and bite is the best part: ripples, dragonflies, music thinning out. It is never skipped by a mini-game. |
| **The world breathes** | Wind in the reeds, light on the water, lamps at night. Standing still must be pleasant to look at. |
| **Small and finished** | One lake, six places, about 24 fish, five neighbours. Done well, not big. |

## 3. Core loop

```
walk to a spot → choose bait → cast → wait and watch → nibble → gentle reel
      ↑                                                              ↓
  the day drifts on  ←  keep / gift / release  ←  journal page  ←  catch card
```

### Fishing, step by step

1. **Cast.** Hold to aim a soft arc, release to cast. No power meter to fail; any cast lands somewhere fine.
2. **Wait.** The float sits on the water. Music drops to one or two instruments. Shadows of fish drift under the surface, so a patient player can read what is nearby.
3. **Nibble.** The float dips twice, a soft wooden "tock". There is a wide window to answer; missing it only means the fish nibbles again.
4. **Reel.** Hold to reel, let go to rest. A fish pulls in slow waves; keep the line in a broad comfortable band. If it leaves the band the fish simply swims off with a little splash. The line never snaps and bait is never lost.
5. **Catch card.** The fish is shown large with its name, length and one line of flavour text. Then: **keep**, **gift** or **release**.

Difficulty comes only from knowing *where, when and with what* a fish lives, never from reflexes.

### What the player works toward

- **The journal:** a hand-drawn book with one page per fish, filled in as they are caught (place, time of day, weather, best length).
- **Neighbours:** each has a few small wishes ("a fish that glows, for my window"). Wishes open short conversations and gifts, never chores with deadlines.
- **Places:** the rowboat and the footbridge get mended, opening the Deep and Moon Pond.
- **The cabin:** caught fish, gifts and found things decorate the cabin and its little pond.

There is no money in v1. Things are given, swapped and mended.

## 4. Time, weather and sitting

- A day lasts about **12 real minutes**: dawn, day, dusk, night. It never forces sleep.
- **Weather:** clear, mist, light rain. Each changes which fish come and how the place sounds.
- **Sit anywhere.** Benches, the dock edge and the boat have a "sit" action: the camera pulls back slowly, the UI fades, and the world just runs. This is a feature, not an idle state.

## 5. Sound and music

The brief: calm, relaxing, peaceful. Sound carries more of that than anything else.

**Music direction**

- 60 to 72 bpm, or no pulse at all. No drums. No sudden entries.
- Instruments: felt piano, nylon guitar, soft electric piano, kalimba, a low warm pad, sometimes a clarinet.
- Major pentatonic and Lydian colours; phrases that end open so loops do not feel like loops.
- Four pieces, one per time of day, crossfading over 20 to 30 seconds:

| Time | Piece | Character |
|---|---|---|
| Dawn | *First Light on the Water* | solo felt piano, lots of space |
| Day | *Willowmere* | guitar and kalimba, the main theme |
| Dusk | *Lamps Along the Shore* | electric piano, slower version of the theme |
| Night | *Moon Pond* | pad and single notes, almost ambient |

- **The music listens to the player.** Walking: full arrangement. Line in the water: only one or two instruments. Catch: a short rising phrase in the key of the current piece, never a fanfare.

**Ambience** (always on, layered under the music): lapping water, wind in reeds, birds by day, crickets and frogs at night, rain on the dock, the kettle near the tea stall.

**Sound effects:** soft and wooden. Line whirr, float "plop", reel clicks, journal page turn, cat purr. Nothing sharp, nothing above the music.

**How we get it:** version 1 uses music and ambience generated in the browser with Web Audio (no files, no licences, endless and never repeating exactly). Recorded pieces can replace it later without changing the game.

## 6. Art direction

Agent Sprite Forge (ASF) has no look of its own, so the first step is a **style test**: one small scene (the home dock, the angler, the cat) painted in four manners, and you choose one.

| Manner | Looks like | Note |
|---|---|---|
| **Gouache storybook** (recommended) | soft opaque paint, no hard outlines, warm paper | best fit for "peaceful"; water and light look lovely |
| Watercolour and ink | thin washes, brown pen line | airy, a little more fragile at small sizes |
| Two-ink riso print | teal and coral, grain, flat shapes | very stylish, less soft |
| Cozy pixel art | true 1x pixels, limited palette | cheapest to animate, nostalgic |

**Palette (starting point, to be tuned in the style test)**

| Role | Colour | Hex |
|---|---|---|
| Lake, day | soft teal | `#7FB8B0` |
| Lake, deep | slate blue | `#4F7C8A` |
| Grass | sage | `#A9C08F` |
| Reeds, wood | warm ochre | `#C9A66B` |
| Cabin, dock | driftwood brown | `#8A6A52` |
| Sky, paper | cream | `#F5EBD8` |
| Accent (angler's cap, lamps) | mustard | `#E3B23C` |
| Accent 2 (float, flowers) | faded coral | `#E08E79` |
| Night | ink blue | `#27364A` |

Rule: no pure black, no pure white, no saturated red. Night is blue and lamp-lit, never dark.

## 7. How Agent Sprite Forge fits

What I found in the repo ([0x0funky/agent-sprite-forge](https://github.com/0x0funky/agent-sprite-forge), MIT):

- It is a set of agent skills and Python tools: `generate2dsprite` (characters, props, icons), `video2dsprite` (moves from clips), `generate2dmap` (maps and playable pages), `codeart2d` (art drawn by code, a last resort).
- Its **"living map seen from above"** is exactly our format: wind in grass and trees, moving water, lamps at night, walking behind things, all in one HTML page.
- It exports PNG sheets with timing, plus Tiled, LDtk and Godot 4 if we ever leave the browser.

**One real constraint:** Claude Code can *direct* ASF but cannot *paint*. It needs an image model beside it. On this computer none is installed yet (no Codex, Grok or Antigravity CLI; no ffmpeg, no Blender). Options:

| Option | Needs | Result |
|---|---|---|
| **A. Codex CLI as painter** (recommended) | a ChatGPT subscription, signed in to the Codex CLI | painted art in the chosen manner; stills, pixel moves, eight directions, maps |
| B. Grok or Antigravity CLI | that subscription | also works; Grok adds video-based moves (needs ffmpeg) |
| C. An image API key | pay per picture | same quality, metered |
| D. Code-drawn art only | nothing | flat vector or pixel art, honest but not painterly; good for a prototype |

Blender is only for HD-2D battles and side-scrollers, so we do not need it. ffmpeg is only needed if we animate from video clips.

## 8. Build plan

| Step | What gets made | Done when |
|---|---|---|
| **M0 Setup** | git repo, ASF plugin installed, painter signed in, Python packages | `route_media.py` names an image route |
| **M1 Style test** | home dock scene in four manners | you pick one |
| **M2 Cast of two** | the angler (idle, walk in 8 directions, cast, reel, sit) and the cat | they walk on a plain ground without sliding feet |
| **M3 Home Dock** | first living map: cabin, dock, reeds, water, wind, collision | you can walk around it in the browser |
| **M4 Fishing** | cast, wait, nibble, reel, catch card; six fish | one full catch feels good with sound off |
| **M5 Sound** | generated music for four times of day, ambience, effects | sitting on the dock for five minutes is pleasant |
| **M6 Journal and day** | journal book, day cycle, weather, saving | a second session continues the first |
| **M7 Neighbours** | five neighbours, wishes, gifts | every neighbour has one finished wish |
| **M8 The rest of the lake** | Reed Shallows, Willow Creek, Lily Cove, the Deep, Moon Pond; all 24 fish | journal can be completed |
| **M9 Polish** | title screen, options (volume, text size, reduced motion), touch controls | a stranger can play without help |

M1 to M4 are the "vertical slice": if casting off the home dock at dusk already feels peaceful, the rest is filling in.

## 9. Not in version 1

Money and shops, crafting trees, farming, combat, multiplayer, seasons, daily login rewards, anything with a countdown.

## 10. Decisions needed from you

1. **Painter:** which of A to D in section 7.
2. **Style:** choose after the M1 style test (my pick: gouache storybook).
3. **Angler:** one fixed character (Wren, see [Characters](02-characters.md)) or a choice of two looks at the start.
