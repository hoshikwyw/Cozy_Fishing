# COZY_fishing — Character Design

Related: [Game plan](01-game-plan.md) · [World](03-world.md)

## Shared rules

- **Proportions:** about 2.5 heads tall, big head, small hands and feet, round shapes. No sharp corners anywhere on a friendly character.
- **Faces:** dot eyes, a small mouth, round cheeks with a touch of coral. Expressions are carried by eyebrows and posture.
- **One accent each:** every character owns one colour and one object, so they read at a glance from above.
- **Everyone breathes.** Idle animations move the whole body gently, not only a scarf.
- **Map size:** roughly 48 x 64 px on screen for people (final size is fixed in the style test). Catch cards and conversations use a larger half-body portrait.

## The cast at a glance

| Character | Role | Accent colour | Signature object | Found at |
|---|---|---|---|---|
| **Wren** | the player, a newcomer angler | mustard `#E3B23C` | bamboo rod, tin tackle box | everywhere |
| **Pebble** | Wren's cat | ginger `#D98E4A` | a bell with no clapper | wherever Wren sits |
| **Odalys** | keeps the tea-and-bait stall | plum `#8E5A7A` | copper kettle | The Kettle & Hook, Home Dock |
| **Bram** | boatwright, retired ferryman | navy `#3F5873` | wooden mallet | boathouse, Lily Cove |
| **Juno** | a child who collects things in jars | leaf green `#7FA65A` | string of jars | Reed Shallows by day, Moon Pond at night |
| **Tobias** | painter who never finishes a painting | faded coral `#E08E79` | folding easel | Willow Creek bridge |
| **Old Tall** | a grey heron, the lake's best fisher | pale grey `#B9C2C4` | none; it needs none | the best fishing spot of the hour |

## Wren (player)

- **Who:** moved into the empty cabin by the lake to do less. Curious, quiet, easily delighted. Never speaks in full sentences on screen; replies are chosen by the player from two or three gentle options.
- **Look:** mustard rain cap with a soft brim, short dark bob peeking out, oversized teal cardigan `#5E9C98` over a cream shirt, rolled trousers, brown boots a size too big. Bamboo rod over one shoulder, dented tin tackle box in the other hand.
- **Silhouette test:** round cap + long diagonal rod. Readable as a black shape.
- **Animations**

| Animation | Frames (target) | Notes |
|---|---|---|
| Idle | 6 | breathing, cap brim lifts slightly, rod sways |
| Walk, 8 directions | 8 each | unhurried; there is no run |
| Cast | 8 | wind-up, soft flick, follow-through, settle |
| Wait (standing) | 6 | weight shifts foot to foot |
| Wait (sitting) | 6 | legs swing off the dock edge |
| Nibble react | 3 | small lean forward |
| Reel | 6, loop | rod bends with the fish's pull |
| Catch and show | 8 | lifts the fish, small proud wobble |
| Sit down / stand up | 4 each | |
| Pet the cat | 6 | |

- **Option:** a second look (same body, different cap colour and hair) can be offered at the start. Cheap if decided before the sprites are painted.

## Pebble (the cat)

- **Who:** came with the cabin. Follows Wren at a distance, pretends not to. Sits beside Wren during every wait. Purrs louder for rarer fish, which is the game's only "rarity meter".
- **Look:** a round ginger loaf with a white bib and one white sock, tail like a question mark, a small brass bell that makes no sound.
- **Animations:** idle loaf (breathing), walk, sit and watch the float, paw at the water, stretch, sleep curl, happy tail for a rare catch.
- **Rule:** Pebble can always be petted, and petting has no gameplay effect at all.

## Odalys

- **Who:** has run The Kettle & Hook for forty years: tea on one side of the counter, bait on the other, never mixed up yet. Knows where every fish lives but only tells you after tea. The game's gentle tutorial.
- **Look:** short and round, silver hair in a bun held by a fishing float, plum shawl, apron with too many pockets.
- **Gives:** bait, the journal, hints phrased as gossip ("the carp like it when it drizzles, same as me").
- **Wishes:** something silver for the soup; a fish that hums; any fish at all on a rainy morning, for company.

## Bram

- **Who:** rowed the ferry until the bridge was built, now mends boats nobody is in a hurry for. Slow talker, long pauses, dry jokes.
- **Look:** tall and broad, navy knitted cap, grey beard like a brush, rolled sleeves, sawdust on everything.
- **Gives:** the mended rowboat (opens the Deep), later a lantern for it (opens night fishing on open water).
- **Wishes:** three planks' worth of driftwood; the big catfish he lost in his youth, just to look at it and let it go.

## Juno

- **Who:** nine years old, collects anything that fits in a jar: beetles, fog, "a bit of Tuesday". Asks the questions an adult would not.
- **Look:** green dungarees, wild curly hair, a string of jars across the chest that clink softly, bare feet or wellies depending on weather.
- **Gives:** fireflies for night lures, the secret path to Moon Pond.
- **Wishes:** the smallest fish in the lake; a fish that glows; to be shown how to cast.

## Tobias

- **Who:** paints the same view from the bridge every day and wipes it off every evening because the light was better in his head. Gentle, distracted, kind.
- **Look:** thin, coral scarf, round glasses, paint on his sleeves, a straw boater with a brush tucked in the band.
- **Gives:** paintings for the cabin wall, one per journal chapter completed, each a view of a place at a time of day.
- **Wishes:** a fish in exactly the colour he is missing (changes with the hour).

## Old Tall (the heron)

- **Who:** not a pet, not a rival, more of a colleague. Stands wherever the fishing is best right now, so watching it is a living hint system. Leaves if you walk too close, returns when you sit.
- **Look:** tall, pale grey, one long head plume, yellow eye. Very still, then very fast.
- **Animations:** stand (breathing, slow blink), stalk, strike, swallow, take off, land.

## Fish as characters

Fish are painted as catch-card portraits (about 256 px wide) plus a small shadow shape for under the water. Each gets a name, one line of flavour, and a personality in how it pulls.

| Fish | Where | When | Pull | Flavour |
|---|---|---|---|---|
| Dawn Minnow | Home Dock | dawn | quick little tugs | "Always first up. Tells everyone." |
| Reed Perch | Reed Shallows | day | steady | "Stripes for hiding, not for showing off." |
| Pudding Carp | Lily Cove | rain | slow, heavy | "Has never once hurried." |
| Willow Trout | Willow Creek | day, clear | darting | "Lives where the water talks." |
| Button Bream | Home Dock | dusk | gentle | "Round as a coat button and about as bothered." |
| Teacup Loach | Reed Shallows | mist | wriggly | "Fits in one. Do not try." |
| Lily Sunfish | Lily Cove | day | lazy circles | "Naps under the pads until lunch." |
| Humming Catfish | the Deep | night | long slow waves | "You feel it in the rod before you hear it." |
| Silver Dace | Willow Creek | dawn | fast, light | "A handful of spilled coins." |
| Mist Pike | the Deep | mist | one strong run | "Arrives with the fog and leaves with it." |
| Firefly Tetra | Moon Pond | night | tiny flickers | "Glows a little. Embarrassed about it." |
| **Lantern Koi** | Moon Pond | full moon | slow and dignified | "Older than the dock. Lets you win." |

Twenty-four in total for version 1; the other twelve follow the same pattern (two per place).

## Prompts for Agent Sprite Forge

To be run after the style is chosen. `style.png` is the approved style-test picture.

```text
Use $generate2dsprite to make a master still of Wren for a cozy top-down fishing game, seen
from above at a slant, in the manner of style.png: a small round angler about 2.5 heads tall,
mustard rain cap with a soft brim, short dark bob, oversized teal cardigan, rolled trousers,
big brown boots, bamboo rod over one shoulder, dented tin tackle box. Calm, friendly, dot eyes.
Show me three takes.
```

```text
Use $generate2dsprite on the approved wren.png: standing and breathing, and walking in eight
directions, unhurried. Then a cast designed from key drawings, no video clip: wind-up with the
rod behind the shoulder, a soft flick forward, follow-through, and back to standing. Show me
the key drawings before you go on.
```

```text
Use $generate2dsprite to make Pebble in the manner of style.png, same view and scale as
wren.png: a round ginger cat with a white bib and one white sock, question-mark tail, small
brass bell. Idle loaf that breathes, walk, sit and watch, sleep curl.
```

```text
Use $generate2dsprite to make catch-card portraits in the manner of style.png, side view,
facing left, plain background: Dawn Minnow, Reed Perch, Pudding Carp, Willow Trout, Button
Bream, Teacup Loach. Friendly and slightly round, not realistic.
```
