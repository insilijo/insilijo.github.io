#!/usr/bin/env python3
"""Stage A of the LC-MS walkthroughs: raw mzML -> small, public intermediate tables.

Runs where the raw files are (a local copy of the public Metabolomics Workbench
study ST004581). Writes compact CSVs into ./data that the notebook
(walkthroughs.ipynb) turns into every figure and number in the two posts.

Only open, general methods are used: pyOpenMS mass-trace feature finding,
landmark-based retention-time alignment, m/z + RT grouping, and an extracted-ion
chromatogram (EIC) / MS2 pull for one target feature.

Usage (from the repo root, in an env with pyopenms, numpy, pandas):

    python notebooks/lcms-walkthroughs/extract_st004581.py \
        --mzml-dir /path/to/st004581_raw \
        --method Method3 \
        --metadata /path/to/sample_metadata.csv --id-col CLIENT_IDENTIFIER --group-col GROUP

Nothing outside --out is written. Raw files are only read.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import time
from collections import Counter
from pathlib import Path

import numpy as np
import pandas as pd

try:
    import pyopenms as oms
except ImportError:  # pragma: no cover
    sys.exit("pyopenms is required (it is already a dependency of the untargeted-metabolomics env).")

PROTON = 1.007276
# Candidate walkthrough features, in order of preference. Tryptophan first: it is
# measured on every major platform and its fragmentation is well characterised.
TARGETS = {
    "pos": [
        ("tryptophan", "[M+H]+", 205.09715),
        ("phenylalanine", "[M+H]+", 166.08626),
        ("kynurenine", "[M+H]+", 209.09207),
        ("hippurate", "[M+H]+", 180.06552),
    ],
    "neg": [
        ("tryptophan", "[M-H]-", 203.08260),
        ("phenylalanine", "[M-H]-", 164.07170),
        ("hippurate", "[M-H]-", 178.05097),
        ("urate", "[M-H]-", 167.02106),
    ],
}


# ----------------------------------------------------------------------------
# file classification
# ----------------------------------------------------------------------------
def sample_type(name: str) -> str:
    u = name.upper()
    if "COLU" in u:
        return "sample"
    if "CMTRX" in u or "MTRX" in u or "POOL" in u or "QC" in u:
        return "qc"
    if "PRCS" in u or "BLANK" in u or "BLK" in u:
        return "blank"
    return "other"


def method_of(name: str) -> str:
    m = re.match(r"(Method\d+)", name)
    return m.group(1) if m else "all"


def seq_key(name: str):
    """Fallback injection order from Metabolon-style names: Method3_Set181307_03_COLU-00966."""
    nums = [int(x) for x in re.findall(r"\d+", name)]
    return tuple(nums[1:3]) if len(nums) >= 3 else tuple(nums)


# ----------------------------------------------------------------------------
# per-file processing
# ----------------------------------------------------------------------------
def load(path: Path) -> oms.MSExperiment:
    exp = oms.MSExperiment()
    oms.MzMLFile().load(str(path), exp)
    exp.sortSpectra(True)
    return exp


def polarity(exp: oms.MSExperiment) -> str:
    for s in exp:
        if s.getMSLevel() == 1:
            pol = s.getInstrumentSettings().getPolarity()
            if pol == oms.IonSource.Polarity.NEGATIVE:
                return "neg"
            if pol == oms.IonSource.Polarity.POSITIVE:
                return "pos"
    return "unknown"


def find_features(exp: oms.MSExperiment, noise: float, ppm: float) -> pd.DataFrame:
    ms1 = oms.MSExperiment()
    for s in exp:
        if s.getMSLevel() == 1:
            ms1.addSpectrum(s)
    mtd = oms.MassTraceDetection()
    p = mtd.getDefaults()
    p.setValue("mass_error_ppm", float(ppm))
    p.setValue("noise_threshold_int", float(noise))
    mtd.setParameters(p)
    quiet(mtd)
    try:  # pyOpenMS >= 3.5 returns the traces
        traces = mtd.run(ms1, 0)
    except Exception:  # other pyOpenMS versions fill a list in place
        traces = []
        mtd.run(ms1, traces, 0)
    epd = oms.ElutionPeakDetection()
    p = epd.getDefaults()
    p.setValue("width_filtering", "fixed")
    epd.setParameters(p)
    quiet(epd)
    try:
        split = epd.detectPeaks(traces)
    except Exception:  # pyOpenMS versions differ in call signature
        split = []
        epd.detectPeaks(traces, split)
    ffm = oms.FeatureFindingMetabo()
    p = ffm.getDefaults()
    p.setValue("isotope_filtering_model", "none")
    p.setValue("remove_single_traces", "false")
    p.setValue("mz_scoring_by_elements", "false")
    p.setValue("report_convex_hulls", "true")
    ffm.setParameters(p)
    quiet(ffm)
    fm = oms.FeatureMap()
    try:
        ffm.run(split, fm)
    except Exception:  # pyOpenMS versions differ in call signature
        ffm.run(split, fm, [])
    rows = []
    for f in fm:
        hulls = f.getConvexHulls()
        if hulls:
            pts = np.vstack([h.getHullPoints() for h in hulls])
            rt0, rt1 = float(pts[:, 0].min()), float(pts[:, 0].max())
        else:
            rt0 = rt1 = float(f.getRT())
        rows.append((f.getMZ(), f.getRT(), f.getIntensity(), rt0, rt1, f.getWidth()))
    return pd.DataFrame(rows, columns=["mz", "rt", "intensity", "rt_start", "rt_end", "fwhm"])


def eic(exp: oms.MSExperiment, mz: float, ppm: float, rt_lo: float, rt_hi: float) -> pd.DataFrame:
    tol = mz * ppm * 1e-6
    out = []
    for s in exp:
        if s.getMSLevel() != 1:
            continue
        rt = s.getRT()
        if rt < rt_lo or rt > rt_hi:
            continue
        mzs, ints = s.get_peaks()
        sel = (mzs >= mz - tol) & (mzs <= mz + tol)
        if sel.any():
            k = np.argmax(ints[sel])
            out.append((rt, float(ints[sel].sum()), float(mzs[sel][k])))
        else:
            out.append((rt, 0.0, np.nan))
    return pd.DataFrame(out, columns=["rt", "intensity", "mz_obs"])


def spectrum_near(exp: oms.MSExperiment, rt: float, mz: float, halfwidth: float = 4.0) -> pd.DataFrame:
    best, dbest = None, 1e9
    for s in exp:
        if s.getMSLevel() == 1 and abs(s.getRT() - rt) < dbest:
            best, dbest = s, abs(s.getRT() - rt)
    if best is None:
        return pd.DataFrame(columns=["mz", "intensity"])
    mzs, ints = best.get_peaks()
    sel = (mzs > mz - halfwidth) & (mzs < mz + halfwidth)
    df = pd.DataFrame({"mz": mzs[sel], "intensity": ints[sel]})
    df["scan_rt"] = best.getRT()
    return df


def centroids_near(exp: oms.MSExperiment, mz: float, rt: float, dmz: float = 0.05, drt: float = 60.0) -> pd.DataFrame:
    rows = []
    for s in exp:
        if s.getMSLevel() != 1 or abs(s.getRT() - rt) > drt:
            continue
        mzs, ints = s.get_peaks()
        sel = (mzs > mz - dmz) & (mzs < mz + dmz)
        rows += [(s.getRT(), float(a), float(b)) for a, b in zip(mzs[sel], ints[sel])]
    return pd.DataFrame(rows, columns=["rt", "mz", "intensity"])


def ms2_near(exp: oms.MSExperiment, mz: float, rt: float, ppm: float, rt_win: float) -> pd.DataFrame:
    rows = []
    for idx, s in enumerate(exp):
        if s.getMSLevel() != 2 or not s.getPrecursors():
            continue
        pre = s.getPrecursors()[0]
        if abs(pre.getMZ() - mz) > mz * ppm * 1e-6 or abs(s.getRT() - rt) > rt_win:
            continue
        ce = pre.getMetaValue("collision energy") if pre.metaValueExists("collision energy") else np.nan
        mzs, ints = s.get_peaks()
        for a, b in zip(mzs, ints):
            rows.append((idx, s.getRT(), pre.getMZ(), ce, float(a), float(b)))
    return pd.DataFrame(rows, columns=["scan", "rt", "precursor_mz", "collision_energy", "mz", "intensity"])


# ----------------------------------------------------------------------------
# alignment + grouping
# ----------------------------------------------------------------------------
def landmarks(ref: pd.DataFrame, other: pd.DataFrame, ppm: float, max_shift: float) -> pd.DataFrame:
    r = ref[ref.intensity >= ref.intensity.quantile(0.7)].sort_values("mz")
    o = other.sort_values("mz").reset_index(drop=True)
    omz = o.mz.values
    rows = []
    for _, x in r.iterrows():
        tol = x.mz * ppm * 1e-6
        lo, hi = np.searchsorted(omz, x.mz - tol), np.searchsorted(omz, x.mz + tol)
        if hi <= lo:
            continue
        cand = o.iloc[lo:hi]
        cand = cand[(cand.rt - x.rt).abs() <= max_shift]
        if len(cand) == 1:
            rows.append((x.mz, x.rt, float(cand.rt.iloc[0])))
    return pd.DataFrame(rows, columns=["mz", "rt_ref", "rt_raw"])


def rt_warp(lm: pd.DataFrame, bin_s: float = 30.0):
    """Piecewise-linear warp from binned median RT shifts; identity if too few landmarks."""
    if len(lm) < 20:
        return lambda t: np.asarray(t, float)
    lm = lm.assign(shift=lm.rt_raw - lm.rt_ref)
    bins = np.floor(lm.rt_raw / bin_s)
    med = lm.groupby(bins).agg(rt=("rt_raw", "median"), shift=("shift", "median"), n=("shift", "size"))
    med = med[med.n >= 3]
    if len(med) < 2:
        s = float(lm["shift"].median())
        return lambda t: np.asarray(t, float) - s
    x, y = med.rt.values, med["shift"].values
    return lambda t: np.asarray(t, float) - np.interp(np.asarray(t, float), x, y)


def group(features: pd.DataFrame, ppm: float, rt_tol: float) -> pd.DataFrame:
    f = features.sort_values("mz").reset_index(drop=True)
    gap = np.diff(f.mz.values) / f.mz.values[1:] * 1e6
    mzc = np.concatenate([[0], np.cumsum(gap > ppm)])
    f["mzc"] = mzc
    f = f.sort_values(["mzc", "rt_corr"]).reset_index(drop=True)
    new = np.ones(len(f), bool)
    new[1:] = (f.mzc.values[1:] != f.mzc.values[:-1]) | (np.diff(f.rt_corr.values) > rt_tol)
    f["cid"] = np.cumsum(new) - 1
    return f


# ----------------------------------------------------------------------------
def quiet(*algs):
    for alg in algs:
        try:
            alg.setLogType(oms.LogType.NONE)
        except Exception:
            pass


def pick(cols, *names):
    low = {c.lower(): c for c in cols}
    for n in names:
        if n.lower() in low:
            return low[n.lower()]
    return None


def deposited_annotations(path: Path, sheet, table: pd.DataFrame, ppm: float, polarity: str = "") -> pd.DataFrame:
    """Map consensus features to the study's own deposited compound list by ion m/z only.

    m/z-only matching is MSI level 3 at best; ambiguous matches are kept as several rows so the
    notebook can carry the ambiguity forward instead of picking one.
    """
    if path.suffix.lower() in (".xlsx", ".xls"):
        d = pd.read_excel(path, sheet_name=sheet or 0)
    else:
        d = pd.read_csv(path, sep=None, engine="python")
    name = pick(d.columns, "CHEMICAL_NAME", "BIOCHEMICAL", "metabolite_identification", "metabolite_name", "name")
    mass = pick(d.columns, "MASS", "mass_to_charge", "mz", "m/z", "quantified m/z", "QUANTIFIED_MZ")
    path_ = pick(d.columns, "SUB_PATHWAY", "SUB PATHWAY", "SUPER_PATHWAY", "SUPER PATHWAY", "PATHWAY")
    super_ = pick(d.columns, "SUPER_PATHWAY", "SUPER PATHWAY")
    plat = pick(d.columns, "PLATFORM", "platform")
    if not (name and mass):
        print(f"annotations: need name and m/z columns, found {list(d.columns)[:12]}", flush=True)
        return pd.DataFrame()
    keep = [c for c in (name, mass, path_, super_, plat) if c]
    d = d[keep].dropna(subset=[mass]).copy()
    d[mass] = pd.to_numeric(d[mass], errors="coerce")
    d = d.dropna(subset=[mass]).rename(columns={name: "name", mass: "mz_ref"})
    if path_:
        d = d.rename(columns={path_: "pathway"})
    if super_ and super_ != path_:
        d = d.rename(columns={super_: "super_pathway"})
    if plat:
        d = d.rename(columns={plat: "platform"})
    if "platform" in d.columns and polarity in ("pos", "neg"):
        plat = d.platform.astype(str).str.lower()
        same = plat.str.contains(polarity) | plat.str.contains("positive" if polarity == "pos" else "negative")
        if same.any():
            d = d[same]
    ref = d.sort_values("mz_ref").reset_index(drop=True)
    rows = []
    for _, f in table[["feature", "mz"]].iterrows():
        tol = f.mz * ppm * 1e-6
        lo, hi = np.searchsorted(ref.mz_ref.values, f.mz - tol), np.searchsorted(ref.mz_ref.values, f.mz + tol)
        for _, r in ref.iloc[lo:hi].iterrows():
            rows.append({"feature": f.feature, "ppm_error": (f.mz - r.mz_ref) / r.mz_ref * 1e6, **r.to_dict()})
    return pd.DataFrame(rows)


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--mzml-dir", required=True, type=Path)
    ap.add_argument("--method", default=None, help="file-name prefix to keep, e.g. Method3 (default: the commonest)")
    ap.add_argument("--metadata", type=Path, default=None, help="CSV or XLSX with one row per sample")
    ap.add_argument("--id-col", default=None, help="metadata column whose value appears in the mzML file name")
    ap.add_argument("--group-col", default=None, help="metadata column holding the biological group")
    ap.add_argument("--out", type=Path, default=Path(__file__).resolve().parent / "data")
    ap.add_argument("--noise", type=float, default=1e4, help="mass-trace noise threshold (intensity)")
    ap.add_argument("--ppm", type=float, default=10.0)
    ap.add_argument("--rt-tol", type=float, default=15.0, help="seconds, for grouping after alignment")
    ap.add_argument("--max-shift", type=float, default=45.0, help="seconds, for landmark matching")
    ap.add_argument("--min-qc-frac", type=float, default=0.5, help="keep consensus features seen in this share of QCs")
    ap.add_argument("--target", default=None, help="name from the built-in list, or MZ,RT")
    ap.add_argument("--max-files", type=int, default=None)
    ap.add_argument("--annotations", type=Path, default=None,
                    help="the study's deposited compound table (CSV/XLSX): name, ion m/z, pathway columns")
    ap.add_argument("--annotation-sheet", default=None, help="sheet name if --annotations is an xlsx")
    a = ap.parse_args(argv)

    files = sorted(a.mzml_dir.glob("*.mzML")) + sorted(a.mzml_dir.glob("*.mzml"))
    if not files:
        sys.exit(f"no mzML in {a.mzml_dir}")
    methods = Counter(method_of(f.name) for f in files)
    meth = a.method or methods.most_common(1)[0][0]
    files = [f for f in files if method_of(f.name) == meth or meth == "all"]
    files = sorted(files, key=lambda f: seq_key(f.stem))
    if a.max_files:
        files = files[: a.max_files]
    a.out.mkdir(parents=True, exist_ok=True)
    print(f"{len(files)} files for {meth} (methods present: {dict(methods)})", flush=True)

    meta = None
    if a.metadata:
        meta = pd.read_excel(a.metadata) if a.metadata.suffix.lower() in (".xlsx", ".xls") else pd.read_csv(a.metadata)

    # ---- pass 1: features per file ----------------------------------------
    per_file, info, pol = {}, [], None
    for i, f in enumerate(files):
        t = time.time()
        exp = load(f)
        pol = pol or polarity(exp)
        dt = exp.getDateTime().get() if exp.getDateTime() else ""
        feats = find_features(exp, a.noise, a.ppm)
        per_file[f.name] = feats
        n1 = sum(1 for s in exp if s.getMSLevel() == 1)
        n2 = sum(1 for s in exp if s.getMSLevel() == 2)
        info.append(dict(file=f.name, type=sample_type(f.name), acquired=dt, n_ms1=n1, n_ms2=n2, n_features=len(feats)))
        print(f"  [{i+1}/{len(files)}] {f.name}: {len(feats)} features, {n1} MS1 / {n2} MS2, {time.time()-t:.0f}s", flush=True)
        del exp

    fi = pd.DataFrame(info)
    valid = fi.acquired.str.len().gt(0) & ~fi.acquired.str.startswith("0000")
    if valid.all():
        fi = fi.sort_values("acquired")
    fi["order"] = np.arange(1, len(fi) + 1)
    fi["group"] = fi["type"]
    if meta is not None and a.id_col and a.group_col:
        ids = meta[[a.id_col, a.group_col]].dropna().astype(str)
        def lookup(fn):
            hits = ids[[str(v) in fn for v in ids[a.id_col]]]
            return hits[a.group_col].iloc[0] if len(hits) == 1 else None
        g = fi.file.map(lookup)
        fi.loc[g.notna() & (fi.type == "sample"), "group"] = g
    fi["polarity"] = pol

    # ---- pass 2: align to the first QC (or first file) -----------------------
    qcs = fi[fi.type == "qc"].file.tolist()
    ref_name = qcs[0] if qcs else fi.file.iloc[0]
    ref = per_file[ref_name]
    align_rows, allf = [], []
    for name, feats in per_file.items():
        if name == ref_name:
            warp = lambda t: np.asarray(t, float)
            lm = pd.DataFrame(columns=["mz", "rt_ref", "rt_raw"])
        else:
            lm = landmarks(ref, feats, a.ppm, a.max_shift)
            warp = rt_warp(lm)
        if len(lm):
            lm = lm.assign(file=name, rt_corr=warp(lm.rt_raw.values))
            align_rows.append(lm)
        allf.append(feats.assign(file=name, rt_corr=warp(feats.rt.values)))
    allf = pd.concat(allf, ignore_index=True)
    g = group(allf, a.ppm, a.rt_tol)

    cons = g.groupby("cid").agg(mz=("mz", "median"), rt=("rt_corr", "median"), n_files=("file", "nunique"))
    wide = g.pivot_table(index="cid", columns="file", values="intensity", aggfunc="max")
    wide = wide.reindex(columns=fi.file.tolist())
    qc_cols = [c for c in qcs if c in wide.columns]
    keep = wide[qc_cols].notna().mean(axis=1) >= a.min_qc_frac if qc_cols else wide.notna().sum(axis=1) >= 3
    cons, wide = cons[keep], wide[keep]
    cons.insert(0, "feature", [f"M{m:.4f}T{r:.0f}" for m, r in zip(cons.mz, cons.rt)])
    table = pd.concat([cons.reset_index(drop=True), wide.reset_index(drop=True).astype("float32")], axis=1)
    table.to_csv(a.out / "consensus.csv.gz", index=False, float_format="%.5g")
    # per-file peak bounds for the kept features (for integration-uncertainty plots)
    gk = g[g.cid.isin(cons.index)][["cid", "file", "mz", "rt", "rt_corr", "intensity", "rt_start", "rt_end", "fwhm"]]
    gk = gk.merge(cons[["feature"]], left_on="cid", right_index=True).drop(columns="cid")
    gk.to_csv(a.out / "peaks.csv.gz", index=False, float_format="%.6g")
    if align_rows:
        pd.concat(align_rows).to_csv(a.out / "alignment.csv.gz", index=False, float_format="%.6g")
    print(f"consensus: {len(table)} features kept (>= {a.min_qc_frac:.0%} of {len(qc_cols)} QCs)", flush=True)

    # ---- pass 3: the walkthrough feature ------------------------------------
    pol_key = pol if pol in TARGETS else "pos"
    if a.target and "," in a.target:
        mz_t, rt_t = map(float, a.target.split(","))
        cand = [("custom", "", mz_t)]
    else:
        cand = [t for t in TARGETS[pol_key] if not a.target or t[0] == a.target]
        rt_t = None
    chosen = None
    for name, adduct, mz_t in cand:
        tol = mz_t * a.ppm * 1e-6
        hit = table[(table.mz - mz_t).abs() <= tol]
        if rt_t is not None:
            hit = hit[(hit.rt - rt_t).abs() <= 30]
        if len(hit):
            best = hit.iloc[np.argmax(hit[qc_cols].median(axis=1).values if qc_cols else hit.n_files.values)]
            chosen = dict(name=name, adduct=adduct, mz_theoretical=mz_t, feature=best.feature,
                          mz=float(best.mz), rt=float(best.rt))
            break
    if chosen is None:
        print("no walkthrough target found; pass --target MZ,RT", flush=True)
    else:
        print(f"walkthrough feature: {chosen}", flush=True)
        eics, ms2s, spec = [], [], None
        for i, f in enumerate(files):
            exp = load(f)
            # use this file's own RT for the target (undo the warp via its peak table)
            pk = gk[(gk.feature == chosen["feature"]) & (gk.file == f.name)]
            rt_here = float(pk.rt.iloc[0]) if len(pk) else chosen["rt"]
            e = eic(exp, chosen["mz"], a.ppm, rt_here - 60, rt_here + 60).assign(file=f.name)
            eics.append(e)
            m2 = ms2_near(exp, chosen["mz"], rt_here, 20.0, 20.0)
            if len(m2):
                ms2s.append(m2.assign(file=f.name))
            if spec is None and f.name in qc_cols:
                spec = spectrum_near(exp, rt_here, chosen["mz"]).assign(file=f.name)
                centroids_near(exp, chosen["mz"], rt_here).assign(file=f.name).to_csv(
                    a.out / "target_centroids.csv.gz", index=False, float_format="%.7g")
            del exp
        pd.concat(eics).to_csv(a.out / "target_eic.csv.gz", index=False, float_format="%.7g")
        if ms2s:
            pd.concat(ms2s).to_csv(a.out / "target_ms2.csv.gz", index=False, float_format="%.7g")
        if spec is not None:
            spec.to_csv(a.out / "target_ms1_spectrum.csv", index=False, float_format="%.7g")

    if a.annotations:
        ann = deposited_annotations(a.annotations, a.annotation_sheet, table, a.ppm, pol)
        if len(ann):
            ann.to_csv(a.out / "deposited_annotations.csv.gz", index=False, float_format="%.6g")
            print(f"annotations: {ann.feature.nunique()} features matched by m/z to the deposited list", flush=True)

    fi.to_csv(a.out / "files.csv", index=False)
    json.dump(dict(study="ST004581", method=meth, polarity=pol, n_files=len(files), reference_qc=ref_name,
                   params=dict(noise=a.noise, ppm=a.ppm, rt_tol=a.rt_tol, max_shift=a.max_shift,
                               min_qc_frac=a.min_qc_frac),
                   pyopenms=oms.__version__, target=chosen),
              open(a.out / "run.json", "w"), indent=2)
    print(f"done -> {a.out}", flush=True)


if __name__ == "__main__":
    main()
