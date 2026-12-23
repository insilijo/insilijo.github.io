---
layout: page
title: A filament run you can explore
description: Four simulated days of Trichodesmium filaments, cell by cell. Each cell decides how to split its metabolism between growing and storing, from what it can see around it.
importance: 2
img: assets/img/projects/abm/run_thumb.png
category: science
---

{% include run_dashboard.liquid src="assets/html/filament-run/index.html" title="Four days of Trichodesmium filaments, cell by cell: the grid, what the model is doing each step, each cell's Pareto front and fluxes, and charts over the run" %}

This is a rebuild of [MiMoSA](/projects/mimosa/), the framework from my PhD, as an extensible framework for physics-controlled cell systems: the same cells, now built from parts that can be swapped out, so the next organism or community needs new parts rather than a new model.

**What you are looking at.** _Trichodesmium_ fixes carbon and nitrogen in the same filament at the same time. Teal cells fix carbon and store it as glycogen; orange cells fix nitrogen and store it as cyanophycin. The two trade along the filament. Every six simulated minutes, each cell solves its own genome-scale metabolism for the light, gas and stores it can reach, and picks its point on the trade-off between growing and storing.

**How it compares.** The published model covered a single 12 h light period. This run goes four days, which is past what the original was checked against.
