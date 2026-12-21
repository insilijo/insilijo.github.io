"""Full-width page banners drawn from the site's own data.

Run from the repo root:  python _tools/make_banners.py
Writes assets/img/banners/{home,forge,lcms,mimosa,fsfn}.png (2400 x 600).

- home / forge: the Franzosa 2019 IBD correlation network that the site shows live
  (assets/json/networks/franzosa_ibd_2019.json), node positions as published there.
- lcms: the tryptophan extracted-ion trace from every injection of ST004581
  (notebooks/lcms-walkthroughs/data/target_eic.csv.gz), stacked as ridges.
- mimosa: a schematic of Trichodesmium filaments, carbon-fixing cells with a block of
  nitrogen-fixing cells in the middle. A drawing, not data.
- fsfn: the walk-to-grocery map of Boston, recoloured in the banner palette.
"""
import gzip, json
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch
import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets/img/banners"
OUT.mkdir(parents=True, exist_ok=True)

INK = "#10262e"      # banner ground, same in light and dark themes
TEAL = "#1a8a7a"
TEAL_B = "#2ab8a4"
CORAL = "#e8603c"
OCHRE = "#f2b134"
CREAM = "#efe6d6"
W, H, DPI = 24, 6, 100   # 2400 x 600 px


def canvas():
    fig = plt.figure(figsize=(W, H), dpi=DPI)
    ax = fig.add_axes([0, 0, 1, 1])
    ax.set_xlim(0, W); ax.set_ylim(0, H); ax.axis("off")
    fig.patch.set_facecolor(INK); ax.set_facecolor(INK)
    return fig, ax


def save(fig, name):
    fig.savefig(OUT / f"{name}.png", facecolor=INK)
    plt.close(fig)


def network(name, copies, seed):
    d = json.load(open(ROOT / "assets/json/networks/franzosa_ibd_2019.json"))
    nodes = {e["data"]["id"]: e for e in d["elements"] if "source" not in e["data"]}
    edges = [e["data"] for e in d["elements"] if "source" in e["data"]]
    xy = np.array([[n["position"]["x"], n["position"]["y"]] for n in nodes.values()])
    lo, hi = xy.min(0), xy.max(0)
    ids = list(nodes)
    rng = np.random.default_rng(seed)
    fig, ax = canvas()
    for (cx, cy, s, flip) in copies:
        p = {}
        for i, k in zip(ids, (xy - lo) / (hi - lo) - 0.5):
            x = -k[0] if flip else k[0]
            p[i] = (cx + x * s, cy - k[1] * s)
        for e in edges:
            (x0, y0), (x1, y1) = p[e["source"]], p[e["target"]]
            neg = float(e.get("weight", e.get("r", 1)) or 1) < 0
            ax.plot([x0, x1], [y0, y1], color=CORAL if neg else CREAM, alpha=0.28 if not neg else 0.45,
                    lw=2.2, ls=(0, (4, 3)) if neg else "-", zorder=1, solid_capstyle="round")
        for i, n in nodes.items():
            x, y = p[i]
            deg = n["data"].get("degree", 1)
            r = (0.05 + 0.016 * deg) * s / 6
            col = (TEAL_B if deg > 6 else TEAL) if n["data"].get("kind") == "microbe" else (CORAL if deg > 4 else OCHRE)
            ax.add_patch(plt.Circle((x, y), r * 1.35, color=INK, zorder=2))
            ax.add_patch(plt.Circle((x, y), r, color=col, zorder=3))
    save(fig, name)


def lcms():
    eic = pd.read_csv(ROOT / "notebooks/lcms-walkthroughs/data/target_eic.csv.gz")
    eic = eic[(eic.rt > 104) & (eic.rt < 168)]
    files = sorted(eic.file.unique())
    fig, ax = canvas()
    cols = [TEAL, TEAL_B, OCHRE, CORAL]
    n = len(files)
    for j, f in enumerate(files):
        e = eic[eic.file == f].sort_values("rt")
        if e.intensity.max() <= 0:
            continue
        x = (e.rt.values - 104) / (168 - 104) * W
        y = e.intensity.values / eic.intensity.quantile(0.995)
        base = H - 0.6 - j * (H - 0.4) / n
        top = base + np.clip(y, 0, 2.2) * 2.4
        ax.fill_between(x, base, top, color=INK, zorder=2 * j)
        ax.plot(x, top, color=cols[j % 4], lw=2.4, zorder=2 * j + 1, solid_capstyle="round")
    save(fig, "lcms")


def mimosa(seed=2):
    rng = np.random.default_rng(seed)
    fig, ax = canvas()
    for row, (y0, slope, x0) in enumerate([(4.7, -0.025, -1.0), (3.0, 0.02, 0.8), (1.3, -0.015, -0.4)]):
        x, cells = x0, int(rng.integers(26, 30))
        dz0 = int(rng.integers(9, 13)); dz = range(dz0, dz0 + int(rng.integers(4, 7)))
        for c in range(cells):
            w = rng.uniform(0.72, 0.95)
            y = y0 + slope * x + 0.08 * np.sin(x * 0.7 + row)
            col = CORAL if c in dz else (TEAL_B if rng.random() < 0.25 else TEAL)
            ax.add_patch(FancyBboxPatch((x, y - 0.42), w, 0.84, boxstyle="round,pad=0,rounding_size=0.32",
                                        fc=col, ec=INK, lw=3))
            if c in dz and rng.random() < 0.5:
                ax.add_patch(plt.Circle((x + w / 2, y), 0.12, color=OCHRE, zorder=5))
            x += w + 0.06
    save(fig, "mimosa")


def fsfn():
    img = plt.imread(ROOT / "assets/img/projects/fsfn/walk_access_boston.png")[..., :3]
    h, w = img.shape[:2]
    band = img[int(h * 0.28): int(h * 0.28) + int(w / 4)]
    g = band @ np.array([0.299, 0.587, 0.114])
    g = (g - g.min()) / (g.max() - g.min())
    # green cells (good access) -> ochre, red cells -> coral, light basemap -> ink
    red = (band[..., 0] > band[..., 1] + 0.15)
    green = (band[..., 1] > band[..., 0] + 0.08) & (band[..., 1] > band[..., 2] + 0.05)
    out = np.empty(band.shape)
    ink, cream = np.array(matplotlib.colors.to_rgb(INK)), np.array(matplotlib.colors.to_rgb(TEAL))
    out[:] = ink + (cream - ink) * (1 - g[..., None]) * 0.6
    out[red] = matplotlib.colors.to_rgb("#1d5a5c")
    out[green] = matplotlib.colors.to_rgb(OCHRE)
    fig, ax = canvas()
    ax.imshow(out, extent=(0, W, 0, H), aspect="auto", interpolation="nearest")
    save(fig, "fsfn")


if __name__ == "__main__":
    network("home", [(5.0, 3.2, 7.5, False), (12.5, 2.6, 6.0, True), (20.0, 3.4, 7.8, False)], 0)
    network("forge", [(7.0, 3.0, 9.0, True), (18.0, 3.3, 8.0, False)], 1)
    lcms(); mimosa(); fsfn()
    print("wrote", sorted(p.name for p in OUT.glob("*.png")))
