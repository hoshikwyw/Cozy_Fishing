# COZY_fishing — Prompts for ChatGPT

Decisions taken: **gouache storybook** style, **Wren** as the one fixed player character.
Related: [Game plan](01-game-plan.md) · [Characters](02-characters.md) · [World](03-world.md)

## How to use this page

1. Do everything in **one ChatGPT conversation**, in the order below. Later prompts say "same style as the first picture", which only works in the same chat.
2. Prompt 1 sets the look of the whole game. Regenerate it until you love it before going on.
3. If ChatGPT drifts from the style, attach `style.png` (and `wren.png` for Wren's sheets) again and say "match this exactly".
4. Save each picture under the file name given, in `assets/raw/`. I cut the sheets into frames and clean the backgrounds afterwards.
5. If a transparent background comes out wrong, ask for "a flat plain magenta #FF00FF background, no shadow on the background" instead. I can remove that cleanly.

**Style block.** Every prompt ends with this. It is written out in full in prompt 1; after that, `[STYLE]` means paste it again.

```text
Style: soft gouache storybook illustration, opaque matte paint with visible gentle brush
texture, no hard black outlines, rounded friendly shapes, warm cream paper tone. Muted palette:
soft teal #7FB8B0, slate blue #4F7C8A, sage green #A9C08F, warm ochre #C9A66B, driftwood brown
#8A6A52, cream #F5EBD8, with small accents of mustard #E3B23C and faded coral #E08E79. No pure
black, no pure white, no saturated red. Calm, warm, peaceful mood. No text, no letters, no
watermark, no border.
```

---

## 1. Style anchor → `style.png`

Size: landscape (1536 x 1024).

```text
Paint a game scene seen from above at a slant (three-quarter top-down view, like a cozy
adventure game map). A short weathered wooden dock reaches into a calm lake at dusk. On the
shore: a small cabin with a reed-thatched roof and a crooked stone chimney with a thin line of
smoke, a tea stall under a striped cream-and-coral awning, one wooden lamp post glowing warm,
a washing line, tall reeds at the water's edge, mossy fieldstones. A small round angler in a
mustard rain cap and oversized teal cardigan sits on the end of the dock with a bamboo fishing
rod, legs hanging over the edge, a round ginger cat sitting beside them. A red-and-white float
rests on the water with soft ripples around it.

Style: soft gouache storybook illustration, opaque matte paint with visible gentle brush
texture, no hard black outlines, rounded friendly shapes, warm cream paper tone. Muted palette:
soft teal #7FB8B0, slate blue #4F7C8A, sage green #A9C08F, warm ochre #C9A66B, driftwood brown
#8A6A52, cream #F5EBD8, with small accents of mustard #E3B23C and faded coral #E08E79. No pure
black, no pure white, no saturated red. Calm, warm, peaceful mood. No text, no letters, no
watermark, no border.
```

## 2. Wren, character sheet → `wren.png`

Size: landscape. This is the reference for every Wren picture after it.

```text
Same style as the first picture. Character reference sheet of the angler, named Wren, on a
transparent background. Show the same character four times in a row, full body, standing,
evenly spaced, same size: facing the viewer, facing right, facing away, and three-quarter
front. Seen from slightly above, as in the first picture.

Wren: small and round, about 2.5 heads tall, big head, tiny hands and feet. Mustard rain cap
with a soft brim, short dark bob of hair showing under it, oversized teal cardigan over a cream
shirt, rolled-up brown trousers, brown boots a size too big. Bamboo fishing rod resting over
the right shoulder, a small dented tin tackle box in the left hand. Dot eyes, small smile,
round cheeks with a touch of coral. Calm and friendly.

[STYLE]
```

## 3. Wren walking → `wren-walk.png`

Size: square (1024 x 1024). Attach `wren.png`. I mirror the right-facing row to get left.

```text
Using the attached character exactly (same proportions, colours and clothes), make a sprite
sheet on a transparent background: a strict grid of 4 columns and 3 rows, 12 equal cells, one
pose per cell, the character the same size and centred in every cell, feet on the same line in
each row, nothing overlapping between cells.

Row 1: walking towards the viewer, 4 frames of a slow relaxed walk cycle.
Row 2: walking to the right, 4 frames of the same walk cycle.
Row 3: walking away from the viewer, 4 frames of the same walk cycle.

The rod stays over the shoulder and the tackle box in the hand. Seen from slightly above.

[STYLE]
```

## 4. Wren fishing → `wren-fish.png`

Size: square. Attach `wren.png`.

```text
Using the attached character exactly, make a sprite sheet on a transparent background: a
strict grid of 4 columns and 3 rows, 12 equal cells, one pose per cell, the character the same
size and centred in every cell, facing right in all of them, seen from slightly above.

Row 1, casting: (1) standing, rod held in both hands; (2) rod drawn back over the shoulder;
(3) rod flicked forward, arms extended; (4) rod held out level, settled.
Row 2, waiting and reeling: (1) standing relaxed holding the rod out; (2) same pose, weight on
the other foot; (3) leaning back, rod bent in a curve, reeling; (4) leaning back further, rod
bent more.
Row 3, sitting and catching: (1) sitting on the ground, legs forward, rod held out; (2) the
same sitting pose, legs swung slightly; (3) standing, rod lifted high; (4) standing proudly,
holding up a small fish in one hand, happy face.

Do not draw the fishing line or any water. The tackle box is on the ground in rows 1 to 3.

[STYLE]
```

## 5. Pebble the cat → `pebble.png`

Size: square. Attach `style.png`.

```text
Same style and same viewing angle as the first picture. Sprite sheet on a transparent
background: a strict grid of 4 columns and 2 rows, 8 equal cells, one pose per cell, the cat
the same size and centred in every cell.

The cat, Pebble: a very round ginger cat with a white bib and one white front sock, tail curled
like a question mark, a tiny brass bell on a thin collar.

Row 1: (1) sitting like a loaf, eyes half closed; (2) the same loaf, slightly taller as if
breathing in; (3) sitting upright, watching something with interest; (4) reaching one paw
forward.
Row 2: (1) and (2) walking to the right, two steps of a walk; (3) curled up asleep; (4)
sitting with tail up and eyes wide, delighted.

[STYLE]
```

## 6. The neighbours → `neighbours.png`

Size: landscape. Attach `style.png` and `wren.png` so the scale matches.

```text
Same style, same proportions (about 2.5 heads tall) and same viewing angle as the attached
character. Four different characters standing in a row on a transparent background, full body,
facing the viewer, evenly spaced, the same scale as each other.

1. Odalys, an elderly tea-stall keeper: short and round, silver hair in a bun held by a small
fishing float, plum shawl, apron with many pockets, holding a copper kettle.
2. Bram, an old boatwright: tall and broad, navy knitted cap, bushy grey beard, rolled
sleeves, holding a wooden mallet.
3. Juno, a nine-year-old child: green dungarees, wild curly hair, yellow wellies, a string of
small glass jars across the chest.
4. Tobias, a gentle painter: thin, round glasses, faded coral scarf, straw boater with a
paintbrush in the band, paint on his sleeves, a folded easel under one arm.

Dot eyes, kind faces, round cheeks.

[STYLE]
```

## 7. Old Tall the heron → `heron.png`

Size: landscape.

```text
Same style and viewing angle as the first picture. Sprite sheet on a transparent background:
4 equal cells in one row, one pose per cell, the same grey heron at the same size in each,
facing right. Pale grey feathers, one long dark head plume, yellow eye, long legs.

(1) standing tall and still; (2) neck lowered, stalking; (3) head struck down and forward,
beak low; (4) wings spread, taking off.

[STYLE]
```

## 8. Fish cards → `fish-1.png`, `fish-2.png`

Size: landscape. Two pictures, six fish each.

```text
Same style as the first picture. Six different fish on a transparent background, in a strict
grid of 3 columns and 2 rows, one fish per cell, each seen from the side and facing left,
centred, friendly and slightly round rather than realistic, with a dot eye.

1. Dawn Minnow: tiny, slim, silver with a pink blush along the back.
2. Reed Perch: olive green with dark vertical stripes and coral fins.
3. Pudding Carp: very plump, golden brown, big scales, sleepy expression.
4. Willow Trout: slender, sage green back, cream belly, small coral spots.
5. Button Bream: almost circular, flat, pewter grey with a mustard eye ring.
6. Teacup Loach: small and long like a noodle, sandy with brown speckles, tiny whiskers.

[STYLE]
```

```text
Same style and same layout as the last picture: six fish on a transparent background, grid of
3 columns and 2 rows, side view, facing left.

1. Lily Sunfish: round, teal and mustard, a fin shaped like a petal.
2. Humming Catfish: large, slate blue, broad flat head, long whiskers, contented smile.
3. Silver Dace: slim and bright silver with a pale blue stripe.
4. Mist Pike: long, pale grey-green fading almost to white at the tail.
5. Firefly Tetra: tiny, deep ink blue with one softly glowing mustard spot.
6. Lantern Koi: large and elegant, cream with faded coral and mustard patches, long flowing
fins, a soft warm glow around it.

[STYLE]
```

## 9. Home Dock map → `home-dock-day.png`

Size: landscape. Attach `style.png`. No people or animals: they are added by the game.

```text
Same style and same slanted top-down viewing angle as the attached picture. A game map
background with no characters and no animals in it. The lower two thirds is the grassy lake
shore with a winding dirt path; the upper third is calm open lake water. Clear soft daylight,
no strong shadows.

On the shore, well separated from each other with open walkable grass between them: a small
cabin with a reed-thatched roof and a crooked stone chimney (left), a tea stall under a
striped cream-and-coral awning (centre right), a wooden bench, a washing line with cloth on
it, a small round stone pond beside the cabin, one wooden lamp post near the dock. A short
weathered wooden dock runs from the middle of the shore straight up into the lake. Tall reeds
along parts of the water's edge, mossy fieldstones, a few wildflowers. The path leaves the
picture at the left edge and the right edge.

Even, flat lighting so the same picture can be tinted for dusk and night later.

[STYLE]
```

## 10. Props that Wren walks behind → `props-home.png`

Size: landscape. Attach `home-dock-day.png`.

```text
Same style and viewing angle as the attached map. The following objects from that map, each
painted separately on a transparent background, evenly spaced in a row, not touching, with no
ground and no shadow under them: the cabin with the crooked chimney; the tea stall with its
striped awning; the wooden lamp post; a clump of tall reeds; a willow tree with long hanging
branches.

[STYLE]
```

## 11. Small things → `items.png`

Size: square.

```text
Same style as the first picture. Sixteen small game items on a transparent background in a
strict grid of 4 columns and 4 rows, one item per cell, centred, each seen from the front:

a red-and-white fishing float; a bamboo fishing rod; a dented tin tackle box; a tin of worms;
a ball of bread bait; a glass jar with a firefly glowing inside; a small brass boat lantern; a
copper kettle; a steaming cup of tea; a closed leather journal with a fish stamped on the
cover; a wooden oar; a piece of driftwood; a white lily flower; a framed small painting of a
lake; a ginger cat's brass bell; a folded hand-drawn map.

[STYLE]
```

---

## Checklist

| # | File | Got it |
|---|---|---|
| 1 | `style.png` | ☐ |
| 2 | `wren.png` | ☐ |
| 3 | `wren-walk.png` | ☐ |
| 4 | `wren-fish.png` | ☐ |
| 5 | `pebble.png` | ☐ |
| 6 | `neighbours.png` | ☐ |
| 7 | `heron.png` | ☐ |
| 8 | `fish-1.png`, `fish-2.png` | ☐ |
| 9 | `home-dock-day.png` | ☐ |
| 10 | `props-home.png` | ☐ |
| 11 | `items.png` | ☐ |

Numbers 1 to 4 and 9 are enough for a first playable dock. The other five places get their map prompts once Home Dock works.

---

# Reed Shallows

Same ChatGPT conversation if possible. Attach `home-dock-day.jpeg` to both map prompts so the paint, the angle and the scale match. Reed Shallows lies west of Home Dock, so its path comes in on the right.

## 12. Reed Shallows map → `reed-shallows-day.png`

Size: landscape, the same size as the Home Dock map. No people or animals.

```text
Same style, same slanted top-down viewing angle and same scale as the attached map. This is
the next place along the same lake shore, to the west. A game map background with no
characters and no animals in it. Clear soft daylight, even flat lighting, no strong shadows.

The upper half is shallow lake water crowded with tall reeds and cattails, with open pools of
calm water between them. The lower half is grassy shore.

A wide, flat wooden boardwalk of weathered planks starts on the grass in the middle of the
shore and zigzags out through the reeds into the water in three straight sections, ending in a
square wooden platform over an open pool. The boardwalk is clearly visible along its whole
length, wide enough to walk on, with no railing and nothing covering it.

On the shore, well separated with open walkable grass between them: a small wooden bird hide
with a reed-thatched roof and a long narrow window (left); a low wooden shelf holding a row of
glass jars (right of centre); a few mossy fieldstones; wildflowers. A row of five flat stepping
stones leads from the right side of the shore out to a tiny grassy islet with one cattail
clump.

A winding dirt path crosses the lower part of the shore from the right edge to the left edge
of the picture, entering the right edge about three quarters of the way down.

[STYLE]
```

## 13. Reed Shallows props → `props-reeds.png`

Size: landscape. Attach `reed-shallows-day.png`. These are drawn over the angler when she walks behind them.

```text
Same style and viewing angle as the attached map. The following objects, each painted
separately on a transparent background, evenly spaced in a row, not touching, with no ground,
no water and no shadow under them: a tall clump of reeds and cattails; a second, wider and
shorter clump of reeds; the wooden bird hide with its reed-thatched roof; the low wooden shelf
with a row of glass jars.

[STYLE]
```

## 14. Two new fish → `fish-3.png`

Size: landscape. Optional: the Shallows already has Reed Perch and Teacup Loach.

```text
Same style and same layout as the earlier fish pictures: fish on a transparent background,
side view, facing left, friendly and slightly round rather than realistic, with a dot eye.
Two fish side by side, well separated, the same size on the page as the earlier ones.

1. Bulrush Tench: stout and smooth, deep olive green with a soft golden belly, small red-brown
eye, rounded fins.
2. Dragonfly Darter: very small and slender, pale sand colour with a shimmering teal stripe
and almost transparent fins.

[STYLE]
```

| # | File | Got it |
|---|---|---|
| 12 | `reed-shallows-day.png` | ☐ |
| 13 | `props-reeds.png` | ☐ |
| 14 | `fish-3.png` (optional) | ☐ |

---

# Willow Creek

Attach `reed-shallows-day.jpeg` to the map prompt so the paint, the angle and the scale match. The path from Reed Shallows comes in on the right.

## 15. Willow Creek map → `willow-creek-day.png`

Size: landscape, the same size as the other maps. No people or animals.

```text
Same style, same slanted top-down viewing angle and same scale as the attached map. This is
the next place along the same path: a creek that runs down to the lake. A game map background
with no characters and no animals in it. Clear soft daylight, even flat lighting, no strong
shadows.

At the top, left of centre, a small waterfall drops over mossy fieldstone rocks into a round,
calm pool of clear water about a quarter of the picture wide. From the pool a creek a little
wider than the footbridge is long flows down through the middle of the picture and leaves at
the bottom edge, left of centre. The water is open and clearly visible along its whole length.

A sturdy footbridge of mossy fieldstone piers and weathered timber planks crosses the creek in
the middle of the picture, running left to right. It is wide and flat, with low rails only at
the sides, and nothing covers its deck.

A winding dirt path enters at the right edge about three quarters of the way down, leads to
the bridge, crosses it, and continues to the left edge of the picture. A short side path leads
from the bridge up along the right bank to a flat, open grassy ledge beside the pool, with two
flat fieldstones at the water's edge.

Two large weeping willow trees stand on the banks, one on the far left and one on the far
right, their long branches trailing towards the water. Their canopies do not cover the path,
the bridge or the ledge by the pool. Elsewhere: mossy fieldstones, ferns, reeds at the water's
edge, wildflowers, open walkable grass on both banks.

[STYLE]
```

## 16. Willow Creek props → `props-creek.png`

Size: landscape. Attach `willow-creek-day.png`.

```text
Same style and viewing angle as the attached map. The following objects, each painted
separately on a transparent background, evenly spaced in a row, not touching, with no ground,
no water and no shadow under them: a large weeping willow tree with long hanging branches; a
single long curtain of hanging willow branches without a trunk; a wooden painter's easel
holding a small unfinished canvas of a lake; a clump of ferns.

[STYLE]
```

## 17. Two new fish → `fish-4.png`

Size: landscape. Optional: the creek already has Willow Trout and Silver Dace.

```text
Same style and same layout as the last fish picture: two fish side by side on a transparent
background, well separated, side view, facing left, friendly and slightly round rather than
realistic, with a dot eye.

1. Bridge Barbel: long and sturdy, warm bronze with a cream belly, four short whiskers,
reddish fins.
2. Waterfall Grayling: slim and silvery lilac-grey with a very tall, sail-like back fin
spotted in faded coral and teal.

[STYLE]
```

| # | File | Got it |
|---|---|---|
| 15 | `willow-creek-day.png` | ☐ |
| 16 | `props-creek.png` | ☐ |
| 17 | `fish-4.png` (optional) | ☐ |

---

# Lily Cove

Attach `home-dock-day.jpeg` to the map prompt. Lily Cove lies east of Home Dock, so its path comes in on the left.

## 18. Lily Cove map → `lily-cove-day.png`

Size: landscape, the same size as the other maps. No people or animals, and no boat on the water.

```text
Same style, same slanted top-down viewing angle and same scale as the attached map. This is
the next place along the same lake shore, to the east: a small sheltered bay. A game map
background with no characters and no animals in it, and no boat on the water. Clear soft
daylight, even flat lighting, no strong shadows.

The upper half is the calm water of the bay, scattered with many green lily pads and a few
white and pale pink water lilies, with clear open water between the groups of pads. Reeds grow
at the far left and far right edges of the water. The lower half is grassy shore.

On the right of the shore stands a wooden boathouse of weathered planks with a reed-thatched
roof and wide open double doors facing the water. From its doors a wide, gently sloping wooden
slipway of planks runs straight down into the water. Beside the boathouse, on the grass: an
upturned wooden rowing boat hull resting on two trestles, a coil of thick rope, a few planks
and a small workbench.

In the middle of the shore a short, low, flat wooden jetty of weathered planks reaches out
into the bay among the lily pads. It is wide enough to walk on, has no railing, and nothing
covers it. One mooring post stands in the water at its far end.

A winding dirt path enters at the left edge about halfway down the picture and leads across
the shore to the jetty and on to the boathouse, where it ends. Elsewhere: mossy fieldstones,
wildflowers, open walkable grass.

[STYLE]
```

## 19. Lily Cove props → `props-cove.png`

Size: landscape. Attach `lily-cove-day.png`.

```text
Same style and viewing angle as the attached map. The following objects, each painted
separately on a transparent background, evenly spaced in a row, not touching, with no ground,
no water and no shadow under them: a small empty wooden rowing boat seen from above at a
slant, afloat, with two oars resting inside it; a group of three green lily pads with one open
white water lily; a group of two green lily pads with one closed pale pink lily bud; a coil of
thick rope.

[STYLE]
```

## 20. Two new fish → `fish-5.png`

Size: landscape. Optional: the cove already has Pudding Carp and Lily Sunfish.

```text
Same style and same layout as the last fish picture: two fish side by side on a transparent
background, well separated, side view, facing left, friendly and slightly round rather than
realistic, with a dot eye.

1. Petal Rudd: deep-bodied and pale gold, with soft rose-pink fins and large shining scales.
2. Boathouse Eel: long and slender in one gentle S-shaped curve, olive brown with a cream
belly, a small contented smile, a low fin running along its back.

[STYLE]
```

| # | File | Got it |
|---|---|---|
| 18 | `lily-cove-day.png` | ☐ |
| 19 | `props-cove.png` | ☐ |
| 20 | `fish-5.png` (optional) | ☐ |
