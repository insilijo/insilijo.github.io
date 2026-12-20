---
layout: about
title: about
permalink: /
subtitle: Computational biologist working on the measurement layer of metabolomics, microbiome and multiomics science.
description: Joey (Joseph J.) Gardner, PhD. Computational biologist in Boston working on metabolomics, microbiome and multiomics measurement, from assay design and method qualification to the computational infrastructure built on top.

profile:
  align: right
  image: prof_pic.jpg
  image_alt: Joey hugging his black dog Ducky on a mountain summit, autumn trees and distant peaks behind
  image_circular: false # crops the image to make it circular
  more_info: >
    <p>Somerville, MA</p>
    <p><a href="https://scholar.google.com/citations?user=CgGMO7MAAAAJ" target="_blank" rel="noopener">Google Scholar</a> · <a href="/publications/">Publications</a> · <a href="/cv/">CV</a></p>

selected_papers: true # includes a list of papers marked as "selected={true}"
social: true # includes social icons at the bottom of the page

announcements:
  enabled: true # includes a list of news items
  scrollable: true # adds a vertical scroll bar if there are more than 3 news items
  limit: 5 # leave blank to include all the news in the `_news` folder

latest_posts:
  enabled: true
  scrollable: true # adds a vertical scroll bar if there are more than 3 new posts items
  limit: 3 # leave blank to include all the blog posts
---

A metabolomics result reaches a decision only after a long chain: a sample, an instrument, a peak, an annotation, a normalization, a statistical test, a pathway. Every link adds error, and by the time someone reads the conclusion most of that error is invisible. I'm a computational biologist who works on that chain: how an assay is designed, how a method is qualified, and what computational infrastructure has to sit on top of it so that a result can be trusted, reproduced and acted on.

My career has run across lab, engineering, commercial and product teams, and my role in each has been to connect them.

**Modeling.** My PhD in Chemical and Biological Engineering at Colorado School of Mines, with [Nanette Boyle](https://chemeng.mines.edu/project/boyle-nanette/), asked how the cyanobacterium _Trichodesmium erythraeum_ fixes carbon and nitrogen at the same time, when the oxygen from one should shut down the other. Answering it meant following individual cells instead of averaging them, so I built [MiMoSA](/projects/mimosa/), a multiscale, multiobjective metabolic modeling framework that tracks each cell in space and time. That work is published in [BMC Systems Biology](https://doi.org/10.1186/s12918-016-0383-z), [Scientific Reports](https://doi.org/10.1038/s41598-019-53188-0) and [mSystems](https://doi.org/10.1128/msystems.00601-20); the full list is on the [publications](/publications/) page and on [Google Scholar](https://scholar.google.com/citations?user=CgGMO7MAAAAJ).

**Measurement.** In industry the work moved upstream, to the data that models and decisions depend on. At **Joyn Bio**, the Bayer and Ginkgo Bioworks joint venture, I was data lead on the nitrogen-fixation program, working across four departments, and owned analytical method development and computational execution. At **Rheos Medicines** I ran multiomic screens for metabolism-centric drug target discovery in autoimmune and inflammatory disease. At **General Metabolics** I built and automated metabolomics pipelines and client-facing tools across client studies.

**Scale and teams.** At **Metabolon** I was principal bioinformatics scientist and platform manager. I built the microbiome and pathways analysis modules, managed a team of scientists, designed the career ladders and onboarding for a new bioinformatics function, and led its QC, release and ISO compliance for results delivered to external clients. In my first month owning the platform, client-facing errors fell by 90%.

**Building from zero.** At **Outpost Bio**, an early-stage microbiome AI company, I was principal computational scientist and platform architect. I built the company's metabolomics capability, led its analytical method development, and owned translational strategy.

<div class="row mt-3 figure-row">
  <div class="col-sm mt-3 mt-md-0">
    {% include figure.liquid loading="lazy" path="assets/img/projects/mimosa/pareto_thumb.png" class="img-fluid rounded z-depth-1" alt="Grid of Pareto fronts trading growth against storage for two Trichodesmium cell types under six conditions" caption="<a href='/projects/mimosa/'>MiMoSA</a>: each cell trades growth against storage, and the trade-off moves through the day." %}
  </div>
  <div class="col-sm mt-3 mt-md-0">
    {% include cytoscape_network.liquid id="net-about" src="/assets/json/networks/franzosa_ibd_2019.json" fallback="/assets/img/projects/forge/network_thumb.png" alt="Interactive correlation network of gut microbes and metabolites in the Franzosa 2019 IBD cohort" caption="A live correlation network of gut microbes (green) and metabolites (purple) from a public IBD cohort: hover or tap a node. Details on the <a href='/projects/forge/'>Forge</a> page." %}
  </div>
</div>

**Now.** I build [Forge](/projects/forge/), an analysis platform for metabolomics and multiomics data, and through [Insilijo Science](/contact/) I take on a small amount of advisory work on multiomics data strategy. I [write](/blog/) about measurement, scientific platforms and how research organizations make decisions.

<details>
  <summary class="large-details">
    Outside work
  </summary>
<p>
I co-founded the Fresh Start Food Network, a Boston food recovery nonprofit, now winding down, that moved food that would otherwise be thrown away to neighborhoods that need it. I grew up on a ranch with a lot of horses, where my family ran a therapeutic riding program for adolescents in residential treatment and people with PTSD, and volunteering has stayed with me since.
</p>
<p>
I'm in a book club (my <a href="/books/">bookshelf</a>), spend as much time outdoors as I can, and have a dog named Ducky.
</p>
{% include figure.liquid loading="lazy" path="assets/img/personal/outdoors_summit.jpg" class="img-fluid rounded z-depth-1" sizes="(min-width: 930px) 900px, 95vw" alt="Joey standing on a rocky summit in hiking gear, with jagged mountain ranges stretching to the horizon under a blue sky" zoomable=true %}
</details>
<br>
