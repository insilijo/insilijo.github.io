---
layout: page
title: "Fresh Start Food Network"
date: 2026-01-10
repo_url: "https://github.com/insilijo/food_justice"
site: "https://fresh-start-food-network.pages.dev"
status: "active"
tags: ["food justice","community","boston"]
description: "A Boston food recovery nonprofit I co-founded: moving food that would otherwise be wasted to neighborhoods that need it."
category: "community"
importance: 3
img: assets/img/projects/fsfn/walk_access_boston.png
github: "https://github.com/insilijo/food_justice"
page_art: fsfn
---

The Fresh Start Food Network is a Boston food recovery nonprofit I co-founded, where I serve on the board as technical lead. The problem it takes on is logistics: food that would otherwise be thrown away exists in one part of the city, and the neighborhoods without good access to fresh food are in another. Its work is sourcing that food and getting it across, which also saves the donors disposal costs.

**Where the gaps are.**{:.lead-in} Most food help in Boston is placed where need is most visible, downtown. To see who it misses, I built the [Food Access Explorer](https://broken-poetry-5268.joseph-j-gardner.workers.dev/), an interactive map that scores every block of a metro area by how much of it sits within a set walk, or walk plus transit, of a supermarket or grocery store, alongside population, car ownership and housing cost.

{% include figure.liquid loading="lazy" path="assets/img/projects/fsfn/walk_access_boston.png" class="img-fluid screen-img" zoomable=true alt="Map of Boston in a grid: green where a supermarket or grocery is within a 10-minute walk, red where none is" caption="Share of each grid cell within a 10-minute walk of a supermarket or grocery store (green high, red low), from street networks and store locations in OpenStreetMap. Most of Dorchester, Mattapan and Hyde Park is red. <a href='https://broken-poetry-5268.joseph-j-gardner.workers.dev/'>Open the explorer</a> to change the walk time, add transit, or switch metro." %}

{% include figure.liquid loading="lazy" path="assets/img/blogs/2026-02-02/boston-cost-per-room.png" class="img-fluid screen-img" zoomable=true alt="Heat map of median housing cost per room across Boston from 2020 census data" caption="Median housing cost per room across Boston, from 2020 census data. The most expensive areas sit downtown, in Back Bay and Fenway, close to where most food pantries are." %}

More on the reasoning is in [Why it's so hard to feed people](/blog/2026/why-its-hard-to-feed/). The code is on [GitHub](https://github.com/insilijo/food_justice).
