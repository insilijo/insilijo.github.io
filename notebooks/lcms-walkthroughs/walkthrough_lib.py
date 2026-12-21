"""Stage B of the LC-MS walkthroughs: intermediate tables -> figures and numbers.

Every figure in the two posts is drawn here from the CSVs that extract_st004581.py
writes into ./data. walkthroughs.ipynb calls these functions in order.
"""
from __future__ import annotations

import json
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from scipy import stats

# ---------------------------------------------------------------------------
# style: validated categorical slots (dataviz reference palette), one set per
# site theme. Figures are drawn on a transparent background in the site's own
# inks, once for the light theme and once for the dark one, and every panel is
# also saved on its own so the site can stack panels on a phone.
# ---------------------------------------------------------------------------
THEMES = {
    "light": dict(BLUE="#257de0", ORANGE="#f47230", AQUA="#00b894", YELLOW="#f2a600", VIOLET="#6a4ce2",
                  INK="#1a1a1a", INK2="#5f5f5f", GRID="#e4e4e0", LIGHT="#bdbdbd", SURF="#fafaf8",
                  CMAP="Blues"),
    "dark": dict(BLUE="#338ced", ORANGE="#e76624", AQUA="#00a888", YELLOW="#d28e05", VIOLET="#9887ef",
                 INK="#efefef", INK2="#a8a8a8", GRID="#333336", LIGHT="#5c5c60", SURF="#1c1c1d",
                 CMAP="Blues_r"),
}
THEME = "light"


def set_theme(name: str = "light"):
    """Point the module's colours and matplotlib's rcParams at one site theme."""
    global THEME
    THEME = name
    globals().update(THEMES[name])
    t = THEMES[name]
    plt.rcParams.update({
        "figure.dpi": 110, "savefig.dpi": 200, "savefig.bbox": "tight", "savefig.transparent": True,
        "figure.facecolor": "none", "axes.facecolor": "none",
        "font.size": 11.5, "text.color": t["INK"], "axes.edgecolor": t["LIGHT"], "axes.labelcolor": t["INK"],
        "axes.titlecolor": t["INK"], "axes.titlesize": 12.5, "axes.titleweight": "bold", "axes.titlelocation": "left",
        "axes.labelsize": 11.5, "xtick.labelsize": 10.5, "ytick.labelsize": 10.5,
        "axes.spines.top": False, "axes.spines.right": False, "axes.grid": True, "grid.color": t["GRID"],
        "grid.linewidth": 0.6, "xtick.color": t["INK2"], "ytick.color": t["INK2"], "lines.linewidth": 2,
        "legend.frameon": False, "legend.fontsize": 10, "legend.labelcolor": t["INK"],
    })


set_theme("light")

# formula of each built-in target and its known product ions (formula of the ion)
TARGET_CHEM = {
    ("tryptophan", "pos"): ("C11H12N2O2", {"C11H10NO2": "-NH3", "C11H8NO": "-NH3-H2O", "C10H11N2": "-HCOOH",
                                            "C10H10N": "", "C9H8NO": "", "C9H10N": "", "C8H8N": ""}),
    ("tryptophan", "neg"): ("C11H12N2O2", {"C10H11N2": "-CO2", "C10H8N": "", "C8H6N": "indole", "C2H4NO2": "glycinate"}),
    ("phenylalanine", "pos"): ("C9H11NO2", {"C9H9O2": "-NH3", "C8H10N": "-HCOOH", "C7H7": "tropylium"}),
    ("phenylalanine", "neg"): ("C9H11NO2", {"C9H7O2": "-NH3", "C8H8N": "-CO2"}),
    ("kynurenine", "pos"): ("C10H12N2O3", {"C10H10NO3": "-NH3", "C9H9N2O": "-HCOOH", "C8H8NO": ""}),
    ("hippurate", "pos"): ("C9H9NO3", {"C7H5O": "benzoyl"}),
    ("hippurate", "neg"): ("C9H9NO3", {"C7H5O2": "benzoate", "C2H2NO2": ""}),
    ("urate", "neg"): ("C5H4N4O3", {"C4H2N3O2": "-HNCO"}),
}
ELEM = {"C": 12.0, "H": 1.00782503207, "N": 14.0030740048, "O": 15.99491461956, "S": 31.97207100, "P": 30.97376163}
ELECTRON = 0.00054857990946


def parse_formula(f: str) -> dict:
    import re
    return {e: int(n or 1) for e, n in re.findall(r"([A-Z][a-z]?)(\d*)", f)}


def ion_mass(formula: str, charge: int) -> float:
    """Exact m/z of an ion with this elemental formula (formula of the ion, z=+/-1)."""
    m = sum(ELEM[e] * n for e, n in parse_formula(formula).items())
    return m - charge * ELECTRON


def m1_ratio(formula: str) -> float:
    """Expected M+1/M intensity ratio from natural 13C, 15N, 2H, 17O abundances."""
    c = parse_formula(formula)
    return (c.get("C", 0) * 0.010816 + c.get("N", 0) * 0.003663 + c.get("H", 0) * 0.000115
            + c.get("O", 0) * 0.000381) / 1.0


PANEL_IN = 4.6   # width of one panel, inches; text stays readable when a panel fills a phone
PANEL_H = 4.0


def _main_axes(fig):
    """Plot axes in left-to-right order, without colorbars."""
    axs = [a for a in fig.axes if not hasattr(a, "_colorbar")]
    return sorted(axs, key=lambda a: a.get_position().x0)


def save(fig, out: Path, name: str):
    """Save the whole figure and each panel alone, in the current theme.

    name.png / name-dark.png is the full strip; name-a.png, name-b.png ... (and -dark)
    are the single panels the site stacks at phone width. A colorbar travels with
    the panel to its left.
    """
    from matplotlib.transforms import Bbox
    out.mkdir(parents=True, exist_ok=True)
    sfx = "" if THEME == "light" else "-dark"
    main = _main_axes(fig)
    fig.set_size_inches(PANEL_IN * len(main), PANEL_H)
    fig.tight_layout(w_pad=2.5)
    fig.savefig(out / f"{name}{sfx}.png")
    fig.canvas.draw()
    r = fig.canvas.get_renderer()
    cbars = [a for a in fig.axes if hasattr(a, "_colorbar")]
    boxes = [a.get_tightbbox(r) for a in main]
    owner = {}  # colorbar -> index of the panel to its left
    for c in cbars:
        cx = c.get_tightbbox(r).x0
        owner[c] = max([i for i, bb in enumerate(boxes) if bb.x0 < cx] or [0])
    for i, (a, bb) in enumerate(zip(main, boxes)):
        mine = [c for c in cbars if owner[c] == i]
        u = Bbox.union([bb] + [c.get_tightbbox(r) for c in mine])
        u = Bbox.from_extents(u.x0 - 8, u.y0 - 8, u.x1 + 8, u.y1 + 8).transformed(fig.dpi_scale_trans.inverted())
        others = [o for o in fig.axes if o is not a and o not in mine]
        for o in others:  # keep a neighbour's overhanging title or labels out of this crop
            o.set_visible(False)
        fig.savefig(out / f"{name}-{'abcdef'[i]}{sfx}.png", bbox_inches=u)
        for o in others:
            o.set_visible(True)
    plt.close(fig)
    return out / f"{name}{sfx}.png"


def mad_sd(x):
    x = np.asarray(x, float)
    return 1.4826 * np.median(np.abs(x - np.median(x)))


def rsd(x):
    x = np.asarray(x, float)
    x = x[np.isfinite(x)]
    return np.std(x, ddof=1) / np.mean(x) * 100 if len(x) > 1 else np.nan


# ---------------------------------------------------------------------------
# loading
# ---------------------------------------------------------------------------
class Study:
    def __init__(self, data: Path):
        d = Path(data)
        self.run = json.load(open(d / "run.json"))
        self.files = pd.read_csv(d / "files.csv").sort_values("order").reset_index(drop=True)
        cons = pd.read_csv(d / "consensus.csv.gz")
        self.feat = cons[["feature", "mz", "rt", "n_files"]].set_index("feature")
        self.X = cons.set_index("feature")[self.files.file.tolist()]  # features x files, NaN = not detected
        pk = pd.read_csv(d / "peaks.csv.gz")
        # a file can contribute two peaks to one consensus feature; keep its largest
        self.peaks = pk.sort_values("intensity", ascending=False).drop_duplicates(["feature", "file"])
        p = d / "alignment.csv.gz"
        self.align = pd.read_csv(p) if p.exists() else pd.DataFrame()
        self.target = self.run.get("target")
        self.eic = pd.read_csv(d / "target_eic.csv.gz") if (d / "target_eic.csv.gz").exists() else None
        self.ms2 = pd.read_csv(d / "target_ms2.csv.gz") if (d / "target_ms2.csv.gz").exists() else None
        self.spec = pd.read_csv(d / "target_ms1_spectrum.csv") if (d / "target_ms1_spectrum.csv").exists() else None
        p = d / "target_centroids.csv.gz"
        self.cent = pd.read_csv(p) if p.exists() else None
        p = d / "deposited_annotations.csv.gz"
        self.ann = pd.read_csv(p) if p.exists() else None
        self.pol = self.run.get("polarity", "pos")
        self.charge = -1 if self.pol == "neg" else 1
        self.qc = self.files[self.files.type == "qc"].file.tolist()
        self.blank = self.files[self.files.type == "blank"].file.tolist()
        s = self.files[self.files.type == "sample"]
        groups = s.group.value_counts()
        groups = groups[groups.index != "sample"]
        self.groups = groups.index[:2].tolist() if len(groups) >= 2 else []
        self.samples = s.file.tolist()
        self.ref_qc = self.run.get("reference_qc", self.qc[0] if self.qc else self.files.file.iloc[0])
        self.filters = self._filters()
        self.keep = self.filters.index[self.filters.all(axis=1)]

    def _filters(self):
        """Standard pre-statistics feature filters, each kept as its own column."""
        X = self.X
        f = pd.DataFrame(index=X.index)
        f["in >=75% of QCs"] = X[self.qc].notna().mean(axis=1) >= 0.75
        blank = X[self.blank].fillna(0).median(axis=1) if self.blank else 0
        f["QC median >= 3x blank"] = X[self.qc].median(axis=1) >= 3 * blank
        if self.groups:
            det = pd.concat([X[self.group_files(g)].notna().mean(axis=1) for g in self.groups], axis=1)
            f["in >=50% of one group"] = det.max(axis=1) >= 0.5
        return f

    def order(self, files):
        return self.files.set_index("file").loc[files, "order"].values

    def group_files(self, g):
        return self.files[(self.files.type == "sample") & (self.files.group == g)].file.tolist()


# ---------------------------------------------------------------------------
# peak helpers (used by both posts)
# ---------------------------------------------------------------------------
def peak_stats(e: pd.DataFrame, rt0: float):
    """Apex, baseline, noise and integration bounds for one EIC near rt0."""
    e = e.sort_values("rt").reset_index(drop=True)
    rt, y = e.rt.values, e.intensity.values
    win = np.abs(rt - rt0) < 20
    k = np.flatnonzero(win)[np.argmax(y[win])] if win.any() else int(np.argmax(y))
    apex_rt, apex = rt[k], y[k]
    half = apex / 2
    lo = k
    while lo > 0 and y[lo] > half:
        lo -= 1
    hi = k
    while hi < len(y) - 1 and y[hi] > half:
        hi += 1
    fwhm = max(rt[hi] - rt[lo], np.median(np.diff(rt)) * 2)
    off = np.abs(rt - apex_rt) > 3 * fwhm
    base = np.median(y[off]) if off.sum() > 5 else 0.0
    noise = mad_sd(y[off]) if off.sum() > 5 else 0.0
    if noise <= 0:
        # centroided data often hold zeros off-peak; use the detection floor instead
        nz = y[off & (y > 0)]
        noise = float(np.median(nz)) if len(nz) >= 5 else apex * 1e-3
    return dict(k=k, apex_rt=apex_rt, apex=apex, fwhm=fwhm, base=base, noise=noise,
                snr=(apex - base) / noise)


def bounds_at(e: pd.DataFrame, ps: dict, level: float):
    """Integration bounds where the signal falls to `level` (absolute, above baseline)."""
    y = e.sort_values("rt").intensity.values - ps["base"]
    rt = e.sort_values("rt").rt.values
    k = ps["k"]
    lo = k
    while lo > 0 and y[lo] > level:
        lo -= 1
    hi = k
    while hi < len(y) - 1 and y[hi] > level:
        hi += 1
    return lo, hi, rt, y


def area(rt, y, lo, hi):
    return float(np.trapezoid(np.clip(y[lo:hi + 1], 0, None), rt[lo:hi + 1]))


def integration_uncertainty(e: pd.DataFrame, rt0: float, n_mc: int = 2000, seed: int = 0):
    """Area under alternative boundary rules plus Monte Carlo noise on the trace."""
    ps = peak_stats(e, rt0)
    rules = {"5% of apex": 0.05 * (ps["apex"] - ps["base"]), "3 x noise": 3 * ps["noise"],
             "10 x noise": 10 * ps["noise"], "half height": 0.5 * (ps["apex"] - ps["base"])}
    rows = []
    for name, lvl in rules.items():
        lo, hi, rt, y = bounds_at(e, ps, lvl)
        rows.append(dict(rule=name, lo=rt[lo], hi=rt[hi], area=area(rt, y, lo, hi)))
    lo, hi, rt, y = bounds_at(e, ps, 3 * ps["noise"])
    rng = np.random.default_rng(seed)
    mc = np.array([area(rt, y + rng.normal(0, ps["noise"], len(y)), lo, hi) for _ in range(n_mc)])
    return ps, pd.DataFrame(rows), mc


# ---------------------------------------------------------------------------
# processing chain shared by stages 3-6
# ---------------------------------------------------------------------------
def pqn(X: pd.DataFrame, ref_cols):
    """Probabilistic quotient normalisation against the median QC profile."""
    ref = X[ref_cols].median(axis=1)
    q = X.div(ref, axis=0)
    f = q.median(axis=0)
    return X.div(f, axis=1), f


def total_signal(X: pd.DataFrame):
    s = X.sum(axis=0)
    f = s / s.median()
    return X.div(f, axis=1), f


def lowess_at(x, y, x_new, frac=0.8):
    """Local linear regression with tricube weights (plain LOWESS, one pass)."""
    x, y = np.asarray(x, float), np.asarray(y, float)
    k = max(3, int(np.ceil(frac * len(x))))
    out = np.empty(len(x_new))
    for i, x0 in enumerate(np.asarray(x_new, float)):
        d = np.abs(x - x0)
        h = np.sort(d)[k - 1] or 1.0
        w = np.clip(1 - (d / (h * 1.0001)) ** 3, 0, None) ** 3
        if w.sum() == 0 or len(np.unique(x[w > 0])) < 2:
            out[i] = np.average(y, weights=np.ones_like(y))
            continue
        W = np.sqrt(w)
        A = np.vstack([np.ones_like(x), x - x0]).T * W[:, None]
        coef, *_ = np.linalg.lstsq(A, y * W, rcond=None)
        out[i] = coef[0]
    return out


def drift_correct(X: pd.DataFrame, order: pd.Series, qc_cols, rng=None, frac=0.8):
    """Per-feature QC drift correction on log scale.

    LOWESS through the QCs when there are 6 or more, a straight line otherwise (vectorised).
    With `rng`, the QC injections are resampled first: a bootstrap draw of the correction itself.
    """
    L = np.log2(X.astype(float))
    qc_cols = list(qc_cols)
    if rng is not None:
        for _ in range(20):
            pick = [qc_cols[i] for i in rng.integers(0, len(qc_cols), len(qc_cols))]
            if len(set(pick)) >= 2:
                break
    else:
        pick = qc_cols
    oq = order[pick].values.astype(float)
    oa = order[X.columns].values.astype(float)
    Y = L[pick].values
    W = np.isfinite(Y).astype(float)
    Y0 = np.where(W > 0, Y, 0.0)
    n = W.sum(1)
    if len(np.unique(oq)) >= 6:
        trend = np.full(L.shape, np.nan)
        for i in range(len(L)):
            ok = W[i] > 0
            if ok.sum() >= 3:
                trend[i] = lowess_at(oq[ok], Y[i, ok], oa, frac)
    else:
        sx, sy = (W * oq).sum(1), Y0.sum(1)
        sxx, sxy = (W * oq ** 2).sum(1), (Y0 * oq).sum(1)
        den = n * sxx - sx ** 2
        with np.errstate(invalid="ignore", divide="ignore"):
            b = np.where(den > 0, (n * sxy - sx * sy) / den, 0.0)
            a = (sy - b * sx) / n
        trend = a[:, None] + b[:, None] * oa[None, :]
    with np.errstate(invalid="ignore"):
        centre = np.nanmedian(np.where(W > 0, Y, np.nan), axis=1)
    out = L.values - trend + centre[:, None]
    ok = (n >= 3)[:, None]
    out = np.where(ok & np.isfinite(trend), out, L.values)
    return pd.DataFrame(2 ** out, index=X.index, columns=X.columns)


def impute(X: pd.DataFrame, how: str, rng=None):
    lod = X.min(axis=1, skipna=True)
    if how == "half-min":
        return X.apply(lambda c: c.fillna(lod / 2))
    if how == "min":
        return X.apply(lambda c: c.fillna(lod))
    if how == "random below LOD":
        rng = rng or np.random.default_rng(0)
        v = X.values.astype(float).copy()
        m = np.isnan(v)
        draws = rng.uniform(0.05, 1.0, m.shape) * lod.values[:, None]
        v[m] = draws[m]
        return pd.DataFrame(v, index=X.index, columns=X.columns)
    raise ValueError(how)


def welch(L: pd.DataFrame, a_cols, b_cols):
    a, b = L[a_cols].values, L[b_cols].values
    t, p = stats.ttest_ind(b, a, axis=1, equal_var=False, nan_policy="omit")
    fc = np.nanmean(b, axis=1) - np.nanmean(a, axis=1)
    return pd.DataFrame({"log2fc": fc, "p": np.asarray(p)}, index=L.index)


def bh(p):
    p = np.asarray(p, float)
    n = np.isfinite(p).sum()
    o = np.argsort(np.where(np.isfinite(p), p, np.inf))
    q = np.full_like(p, np.nan)
    ranked = p[o][:n] * n / np.arange(1, n + 1)
    q[o[:n]] = np.minimum.accumulate(ranked[::-1])[::-1].clip(max=1)
    return q


# ===========================================================================
# Post 1: instrument to biology
# ===========================================================================
def _target_chem(S: Study):
    key = (S.target["name"], S.pol)
    return TARGET_CHEM.get(key, (None, {}))


def stage1_raw_peak(S: Study, out: Path):
    """The raw peak: noise floor, mass error across the peak, isotope ratio."""
    e = S.eic[S.eic.file == S.ref_qc].sort_values("rt")
    ps = peak_stats(e, S.target["rt"])
    formula, _ = _target_chem(S)
    mz_th = S.target["mz_theoretical"]
    fig, ax = plt.subplots(1, 3, figsize=(13, 3.6), gridspec_kw=dict(width_ratios=[1.4, 1, 1]))
    a = ax[0]
    a.plot(e.rt, e.intensity.clip(lower=ps["noise"] / 10), color=BLUE, label=f"{S.target['name']} {S.target['adduct']}")
    a.axhline(ps["noise"], color=INK2, ls="--", lw=1, label="noise floor")
    a.set_yscale("log")
    a.set(xlabel="retention time (s)", ylabel="ion intensity (log)", title="A  The peak and its noise floor")
    a.annotate(f"S/N ≈ {ps['snr']:,.0f}", (ps["apex_rt"], ps["apex"]), xytext=(12, -4),
               textcoords="offset points", color=INK)
    a.legend(loc="upper left", fontsize=9.5)
    # mass error per scan
    pk = e[(e.rt > ps["apex_rt"] - 2 * ps["fwhm"]) & (e.rt < ps["apex_rt"] + 2 * ps["fwhm"])].dropna(subset=["mz_obs"])
    err = (pk.mz_obs - mz_th) / mz_th * 1e6
    a = ax[1]
    sc = a.scatter(pk.rt, err, c=np.log10(pk.intensity.clip(lower=1)), cmap=CMAP, s=28, edgecolor=SURF, lw=.5)
    a.axhline(0, color=INK2, lw=1)
    a.set(xlabel="retention time (s)", ylabel="mass error (ppm)", title="B  Mass error scan by scan")
    w = np.average(err, weights=pk.intensity) if len(pk) else np.nan
    a.annotate(f"intensity-weighted {w:+.1f} ppm\nscan-to-scan SD {err.std():.1f} ppm", (0.02, 0.97),
               xycoords="axes fraction", va="top", color=INK)
    cb = fig.colorbar(sc, ax=a, pad=0.01)
    cb.set_label("log10 intensity", color=INK2)
    # isotope pattern
    a = ax[2]
    r_obs = np.nan
    if S.spec is not None and len(S.spec):
        sp = S.spec[(S.spec.mz > mz_th - 1) & (S.spec.mz < mz_th + 3)]
        a.vlines(sp.mz, 0, sp.intensity, color=INK2, lw=1)
        m0 = sp[(sp.mz - mz_th).abs() < mz_th * 10e-6]
        m1 = sp[(sp.mz - (mz_th + 1.003355)).abs() < mz_th * 10e-6]
        if len(m0):
            a.vlines(m0.mz, 0, m0.intensity, color=BLUE, lw=2.5, label="M")
        if len(m1):
            a.vlines(m1.mz, 0, m1.intensity, color=ORANGE, lw=2.5, label="M+1")
        if len(m0) and len(m1):
            r_obs = m1.intensity.max() / m0.intensity.max()
        r_th = m1_ratio(formula) if formula else np.nan
        a.set(xlabel="m/z", ylabel="intensity", title="C  Isotope check at the apex scan")
        a.annotate(f"M+1/M observed {r_obs:.1%}\nexpected ({formula}) {r_th:.1%}", (0.98, 0.97),
                   xycoords="axes fraction", ha="right", va="top", color=INK)
        a.legend(loc="center right")
    fig.tight_layout()
    path = save(fig, out, "u1_raw_peak")
    return path, dict(snr=ps["snr"], noise=ps["noise"], fwhm_s=ps["fwhm"], mass_err_ppm=w,
                      mass_err_sd_ppm=float(err.std()), m1_obs=r_obs, m1_expected=m1_ratio(formula) if formula else None)


def stage2_integration(S: Study, out: Path):
    """The integrated area, under boundary choices and noise."""
    e = S.eic[S.eic.file == S.ref_qc].sort_values("rt")
    ps, rules, mc = integration_uncertainty(e, S.target["rt"])
    fig, ax = plt.subplots(1, 2, figsize=(12, 3.6), gridspec_kw=dict(width_ratios=[1.5, 1]))
    a = ax[0]
    a.plot(e.rt, e.intensity - ps["base"], color=INK, lw=1.5)
    cols = [BLUE, AQUA, ORANGE, VIOLET]
    for (_, r), c, h in zip(rules.iterrows(), cols, [0.96, 0.88, 0.80, 0.72]):
        a.axvspan(r.lo, r.hi, ymin=0, ymax=0.03, color=c)
        a.annotate("", (r.lo, h * ps["apex"]), (r.hi, h * ps["apex"]),
                   arrowprops=dict(arrowstyle="<->", color=c, lw=1.5))
        a.text(r.hi + 1, h * ps["apex"], f"{r.rule}: area {r.area:.3g}", va="center", color=INK, fontsize=10)
    a.set(xlim=(ps["apex_rt"] - 6 * ps["fwhm"], ps["apex_rt"] + 10 * ps["fwhm"]), xlabel="retention time (s)",
          ylabel="intensity above baseline", title="A  Same peak, four boundary rules")
    a = ax[1]
    a.hist(mc / np.median(mc) * 100, bins=40, color=BLUE, alpha=.85, edgecolor=SURF)
    spread = (rules.area.max() - rules.area.min()) / rules.area.median() * 100
    cv_noise = mc.std() / mc.mean() * 100
    a.set(xlabel="area, % of median", ylabel="noise draws", title="B  Area under re-drawn noise")
    a.annotate(f"noise alone: CV {cv_noise:.2f}%\nboundary rule: range {spread:.1f}%", (0.02, 0.97),
               xycoords="axes fraction", va="top", color=INK)
    fig.tight_layout()
    return save(fig, out, "u2_integration"), dict(cv_noise_pct=cv_noise, boundary_range_pct=spread,
                                                  areas=rules.set_index("rule").area.round(1).to_dict())


def stage3_qc_drift(S: Study, out: Path):
    """Drift and spread across the pooled QC injections."""
    X = S.X
    q = X[S.qc]
    rsd_q = q.apply(rsd, axis=1)
    oq = S.order(S.qc)
    fig, ax = plt.subplots(1, 3, figsize=(13, 3.6))
    a = ax[0]
    med = q.div(q.median(axis=1), axis=0)
    good = med.dropna()
    sel = good.sample(min(300, len(good)), random_state=0)
    for _, r in sel.iterrows():
        a.plot(oq, np.log2(r.values), color=LIGHT, lw=.6, alpha=.6)
    a.plot(oq, np.log2(good.median(axis=0).values), color=INK, lw=2, label="median feature")
    if S.target and S.target["feature"] in med.index:
        a.plot(oq, np.log2(med.loc[S.target["feature"]].values), color=BLUE, lw=2.2, marker="o", ms=5,
               label=S.target["name"])
    a.axhline(0, color=INK2, lw=.8)
    a.set(xlabel="injection order", ylabel="log2 (QC / feature median)", title="A  The same pooled sample, re-injected")
    a.legend(loc="lower left")
    a = ax[1]
    a.hist(rsd_q.dropna().clip(upper=100), bins=50, color=BLUE, alpha=.85, edgecolor=SURF)
    for v in (20, 30):
        a.axvline(v, color=INK2, lw=1, ls="--")
    share20 = (rsd_q < 20).mean() * 100
    share30 = (rsd_q < 30).mean() * 100
    a.set(xlabel="QC RSD (%), values over 100 shown at 100", ylabel="features", title="B  Technical spread per feature")
    a.annotate(f"median {rsd_q.median():.1f}%\n{share20:.0f}% under 20%, {share30:.0f}% under 30%", (0.97, 0.97),
               xycoords="axes fraction", ha="right", va="top", color=INK)
    a = ax[2]
    sh = pd.DataFrame()
    if len(S.align):
        al = S.align.assign(shift=S.align.rt_raw - S.align.rt_ref)
        al = al[al["shift"].abs() <= 5]  # wider pairs are mostly different compounds of the same mass
        sh = al.groupby("file")["shift"].agg(["median", lambda v: v.quantile(.25), lambda v: v.quantile(.75)])
        sh.columns = ["med", "lo", "hi"]
        sh = sh.join(S.files.set_index("file")[["order", "type"]]).sort_values("order")
        for t, c in (("qc", BLUE), ("sample", INK2), ("blank", YELLOW)):
            d = sh[sh.type == t]
            a.errorbar(d.order, d.med, yerr=[d.med - d.lo, d.hi - d.med], fmt="o", color=c, ms=4, lw=1,
                       label={"qc": "pooled QC", "sample": "study sample", "blank": "blank"}[t])
        a.axhline(0, color=INK2, lw=.8)
        a.legend(loc="best")
    a.set(xlabel="injection order", ylabel="RT shift vs reference QC (s), median and IQR", title="C  Retention time moves too")
    fig.tight_layout()
    tq = float(rsd_q.get(S.target["feature"], np.nan)) if S.target else np.nan
    rt_range = (float(sh.med.min()), float(sh.med.max())) if len(sh) else (np.nan, np.nan)
    return save(fig, out, "u3_qc_drift"), dict(median_qc_rsd=float(rsd_q.median()), share_rsd20=share20,
                                               share_rsd30=share30, target_qc_rsd=tq, rt_shift_range_s=rt_range,
                                               n_qc=len(S.qc), n_features=len(X))


def processed(S: Study, norm="pqn", correct=True, imp="half-min", rng=None, boot=None, features=None):
    """One pass of the processing chain on the filtered features. Linear scale.

    Normalisation factors use the whole profile; the filters then pick the features tested.
    """
    cols = S.qc + S.samples
    X = S.X[cols]
    if norm == "pqn":
        X, _ = pqn(X, S.qc)
    elif norm == "total":
        X, _ = total_signal(X)
    X = X.loc[S.keep if features is None else features]
    if correct and len(S.qc) >= 3:
        order = S.files.set_index("file").order
        X = drift_correct(X, order, S.qc, rng=boot)
    return impute(X, imp, rng=rng)


def loo_qc_rsd(S: Study, Xn: pd.DataFrame):
    """QC RSD after drift correction, each QC corrected by a fit to the other QCs only."""
    order = S.files.set_index("file").order
    cols = []
    for q in S.qc:
        others = [c for c in S.qc if c != q]
        cols.append(drift_correct(Xn[others + [q]], order, others)[q])
    return pd.concat(cols, axis=1).mask(Xn[S.qc].isna()).apply(rsd, axis=1)


def stage4_correction(S: Study, out: Path, n_boot: int = 50):
    """Normalisation and QC-based drift correction, with the correction's own uncertainty."""
    keep = S.keep
    raw = S.X.loc[keep, S.qc + S.samples]
    Xn, _ = pqn(S.X[S.qc + S.samples], S.qc)
    Xn = Xn.loc[keep]
    order = S.files.set_index("file").order
    fitted = drift_correct(Xn, order, S.qc)
    rq_raw = raw[S.qc].apply(rsd, axis=1)
    rq_fit = fitted[S.qc].mask(raw[S.qc].isna()).apply(rsd, axis=1)
    rq_loo = loo_qc_rsd(S, Xn)
    f = S.target["feature"]
    rng = np.random.default_rng(1)
    B = pd.DataFrame([np.log2(processed(S, imp="min", boot=rng, features=[f]).loc[f]) for _ in range(n_boot)])
    fig, ax = plt.subplots(1, 2, figsize=(12, 3.6), gridspec_kw=dict(width_ratios=[1.4, 1]))
    a = ax[0]
    o = order[raw.columns]
    for cols, c, lab in ((S.samples, INK2, "study samples"), (S.qc, BLUE, "pooled QCs")):
        a.scatter(o[cols], np.log2(raw.loc[f, cols]), color=c, s=18, alpha=.35, edgecolor="none")
        y = B[cols]
        a.errorbar(o[cols], y.median(), yerr=[y.median() - y.quantile(.025), y.quantile(.975) - y.median()],
                   fmt="o", color=c, ms=4, lw=1, label=f"{lab}: corrected, 95% band over refits")
    a.set(xlabel="injection order", ylabel=f"log2 {S.target['name']} area",
          title="A  One feature: raw (faint) and corrected")
    a.legend(loc="lower right", fontsize=9.5)
    a = ax[1]
    bins = np.linspace(0, 60, 31)
    for v, c, lab in ((rq_raw, LIGHT, f"raw (median {rq_raw.median():.1f}%)"),
                      (rq_loo, ORANGE, f"corrected, QC held out (median {rq_loo.median():.1f}%)"),
                      (rq_fit, BLUE, f"corrected, QC in the fit (median {rq_fit.median():.1f}%)")):
        a.hist(v.dropna().clip(upper=60), bins=bins, histtype="step", lw=2, color=c, label=lab)
    a.set(xlabel="QC RSD (%), values over 60 shown at 60", ylabel="features", title="B  QC spread, scored on held-out QCs")
    a.legend(loc="upper right", fontsize=9.5)
    fig.tight_layout()
    corr_unc = float((B.quantile(.975) - B.quantile(.025)).median() / 2)
    return save(fig, out, "u4_correction"), dict(n_features=len(keep), median_rsd_raw=float(rq_raw.median()),
                                                 median_rsd_fitted=float(rq_fit.median()),
                                                 median_rsd_heldout=float(rq_loo.median()),
                                                 target_correction_halfwidth_log2=corr_unc)


def stage5_missing(S: Study, out: Path, n_draw: int = 50):
    """Missing values: which go missing, and what filling them in does to a fold change."""
    X = S.X[S.samples]
    miss = X.isna().mean(axis=1)
    inten = np.log10(S.X[S.qc].median(axis=1))
    fig, ax = plt.subplots(1, 2, figsize=(12, 3.6))
    a = ax[0]
    # Two causes of gaps, drawn apart: low abundance, and features the pooled QC itself only
    # catches some of the time (detection misses). Each line is the mean per intensity bin,
    # plotted at the bin's median intensity.
    nq = S.X[S.qc].notna().sum(axis=1)
    by_det = {}
    for k, col in zip(sorted(nq.unique(), reverse=True), (BLUE, ORANGE, VIOLET, AQUA)):
        sel = nq == k
        a.scatter(inten[sel], miss[sel] * 100, s=5, color=col, alpha=.25, edgecolor="none")
        nb = 8 if sel.sum() >= 400 else 5
        b = pd.qcut(inten[sel], nb, duplicates="drop")
        g = pd.DataFrame({"x": inten[sel], "y": miss[sel] * 100}).groupby(b, observed=True)
        a.plot(g.x.median(), g.y.mean(), "o-", color=col, lw=2, ms=4,
               label=f"in {k} of {len(S.qc)} QCs (n={int(sel.sum())})")
        by_det[int(k)] = float(miss[sel].mean() * 100)
    a.set(xlabel="log10 median QC intensity", ylabel="% of study samples missing",
          title="A  Gaps follow abundance, and QC detection")
    a.legend(loc="upper right", fontsize=9.5)
    a = ax[1]
    res = {}
    if len(S.groups) == 2:
        ga, gb = (S.group_files(g) for g in S.groups)
        some = miss.loc[S.keep][(miss.loc[S.keep] > 0)].index
        for how in ("half-min", "min"):
            L = np.log2(processed(S, imp=how)[S.samples])
            res[how] = welch(L, ga, gb).loc[some, "log2fc"]
        rng = np.random.default_rng(2)
        draws = [welch(np.log2(processed(S, imp="random below LOD", rng=rng)[S.samples]), ga, gb).loc[some, "log2fc"]
                 for _ in range(n_draw)]
        D = pd.DataFrame(draws)
        res["draw_lo"], res["draw_hi"] = D.quantile(.025), D.quantile(.975)
        o = res["half-min"].sort_values().index
        x = np.arange(len(o))
        a.fill_between(x, res["draw_lo"][o], res["draw_hi"][o], color=LIGHT, lw=0, label="random draws below LOD (95%)")
        a.plot(x, res["half-min"][o], color=BLUE, lw=1.5, label="half-minimum")
        a.plot(x, res["min"][o], color=ORANGE, lw=1, label="minimum")
        a.set(xlabel="features with some missing values (sorted)", ylabel=f"log2 FC {S.groups[1]} / {S.groups[0]}",
              title="B  One fold change, three ways to fill the gaps")
        a.legend(loc="upper left")
        spread = (res["draw_hi"] - res["draw_lo"]).median()
    else:
        spread = np.nan
        a.text(.5, .5, "groups not available", ha="center", transform=a.transAxes)
    fig.tight_layout()
    return save(fig, out, "u5_missing"), dict(pct_values_missing=float(X.isna().mean().mean() * 100),
                                              pct_features_any_missing=float((miss > 0).mean() * 100),
                                              median_fc_interval_from_imputation=float(spread),
                                              pct_missing_by_qc_detection=by_det)


def monte_carlo(S: Study, n: int = 200, seed: int = 3):
    """Re-run the chain n times, re-drawing every choice that one pipeline run fixes."""
    ga, gb = (S.group_files(g) for g in S.groups)
    rng = np.random.default_rng(seed)
    fcs, qs, ps = [], [], []
    for i in range(n):
        norm = rng.choice(["pqn", "total"])
        X = processed(S, norm=norm, imp="random below LOD", rng=rng, boot=rng)
        r = welch(np.log2(X[S.samples]), ga, gb)
        fcs.append(r.log2fc)
        qs.append(pd.Series(bh(r.p.values), index=r.index))
        ps.append(r.p)
    return pd.DataFrame(fcs), pd.DataFrame(qs), pd.DataFrame(ps)


def stage6_biology(S: Study, out: Path, n: int = 200, alpha: float = 0.05, nominal: float = 0.01):
    """Fold changes and named compounds, with and without the carried-forward error.

    Two bars: Benjamini-Hochberg q < alpha (the claim a paper would make) and nominal p < `nominal`
    (the shortlist an exploratory analysis would follow up). A hit "holds" when it clears the same
    bar in at least 95% of re-drawn runs.
    """
    ga, gb = (S.group_files(g) for g in S.groups)
    L = np.log2(processed(S)[S.samples])
    base = welch(L, ga, gb)
    base["q"] = bh(base.p.values)
    F, Q, P = monte_carlo(S, n)
    base["fc_lo"], base["fc_hi"] = F.quantile(.025), F.quantile(.975)
    base["held_q"] = (Q < alpha).mean(axis=0)
    base["held_p"] = (P < nominal).mean(axis=0)
    base["survive"] = base.held_p
    sig_q = base.q < alpha
    hit = base.p < nominal
    robust = hit & (base.held_p >= 0.95)
    fragile = hit & ~robust
    fig, ax = plt.subplots(1, 2, figsize=(13, 4.2), gridspec_kw=dict(width_ratios=[1.2, 1]))
    a = ax[0]
    y = -np.log10(base.p)
    a.scatter(base.log2fc[~hit], y[~hit], s=6, color=LIGHT, edgecolor="none", label=f"p ≥ {nominal}")
    for m, c, lab in ((fragile, ORANGE, f"p < {nominal} once, not in ≥95% of re-drawn runs"),
                      (robust, BLUE, f"p < {nominal} in ≥95% of re-drawn runs")):
        if m.any():
            a.errorbar(base.log2fc[m], y[m], xerr=[base.log2fc[m] - base.fc_lo[m], base.fc_hi[m] - base.log2fc[m]],
                       fmt="o", ms=4, color=c, lw=.8, label=lab)
    thr = base.p[base.q < alpha].max() if sig_q.any() else None
    if thr:
        a.axhline(-np.log10(thr), color=INK2, ls="--", lw=1)
    a.axvline(0, color=INK2, lw=.8)
    a.set(xlabel=f"log2 fold change, {S.groups[1]} vs {S.groups[0]}", ylabel="-log10 p (single run)",
          title=f"A  {len(base)} features, {int(sig_q.sum())} pass FDR {alpha:.0%}")
    a.legend(loc="upper center", bbox_to_anchor=(0.5, -0.18), ncol=2, fontsize=9.5)
    named_panel(S, base, ax[1])
    fig.tight_layout()
    res = dict(n_features=len(base), n_fdr_single=int(sig_q.sum()), n_fdr_held=int((sig_q & (base.held_q >= .95)).sum()),
               n_nominal_single=int(hit.sum()), n_nominal_held=int(robust.sum()), n_runs=n, groups=S.groups,
               n_per_group=[len(ga), len(gb)], min_q=float(base.q.min()),
               median_fc_interval_hits=float((base.fc_hi - base.fc_lo)[hit].median()) if hit.any() else None)
    return save(fig, out, "u6_biology"), res, base


def named_panel(S: Study, base: pd.DataFrame, a, top: int = 10):
    """Without pathway labels: the named compounds a single run would report, and how they hold up."""
    if S.ann is None:
        a.text(.5, .5, "no deposited names", ha="center", transform=a.transAxes)
        return
    names = S.ann.groupby("feature").name.apply(lambda v: " / ".join(dict.fromkeys(v)))
    t = base.join(names.rename("name"), how="inner").sort_values("p").head(top).iloc[::-1]
    yy = np.arange(len(t))
    cols = [BLUE if s >= .95 else (ORANGE if p < .01 else INK2) for s, p in zip(t.survive, t.p)]
    a.errorbar(t.log2fc, yy, xerr=[t.log2fc - t.fc_lo, t.fc_hi - t.log2fc], fmt="none", ecolor=LIGHT, lw=2)
    a.scatter(t.log2fc, yy, c=cols, s=30, zorder=3)
    a.axvline(0, color=INK2, lw=.8)
    lab = [f"{n[:34]}  (p {p:.1g}, held {s:.0%})" for n, p, s in zip(t.name, t.p, t.survive)]
    # labels sit above each row inside the axes, so the panel keeps its width when it
    # stands alone on a phone instead of shrinking behind a column of long tick labels
    a.set_yticks(yy, [""] * len(yy))
    a.tick_params(axis="y", length=0)
    for y_, l_ in zip(yy, lab):
        a.text(0.01, y_ + 0.22, l_, transform=a.get_yaxis_transform(), fontsize=9.5, color=INK, va="bottom")
    a.set_ylim(-0.6, len(yy) - 0.1)
    a.set(xlabel=f"log2 FC {S.groups[1]} / {S.groups[0]}, 95% over re-drawn runs",
          title="B  The named compounds a single run would lead with")


def pathway_test(S: Study, base, Q, alpha):
    """Hypergeometric over-representation over pathways from the deposited list.

    Features with several m/z-compatible compounds are assigned at random in each re-drawn run,
    so annotation ambiguity is carried forward with everything else.
    """
    if S.ann is None or "pathway" not in S.ann.columns:
        return None
    ann = S.ann.dropna(subset=["pathway"])
    ann = ann[ann.feature.isin(base.index)]
    if ann.empty:
        return None
    rng = np.random.default_rng(5)
    by = ann.groupby("feature").pathway.apply(list)
    universe = by.index

    def ora(assign: pd.Series, sig: pd.Series):
        N, n = len(assign), int(sig.loc[assign.index].sum())
        out = {}
        for pw, members in assign.groupby(assign).groups.items():
            K = len(members)
            k = int(sig.loc[members].sum())
            out[pw] = stats.hypergeom.sf(k - 1, N, K, n) if K >= 3 else np.nan
        return pd.Series(out)

    first = by.map(lambda v: v[0])
    single = ora(first, base.q.loc[universe] < alpha)
    runs = []
    for i in range(len(Q)):
        pick = by.map(lambda v: v[rng.integers(len(v))])
        runs.append(ora(pick, Q.iloc[i].loc[universe] < alpha))
    R = pd.DataFrame(runs)
    res = pd.DataFrame({"p_single": single, "p_med": R.median(), "p_lo": R.quantile(.025), "p_hi": R.quantile(.975),
                        "n_features": first.value_counts()}).dropna(subset=["p_single"])
    return res.sort_values("p_single")


# ===========================================================================
# Post 2: one feature, end to end
# ===========================================================================
def feature1_signal(S: Study, out: Path):
    """What a feature is in the raw data: a ridge in m/z x retention time."""
    c = S.cent
    mz0 = S.target["mz"]
    fig, ax = plt.subplots(1, 2, figsize=(12, 3.8), gridspec_kw=dict(width_ratios=[1.3, 1]))
    a = ax[0]
    c = c[(c.mz - mz0).abs() < 0.02]
    sc = a.scatter(c.rt, (c.mz - mz0) / mz0 * 1e6, c=np.log10(c.intensity.clip(lower=1)), cmap=CMAP, s=10,
                   edgecolor="none")
    a.set(xlabel="retention time (s)", ylabel=f"ppm from m/z {mz0:.4f}", ylim=(-40, 40),
          title="A  Every centroid within ±0.02 of the target m/z")
    cb = fig.colorbar(sc, ax=a, pad=0.01)
    cb.set_label("log10 intensity", color=INK2)
    a.axhspan(-10, 10, color=ORANGE, alpha=.08, lw=0)
    a.text(0.01, 0.62, "±10 ppm extraction window", transform=a.transAxes, color=INK2, fontsize=9.5)
    a = ax[1]
    sp = S.spec
    sp = sp[(sp.mz > mz0 - 2) & (sp.mz < mz0 + 3)]
    a.vlines(sp.mz, 0, sp.intensity / sp.intensity.max() * 100, color=INK2, lw=1)
    hit = sp[(sp.mz - mz0).abs() < mz0 * 10e-6]
    a.vlines(hit.mz, 0, hit.intensity / sp.intensity.max() * 100, color=BLUE, lw=2.5)
    a.set(xlabel="m/z", ylabel="relative intensity (%)",
          title=f"B  The apex scan at {sp.scan_rt.iloc[0]:.0f} s" if len(sp) else "B  Apex scan")
    fig.tight_layout()
    return save(fig, out, "f1_signal"), dict(n_centroids=len(c), apex_scan_peaks=len(sp))


def feature2_peak(S: Study, out: Path):
    """From trace to peak: apex, width, area, in every injection."""
    f = S.target["feature"]
    pk = S.peaks[S.peaks.feature == f].set_index("file")
    fig, ax = plt.subplots(1, 2, figsize=(12, 3.6), gridspec_kw=dict(width_ratios=[1.2, 1]))
    a = ax[0]
    e = S.eic[S.eic.file == S.ref_qc].sort_values("rt")
    ps = peak_stats(e, S.target["rt"])
    lo, hi, rt, y = bounds_at(e, ps, 3 * ps["noise"])
    a.plot(rt, y, color=INK, lw=1.5)
    a.fill_between(rt[lo:hi + 1], 0, y[lo:hi + 1].clip(0), color=BLUE, alpha=.3, lw=0, label="integrated area")
    a.annotate("", (ps["apex_rt"] - ps["fwhm"] / 2, ps["apex"] / 2 - ps["base"] / 2),
               (ps["apex_rt"] + ps["fwhm"] / 2, ps["apex"] / 2 - ps["base"] / 2),
               arrowprops=dict(arrowstyle="<->", color=ORANGE, lw=1.5))
    a.text(ps["apex_rt"] + ps["fwhm"] / 2 + 1, ps["apex"] / 2, f"FWHM {ps['fwhm']:.1f} s", color=INK, va="center")
    a.set(xlim=(ps["apex_rt"] - 6 * ps["fwhm"], ps["apex_rt"] + 6 * ps["fwhm"]), xlabel="retention time (s)",
          ylabel="intensity above baseline", title="A  One injection: bounds, apex, width")
    a.legend(loc="upper right")
    a = ax[1]
    for file, g in S.eic.groupby("file"):
        t = S.files.set_index("file").loc[file, "type"]
        col = {"qc": BLUE, "sample": INK2, "blank": YELLOW}.get(t, INK2)
        a.plot(g.rt, g.intensity, color=col, lw=.9 if t != "qc" else 1.6, alpha=.6 if t == "sample" else .9)
    a.plot([], [], color=BLUE, label="pooled QC")
    a.plot([], [], color=INK2, label="study sample")
    if S.blank:
        a.plot([], [], color=YELLOW, label="blank")
    a.set(xlabel="retention time (s, as acquired)", ylabel="intensity", title="B  The same trace in every injection")
    a.legend(loc="upper right")
    fig.tight_layout()
    det = pk.reindex(S.files.file).intensity.notna()
    return save(fig, out, "f2_peak"), dict(fwhm_s=ps["fwhm"], snr=ps["snr"], detected_in=int(det.sum()),
                                           n_files=len(S.files))


def feature3_alignment(S: Study, out: Path):
    """Alignment: the feature's retention time per injection, before and after the warp."""
    f = S.target["feature"]
    pk = S.peaks[S.peaks.feature == f].merge(S.files[["file", "order", "type"]], on="file").sort_values("order")
    fig, ax = plt.subplots(1, 2, figsize=(12, 3.6))
    a = ax[0]
    a.plot(pk.order, pk.rt, "o-", color=LIGHT, ms=4, lw=1, label="as acquired")
    a.plot(pk.order, pk.rt_corr, "o-", color=BLUE, ms=4, lw=1.5, label="after alignment")
    a.set(xlabel="injection order", ylabel="retention time (s)", title=f"A  {S.target['name']} apex per injection")
    a.legend(loc="best")
    a = ax[1]
    wide = np.nan
    if len(S.align):
        al = S.align.assign(before=S.align.rt_raw - S.align.rt_ref, after=S.align.rt_corr - S.align.rt_ref)
        wide = float((al.before.abs() > 5).mean() * 100)
        al = al[al.before.abs() <= 5].assign(bin=lambda d: (d.rt_ref // 20) * 20 + 10)
        for col, c, lab in (("before", LIGHT, "before"), ("after", BLUE, "after")):
            for _, g in al.groupby("file"):
                m = g.groupby("bin")[col].median()
                a.plot(m.index, m.values, color=c, lw=.8, alpha=.6)
            a.plot([], [], color=c, label=f"{lab} alignment")
        a.axhline(0, color=INK2, lw=.8)
        a.axvline(S.target["rt"], color=ORANGE, lw=1, ls="--")
        a.legend(loc="best")
    a.set(xlabel="retention time (s)", ylabel="median offset from reference QC (s)", title="B  Every injection's drift, in 20 s bins")
    fig.tight_layout()
    return save(fig, out, "f3_alignment"), dict(rt_sd_raw=float(pk.rt.std()), rt_sd_aligned=float(pk.rt_corr.std()),
                                                n_landmarks=int(len(S.align)), pct_landmark_pairs_over_5s=wide)


def feature4_annotation(S: Study, out: Path, ppm_tol: float = 10.0):
    """Annotation: accurate mass, isotope ratio, MS2 fragments, precursor offset, confidence level."""
    formula, frags = _target_chem(S)
    mz_th = S.target["mz_theoretical"]
    fig, ax = plt.subplots(1, 3, figsize=(14, 3.8), gridspec_kw=dict(width_ratios=[1.5, 1, 1]))
    a = ax[0]
    matched = []
    if S.ms2 is not None and len(S.ms2):
        best = S.ms2.groupby(["file", "scan"]).intensity.sum().idxmax()
        sp = S.ms2[(S.ms2.file == best[0]) & (S.ms2.scan == best[1])]
        rel = sp.intensity / sp.intensity.max() * 100
        a.vlines(sp.mz, 0, rel, color=LIGHT, lw=1.2)
        for fformula, label in frags.items():
            m = ion_mass(fformula, S.charge)
            hit = sp[(sp.mz - m).abs() <= m * ppm_tol * 1e-6]
            if len(hit):
                j = hit.intensity.idxmax()
                err = (sp.mz[j] - m) / m * 1e6
                matched.append(dict(ion=fformula, loss=label, mz_th=m, mz_obs=sp.mz[j], ppm=err, rel=rel[j]))
                a.vlines(sp.mz[j], 0, rel[j], color=BLUE, lw=2)
                a.text(sp.mz[j], rel[j] + 2, f"{fformula}{'+' if S.charge > 0 else '−'}", rotation=90, fontsize=8.5,
                       ha="center", va="bottom", color=INK)
        a.set(xlabel="m/z", ylabel="relative intensity (%)", ylim=(0, 135),
              title=f"A  MS2 of the precursor: {len(matched)} of {len(frags)} expected product ions")
    a = ax[1]
    # precursor m/z offset per injection: recorded precursor vs the MS1 apex m/z
    off = pd.DataFrame()
    if S.ms2 is not None and len(S.ms2):
        pre = S.ms2.groupby(["file", "scan"]).precursor_mz.first().reset_index()
        ms1 = S.eic.dropna(subset=["mz_obs"]).groupby("file").apply(
            lambda g: np.average(g.mz_obs, weights=g.intensity) if g.intensity.sum() > 0 else np.nan, include_groups=False)
        pre["ms1"] = pre.file.map(ms1)
        pre["offset_ppm"] = (pre.precursor_mz - pre.ms1) / pre.ms1 * 1e6
        off = pre.merge(S.files[["file", "order"]], on="file")
        a.scatter(off.order, off.offset_ppm, color=BLUE, s=16)
        med = off.groupby("order").offset_ppm.median()
        a.axhline(off.offset_ppm.median(), color=ORANGE, lw=1.5, label=f"median {off.offset_ppm.median() + 0:+.2f} ppm")
        a.axhspan(-10, 10, color=LIGHT, alpha=.3, lw=0)
        a.legend(loc="best")
    a.set(xlabel="injection order", ylabel="precursor − MS1 apex (ppm)", title="B  Precursor m/z offset")
    a = ax[2]
    a.axis("off")
    ms1_err = (S.target["mz"] - mz_th) / mz_th * 1e6
    dep = None
    if S.ann is not None:
        d = S.ann[S.ann.feature == S.target["feature"]]
        dep = d.name.tolist() if len(d) else []
    n_frag = len(matched)
    level = "2 (diagnostic MS2)" if n_frag >= 2 and abs(ms1_err) <= 5 else ("3 (mass and isotope only)" if abs(ms1_err) <= 5 else "4")
    flag = "confident" if n_frag >= 3 else ("check" if n_frag >= 1 else "low")
    lines = [("Formula", formula or "—"), ("Theoretical m/z", f"{mz_th:.4f}"),
             ("Consensus m/z", f"{S.target['mz']:.4f}  ({ms1_err:+.1f} ppm)"),
             ("Product ions matched", f"{n_frag} of {len(frags)} (≤{ppm_tol:.0f} ppm)"),
             ("Study's own list, this platform", ", ".join(dep[:3]) if dep else "not listed at this m/z"),
             ("MSI level", level), ("Confidence flag", flag)]
    for i, (k, v) in enumerate(lines):
        a.text(0, 0.9 - i * 0.13, k, fontsize=10, color=INK2, transform=a.transAxes)
        a.text(0, 0.9 - i * 0.13 - 0.055, v, fontsize=10, color=INK, transform=a.transAxes, weight="bold")
    a.set_title("C  The evidence, summed", loc="left")
    fig.tight_layout()
    return save(fig, out, "f4_annotation"), dict(ms1_ppm=ms1_err, fragments=matched, level=level, flag=flag,
                                                 deposited=dep, precursor_offset_ppm=float(off.offset_ppm.median())
                                                 if len(off) else None)


def feature5_value(S: Study, out: Path):
    """From peak area to the number in the statistics table."""
    f = S.target["feature"]
    cols = S.qc + S.samples
    raw = S.X.loc[f, cols]
    Xn, factors = pqn(S.X[cols], S.qc)
    order = S.files.set_index("file").order
    Xc = drift_correct(Xn, order, S.qc)
    Xi = impute(Xc, "half-min")
    steps = pd.DataFrame({"area": raw, "normalised": Xn.loc[f], "drift-corrected": Xc.loc[f],
                          "imputed": Xi.loc[f]})
    steps["log2"] = np.log2(steps.imputed)
    smp = steps.loc[S.samples].dropna(subset=["area"])
    pick = smp.index[np.argsort(smp.area.values)[len(smp) // 2]]
    fig, ax = plt.subplots(1, 2, figsize=(12, 3.6), gridspec_kw=dict(width_ratios=[1, 1.2]))
    a = ax[0]
    # Raw peak area against the value that enters the test, one dot per study sample. Dots on
    # the diagonal mean processing changed nothing; the spread along it is the between-sample range.
    cols_ = ["area", "normalised", "drift-corrected"]
    n_gaps = int(steps.loc[S.samples, "area"].isna().sum())
    if n_gaps:
        cols_.append("imputed")
    L = np.log2(steps.loc[S.samples, cols_].astype(float))
    gcol = {}
    if len(S.groups) == 2:
        for i, g in enumerate(S.groups):
            for s in S.group_files(g):
                gcol[s] = [BLUE, ORANGE][i]
    a.scatter(L["area"], L[cols_[-1]], s=22, color=[gcol.get(s, INK2) for s in L.index], alpha=.8,
              edgecolor="none", zorder=3)
    lo, hi = float(L.min().min()) - .15, float(L.max().max()) + .15
    a.plot([lo, hi], [lo, hi], color=INK2, lw=1, ls="--", zorder=1)
    a.set(xlim=(lo, hi), ylim=(lo, hi), aspect="equal",
          xlabel=f"log2 peak area (raw)", ylabel=f"log2 {S.target['name']} entering the test",
          title="A  Processing barely moves each sample")
    step_move = (L[cols_[-1]] - L["area"]).abs()
    spread = L[cols_[-1]].quantile([.25, .75]).diff().iloc[-1]
    a = ax[1]
    if len(S.groups) == 2:
        for i, g in enumerate(S.groups):
            v = steps.loc[S.group_files(g), "log2"].dropna()
            x = np.full(len(v), i) + np.random.default_rng(i).uniform(-.12, .12, len(v))
            a.scatter(x, v, color=[BLUE, ORANGE][i], s=16, alpha=.7, edgecolor="none")
            a.errorbar(i + .28, v.mean(), yerr=1.96 * v.std(ddof=1) / np.sqrt(len(v)), fmt="o", color=INK, ms=6, lw=1.5)
        a.set_xticks([0, 1], [f"{g} (n={len(S.group_files(g))})" for g in S.groups])
        r = welch(np.log2(Xi.loc[[f], S.samples]), *(S.group_files(g) for g in S.groups))
        a.set(ylabel=f"log2 {S.target['name']}",
              title=f"B  Into the test: log2 FC {r.log2fc.iloc[0]:+.2f}, p = {r.p.iloc[0]:.2g}")
        res = dict(log2fc=float(r.log2fc.iloc[0]), p=float(r.p.iloc[0]))
    else:
        res = {}
    fig.tight_layout()
    res.update(example_sample=pick, pqn_factor=float(factors[pick]), n_sample_gaps=n_gaps,
               median_abs_processing_shift_log2=float(step_move.median()),
               max_abs_processing_shift_log2=float(step_move.max()),
               between_sample_iqr_log2=float(spread))
    return save(fig, out, "f5_value"), res
