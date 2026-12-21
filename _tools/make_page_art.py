"""Faint full-page background art drawn from the site's own data.

Run from the repo root:  python _tools/make_page_art.py
Writes assets/img/page-art/{home,forge,lcms,mimosa,fsfn}-{light,dark}.jpg (1800 x 1800).
A page picks one with `page_art: <name>` in its front matter.

- home / forge: the Franzosa 2019 IBD correlation network the site shows live
  (assets/json/networks/franzosa_ibd_2019.json), node positions as published there.
- lcms: the tryptophan extracted-ion trace from every injection of ST004581
  (notebooks/lcms-walkthroughs/data/target_eic.csv.gz), stacked as ridges.
- mimosa: a schematic of Trichodesmium filaments, carbon-fixing cells with a block of
  nitrogen-fixing cells in the middle. A drawing, not data.
- fsfn: the walk-to-grocery map of Boston, recoloured.

The art is pale on the light theme's page colour and dim on the dark theme's, and it
fades toward the centre column so body text stays easy to read.
"""
import json
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.colors import to_rgb
from matplotlib.patches import FancyBboxPatch
import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets/img/page-art"
OUT.mkdir(parents=True, exist_ok=True)
S, DPI = 18, 100  # 1800 x 1800 px

# Full-strength palette, mixed toward each theme's page colour.
TEAL, TEAL_B, CORAL, OCHRE = "#1a8a7a", "#2ab8a4", "#e8603c", "#f2b134"
THEMES = {
    "light": dict(ground="#fafaf8", strength=0.30, line=0.14),
    "dark": dict(ground="#1c1c1d", strength=0.32, line=0.16),
}


def mix(c, t, k):
    a, b = np.array(to_rgb(c)), np.array(to_rgb(THEMES[t]["ground"]))
    return tuple(b + (a - b) * k)


def canvas(t):
    fig = plt.figure(figsize=(S, S), dpi=DPI)
    ax = fig.add_axes([0, 0, 1, 1])
    ax.set_xlim(0, S); ax.set_ylim(0, S); ax.axis("off")
    g = THEMES[t]["ground"]
    fig.patch.set_facecolor(g); ax.set_facecolor(g)
    return fig, ax


def finish(fig, name, t):
    """Fade the centre column toward the page colour, then save."""
    fig.canvas.draw()
    img = np.asarray(fig.canvas.buffer_rgba())[..., :3].astype(float) / 255
    plt.close(fig)
    h, w = img.shape[:2]
    x = np.abs(np.linspace(-1, 1, w))
    fade = np.clip((0.75 - x) / 0.5, 0, 1) * 0.45  # strongest in the middle half
    g = np.array(to_rgb(THEMES[t]["ground"]))
    img = img + (g - img) * fade[None, :, None]
    plt.imsave(OUT / f"{name}-{t}.jpg", (img * 255).astype(np.uint8), pil_kwargs={"quality": 82})


def network(name, t, copies):
    d = json.load(open(ROOT / "assets/json/networks/franzosa_ibd_2019.json"))
    nodes = {e["data"]["id"]: e for e in d["elements"] if "source" not in e["data"]}
    edges = [e["data"] for e in d["elements"] if "source" in e["data"]]
    xy = np.array([[n["position"]["x"], n["position"]["y"]] for n in nodes.values()])
    lo, hi = xy.min(0), xy.max(0)
    k, kl = THEMES[t]["strength"], THEMES[t]["line"]
    fig, ax = canvas(t)
    for cx, cy, s, flip in copies:
        p = {i: (cx + (-v[0] if flip else v[0]) * s, cy - v[1] * s)
             for i, v in zip(nodes, (xy - lo) / (hi - lo) - 0.5)}
        for e in edges:
            (x0, y0), (x1, y1) = p[e["source"]], p[e["target"]]
            neg = e.get("sign") == "neg"
            ax.plot([x0, x1], [y0, y1], color=mix(CORAL if neg else TEAL, t, kl * 1.6),
                    lw=2.4, ls=(0, (4, 3)) if neg else "-", zorder=1)
        for i, n in nodes.items():
            deg = n["data"].get("degree", 1)
            r = (0.08 + 0.024 * deg) * s / 6
            micro = n["data"].get("kind") == "microbe"
            col = (TEAL_B if deg > 6 else TEAL) if micro else (CORAL if deg > 4 else OCHRE)
            ax.add_patch(plt.Circle(p[i], r, color=mix(col, t, k), zorder=3))
    finish(fig, name, t)


def lcms(t):
    eic = pd.read_csv(ROOT / "notebooks/lcms-walkthroughs/data/target_eic.csv.gz")
    eic = eic[(eic.rt > 104) & (eic.rt < 168)]
    files = sorted(eic.file.unique())
    k = THEMES[t]["strength"]
    cols = [TEAL, TEAL_B, OCHRE, CORAL]
    fig, ax = canvas(t)
    n = len(files)
    for j, f in enumerate(files):
        e = eic[eic.file == f].sort_values("rt")
        if e.intensity.max() <= 0:
            continue
        x = (e.rt.values - 104) / (168 - 104) * S
        y = e.intensity.values / eic.intensity.quantile(0.995)
        base = S - 1.2 - j * (S - 1.6) / n
        top = base + np.clip(y, 0, 2.5) * 3.2
        ax.fill_between(x, base, top, color=THEMES[t]["ground"], zorder=2 * j)
        ax.plot(x, top, color=mix(cols[j % 4], t, k + 0.08), lw=3, zorder=2 * j + 1)
    finish(fig, "lcms", t)


def mimosa(t, seed=2):
    rng = np.random.default_rng(seed)
    k = THEMES[t]["strength"]
    fig, ax = canvas(t)
    for row in range(7):
        y0, slope, x = 1.4 + row * 2.45, rng.uniform(-0.03, 0.03), rng.uniform(-1.2, 0)
        dz0 = int(rng.integers(6, 14)); dz = range(dz0, dz0 + int(rng.integers(4, 7)))
        c = 0
        while x < S + 1:
            w = rng.uniform(0.9, 1.15)
            y = y0 + slope * x + 0.1 * np.sin(x * 0.6 + row)
            col = CORAL if c in dz else (TEAL_B if rng.random() < 0.25 else TEAL)
            ax.add_patch(FancyBboxPatch((x, y - 0.5), w, 1.0, boxstyle="round,pad=0,rounding_size=0.38",
                                        fc=mix(col, t, k), ec=THEMES[t]["ground"], lw=4))
            if c in dz and rng.random() < 0.5:
                ax.add_patch(plt.Circle((x + w / 2, y), 0.15, color=mix(OCHRE, t, k + 0.1), zorder=5))
            x += w + 0.08; c += 1
    finish(fig, "mimosa", t)


def fsfn(t):
    img = plt.imread(ROOT / "assets/img/projects/fsfn/walk_access_boston.png")[..., :3]
    h, w = img.shape[:2]
    sq = img[:, (w - h) // 2:(w - h) // 2 + h]
    red = sq[..., 0] > sq[..., 1] + 0.15
    green = (sq[..., 1] > sq[..., 0] + 0.15) & (sq[..., 1] > sq[..., 2] + 0.12)
    k = THEMES[t]["strength"]
    out = np.empty(sq.shape); out[:] = to_rgb(THEMES[t]["ground"])
    out[red] = mix(TEAL, t, k * 0.8)
    out[green] = mix(OCHRE, t, k + 0.1)
    fig, ax = canvas(t)
    ax.imshow(out, extent=(0, S, 0, S), aspect="auto", interpolation="nearest")
    finish(fig, "fsfn", t)


if __name__ == "__main__":
    for t in THEMES:
        network("home", t, [(4.0, 14.0, 7.0, False), (14.0, 13.0, 6.0, True),
                            (4.5, 4.2, 6.5, True), (13.8, 4.6, 7.2, False), (9.0, 9.0, 4.0, False)])
        network("forge", t, [(5.0, 12.5, 8.5, True), (13.0, 5.5, 8.5, False)])
        lcms(t); mimosa(t); fsfn(t)
    print(sorted(p.name for p in OUT.glob("*.jpg")))
