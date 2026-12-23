---
layout: page
title: MiMoSA
description: Multiscale Multiobjective Systems Analysis, a metabolic modeling framework that tracks individual cells in space and time. Developed for my PhD.
importance: 2
img: assets/img/projects/mimosa/pareto_thumb.png
category: science
page_art: mimosa
---

**The question.**{:.lead-in} _Trichodesmium erythraeum_ is a filamentous marine cyanobacterium that fixes carbon and nitrogen during the day, at the same time, in the same filament. That should not work: nitrogenase, the enzyme that fixes nitrogen, is destroyed by the oxygen that photosynthesis makes. Other cyanobacteria solve this with heterocysts, specialized cells that wall nitrogenase off. _Trichodesmium_ has none.

**Why the usual tools could not answer it.**{:.lead-in} Most constraint-based metabolic models treat a culture as one well-mixed population of identical cells. The answer here sits in exactly what that assumption throws away: which cell is doing what, where it sits along the filament, what its neighbours are leaking, and how all of that shifts over a day.

**What I built.**{:.lead-in} **MiMoSA** (Multiscale Multiobjective Systems Analysis) is the framework I developed for my PhD with [Nanette Boyle](https://chemeng.mines.edu/project/boyle-nanette/) at Colorado School of Mines, with Bri-Mathias Hodge. It tracks individual cells in space and time, models the diffusion of nutrients and light, and lets each cell make its own metabolic decisions in response to its surroundings, so that population behavior emerges from individual cells rather than being assumed.

Each cell does not optimize a single goal. It trades growth against building storage, and the trade-off is drawn as a Pareto front from the genome-scale model and fitted to experimental data. As conditions change through the day, the point a cell picks on that front moves.

{% include figure.liquid figure_class="plot-scroll" loading="lazy" path="assets/img/projects/mimosa/pareto_fronts.png" class="img-fluid plot-img" zoomable=true alt="Grid of Pareto fronts: growth rate against glycogen flux for photoautotrophic cells and against cyanophycin flux for nitrogen-fixing cells, under six conditions, with the chosen operating point marked every three hours" caption="Each cell type trades growth against storage. Lines are the Pareto fronts at 3-hour steps through the light period under six conditions; points mark the trade-off the cells chose. Top: carbon-fixing cells (glycogen). Bottom: nitrogen-fixing cells (cyanophycin). From the 2019 _Scientific Reports_ supplement (CC BY 4.0)." %}

Every time step, each cell leaks what it cannot hold, updates its state, re-solves its metabolism against what it can see locally, and hands metabolites along the filament, while the surrounding medium diffuses.

{% include figure.liquid figure_class="plot-scroll" loading="lazy" path="assets/img/projects/mimosa/agent_step.png" class="img-fluid plot-img" zoomable=true alt="Flow chart of one simulation time step across three lanes: ocean, cells (nitrogen-fixing and carbon-fixing), and filament, showing trade, leak, update, act, metabolic optimization and diffusion" caption="One time step. The medium (left), the two cell types (centre) and the filament (right) each act in turn, and metabolism is re-optimized in the middle of the step. From the 2019 _Scientific Reports_ supplement (CC BY 4.0)." %}

**What it showed.**{:.lead-in} Because every cell is tracked, the model shows behavior a well-mixed model cannot. Cells at the ends of a filament, where division happens, keep more weight on growth through the day, while the rest of the filament shifts toward storage.

{% include figure.liquid loading="lazy" path="assets/img/projects/mimosa/filament_prioritization.png" class="img-fluid plot-img" zoomable=true max-width="480px" alt="Line plot of the ratio of biomass to metabolite flux along a 16-cell filament at five times of day, falling through the day for interior cells and staying high at the filament end" caption="Growth versus storage along one filament through the day. Through the day the filament shifts toward storage, most of all in the nitrogen-fixing cells at its centre; the newly divided cell at the right end keeps more weight on growth. From the 2019 _Scientific Reports_ supplement (CC BY 4.0)." %}

Applied to the oxygen problem, the simulations point to high Mehler-reaction flux keeping cells microaerobic along the filament, so nitrogenase can work beside photosynthesis, with nitrogenase inhibition best described as competitive with oxygen.

**MiMoSA, recapitulated.**{:.lead-in} I rebuilt MiMoSA from the published model and its code. This is one 24-hour run of the rebuild: ten filaments of _Trichodesmium_, 12 hours of light and then 12 of dark, shown step by step. Play it, colour the cells by any store or flux, and tap a cell to see the Pareto front it chose from at that moment.

{% include run_dashboard.liquid src="assets/html/mimosa-run/index.html" title="MiMoSA recapitulated, one 24-hour Trichodesmium run: the grid of cells, Pareto fronts, fluxes and stores, and charts over the run" %}

**Papers**{:.lead-in}

1. Gardner & Boyle (2017). [A genome-scale metabolic reconstruction of _T. erythraeum_](https://doi.org/10.1186/s12918-016-0383-z), used to predict fluxes and the equilibrium split between nitrogen-fixing and carbon-fixing cells. _BMC Systems Biology_ 11:4.
2. Gardner, Hodge & Boyle (2019). [The MiMoSA framework](https://doi.org/10.1038/s41598-019-53188-0). _Scientific Reports_ 9:16948.
3. Gardner, Hodge & Boyle (2023). [Using MiMoSA to investigate how _Trichodesmium_ fixes carbon and nitrogen simultaneously](https://doi.org/10.1128/msystems.00601-20). _mSystems_ 8(1).

Full records are on the [publications](/publications/) page.

_Not to be confused with MIMOSA, the Borenstein lab's tool for linking microbiome and metabolome data._
