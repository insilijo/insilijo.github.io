---
layout: page
title: How to build a filament
description: A model of Trichodesmium, put together one block of settings at a time, then run for four simulated days.
importance: 2
img: assets/img/projects/abm/run_thumb.png
category: science
---

{% include filament_build.liquid %}

## Explore the finished run {#explore}

This is a rebuild of [MiMoSA](/projects/mimosa/), the framework from my PhD, as an extensible framework for physics-controlled cell systems: the same cells, now built from parts that can be swapped out, so the next organism or community needs new parts rather than a new model.

{% include run_dashboard.liquid src="assets/html/filament-run/index.html" title="Four days of Trichodesmium filaments, cell by cell: the grid, what the model is doing each step, each cell's Pareto front and fluxes, and charts over the run" %}

**What you are looking at.** _Trichodesmium_ fixes carbon and nitrogen in the same filament at the same time. Teal cells fix carbon and store it as glycogen; orange cells fix nitrogen and store it as cyanophycin. The two trade along the filament. Every six simulated minutes, each cell solves its own genome-scale metabolism for the light, gas and stores it can reach, and picks its point on the trade-off between growing and storing.

**How it compares.** The published model covered a single 12 h light period. This run goes four days, which is past what the original was checked against. It also lets any cell divide, where the published model kept to the two ends of a filament.

**Another organism.** The same parts also make an _Anabaena_ chain, where a carbon cell that goes hungry for nitrogen turns into a nitrogen cell. [Beads on a string](/projects/anabaena-chain/) has the runs, and where they miss.

**Three species at once.** The same parts are also growing three gut bacteria that feed on each other. [Three in a jar](/projects/gut-trio/) has the first runs, one species at a time, and where they miss.
