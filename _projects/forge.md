---
layout: page
title: Forge
description: An analysis platform for metabolomics and multiomics data, from public or uploaded data through QC, preprocessing, statistics, integration and pathway context.
importance: 1
img: assets/img/projects/forge/network_thumb.png
category: science
page_art: forge
---

**The problem.**{:.lead-in} A typical untargeted metabolomics experiment produces tens of thousands of features, many uncharacterized, with missing values, batch effects and normalization choices to make before any biology appears. Those choices interact, and they change the answer. In most labs they are made once, in an R or Python session, with no record a collaborator can inspect and no way to rerun them on the next dataset without rebuilding them by hand.

**The idea.**{:.lead-in} [Forge](https://www.insilijo.science), which I build under Insilijo Science, treats the analysis pipeline as a scientific object in its own right: configured, recorded, inspectable and reusable, the same way the data is.

**Before and after.**{:.lead-in} Before, a preprocessing decision such as half-minimum imputation followed by median normalization and Pareto scaling lives in someone's script, and a reviewer sees only the final plot. In Forge, the same sequence is set in a control panel, saved as a named profile next to the QC plots it produced, and applied unchanged to the next study, so a collaborator can open it, see every step, and change one.

{% include figure.liquid loading="lazy" path="assets/img/blogs/2026-03-23/forge_qc_qq.png" class="img-fluid screen-img" zoomable=true alt="Forge preprocessing control panel with QC plots" caption="The preprocessing pipeline as a saved, named profile, shown next to the QC plots it produces." %}

**From data to biology.**{:.lead-in} Downstream, the same project carries the statistics, the integration across assays and the pathway context, so the path from a raw table to a biological claim stays in one place.

<div class="row">
  <div class="col-sm mt-3 mt-md-0">
    {% include figure.liquid loading="lazy" path="assets/img/blogs/2026-03-23/forge_volcano.png" class="img-fluid screen-img" zoomable=true alt="Forge volcano plot with effect size and multiple-testing correction" caption="Differential abundance, with globally corrected q-values." %}
  </div>
  <div class="col-sm mt-3 mt-md-0">
    {% include cytoscape_network.liquid id="net-forge" src="/assets/json/networks/franzosa_ibd_2019.json" fallback="/assets/img/projects/forge/network_thumb.png" alt="Interactive correlation network of gut microbes and metabolites in the Franzosa 2019 IBD cohort" caption="Interactive: hover or tap a node to see what it connects to. Franzosa et al. 2019 IBD cohort, 220 stool samples, from the Borenstein lab curated resource. The 15 most prevalent genera (green) and 15 most variable named metabolites (purple); Pearson correlation, Fisher z p-values, Benjamini-Hochberg, edges at |r| ≥ 0.4 and q &lt; 0.05; the largest connected group is shown. Blue: positive; red dashed: negative." %}
  </div>
</div>

**Integrating across assays.**{:.lead-in} With two or more assays on the same samples, Forge aligns them by sample and runs unsupervised and supervised integration side by side, so the same question can be checked with more than one method.

<div class="row mt-3 figure-row">
  <div class="col-sm mt-3 mt-md-0">
    {% include figure.liquid loading="lazy" path="assets/img/projects/forge/snf_embedding.png" class="img-fluid plot-img" zoomable=true alt="Spectral embedding of samples from similarity network fusion, three colored clusters" caption="Similarity network fusion: each assay contributes a sample-similarity network, and the fused network clusters samples by structure shared across assays." %}
  </div>
  <div class="col-sm mt-3 mt-md-0">
    {% include figure.liquid loading="lazy" path="assets/img/projects/forge/diablo_scores.png" class="img-fluid plot-img" zoomable=true alt="DIABLO joint sample scores across two assays, colored by group with group centroids" caption="DIABLO: a supervised integration that finds the cross-assay features that best separate groups; centroids mark each group." %}
  </div>
</div>

**What it covers**{:.lead-in}

- **Data in:** tabular uploads, plus direct pulls from MetaboLights, Metabolomics Workbench, PRIDE and GEO.
- **QC and preprocessing:** imputation, normalization, scaling and drift correction as explicit, saved configuration.
- **Statistics:** group comparisons, longitudinal analysis and correlation networks.
- **Multiomics integration:** cross-assay sample alignment with unsupervised and supervised integration methods and a combined network view.
- **Pathway context:** a knowledge-graph layer that maps features to pathways for enrichment-level interpretation.

The [case studies](/case-studies/) page lists published public datasets loaded into Forge. Two posts describe the design in more detail: [the launch post](/blog/2026/forge/) and [the multiomics integration update](/blog/2026/forge-multiomics/).
