---
layout: post
title: "From instrument to biology: where the error goes"
date: 2026-12-20 09:00:00
description: "One public LC-MS study, six processing stages, and the uncertainty each one adds and passes on. Which conclusions are left standing at the end?"
tags: metabolomics lc-ms uncertainty methods walkthrough
categories: science methods
giscus_comments: true
related_posts: true
thumbnail: "assets/img/blogs/2026-12-20-uncertainty/u6_biology.png"
---

Every untargeted metabolomics result is the last step of a chain: an ion hits a detector, a peak gets drawn around it, the peak becomes a number, the number gets normalised, corrected, filled in and tested. Each link adds a bit of error, and most pipelines report the end of the chain as if the earlier links were exact. This walkthrough follows one real dataset through six stages and keeps the error at each stage instead of throwing it away.

The data are public: Metabolomics Workbench study **ST004581**, run on the Metabolon platform. I used one of its four LC-MS methods (negative mode): 41 injections, made up of 34 study samples (25 from term and 9 from preterm births), 4 injections of a pooled QC sample spread through the run, and 3 process blanks. The feature I follow by name is tryptophan; the rest of the 2,750 features ride along. Every figure and number here is rebuilt from a notebook in the [site repo](https://github.com/insilijo/insilijo.github.io/tree/main/notebooks/lcms-walkthroughs), and the [companion post]({% post_url 2026-12-20-one-feature-end-to-end %}) follows tryptophan alone from raw centroids to the statistics table.

## 1. The raw peak and its noise

{% include figure.liquid loading="eager" path="assets/img/blogs/2026-12-20-uncertainty/u1_raw_peak.png" class="img-fluid rounded z-depth-1" zoomable=true alt="Three panels: tryptophan extracted-ion chromatogram on a log scale with its noise floor; mass error per scan across the peak; the apex MS1 spectrum with the M and M+1 isotope peaks" caption="A: tryptophan [M-H]- in the first pooled QC, ±10 ppm extraction, log scale; dashed line is the detection floor. B: mass error per scan, coloured by intensity (the exported m/z carries four decimals, so errors fall on a 0.5 ppm grid). C: the apex scan; the grey line beside M+1 is a different ion 0.02 Da away." %}

At the instrument, the measurement is in good shape. The peak sits about 1,300 times above the detection floor, the intensity-weighted mass error is +0.4 ppm with a scan-to-scan spread of 1.6 ppm, and the M+1 isotope comes in at 12.0% of the main peak against 12.8% expected for C11H12N2O2. Two things are already worth noting: a second, much smaller peak at 99 s has the same mass (a different compound, separated only by retention time), and the M+1 peak has a neighbour 0.02 Da away that a lower-resolution instrument would merge into it.

## 2. The integrated area, with a range

{% include figure.liquid loading="lazy" path="assets/img/blogs/2026-12-20-uncertainty/u2_integration.png" class="img-fluid rounded z-depth-1" zoomable=true alt="Tryptophan peak with four integration boundary rules marked, and a histogram of the area under re-drawn noise" caption="A: the same peak integrated under four boundary rules. B: 2,000 re-draws of the trace noise inside the 3x-noise bounds." %}

Turning the peak into one number is where the first real choice comes in. Re-drawing the noise 2,000 times moves the area by a CV of 0.06%, which is nothing. Changing the boundary rule moves it by 25% (from half-height to 3x noise), and by about 5% among the three rules a pipeline would plausibly use. At this signal level the uncertainty is in the rule, not the noise, which is why applying one rule the same way to every sample matters more than which rule you pick.

## 3. Drift and spread across the pooled QCs

{% include figure.liquid loading="lazy" path="assets/img/blogs/2026-12-20-uncertainty/u3_qc_drift.png" class="img-fluid rounded z-depth-1" zoomable=true alt="QC intensities across injection order, a histogram of QC relative standard deviation per feature, and retention time shift per injection" caption="A: each line is one feature in the four pooled-QC injections, scaled to its own median; tryptophan in blue. B: QC RSD per feature (2,750 features). C: retention time shift against the first QC, median and interquartile range of matched landmarks." %}

The pooled QC is the same material injected four times, so any spread in it is technical. Across 2,750 features the median QC RSD is 17.8%; 55% of features are under 20% and 71% under 30%. Tryptophan sits at 14.5%. Retention time barely moves on this system (median shifts between -0.7 and +0.8 s), so for this dataset the technical error is in intensity, not in time.

## 4. Normalisation and drift correction, and the correction's own error

{% include figure.liquid loading="lazy" path="assets/img/blogs/2026-12-20-uncertainty/u4_correction.png" class="img-fluid rounded z-depth-1" zoomable=true alt="Tryptophan values before and after drift correction with bootstrap bands, and QC RSD distributions raw, corrected with QCs in the fit, and corrected with each QC held out" caption="A: tryptophan per injection, raw (faint) and after PQN plus QC drift correction; bars are the 95% range over 50 bootstrap refits of the drift model. B: QC RSD on the 921 features kept for statistics, scored three ways." %}

Before any statistics I kept features seen in at least three of four QCs, at least three times the blank, and in at least half of one group: 921 of 2,750. Then the usual two steps: probabilistic quotient normalisation against the QC profile, and a per-feature drift fit through the QCs.

This is where the chain can fool you. Scored on the same QCs the drift line was fitted to, the median QC RSD drops from 18.0% to 10.7%, which looks like progress. Scored on each QC held out of its own fit, it's 18.5%, no better than raw. Four QCs can't support a drift model; the line follows their noise. The refits also show the correction moving tryptophan by about ±0.28 log2 (roughly ±22%) depending on which QCs it leans on, which is error added by the step meant to remove it.

## 5. Missing values

{% include figure.liquid loading="lazy" path="assets/img/blogs/2026-12-20-uncertainty/u5_missing.png" class="img-fluid rounded z-depth-1" zoomable=true alt="Share of samples missing per feature against QC intensity, and the fold change of each gappy feature under three ways of filling gaps" caption="A: missingness per feature against median QC intensity; the line is the decile mean. B: Pre/Term log2 fold change for kept features with gaps, under half-minimum, minimum, and 50 random fills below the detection limit (grey, 95% range)." %}

A quarter of all values (24.7%) are missing, and 74% of features have at least one gap. The gaps aren't random: they pile up at low intensity, which means a missing value mostly says "below what the peak picker could call," not "absent." (I ran no gap-filling step that re-integrates the raw signal, which most production pipelines do; that would shrink this stage.) How you fill them changes the answer: across random fills below the detection limit, the median feature's fold change has a 95% range of 0.63 log2, about 1.5-fold, before any biology enters.

## 6. Fold changes, with and without the carried error

{% include figure.liquid loading="lazy" path="assets/img/blogs/2026-12-20-uncertainty/u6_biology.png" class="img-fluid rounded z-depth-1" zoomable=true alt="Volcano plot of preterm versus term with fold-change intervals on nominal hits, and the named compounds a single run would report with how often each held" caption="A: Pre vs Term, Welch t-test on one processing run; error bars span the 95% range of the fold change over 200 re-drawn runs. B: the ten named features with the lowest p, names from the study's own deposited list matched by m/z; held is the share of re-drawn runs where p stays under 0.01." %}

One processing run fixes a normalisation, a drift fit, a set of fills and a name for each feature. To carry that forward I re-ran the chain 200 times, each time re-drawing the normalisation (PQN or total signal), a bootstrap of the drift fit, the fills below the detection limit, and the choice among compounds that share a mass, and repeated the test.

- **At FDR 5%:** nothing, in the single run or any other. The lowest q-value is 0.25.
- **At nominal p < 0.01:** 7 features in the single run. One of them stays under 0.01 in at least 95% of re-drawn runs.
- **That one:** m/z 149.0607 at 186 s, which matches 3-phenylpropionate (hydrocinnamate) by mass in the study's own compound list, about 2.7-fold higher in the preterm group (log2 1.17 to 1.49 across runs).
- **Tryptophan:** no difference (log2 fold change 0.00, p = 1.0).

The pregnanediol disulfate match, the one with the most obvious biological story here, holds in under half the runs.

## What survives

Not much, and that's the point. With 9 preterm and 25 term samples, HIV and LTBI status left unadjusted, and four QCs to correct drift, this dataset supports one lead: a mass-only (MSI level 3) match to a gut-microbial metabolite that holds up under every processing choice I could re-draw. Everything else on the shortlist depends on choices a methods section would describe in one line. I'd also stop short of a pathway claim: the compound list I had carries no pathway labels, and putting pathway names on level-3 matches would add a layer of confidence the data haven't earned.

The habit I'd take from this is simple: report the stage at which a result stops being stable, not just the p-value at the end.
