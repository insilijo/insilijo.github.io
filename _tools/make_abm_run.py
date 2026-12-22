"""Turn a recorded agent-based run (a run record, .json or .json.gz)
into the small JSON that assets/js/abm-run.js plays back.

    python _tools/make_abm_run.py run.json.gz assets/json/abm/trichodesmium_96h.json

Only run output goes into the file: cell positions, types and stores per frame,
two fields cropped to where the cells are, and population means. No model, code
or parameters.
"""
import base64
import gzip
import json
import math
import sys

FIELDS = {"co2": ("CO2", "µM", False), "nh3": ("ammonium", "µM", False)}
TYPE_LABELS = {"PA": "carbon-fixing", "DZ": "nitrogen-fixing"}
# measured means and standard errors the run is compared with (Gardner, Hodge & Boyle 2019, Fig. 5)
BANDS = {"gly": (0.455, 0.044), "cph": (0.0939, 0.0131)}


def load(path):
    op = gzip.open if path.endswith(".gz") else open
    with op(path, "rt") as f:
        return json.load(f)


def main(src, out, every=1):
    r = load(src)
    F = r["frames"][::every]
    types = r["cell_types"]
    mw = {v["label"]: v["mw_g_per_mmol"] for v in r["stores"].values()}
    dx = r["grid"]["dx_um"]
    # the view: every cell of the run, with a margin, snapped to whole voxels
    xs = [x for f in F for x in f["cells"]["x_um"]]
    ys = [y for f in F for y in f["cells"]["y_um"]]
    ix0 = max(0, int(min(xs) // dx) - 1)
    iy0 = max(0, int(min(ys) // dx) - 1)
    ix1 = min(r["grid"]["nx"], int(max(xs) // dx) + 2)
    iy1 = min(r["grid"]["ny"], int(max(ys) // dx) + 2)
    view = [ix0 * dx, iy0 * dx, ix1 * dx, iy1 * dx]
    frames, fields = [], {}
    for k, (label, units, log) in FIELDS.items():
        vals = [v for f in F for row in f["fields"][k][iy0:iy1] for v in row[ix0:ix1]]
        tr = (lambda v: math.log10(max(v, 1e-6))) if log else (lambda v: v)
        lo, hi = min(tr(v) for v in vals), max(tr(v) for v in vals)
        q = []
        for f in F:
            b = bytes(int(round(255 * (tr(v) - lo) / (hi - lo or 1)))
                      for row in f["fields"][k][iy0:iy1] for v in row[ix0:ix1])
            q.append(base64.b64encode(b).decode())
        show = (lambda v: f"{10 ** v:.2g}") if log else (lambda v: f"{v:.3g}")
        fields[k] = {"label": label, "units": units, "log": log, "lo": show(lo), "hi": show(hi), "frames": q}
    for f in F:
        c = f["cells"]
        frames.append({
            "t": round(f["t_h"], 2), "light": round(f["light"], 1),
            "dz": round(f["snapshot"]["dz_fraction"], 3),
            "cells": {"x": [round(v) for v in c["x_um"]], "y": [round(v) for v in c["y_um"]], "k": c["type"],
                      "gly": [round(v * mw["glycogen"], 3) for v in c["store:glycogen"]],
                      "cph": [round(v * mw["cph"], 4) for v in c["store:cph"]]}})
    t = [f["t"] for f in frames]
    # the run's 12 h light : 12 h dark schedule (frame times are rounded, so
    # reading dark spells off the frames' light can be off by one frame)
    nights = [[d + 12.0, min(d + 24.0, t[-1])] for d in range(0, int(t[-1]), 24) if d + 12.0 < t[-1]]
    series = {"t": t,
              "gly": [round(f["snapshot"]["glycogen_g_per_gdw"], 4) for f in F],
              "cph": [round(f["snapshot"]["cph_g_per_gdw"], 4) for f in F],
              "cells": [f["snapshot"]["cells"] for f in F]}
    band = {k: [round(m - s, 4), round(m + s, 4)] for k, (m, s) in BANDS.items()}
    D = {"grid": {"dx_um": dx}, "view": view, "field_box": [ix0, iy0, ix1 - ix0, iy1 - iy0],
         "cell_um": 10, "type_labels": [TYPE_LABELS.get(x, x) for x in types],
         "store_max": {"gly": 0.6, "cph": 0.2}, "fields": fields, "frames": frames, "series": series,
         "nights": nights,
         "charts": [
             {"title": "Glycogen, g per g dry weight", "lines": [{"key": "gly", "label": "model", "colour": "gly"}],
              "band": band["gly"], "band_label": "measured mean ± standard error"},
             {"title": "Cyanophycin, g per g dry weight", "lines": [{"key": "cph", "label": "model", "colour": "cph"}],
              "band": band["cph"], "band_label": "measured mean ± standard error"},
             {"title": "Cells", "lines": [{"key": "cells", "label": "cells", "colour": "accent"}]}]}
    with open(out, "w") as f:
        json.dump(D, f, separators=(",", ":"))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 1)
