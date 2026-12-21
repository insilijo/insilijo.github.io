---
layout: page
title: LC-MS walkthroughs
description: "One public LC-MS study, followed from instrument to biology: where uncertainty enters each processing stage, and one feature, tryptophan, traced end to end."
importance: 3
img: assets/img/blogs/2026-12-20-uncertainty/u6_biology.png
category: science
page_art: lcms
---

Two walkthroughs on one public dataset, Metabolomics Workbench study **ST004581**. [Part 1](#instrument-to-biology) follows the whole dataset through six processing stages and keeps the error each one adds. [Part 2](#one-feature-end-to-end) follows a single feature, tryptophan, from raw centroids to the value that enters the statistics.

<div class="stat-strip">
  <div class="stat"><span class="stat-num">41</span><span class="stat-label">injections from one public study</span></div>
  <div class="stat"><span class="stat-num">2,750</span><span class="stat-label">features followed through six stages</span></div>
  <div class="stat"><span class="stat-num">17.8%</span><span class="stat-label">median QC RSD across features</span></div>
  <div class="stat"><span class="stat-num">0</span><span class="stat-label">features pass FDR 5%</span></div>
  <div class="stat"><span class="stat-num">1</span><span class="stat-label">lead holds in at least 95% of re-drawn runs</span></div>
</div>

## Part 1. From instrument to biology: where the error goes {#instrument-to-biology}

Every untargeted metabolomics result is the last step of a chain: an ion hits a detector, a peak gets drawn around it, the peak becomes a number, the number gets normalised, corrected, filled in and tested. Each link adds error, and most pipelines report the end of the chain as if the earlier links were exact. This walkthrough follows one real dataset through six stages and keeps the error at each stage instead of throwing it away.

The data are public: Metabolomics Workbench study **ST004581**. I used one of its four LC-MS methods (negative mode): 41 injections, made up of 34 study samples (25 from term and 9 from preterm births), 4 injections of a pooled QC sample spread through the run, and 3 process blanks. The feature I follow by name is tryptophan; the rest of the 2,750 features ride along. Every figure and number here is rebuilt from a notebook in the [site repo](https://github.com/insilijo/insilijo.github.io/tree/main/notebooks/lcms-walkthroughs), and [Part 2](#one-feature-end-to-end) follows tryptophan alone from raw centroids to the statistics table.

### 1. The raw peak and its noise

{% include plot_panels.liquid loading="eager" base="assets/img/blogs/2026-12-20-uncertainty/u1_raw_peak" panels="a,b,c" grow="1.41,1.08,1.00" alt="Three panels: tryptophan extracted-ion chromatogram on a log scale with its noise floor; mass error per scan across the peak; the apex MS1 spectrum with the M and M+1 isotope peaks" caption="A: tryptophan [M-H]- in the first pooled QC, ±10 ppm extraction, log scale; dashed line is the detection floor. B: mass error per scan, coloured by intensity (the exported m/z carries four decimals, so errors fall on a 0.5 ppm grid). C: the apex scan; the grey line beside M+1 is a different ion 0.02 Da away." %}

At the instrument, the measurement is in good shape. The peak sits 1,300 times above the detection floor, the intensity-weighted mass error is +0.4 ppm with a scan-to-scan spread of 1.6 ppm, and the M+1 isotope comes in at 12.0% of the main peak against 12.8% expected for C11H12N2O2. Two more things: a second, much smaller peak at 99 s has the same mass (a different compound, separated only by retention time), and the M+1 peak has a neighbour 0.02 Da away that a lower-resolution instrument would merge into it.

### 2. The integrated area, with a range

{% include plot_panels.liquid loading="lazy" base="assets/img/blogs/2026-12-20-uncertainty/u2_integration" panels="a,b" grow="1.41,0.95" alt="Tryptophan peak with four integration boundary rules marked, and a histogram of the area under re-drawn noise" caption="A: the same peak integrated under four boundary rules. B: 2,000 re-draws of the trace noise inside the 3x-noise bounds." %}

Turning the peak into one number is where the first real choice comes in. Re-drawing the noise 2,000 times moves the area by a CV of 0.06%, which is nothing. Changing the boundary rule moves it by 25% (from half-height to 3x noise), and by 5% among the three rules pipelines actually use. At this signal level the uncertainty is in the rule, not the noise, which is why applying one rule the same way to every sample matters more than which rule you pick.

### 3. Drift and spread across the pooled QCs

{% include plot_panels.liquid loading="lazy" base="assets/img/blogs/2026-12-20-uncertainty/u3_qc_drift" panels="a,b,c" grow="1.13,1.15,1.16" alt="QC intensities across injection order, a histogram of QC relative standard deviation per feature, and retention time shift per injection" caption="A: each line is one feature in the four pooled-QC injections, scaled to its own median; tryptophan in blue. B: QC RSD per feature (2,750 features). C: retention time shift against the first QC, median and interquartile range of matched landmarks." %}

The pooled QC is the same material injected four times, so any spread in it is technical. Across 2,750 features the median QC RSD is 17.8%; 55% of features are under 20% and 71% under 30%. Tryptophan sits at 14.5%. Retention time barely moves on this system (median shifts between -0.7 and +0.8 s), so the technical error here is in intensity, not time.

### 4. Normalisation and drift correction, and the correction's own error

{% include plot_panels.liquid loading="lazy" base="assets/img/blogs/2026-12-20-uncertainty/u4_correction" panels="a,b" grow="1.32,1.03" alt="Tryptophan values before and after drift correction with bootstrap bands, and QC RSD distributions raw, corrected with QCs in the fit, and corrected with each QC held out" caption="A: tryptophan per injection, raw (faint) and after PQN plus QC drift correction; bars are the 95% range over 50 bootstrap refits of the drift model. B: QC RSD on the 921 features kept for statistics, scored three ways." %}

Before any statistics I kept features seen in at least three of four QCs, at least three times the blank, and in at least half of one group: 921 of 2,750. Then the usual two steps: probabilistic quotient normalisation against the QC profile, and a per-feature drift fit through the QCs.

This is where the chain can fool you. Scored on the same QCs the drift line was fitted to, the median QC RSD drops from 18.0% to 10.7%, which looks like progress. Scored on each QC held out of its own fit, it's 18.5%, no better than raw. Four QCs can't support a drift model; the line follows their noise. The refits also move tryptophan by ±0.28 log2 (±22%) depending on which QCs the fit leans on: error added by the step meant to remove it.

### 5. Missing values

{% include plot_panels.liquid loading="lazy" base="assets/img/blogs/2026-12-20-uncertainty/u5_missing" panels="a,b" grow="1.18,1.19" alt="Share of samples missing per feature against QC intensity, and the fold change of each gappy feature under three ways of filling gaps" caption="A: missingness per feature against median QC intensity, split by how many of the four pooled QCs detect the feature; lines are means per intensity bin. B: Pre/Term log2 fold change for kept features with gaps, under half-minimum, minimum, and 50 random fills below the detection limit (grey, 95% range)." %}

A quarter of all values (24.7%) are missing, and 74% of features have at least one gap. Two things drive the gaps. For features the pooled QC catches every time, they follow abundance: 20% missing in the lowest-intensity bin, 6% in the highest, so a missing value says "below what the peak picker could call," not "absent." Features the QC itself catches only three or two times in four are missing in 32% and 56% of samples at any intensity; that's the peak picker missing them, not low abundance. How you fill the gaps changes the answer: across random fills below the detection limit, the median feature's fold change has a 95% range of 0.63 log2, 1.5-fold, before any biology enters.

### 6. Fold changes, with and without the carried error

{% include plot_panels.liquid loading="lazy" base="assets/img/blogs/2026-12-20-uncertainty/u6_biology" panels="a,b" grow="1.62,1.46" alt="Volcano plot of preterm versus term with fold-change intervals on nominal hits, and the named compounds a single run would report with how often each held" caption="A: Pre vs Term, Welch t-test on one processing run; error bars span the 95% range of the fold change over 200 re-drawn runs. B: the ten named features with the lowest p, names from the study's own deposited list matched by m/z; held is the share of re-drawn runs where p stays under 0.01." %}

One processing run fixes a normalisation, a drift fit, a set of fills and a name for each feature. To carry that forward I re-ran the chain 200 times, each time re-drawing the normalisation (PQN or total signal), a bootstrap of the drift fit, the fills below the detection limit, and the choice among compounds that share a mass, and repeated the test.

- **At FDR 5%:** nothing, in the single run or any other. The lowest q-value is 0.25.
- **At nominal p < 0.01:** 7 features in the single run. One of them stays under 0.01 in at least 95% of re-drawn runs.
- **That one:** m/z 149.0607 at 186 s, 3-phenylpropionate (hydrocinnamate) in the study's own compound list, 2.7-fold higher in the preterm group (log2 1.17 to 1.49 across runs).
- **Tryptophan:** no difference (log2 fold change 0.00, p = 1.0).

Pregnanediol disulfate, the most obvious biological story here, holds in under half the runs.

### What survives

One lead: 3-phenylpropionate, a gut-microbial metabolite, 2.7-fold higher in preterm and stable under every processing choice I re-drew (9 preterm, 25 term, HIV and LTBI status not adjusted for). Everything else on the shortlist depends on choices a methods section would describe in one line. The compound list carries no pathway labels, so there's no pathway layer here.

Report the stage at which a result stops being stable, not just the p-value at the end.

## Part 2. One feature, end to end {#one-feature-end-to-end}

A "feature" in untargeted metabolomics is a row in a table: an m/z, a retention time, and an intensity per sample. It's easy to forget how many decisions sit behind that row. This part follows one of them, tryptophan in negative mode, from the raw signal to the value a t-test sees.

The data are the same public study as [Part 1](#instrument-to-biology): Metabolomics Workbench **ST004581**, one negative-mode LC-MS method, 41 injections (34 study samples, 4 pooled QCs, 3 process blanks). The notebook that draws every figure is in the [site repo](https://github.com/insilijo/insilijo.github.io/tree/main/notebooks/lcms-walkthroughs).

### 1. Raw signal: a ridge in m/z and time

{% include plot_panels.liquid loading="eager" base="assets/img/blogs/2026-12-20-feature/f1_signal" panels="a,b" grow="1.30,1.02" alt="Centroids near m/z 203.0827 plotted by retention time and ppm offset, and the apex MS1 spectrum" caption="A: every centroid within ±0.02 of m/z 203.0827 in the first pooled QC, by retention time and ppm offset; shading is the ±10 ppm extraction window. B: the apex scan, with the tryptophan ion in blue." %}

Before any software calls it a feature, tryptophan is 902 centroids that line up within a ppm of each other between 134 and 140 s, with a tail to 195 s. The same mass shows up again at 99 s, a hundred times weaker: a different compound at the same exact mass, told apart only by when it elutes. That second ridge is the reason a feature is defined by m/z *and* retention time.

### 2. Peak: bounds, apex, width

{% include plot_panels.liquid loading="lazy" base="assets/img/blogs/2026-12-20-feature/f2_peak" panels="a,b" grow="1.24,1.04" alt="Tryptophan peak with integrated area and full width at half maximum, and the same extracted-ion trace overlaid for every injection" caption="A: one QC injection; shaded area is the integral between the points where the signal falls to three times the noise floor; FWHM is the full width at half maximum. B: the same ±10 ppm trace in every injection, as acquired." %}

The peak is narrow (2.1 s at half height) and tall (1,300 times the noise floor). The peak finder called it in 38 of 41 injections; the three misses are the process blanks, which is what you want to see. One term sample runs four times the median; it stays in as biology, not clipped as an outlier.

### 3. Alignment: putting every injection on one time axis

{% include plot_panels.liquid loading="lazy" base="assets/img/blogs/2026-12-20-feature/f3_alignment" panels="a,b" grow="1.17,1.13" alt="Tryptophan apex retention time per injection before and after alignment, and per-injection median retention offsets across the run before and after" caption="A: tryptophan's apex per injection, as acquired (grey) and after landmark alignment (blue). B: each injection's median offset from the reference QC in 20 s bins, using landmark pairs within 5 s; the dashed line marks tryptophan." %}

Alignment tightens tryptophan's retention time across injections from an SD of 0.47 s to 0.28 s. Panel B is the more useful lesson, though. Drift on this system is under a second, and where landmarks are dense the warp is harmless. Where they're sparse, in the first 30 s and around 250 to 300 s, the warp *adds* up to 10 s of error in a few injections. Of the landmark pairs matched within ±45 s, 28% were more than 5 s apart, mostly different compounds of the same mass. With drift this small, the better choice is to skip the warp and let the grouping tolerance absorb it.

### 4. Annotation: what the evidence supports

{% include plot_panels.liquid loading="lazy" base="assets/img/blogs/2026-12-20-feature/f4_annotation" panels="a,b,c" grow="1.39,1.03,0.97" alt="MS2 spectrum of the precursor with four expected tryptophan product ions labelled, precursor m/z offset per injection, and a summary of the annotation evidence" caption="A: the most intense MS2 spectrum of m/z 203.0827; blue lines are product ions whose exact masses match expected tryptophan fragments within 10 ppm. B: recorded precursor m/z minus the MS1 apex m/z, per MS2 scan. C: the evidence and the level it supports." %}

The name comes from stacking independent pieces of evidence, each with its own error:

1. **Accurate mass:** the consensus m/z is 203.0827, +0.6 ppm from tryptophan's [M-H]-.
2. **Isotope pattern:** M+1 at 12.0% of M against 12.8% expected.
3. **Fragments:** all four expected product ions are there within 1.1 ppm: C8H6N- at 116.0505 (the base peak), C2H4NO2- at 74.0248, C10H8N- at 142.0661, and C10H11N2- at 159.0926 (loss of CO2).
4. **Precursor offset:** the m/z the instrument records for each MS2 precursor sits within a fraction of a ppm of the MS1 apex here. On Agilent Q-TOF data I correct this offset per batch and per assay within ±10 ppm before matching MS/MS, because it isn't always this clean.

Mass, isotopes and all four diagnostic fragments agree: it's tryptophan, **MSI level 2, confident**.

### 5. The value that enters the statistics

{% include plot_panels.liquid loading="lazy" base="assets/img/blogs/2026-12-20-feature/f5_value" panels="a,b" grow="1.12,1.50" alt="Raw tryptophan peak area against the processed value for each study sample, close to the diagonal, and tryptophan by group with means and confidence intervals" caption="A: each dot is one study sample (blue term, orange preterm): raw peak area against the value after PQN and drift correction; on the dashed line, processing changed nothing. Tryptophan has no gaps, so nothing is filled. B: final log2 values by group; black points are means with 95% confidence intervals." %}

For a typical sample, the peak area is 24.52 on a log2 scale. Dividing by its PQN factor (1.03) takes it to 24.47, and removing the QC drift trend to 24.42, the value that enters the test. Across all 34 samples the two steps move values by a median of 0.10 log2 (at most 0.27), against an interquartile spread of 0.49 log2 between samples. Across the groups, tryptophan doesn't move: log2 fold change 0.00, p = 1.0, preterm against term.

That's a null result, and a well-measured one. Every step from centroid to name held up, so the "no difference" is about the biology and not about the measurement. The stages where the error actually grows (integration rules, a drift fit on four QCs, filling gaps) are covered in [Part 1](#instrument-to-biology).
