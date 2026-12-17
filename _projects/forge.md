---
layout: page
title: Forge
description: An analysis platform for metabolomics and multiomics data, from public or uploaded data through QC, preprocessing, statistics, integration and pathway context.
importance: 1
category: science
---

[Forge](https://www.insilijo.science) is a web platform for metabolomics and multiomics analysis that I build under Insilijo Science. It starts from the premise that the analysis pipeline is itself a scientific object: preprocessing and statistical choices should be configured, recorded, inspectable by a collaborator and reusable on the next dataset, rather than buried in a one-off script.

**What it does**

- **Data in:** tabular uploads, plus direct pulls from MetaboLights, Metabolomics Workbench, PRIDE and GEO.
- **QC and preprocessing:** imputation, normalization, scaling and drift correction as explicit, saved configuration.
- **Statistics:** group comparisons, longitudinal analysis and correlation networks.
- **Multiomics integration:** cross-assay sample alignment with unsupervised and supervised integration methods and a combined network view.
- **Pathway context:** a knowledge-graph layer that maps features to pathways for enrichment-level interpretation.

The [case studies](/case-studies/) page walks through published public datasets loaded into Forge. Two posts describe the design in more detail: [the launch post](/blog/2026/forge/) and [the multiomics integration update](/blog/2026/forge-multiomics/).
