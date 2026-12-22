---
layout: page
title: A filament run you can explore
description: Four simulated days of Trichodesmium filaments, cell by cell. Each cell decides how to split its metabolism between growing and storing, from what it can see around it.
importance: 2
img: assets/img/projects/abm/run_thumb.png
category: science
---

{% include abm_run.liquid id="abm-run" src="/assets/json/abm/trichodesmium_96h.json" fallback="/assets/img/projects/abm/run_thumb.png" alt="Playback of a simulated run: filaments of carbon-fixing and nitrogen-fixing cells over four days, with the CO2 or ammonium around them" caption="Press Play, or drag the slider. Colour the cells by type or by what they have stored, and put CO2 or ammonium behind them. Tap a cell for its stores, and tap a chart to jump to that hour. One run, one random seed: 10 filaments of 12 cells at 100 µE, 12 h light and 12 h dark." %}

This is a rebuild of [MiMoSA](/projects/mimosa/), the framework from my PhD, as an extensible framework for physics-controlled cell systems: the same cells, now built from parts that can be swapped out, so the next organism or community needs new parts rather than a new model.

**What you are looking at.** _Trichodesmium_ fixes carbon and nitrogen in the same filament at the same time. Green cells fix carbon and store it as glycogen; orange cells fix nitrogen and store it as cyanophycin. The two trade along the filament. Every six simulated minutes, each cell solves its own genome-scale metabolism for the light, gas and stores it can reach, and picks its point on the trade-off between growing and storing.

**How it compares.** The shaded bands on the charts are the measured glycogen and cyanophycin contents of cultures grown 12 h light : 12 h dark (mean ± standard error, from the 2019 _Scientific Reports_ paper). The published model covered a single 12 h light period. This run goes four days, which is past what the original was checked against.
