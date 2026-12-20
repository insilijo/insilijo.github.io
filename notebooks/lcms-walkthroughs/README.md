# LC-MS walkthroughs

Source for the *LC-MS walkthroughs* project page, in two parts: *From instrument to biology* (where uncertainty enters an untargeted
LC-MS measurement) and *One feature, end to end*. Every figure and number in them is rebuilt
from here, on public data only.

## Data

Metabolomics Workbench study **ST004581** (Metabolon platform, public). Raw mzML are not
committed. Two steps:

1. **Extract** (where the raw files are; needs `pyopenms`, `numpy`, `pandas`):

   ```bash
   python notebooks/lcms-walkthroughs/extract_st004581.py \
       --mzml-dir /path/to/ST004581/mzml --method Method3 \
       --metadata /path/to/sample_metadata.csv --id-col <ID column> --group-col <group column> \
       --annotations /path/to/deposited_compound_table.csv
   ```

   Writes small tables to `data/`: per-file info, the consensus feature table (features seen in
   at least half the pooled QCs), per-file peaks, RT-alignment landmarks, the deposited
   compound list matched by m/z, and the raw EIC, centroids, MS1 and MS2 spectra for one
   walkthrough feature.

2. **Figures** (anywhere; needs `numpy`, `pandas`, `scipy`, `matplotlib`, `jupyter`):

   ```bash
   jupyter nbconvert --to notebook --execute --inplace notebooks/lcms-walkthroughs/walkthroughs.ipynb
   ```

   Writes PNGs to `assets/img/blogs/2026-12-20-uncertainty/` and `.../2026-12-20-feature/`,
   and every quoted number to `data/numbers.json`.

## Methods (all general and public)

pyOpenMS mass-trace feature finding; landmark-based retention-time alignment to the first
pooled QC; m/z + RT grouping; probabilistic quotient normalisation; per-feature QC drift
correction (LOWESS with 6+ QCs, linear otherwise); detection-limit imputation; Welch t-tests
with Benjamini-Hochberg control; hypergeometric pathway over-representation on the study's own
deposited compound list matched by m/z. Stage 6 re-draws every processing choice that one run
fixes (normalisation, a bootstrap of the drift fit, fills below the detection limit, the name
picked among m/z-compatible compounds) and keeps results that hold in at least 95% of runs.

## What the current data are

`data/` was written by one run of the extraction on a local copy of ST004581, method 3
(negative mode): 41 injections, 34 study samples (GROUP_ID Term 25, Pre 9), 4 pooled QCs
(CMTRX) and 3 process blanks, pyOpenMS 3.5.0. The compound list is the study's own deposited
list (names and m/z, no pathway labels), matched by m/z within 10 ppm and polarity.

Two findings shape the posts and are worth knowing before reusing the code: the landmark RT
warp adds error where landmarks are sparse (drift on this system is under a second, so the
warp is better skipped), and a drift fit through four QCs does not lower held-out QC RSD.
