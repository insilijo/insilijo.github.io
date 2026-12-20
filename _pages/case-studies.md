---
layout: page
title: case studies
permalink: /case-studies/
description: Public-data walkthroughs in Forge — preprocessing, statistics, multi-omics integration, and pathway analysis on real biological questions.
nav: true
nav_order: 4
---

<p class="text-muted mb-4">
Each case study is a real published dataset loaded into <a href="http://www.insilijo.science" target="_blank">Forge</a> and walked through end-to-end: data ingestion, QC, preprocessing, statistical analysis, and pathway context via the GIZMO knowledge graph. Register for a free account to explore the data interactively.
</p>

<p>Examples of Forge output on paired gut microbiome and metabolomics data:</p>

<div class="row mt-3 figure-row">
  <div class="col-sm mt-3 mt-md-0">
    {% include cytoscape_network.liquid id="net-cases" src="/assets/json/networks/franzosa_ibd_2019.json" fallback="/assets/img/projects/forge/network_thumb.png" alt="Interactive correlation network of gut microbes and metabolites in the Franzosa 2019 IBD cohort" caption="A live correlation network of gut microbes (green) and metabolites (purple), Franzosa 2019 IBD cohort: tap a node. Method on the <a href='/projects/forge/'>Forge</a> page." %}
  </div>
  <div class="col-sm mt-3 mt-md-0">
    {% include figure.liquid loading="lazy" path="assets/img/projects/forge/snf_embedding.png" class="img-fluid rounded z-depth-1" zoomable=true alt="Spectral embedding of samples from similarity network fusion, three colored clusters" caption="Similarity network fusion: each assay contributes a sample-similarity network, and the fused network clusters samples by structure shared across assays." %}
  </div>
  <div class="col-sm mt-3 mt-md-0">
    {% include figure.liquid loading="lazy" path="assets/img/projects/forge/diablo_scores.png" class="img-fluid rounded z-depth-1" zoomable=true alt="DIABLO joint sample scores across two assays, colored by group with group centroids" caption="DIABLO: a supervised integration that finds the cross-assay features that best separate groups; centroids mark each group." %}
  </div>
</div>

---

## Featured Case Studies

Start here. These two have full annotated walkthroughs inside Forge: the preprocessing configuration, notes on each analysis choice, and guided interpretation.

<div class="row row-cols-1 row-cols-md-2 g-3 mt-2 mb-4">
  <div class="col">
    <div class="card h-100 border">
      <div class="card-body">
        <span class="badge bg-primary mb-2">Case Study</span>
        <h5 class="card-title">Franzosa IBD 2019 <small class="text-muted">(GeMMA-curated)</small></h5>
        <p class="card-text small text-muted">Gut microbiome and metabolome in inflammatory bowel disease. Multi-omics integration of 220 samples across CD, UC, and healthy controls.</p>
        <div class="d-flex gap-2 flex-wrap mt-3">
          <a href="https://doi.org/10.1038/s41564-019-0487-5" target="_blank" class="btn btn-sm btn-outline-secondary">Read the paper ↗</a>
          <a href="http://www.insilijo.science" target="_blank" class="btn btn-sm btn-primary">Explore in Forge →</a>
        </div>
      </div>
    </div>
  </div>
  <div class="col">
    <div class="card h-100 border">
      <div class="card-body">
        <span class="badge bg-primary mb-2">Case Study</span>
        <h5 class="card-title">PRACHITi HIV Cohort <small class="text-muted">(ST004581)</small></h5>
        <p class="card-text small text-muted">Untargeted LC-MS metabolomics of maternal heparin plasma from HIV+ and HIV- mothers in Pune, India. Metabolon platform, 100 samples.</p>
        <div class="d-flex gap-2 flex-wrap mt-3">
          <a href="https://doi.org/10.1038/s41467-026-69912-0" target="_blank" class="btn btn-sm btn-outline-secondary">Read the paper ↗</a>
          <a href="http://www.insilijo.science" target="_blank" class="btn btn-sm btn-primary">Explore in Forge →</a>
        </div>
      </div>
    </div>
  </div>
</div>


---

## All case studies

### Gut Microbiome & Metabolomics

These studies pair fecal metabolomics with shotgun metagenomics from the <a href="https://github.com/borenstein-lab/microbiome-metabolome-curated-data" target="_blank">Borenstein Lab curated resource</a>. Each is loaded as a multi-omics project in Forge with both assays aligned by sample ID.

<div class="table-responsive">
<table class="table table-sm table-hover pretty-table">
<thead>
  <tr>
    <th>Study</th>
    <th>Condition</th>
    <th>n</th>
    <th>Highlights</th>
    <th>Publication</th>
    <th>Explore</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Franzosa IBD 2019</strong></td>
    <td>IBD (CD / UC / Control)</td>
    <td>220</td>
    <td>Multi-omics integration, MCIA, DIABLO group discrimination, cross-assay network</td>
    <td><a href="https://doi.org/10.1038/s41564-019-0487-5" target="_blank">Nature Microbiology ↗</a></td>
    <td><a href="http://www.insilijo.science" target="_blank">Forge →</a></td>
  </tr>
  <tr>
    <td><strong>Yachida CRC 2019</strong></td>
    <td>CRC stages (Healthy → Stage IV)</td>
    <td>347</td>
    <td>Stage-wise differential abundance, volcano plot, correlation network, GIZMO pathway enrichment</td>
    <td><a href="https://doi.org/10.1038/s41591-019-0458-7" target="_blank">Nature Medicine ↗</a></td>
    <td><a href="http://www.insilijo.science" target="_blank">Forge →</a></td>
  </tr>
  <tr>
    <td><strong>iHMP IBDMDB 2019</strong></td>
    <td>IBD (CD / UC / nonIBD)</td>
    <td>382</td>
    <td>Longitudinal multi-omics, trajectory analysis, time-course differential abundance</td>
    <td><a href="https://doi.org/10.1038/s41586-019-1237-9" target="_blank">Nature ↗</a></td>
    <td><a href="http://www.insilijo.science" target="_blank">Forge →</a></td>
  </tr>
  <tr>
    <td><strong>Mars IBS 2020</strong></td>
    <td>IBS subtypes (IBS-C / IBS-D / Healthy)</td>
    <td>444</td>
    <td>Longitudinal analysis, subset-specific metabolic trajectories, SNF subtype discovery</td>
    <td><a href="https://doi.org/10.1016/j.cell.2020.01.049" target="_blank">Cell ↗</a></td>
    <td><a href="http://www.insilijo.science" target="_blank">Forge →</a></td>
  </tr>
  <tr>
    <td><strong>Kim Adenomas 2020</strong></td>
    <td>Colorectal adenomas vs. Control</td>
    <td>~100</td>
    <td>Early CRC biomarkers, fecal metabolomics + microbiome, differential abundance</td>
    <td><a href="https://doi.org/10.1016/j.cgh.2020.01.019" target="_blank">CGH ↗</a></td>
    <td><a href="http://www.insilijo.science" target="_blank">Forge →</a></td>
  </tr>
  <tr>
    <td><strong>Sinha CRC 2016</strong></td>
    <td>Colorectal cancer vs. Healthy</td>
    <td>131</td>
    <td>Fecal metabolomics, CRC biomarker identification, correlation network analysis</td>
    <td><a href="https://doi.org/10.1371/journal.pone.0152128" target="_blank">PLOS ONE ↗</a></td>
    <td><a href="http://www.insilijo.science" target="_blank">Forge →</a></td>
  </tr>
  <tr>
    <td><strong>Erawijantari Gastric Cancer 2020</strong></td>
    <td>Post-gastrectomy vs. Healthy</td>
    <td>96</td>
    <td>Surgical intervention effects on gut ecology, differential microbiome-metabolome co-variation</td>
    <td><a href="https://doi.org/10.1136/gutjnl-2020-322160" target="_blank">Gut ↗</a></td>
    <td><a href="http://www.insilijo.science" target="_blank">Forge →</a></td>
  </tr>
  <tr>
    <td><strong>Wang ESRD 2020</strong></td>
    <td>End-stage renal disease vs. Control</td>
    <td>287</td>
    <td>Uremic solute profiling, microbiome dysbiosis in renal failure, pathway enrichment</td>
    <td><a href="https://doi.org/10.1038/s41591-020-0801-2" target="_blank">Nature Medicine ↗</a></td>
    <td><a href="http://www.insilijo.science" target="_blank">Forge →</a></td>
  </tr>
  <tr>
    <td><strong>Jacobs IBD Families 2016</strong></td>
    <td>IBD-family members vs. Control</td>
    <td>90</td>
    <td>Subclinical metabolic signatures in at-risk relatives, early dysbiosis markers</td>
    <td><a href="https://doi.org/10.1016/j.celrep.2016.06.059" target="_blank">Cell Reports ↗</a></td>
    <td><a href="http://www.insilijo.science" target="_blank">Forge →</a></td>
  </tr>
</tbody>
</table>
</div>

---

### Pediatric & Developmental

<div class="table-responsive">
<table class="table table-sm table-hover pretty-table">
<thead>
  <tr>
    <th>Study</th>
    <th>Condition</th>
    <th>n</th>
    <th>Highlights</th>
    <th>Publication</th>
    <th>Explore</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>Kostic Infants Diabetes 2015</strong></td>
    <td>T1D progression vs. Healthy (longitudinal)</td>
    <td>103</td>
    <td>Longitudinal microbiome development, trajectory analysis toward seroconversion</td>
    <td><a href="https://doi.org/10.1016/j.chom.2015.01.005" target="_blank">Cell Host & Microbe ↗</a></td>
    <td><a href="http://www.insilijo.science" target="_blank">Forge →</a></td>
  </tr>
  <tr>
    <td><strong>He Infants MFGM 2019</strong></td>
    <td>Formula type vs. Breastfed (infants)</td>
    <td>~60</td>
    <td>Dietary supplementation effects on infant gut metabolome, group comparison</td>
    <td><a href="https://doi.org/10.1186/s40168-019-0603-4" target="_blank">Microbiome ↗</a></td>
    <td><a href="http://www.insilijo.science" target="_blank">Forge →</a></td>
  </tr>
  <tr>
    <td><strong>Wandro Preterms 2018</strong></td>
    <td>Preterm infants (longitudinal)</td>
    <td>~50</td>
    <td>Personalized microbiome-metabolome trajectories in NICU, NEC risk profiling</td>
    <td><a href="https://doi.org/10.1128/mSystems.00199-17" target="_blank">mSystems ↗</a></td>
    <td><a href="http://www.insilijo.science" target="_blank">Forge →</a></td>
  </tr>
  <tr>
    <td><strong>Kang Autism 2017</strong></td>
    <td>ASD vs. Typically developing</td>
    <td>44</td>
    <td>Gut-brain axis metabolomics, differential abundance, microbiome-metabolome correlation</td>
    <td><a href="https://doi.org/10.1371/journal.pone.0183166" target="_blank">PLOS ONE ↗</a></td>
    <td><a href="http://www.insilijo.science" target="_blank">Forge →</a></td>
  </tr>
</tbody>
</table>
</div>

---

### Cancer Cell Lines & Multi-Omics

<div class="table-responsive">
<table class="table table-sm table-hover pretty-table">
<thead>
  <tr>
    <th>Study</th>
    <th>Design</th>
    <th>n</th>
    <th>Highlights</th>
    <th>Publication</th>
    <th>Explore</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td><strong>CCLE Metabolomics</strong></td>
    <td>Cancer cell lines across lineages</td>
    <td>928 lines</td>
    <td>Bulk metabolomics + virtual metabolomics (scATMAN) + scRNA-seq; lineage-specific metabolic programs; multi-omics late-fusion</td>
    <td><a href="https://doi.org/10.1038/s41586-019-1186-3" target="_blank">Nature ↗</a></td>
    <td><a href="http://www.insilijo.science" target="_blank">Forge →</a></td>
  </tr>
</tbody>
</table>
</div>

---

<p class="text-muted small">
All datasets are publicly available through their respective repositories (MetaboLights, Metabolomics Workbench, GEO, or the Borenstein Lab curated resource). Forge does not host or redistribute the raw data — it pulls from the original sources on demand. Publication links point to the journal DOI; open-access versions are available via PubMed Central where noted.
</p>

<p class="text-muted small">
Want to see a specific study added? <a href="/contact/">Get in touch</a> or open an issue on <a href="https://github.com/insilijo" target="_blank">GitHub</a>.
</p>
