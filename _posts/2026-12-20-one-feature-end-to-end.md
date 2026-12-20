---
layout: post
title: "One feature, end to end"
date: 2026-12-20 00:10:00
description: "Following a single LC-MS feature, tryptophan at m/z 203.0827, from raw centroids to the number that enters the statistics."
tags: metabolomics lc-ms annotation methods walkthrough
categories: science methods
giscus_comments: true
related_posts: true
thumbnail: "assets/img/blogs/2026-12-20-feature/f4_annotation.png"
---

A "feature" in untargeted metabolomics is a row in a table: an m/z, a retention time, and an intensity per sample. It's easy to forget how many decisions sit behind that row. This post follows one of them, tryptophan in negative mode, from the raw signal to the value a t-test sees.

The data are the same public study as the [instrument-to-biology walkthrough]({% post_url 2026-12-20-instrument-to-biology %}): Metabolomics Workbench **ST004581**, one negative-mode LC-MS method, 41 injections (34 study samples, 4 pooled QCs, 3 process blanks). The notebook that draws every figure is in the [site repo](https://github.com/insilijo/insilijo.github.io/tree/main/notebooks/lcms-walkthroughs).

## 1. Raw signal: a ridge in m/z and time

{% include figure.liquid loading="eager" path="assets/img/blogs/2026-12-20-feature/f1_signal.png" class="img-fluid rounded z-depth-1" zoomable=true alt="Centroids near m/z 203.0827 plotted by retention time and ppm offset, and the apex MS1 spectrum" caption="A: every centroid within ±0.02 of m/z 203.0827 in the first pooled QC, by retention time and ppm offset; shading is the ±10 ppm extraction window. B: the apex scan, with the tryptophan ion in blue." %}

Before any software calls it a feature, tryptophan is 902 centroids that line up within about a ppm of each other between 134 and 140 s, with a tail that runs to around 195 s. The same mass shows up again at 99 s, about a hundred times weaker: a different compound at the same exact mass, told apart only by when it elutes. That second ridge is the reason a feature is defined by m/z *and* retention time.

## 2. Peak: bounds, apex, width

{% include figure.liquid loading="lazy" path="assets/img/blogs/2026-12-20-feature/f2_peak.png" class="img-fluid rounded z-depth-1" zoomable=true alt="Tryptophan peak with integrated area and full width at half maximum, and the same extracted-ion trace overlaid for every injection" caption="A: one QC injection; shaded area is the integral between the points where the signal falls to three times the noise floor; FWHM is the full width at half maximum. B: the same ±10 ppm trace in every injection, as acquired." %}

The peak is narrow (2.1 s at half height) and tall (about 1,300 times the noise floor). The peak finder called it in 38 of 41 injections; the three misses are the process blanks, which is what you want to see. One term sample runs about four times higher than the median, which stays in as biology rather than being clipped as an outlier.

## 3. Alignment: putting every injection on one time axis

{% include figure.liquid loading="lazy" path="assets/img/blogs/2026-12-20-feature/f3_alignment.png" class="img-fluid rounded z-depth-1" zoomable=true alt="Tryptophan apex retention time per injection before and after alignment, and per-injection median retention offsets across the run before and after" caption="A: tryptophan's apex per injection, as acquired (grey) and after landmark alignment (blue). B: each injection's median offset from the reference QC in 20 s bins, using landmark pairs within 5 s; the dashed line marks tryptophan." %}

Alignment tightens tryptophan's retention time across injections from an SD of 0.47 s to 0.28 s. Panel B is the more useful lesson, though. Drift on this system is under a second, and where landmarks are dense the warp is harmless. Where they're sparse, in the first 30 s and around 250 to 300 s, the warp *adds* up to 10 s of error in a few injections. Of the landmark pairs matched within ±45 s, 28% were more than 5 s apart, mostly different compounds of the same mass. With drift this small, the better choice is to skip the warp and let the grouping tolerance absorb it.

## 4. Annotation: what the evidence supports

{% include figure.liquid loading="lazy" path="assets/img/blogs/2026-12-20-feature/f4_annotation.png" class="img-fluid rounded z-depth-1" zoomable=true alt="MS2 spectrum of the precursor with four expected tryptophan product ions labelled, precursor m/z offset per injection, and a summary of the annotation evidence" caption="A: the most intense MS2 spectrum of m/z 203.0827; blue lines are product ions whose exact masses match expected tryptophan fragments within 10 ppm. B: recorded precursor m/z minus the MS1 apex m/z, per MS2 scan. C: the evidence and the level it supports." %}

The name comes from stacking independent pieces of evidence, each with its own error:

1. **Accurate mass:** the consensus m/z is 203.0827, +0.6 ppm from tryptophan's [M-H]-.
2. **Isotope pattern:** M+1 at 12.0% of M against 12.8% expected.
3. **Fragments:** all four expected product ions are there within 1.1 ppm: C8H6N- at 116.0505 (the base peak), C2H4NO2- at 74.0248, C10H8N- at 142.0661, and C10H11N2- at 159.0926 (loss of CO2).
4. **Precursor offset:** the m/z the instrument records for each MS2 precursor sits within a fraction of a ppm of the MS1 apex here. On Agilent Q-TOF data I correct this offset per batch and per assay within ±10 ppm before matching MS/MS, because it isn't always this clean.

That supports **MSI level 2** (probable structure from diagnostic fragments) with a confident flag. It isn't level 1: that needs an authentic standard run on the same system to match retention time and spectrum. The study's own negative-mode compound list doesn't name anything at this mass, so the name rests on the spectrum alone. I'd rather carry "level 2, confident" in the table than a bare name, since a bare name reads as level 1 to anyone downstream.

## 5. The value that enters the statistics

{% include figure.liquid loading="lazy" path="assets/img/blogs/2026-12-20-feature/f5_value.png" class="img-fluid rounded z-depth-1" zoomable=true alt="One sample's tryptophan value through each processing step, and tryptophan by group with means and confidence intervals" caption="A: one study sample's log2 tryptophan value after each step. B: final log2 values by group; black points are means with 95% confidence intervals." %}

For a typical sample, the peak area is 24.52 on a log2 scale. Dividing by its PQN factor (1.03) takes it to 24.47, removing the QC drift trend to 24.42, and with no gap to fill it enters the test at 24.42. Across the groups, tryptophan doesn't move: log2 fold change 0.00, p = 1.0, preterm against term.

That's a null result, and a well-measured one. Every step from centroid to name held up, so the "no difference" is about the biology and not about the measurement. The stages where the error actually grows (integration rules, a drift fit on four QCs, filling gaps) are covered in the [instrument-to-biology post]({% post_url 2026-12-20-instrument-to-biology %}).
