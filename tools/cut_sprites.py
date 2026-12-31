"""Cut the ChatGPT sheets in assets/raw into game-ready sheets in assets/game.

Each picture is split into its figures by connected alpha regions, the figures are
sorted into the grid, and every frame is placed in an equal cell with the feet on a
common point. Writes assets/game/<name>.png and assets/game/atlas.js.

Run from the project root:  python tools/cut_sprites.py
"""
import json
import os

import numpy as np
from PIL import Image
from scipy import ndimage

RAW = "assets/raw"
OUT = "assets/game"
PAD = 4

# name: (file, cols, rows, output scale, keep only the largest figure per cell, anchor)
SHEETS = {
    "wrenWalk": ("wren-walk.png", 4, 3, 0.6, False, "feet"),
    "wrenFish": ("wren-fish.png", 4, 3, 0.6, True, "feet"),
    "pebble": ("pebble.png", 4, 2, 0.5, False, "feet"),
    "fish1": ("fish-1.png", 3, 2, 0.6, False, "centre"),
    "fish2": ("fish-2.png", 3, 2, 0.6, False, "centre"),
    "neighbours": ("neighbours.png", 4, 1, 0.5, False, "feet"),
    "heron": ("heron.png", 4, 1, 0.4, False, "feet"),
    "items": ("items.png", 4, 4, 0.4, True, "centre", 130),
    "fish3": ("fish-3.png", 2, 1, 0.35, False, "centre"),
    "reedProps": ("props-reeds.png", 4, 1, 0.5, False, "feet"),
    "fish4": ("fish-4.png", 2, 1, 0.35, False, "centre"),
    "creekProps": ("props-creek.png", 4, 1, 0.5, False, "feet"),
}

# name in the game: picture of the whole place
MAPS = {
    "map": ("home-dock-day.jpeg", "home-dock.jpg"),
    "reedsMap": ("reed-shallows-day.jpeg", "reed-shallows.jpg"),
    "creekMap": ("willow-creek-day.jpeg", "willow-creek.jpg"),
}


def cut(name, file, cols, rows, scale, largest_only, anchor, min_alpha=40):
    im = Image.open(os.path.join(RAW, file)).convert("RGBA")
    arr = np.array(im)
    alpha = arr[..., 3]
    solid = alpha > min_alpha
    labels, n = ndimage.label(solid)
    h, w = alpha.shape
    cw, ch = w / cols, h / rows
    cells = {}
    areas = ndimage.sum(solid, labels, range(1, n + 1))
    coms = ndimage.center_of_mass(solid, labels, range(1, n + 1))
    for i in range(n):
        if areas[i] < 150:
            continue
        cy, cx = coms[i]
        key = (min(rows - 1, int(cy // ch)), min(cols - 1, int(cx // cw)))
        cells.setdefault(key, []).append((areas[i], i + 1))

    frames = []
    for r in range(rows):
        for c in range(cols):
            parts = sorted(cells.get((r, c), []), reverse=True)
            if not parts:
                raise SystemExit(f"{name}: nothing found in row {r + 1}, column {c + 1}")
            if largest_only:
                parts = parts[:1]
            mask = np.isin(labels, [p[1] for p in parts])
            ys, xs = np.nonzero(mask)
            x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
            sub = arr[y0:y1, x0:x1].copy()
            sub[..., 3] = np.where(mask[y0:y1, x0:x1], sub[..., 3], 0)
            if anchor == "feet":
                # feet = the lowest sixth of the main figure
                main = labels[y0:y1, x0:x1] == parts[0][1]
                my = np.nonzero(main.any(axis=1))[0]
                lo = my.max() - max(4, int((my.max() - my.min()) * 0.16))
                fx = np.nonzero(main[lo:my.max() + 1].any(axis=0))[0]
                ax = (fx.min() + fx.max()) / 2
                ay = my.max() + 1
            else:
                ax, ay = (x1 - x0) / 2, (y1 - y0) / 2
            frames.append((Image.fromarray(sub), ax, ay))

    left = max(f[1] for f in frames)
    right = max(f[0].width - f[1] for f in frames)
    up = max(f[2] for f in frames)
    down = max(f[0].height - f[2] for f in frames)
    cell_w = int((left + right) * scale) + PAD * 2
    cell_h = int((up + down) * scale) + PAD * 2
    ax_out, ay_out = int(left * scale) + PAD, int(up * scale) + PAD
    sheet = Image.new("RGBA", (cell_w * cols, cell_h * rows), (0, 0, 0, 0))
    for i, (frame, ax, ay) in enumerate(frames):
        small = frame.resize(
            (max(1, round(frame.width * scale)), max(1, round(frame.height * scale))),
            Image.LANCZOS,
        )
        ox = (i % cols) * cell_w + ax_out - round(ax * scale)
        oy = (i // cols) * cell_h + ay_out - round(ay * scale)
        sheet.alpha_composite(small, (ox, oy))
    sheet.save(os.path.join(OUT, name + ".png"))
    ref = frames[0][0].height * scale
    return {
        "src": f"{OUT}/{name}.png", "cols": cols, "rows": rows,
        "cw": cell_w, "ch": cell_h, "ax": ax_out, "ay": ay_out,
        "ref": round(ref, 1),
        "sizes": [[round(f[0].width * scale), round(f[0].height * scale)] for f in frames],
    }


# Things on a map the angler can step behind. For each: a loose outline (tight along the
# bottom, where it meets the ground), and how far behind its top edge she may tuck herself.
# The exact shape is found by colour: whatever inside the outline is not grass or water.
OCCLUDERS = {
    "map": {
        "cabin": dict(lift=60, water=True, poly=[(72, 418), (150, 252), (250, 258), (352, 318), (428, 428), (404, 452), (402, 540),
                                                  (388, 544), (300, 570), (256, 594), (240, 600), (200, 598), (176, 588), (150, 580),
                                                  (92, 560), (84, 500)]),
        "stall": dict(lift=55, water=False, poly=[(703, 559), (772, 488), (908, 536), (949, 583), (950, 640), (960, 690), (954, 728),
                                                   (915, 730), (902, 758), (858, 760), (846, 750), (800, 722), (759, 697), (740, 690),
                                                   (720, 688), (700, 690), (674, 686), (672, 630), (700, 620), (696, 612)]),
        # the two stools stand in front of the stall, so they are separate things
        "stool1": dict(lift=26, water=False, poly=[(702, 676), (750, 676), (752, 734), (702, 734)]),
        "stool2": dict(lift=26, water=False, poly=[(763, 700), (812, 700), (812, 760), (763, 760)]),
        "bench": dict(lift=30, water=True, poly=[(888, 366), (900, 352), (996, 332), (1018, 340), (1020, 376), (1046, 388), (1034, 424),
                                                  (1000, 414), (940, 440), (936, 454), (924, 454), (906, 440), (898, 428), (892, 400)]),
    },
    "reedsMap": {
        "hide": dict(lift=55, water=True, poly=[(86, 474), (140, 400), (318, 356), (378, 456), (362, 470), (360, 556), (206, 620),
                                                 (172, 610), (120, 588), (110, 566), (110, 490)]),
    },
}
STEP = 4  # width in pixels of one column of the "cannot walk here" profile


def occluders():
    from PIL import ImageDraw
    out = {}
    for map_name, things in OCCLUDERS.items():
        bg = np.array(Image.open(os.path.join(RAW, MAPS[map_name][0])).convert("RGB")).astype(int)
        out[map_name] = []
        for name, spec in things.items():
            xs = [p[0] for p in spec["poly"]]; ys = [p[1] for p in spec["poly"]]
            x0, y0, x1, y1 = min(xs), min(ys), max(xs) + 1, max(ys) + 1
            outline = Image.new("L", (x1 - x0, y1 - y0), 0)
            ImageDraw.Draw(outline).polygon([(x - x0, y - y0) for x, y in spec["poly"]], fill=255)
            sub = bg[y0:y1, x0:x1]
            r, g, b = sub[..., 0], sub[..., 1], sub[..., 2]
            ground = (g > r + 2) & (g > b + 18)
            if spec["water"]:
                ground |= (b > r + 10) & (g > r)
            mask = (np.array(outline) > 0) & ~ground
            mask = ndimage.binary_opening(mask, iterations=1)
            mask = ndimage.binary_closing(mask, iterations=2)
            labels, n = ndimage.label(mask)
            sizes = ndimage.sum(mask, labels, range(1, n + 1))
            mask = np.isin(labels, [i + 1 for i in range(n) if sizes[i] > 120])
            mask = ndimage.binary_fill_holes(mask)
            soft = ndimage.gaussian_filter(mask.astype(float), 0.7)
            rgba = np.zeros((y1 - y0, x1 - x0, 4), dtype=np.uint8)
            rgba[..., :3] = sub
            rgba[..., 3] = np.clip(soft * 255, 0, 255)
            file = f"{OUT}/over-{map_name}-{name}.png"
            Image.fromarray(rgba).save(file)
            cols = []
            for cx in range(0, x1 - x0, STEP):
                rows = np.nonzero(mask[:, cx:cx + STEP].any(axis=1))[0]
                if len(rows) == 0 or rows.max() - rows.min() < spec["lift"]:
                    cols.append([int(y0 + rows.max()), 0] if len(rows) else None)  # too low to block: only drawn in front
                else:
                    cols.append([int(y0 + rows.max()), int(y0 + rows.min() + spec["lift"])])
            out[map_name].append({"name": name, "src": file, "x": x0, "y": y0, "w": x1 - x0, "h": y1 - y0, "step": STEP, "cols": cols})
            print("occluder", map_name, name, (x0, y0, x1 - x0, y1 - y0))
    return out


def lamp_overlay():
    """The lamp post, lifted off the map so the angler can walk behind it."""
    bg = np.array(Image.open(os.path.join(RAW, "home-dock-day.jpeg")).convert("RGB")).astype(int)
    x0, y0, x1, y1 = 716, 228, 796, 446
    sub = bg[y0:y1, x0:x1]
    r, g, b = sub[..., 0], sub[..., 1], sub[..., 2]
    wood = (r > b + 22) & (r > g + 6) & (r + g + b < 520)
    dark = (r + g + b < 230)
    lamp = (r > 200) & (g > 170) & (b < 170)
    mask = wood | dark | lamp
    mask = ndimage.binary_closing(mask, iterations=2)
    labels, n = ndimage.label(mask)
    if n:
        sizes = ndimage.sum(mask, labels, range(1, n + 1))
        mask = labels == (int(np.argmax(sizes)) + 1)
    mask = ndimage.binary_fill_holes(mask)
    soft = ndimage.gaussian_filter(mask.astype(float), 0.8)
    out = np.zeros((y1 - y0, x1 - x0, 4), dtype=np.uint8)
    out[..., :3] = sub
    out[..., 3] = np.clip(soft * 255, 0, 255)
    Image.fromarray(out).save(os.path.join(OUT, "lamp.png"))
    return {"src": f"{OUT}/lamp.png", "x": x0, "y": y0, "w": x1 - x0, "h": y1 - y0}


def main():
    os.makedirs(OUT, exist_ok=True)
    atlas = {name: cut(name, *spec) for name, spec in SHEETS.items()}
    atlas["lamp"] = lamp_overlay()
    for name, (raw, out) in MAPS.items():
        bg = Image.open(os.path.join(RAW, raw)).convert("RGB")
        bg.save(os.path.join(OUT, out), quality=92)
        atlas[name] = {"src": f"{OUT}/{out}", "w": bg.width, "h": bg.height}
    with open(os.path.join(OUT, "atlas.js"), "w", encoding="utf-8") as fh:
        fh.write("// Written by tools/cut_sprites.py. Do not edit by hand.\n")
        fh.write("window.ATLAS = " + json.dumps(atlas, indent=1) + ";\n")
        # cols: for each column [bottom, top of the part that cannot be walked into (0 = none)]
        fh.write("window.OCCLUDERS = " + json.dumps(occluders()) + ";\n")
    for k, v in atlas.items():
        print(k, {a: b for a, b in v.items() if a != "sizes"})


if __name__ == "__main__":
    main()
