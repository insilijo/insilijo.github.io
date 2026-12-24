// Figures and settings for "How to build a filament" (_projects/filament-run.md).
// Reads data.json, a trimmed record of the runs shown on the page.
{
  const $ = (i) => document.getElementById(i),
    S = { type: "PA", w: { PA: 8, DZ: 6 }, cap: 1, flux: "EX_glycogen", field: "n2", gas: 1, grow: 1, stage: 0, run: 3, line: {} };
  let D = null;
  const draws = {};
  const F1 = { glycogen: 0, cph: 1, co2: 2, o2: 3, n2: 4, nh3: 5 };
  // ---- the settings: t text, s steps that show it, k id, n note, f act on press, on lit?, off dimmed?, w in the whole file
  const L = [
    { t: "environment:", s: [1, 2] },
    {
      t: "  kind: ocean",
      s: [1, 2],
      k: "ek",
      n1: "Blank, it's a grid, whatever is dissolved in it, and how that spreads. An ocean adds daylight that fades with depth, air across the top, and gases held at air level.",
      n: "This is what makes it an ocean: daylight that fades with depth, though hardly at all over 2.5 mm, air across the top, and gases held at air level. A flask would be another kind, with rules of its own.",
    },
    { t: "  grid: {nx: 25, ny: 25, dx_um: 100}", s: [2], k: "gr", n: "25 by 25 squares, each 0.1 mm across. A chain can span a few." },
    { t: "  fields:", s: [2] },
    {
      t: "    co2: {initial_uM: 2502.3, diffusivity_um2_s: 1900}",
      s: [2],
      k: "co2",
      n: "Dissolved carbon. Press to map it.",
      f: () => (S.field = "co2"),
    },
    {
      t: "    o2:  {initial_uM: 210, diffusivity_um2_s: 2100}",
      s: [2],
      k: "o2",
      n: "Oxygen, which the carbon cells make and the nitrogen cells have to get rid of.",
      f: () => (S.field = "o2"),
    },
    {
      t: "    nh3: {initial_uM: 0, diffusivity_um2_s: 1600}",
      s: [2],
      k: "nh3",
      n: "Ammonia that leaks out of the cells.",
      f: () => (S.field = "nh3"),
    },
    {
      t: "    n2:  {initial_uM: 480, diffusivity_um2_s: 1900}",
      s: [2],
      k: "n2",
      n: "Nitrogen gas, the only nitrogen the chains start with outside their own stores.",
      f: () => (S.field = "n2"),
    },
    {
      t: "  light: {kind: depth, extinction_per_um: 2.625e-08}",
      s: [2],
      k: "li",
      n: "Daylight fades with depth. Over a slice this thin it loses less than a hundredth of a percent.",
    },
    { t: "  agents:", s: [2] },
    { t: "    - type: diffusion", s: [2] },
    { t: "    - type: surface_exchange", s: [2], k: "se", n: "The top row trades gas with the air each step." },
    { t: "      edge: top", s: [2] },
    { t: "    - type: gas_saturation", s: [2] },
    {
      t: () => (S.gas ? "      equilibrium_uM: {o2: 210}" : "      equilibrium_uM: {o2: 210, n2: 480}"),
      d: "      equilibrium_uM: {o2: 210, n2: 480}",
      s: [2],
      k: "gs",
      n: () =>
        S.gas
          ? "Here nitrogen gas is left out, so it only enters at the surface."
          : "Every square is pulled back to air level each step, for oxygen and nitrogen.",
      f: () => {
        S.gas = 1 - S.gas;
        S.field = "n2";
      },
    },
    {
      t: () => (S.gas ? "      direction: vent" : "      direction: both"),
      d: "      direction: both",
      s: [2],
      k: "gd",
      n: () =>
        S.gas
          ? "Extra oxygen escapes, but nothing gets topped up."
          : "Refill what's short and remove what's extra. The published model only refilled.",
      f: () => {
        S.gas = 1 - S.gas;
        S.field = "n2";
      },
    },
    { t: "    - type: gas_saturation", s: [2] },
    { t: "      equilibrium_uM: {co2: 2502.3}", s: [2] },
    {
      t: "      rate_per_step: 0.05",
      s: [2],
      k: "cr",
      n: "Dissolved carbon refills slowly. This rate was fitted so that growth matched cultures.",
      f: () => (S.field = "co2"),
    },
    { t: "cells:", s: [1, 3, 5, 6, 7, 8] },
    { t: "  types:", s: [1, 3] },
    {
      t: "    PA:                    # fixes carbon",
      s: [1, 3],
      k: "PA",
      n1: "Blank, a cell has a mass, stores and a metabolism to solve. PA says which stores this kind makes and eats, and which reactions are open.",
      n: "PA is a photoautotroph, a plain photosynthetic cell. It has light, but it needs its nitrogen from someone else.",
      f: () => (S.type = "PA"),
    },
    { t: "      genome: iTri101", s: [3] },
    {
      t: "      produces: EX_glycogen",
      s: [3],
      k: "PAg",
      n: "Its store is glycogen, a sugar reserve. Whatever it banks, its neighbors can use.",
      f: () => (S.type = "PA"),
      a: "glycogen",
    },
    {
      t: "      consumes: EX_cph",
      s: [3],
      k: "PAc",
      n: "cph is cyanophycin, the nitrogen store that the other kind makes.",
      f: () => (S.type = "PA"),
      a: "cph",
    },
    {
      t: "    DZ:                    # fixes nitrogen",
      s: [1, 3],
      k: "DZ",
      n1: "The second kind of cell, built on the same blank one.",
      n: "DZ is a diazocyte. It pulls nitrogen gas out of the water, and burns oxygen to protect the enzyme that does it.",
      f: () => (S.type = "DZ"),
    },
    { t: "      genome: iTri101", s: [3] },
    { t: "      produces: EX_cph", s: [3], k: "DZc", n: "It banks fixed nitrogen as cyanophycin.", f: () => (S.type = "DZ"), a: "cph" },
    {
      t: "      consumes: EX_glycogen",
      s: [3],
      k: "DZg",
      n: "It gets its carbon and energy from the glycogen its neighbors make.",
      f: () => (S.type = "DZ"),
      a: "glycogen",
    },
    { t: "  topology:", s: [1, 5, 6, 7, 8] },
    {
      t: "    kind: filament",
      s: [1, 5],
      k: "gk",
      n1: "Blank, a group knows who is in it, and a group can sit inside another group. A filament adds an order along the chain, sharing with the cells next door, dividing in place, and breaking.",
      n: "A filament is one kind of group. It puts its cells in order and brings three rules: sharing, below, then dividing and breaking in the next two steps.",
    },
    { t: "    n_filaments: 10", s: [5], k: "nf", n: "Ten of these chains go in the water, 120 cells in all." },
    { t: "    cells_per_filament: 12", s: [5], k: "cf", n: "Twelve cells to a chain, as the published code seeds them." },
    { t: "    seeding:", s: [5] },
    { t: "      pattern: central_block", s: [5] },
    { t: "      count: 2", s: [5], k: "ct", n: "Two nitrogen cells, side by side in the middle." },
    { t: "    store_sharing:", s: [5] },
    {
      t: "      kind: free_diffusion",
      s: [5],
      k: "ss",
      n: "Stores move along the chain on their own, no pumps. A chain nearly evens out within one step.",
    },
    { t: "      diffusivity_um2_per_s:", s: [5] },
    {
      t: "        EX_glycogen: 488",
      s: [5],
      k: "dg",
      n: "How fast glycogen spreads. Press to see who makes it and who uses it.",
      f: () => (S.flux = "EX_glycogen"),
    },
    {
      t: "        EX_cph: 1307",
      s: [5],
      k: "dc",
      n: "How fast cyanophycin spreads, more than twice as fast as glycogen.",
      f: () => (S.flux = "EX_cph"),
    },
    { t: "    division:", s: [6, 8] },
    {
      t: () => (S.grow ? "      kind: anywhere" : "      kind: ends_only"),
      s: [6],
      w: 0,
      k: "dv",
      n: () =>
        S.grow
          ? "Any cell past division size splits where it is. Press to go back to the ends only."
          : "Only the two end cells may divide, and the new cell goes on the outside.",
      f: () => (S.grow = 1 - S.grow),
    },
    {
      t: () => "      kind: " + ["in_place", "ends_only", "anywhere", "anywhere"][S.run],
      d: "      kind: anywhere",
      s: [8],
      k: "r1",
      n: () =>
        [
          "Any cell can split, and the chain's needs pick what the new cell is.",
          "Only the two end cells may split.",
          "Any cell can split, and the new cell is a copy.",
          "Any cell can split, and the new cell is a copy.",
        ][S.run] + " Press for the next rule.",
      f: () => (S.run = S.run > 1 ? 0 : S.run + 1),
    },
    { t: "    split:", s: [6, 7, 8] },
    {
      t: "      kind: break_at_biggest",
      s: [6, 7],
      k: "bb",
      n: "A chain breaks beside its biggest middle cell if that cell is past division size and still hasn't split. A chain of six or fewer never breaks.",
    },
    {
      t: () => (S.run ? "      kind: break_at_biggest" : "      kind: longest_filler_run"),
      w: 0,
      s: [8],
      k: "sp",
      n: () => (S.run ? "A chain breaks beside a middle cell that has outgrown its size." : "Chains only break past 100 cells, so none break here."),
    },
    { t: "      min_piece: 2", s: [6, 7], k: "mp", n: "Neither piece of a break can be a single cell." },
    { t: "  division:", s: [6, 8] },
    { t: "    rule: size_quantile", s: [6] },
    { t: "    z: 1.645", s: [6], k: "z", n: "Division size is the 95th percentile of cell mass, 1,762 pg." },
    {
      t: () => "    store_heavy: " + (S.run < 3),
      d: "    store_heavy: false",
      s: [8],
      k: "sh",
      n: () =>
        S.run < 3
          ? "A cell stuffed with stores divides however small it is. Press to turn that off."
          : "Only a full-size cell divides, however much it has stored.",
      f: () => (S.run = S.run < 3 ? 3 : 2),
    },
    { t: "  differentiation:", s: [7] },
    {
      t: "    rule: nitrogen_carbon_need",
      s: [7],
      k: "df",
      n: "Picks what a new cell at a cut end is. It fixes nitrogen when the chain is making less nitrogen than carbon, each measured against what growth needs.",
    },
    { t: "genomes:", s: [3] },
    { t: "  iTri101:", s: [3] },
    {
      t: "    network: iTery101_adj",
      s: [3],
      k: "net",
      n: "The adjusted network that shipped with the published model. Every cell solves its own copy of it.",
    },
    { t: "fronts:", s: [4] },
    { t: "  n_points: 21", s: [4], k: "np", n: "Fix growth at 21 levels, find the most storage possible at each one, and join the dots." },
    {
      t: "  light_bins: [0, 12.5, 25, 50, 100, 200]",
      s: [4],
      k: "lb",
      n: "Curves are worked out ahead of time for set light levels, and a cell looks up the nearest one below.",
    },
    {
      t: "  light_tolerance_rel: 0.001",
      s: [4],
      k: "lt",
      n: "The surface light is 100, but just under the surface it reads 99.99, and rounding down would use the curve for 50. This closes that gap. An earlier version of this page ran without it.",
    },
    { t: "strategy:", s: [4] },
    {
      t: "  kind: held_objective",
      s: [4],
      k: "ho",
      n: "The weights stay fixed for the whole run. They came from matching the published model to culture data, so they're fitted.",
    },
    { t: "  objective:", s: [4] },
    {
      t: () => `    PA: {growth: ${(S.w.PA / 100).toFixed(2)}, storage: ${(1 - S.w.PA / 100).toFixed(2)}}`,
      d: "    PA: {growth: 0.08, storage: 0.92}",
      s: [4],
      k: "wP",
      n: "Carbon cells lean hard toward storing. Drag the slider to change it.",
      f: () => (S.type = "PA"),
    },
    {
      t: () => `    DZ: {growth: ${(S.w.DZ / 100).toFixed(2)}, storage: ${(1 - S.w.DZ / 100).toFixed(2)}}`,
      d: "    DZ: {growth: 0.06, storage: 0.94}",
      s: [4],
      k: "wD",
      n: "Nitrogen cells lean a little further.",
      f: () => (S.type = "DZ"),
    },
    { t: "simulation:", s: [9] },
    { t: "  dt_h: 0.1", s: [9], k: "dt", n: "Six minutes a step, 960 steps in all." },
    { t: "  hours: 96", s: [9] },
    { t: "  seed: 0", s: [9], k: "sd", n: "One seed. Two others, run for three days, gave chains of 16 to 29 cells." },
    { t: "  light_schedule:", s: [9] },
    { t: "    kind: square", s: [9] },
    { t: "    surface: 100           # uE/m2/s", s: [9] },
    { t: "    photoperiod_h: 12", s: [9], k: "pp", n: "Twelve hours on, twelve off." },
    { t: "    period_h: 24", s: [9] },
  ];
  const val = (x) => (typeof x === "function" ? x() : x),
    esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  function paint(t) {
    const m = t.match(/^(\s*(?:- )?)([\w]+:)?(.*?)(\s+#.*)?$/);
    return (
      m[1].replace("-", '<span class="c">-</span>') +
      (m[2] ? `<span class="k">${m[2]}</span>` : "") +
      `<span class="v">${esc(m[3])}</span>` +
      (m[4] ? `<span class="c">${m[4]}</span>` : "")
    );
  }
  const START = { 1: "ek", 2: "gs", 3: "PA", 4: "wP", 5: "ct", 6: "dv", 7: "bb", 8: "sh", 9: "sd" };
  function yaml() {
    document.querySelectorAll(".yaml").forEach((el) => {
      const st = +el.dataset.step,
        cur = S.line[st] ?? START[st];
      const ls = st ? L.filter((l) => l.s.includes(st)) : L.filter((l) => l.w !== 0);
      const sx = el.querySelector(".ylines")?.scrollLeft || 0,
        fo = document.activeElement?.dataset?.k,
        had = el.contains(document.activeElement);
      el.innerHTML =
        `<div class="yhead"><span>settings</span><span>${st ? "block " + st + " of 9" : "the finished run"}</span></div><div class="ylines">` +
        ls
          .map((l) => {
            const t = st ? val(l.t) : l.d || (l.r ? val(l.t).replace("false", "true") : val(l.t));
            if (!st || !l.k) return `<div class="${st && !l.k && /:$/.test(t) ? "dim" : ""}">${paint(t)}</div>`;
            return `<button type="button" data-k="${l.k}" class="${l.k === cur ? "on" : ""}${st === 8 && l.r && S.run < l.r ? " off" : ""}"${st === 8 && l.r ? ` aria-pressed="${S.run >= l.r}"` : ""}>${paint(st === 7 && l.r ? t.replace("false", "true") : t)}</button>`;
          })
          .join("") +
        "</div>" +
        (st
          ? `<div class="fb-note" aria-live="polite">${val(((q) => (st === 1 && q.n1) || q.n)(L.find((l) => l.k === cur && l.s.includes(st))))}</div>`
          : "");
      el.querySelector(".ylines").scrollLeft = sx;
      el.querySelectorAll("button").forEach(
        (b) =>
          (b.onclick = () => {
            const l = L.find((q) => q.k === b.dataset.k && q.s.includes(st));
            S.line[st] = l.k;
            if (l.f && st !== 7 && st > 1) l.f();
            all();
          }),
      );
      if (had && fo) el.querySelector(`[data-k="${fo}"]`)?.focus({ preventScroll: true });
    });
  }
  // ---- helpers
  const seg = (id, opts, get, set) => {
    $(id).innerHTML = opts.map(([v, t]) => `<button type="button" class="fb-btn" aria-pressed="${get() === v}">${t}</button>`).join("");
    [...$(id).children].forEach(
      (b, i) =>
        (b.onclick = () => {
          set(opts[i][0]);
          all();
          $(id).children[i].focus({ preventScroll: true });
        }),
    );
  };
  const P = {};
  function player(id, n, step, ms, fig) {
    const p = (P[id] = { i: n - 1, t: null });
    $(id).innerHTML =
      `<button type="button" class="fb-btn go">Play</button><input type="range" min="0" max="${n - 1}" value="${n - 1}" aria-label="Hour"><span class="fb-hr"></span>`;
    const [b, r, l] = $(id).children,
      show = () => {
        r.value = p.i;
        const h = p.i * step;
        l.textContent = `Hour ${h}, ${h === 0 || (h - 0.01) % 24 < 12 ? "day" : "night"}`;
        draws[fig] && draws[fig]();
      };
    const stop = () => {
      clearInterval(p.t);
      p.t = null;
      b.textContent = "Play";
    };
    r.oninput = () => {
      stop();
      p.i = +r.value;
      show();
    };
    p.show = show;
    b.onclick = () => {
      if (p.t) return stop();
      if (p.i >= n - 1) p.i = 0;
      b.textContent = "Pause";
      show();
      p.t = setInterval(() => {
        if (p.i >= n - 1) return stop();
        p.i++;
        show();
      }, ms);
    };
  }
  const W = (id) => Math.max(260, $(id).parentElement.clientWidth - 28);
  const put = (id, w, h, s) => {
    const e = $(id);
    e.setAttribute("viewBox", `0 0 ${w} ${h}`);
    e.style.height = h + "px";
    e.innerHTML = s;
  };
  const sq = (x, y, w, h) => `M${x.toFixed(1)} ${y.toFixed(1)}h${w.toFixed(1)}v${h.toFixed(1)}h${(-w).toFixed(1)}z`;
  // ---- hero: one starting chain, hour by hour
  // a chain is one tinted bar with its cells on it, and the bare space between two bars is a break
  // P carbon, D nitrogen; p d too big and stuck; x y almost no structure
  const isD = (q) => +"Ddy".includes(q),
    GAP = 2.2,
    span = (r) => r.replaceAll(" ", "").length + GAP * (r.split(" ").length - 1),
    widest = (a) => Math.max(...a.map((o) => Math.max(...o.split("/").map(span))));
  const place = (r) => {
    let x = 0;
    return r.split(" ").map((c) => {
      const q = { x, c };
      x += c.length + GAP;
      return q;
    });
  };
  draws.hero = () => {
    const w = W("hero"),
      k = +$("hsel").value,
      cols = D.tap.map((r) => r.split("/")[k]),
      n = cols.length,
      cw = w / n,
      mx = Math.max(...cols.map(span)),
      H = w < 500 ? 360 : 430,
      u = Math.min(11, H / (mx + 2)),
      p = { P0: "", D0: "", P1: "", D1: "" };
    let s = `<rect width="${w}" height="${H}" rx="6" fill="var(--day)"/>`;
    for (let d = 0; d < 4; d++)
      s += `<rect x="${((d * 24 + 13) * cw).toFixed(1)}" width="${(12 * cw).toFixed(1)}" height="${H}" fill="var(--night)"/>`;
    cols.forEach((c, h) => {
      const ni = h > 0 && (h - 0.01) % 24 >= 12 ? 1 : 0,
        y0 = (H - span(c) * u) / 2;
      place(c).forEach((f) =>
        [...f.c].forEach((q, i) => (p["PD"[isD(q)] + ni] += sq(h * cw, y0 + (f.x + i) * u, cw + 0.3, i < f.c.length - 1 ? u + 0.2 : u))),
      );
    });
    s += `<g class="grow"><path d="${p.P0}" fill="var(--pa)"/><path d="${p.D0}" fill="var(--dz)"/><path d="${p.P1}" fill="#3aa6c4"/><path d="${p.D1}" fill="#ff8f6b"/></g>`;
    const old = $("hero").querySelector(".grow");
    put("hero", w, H, s);
    if (old && !draws.replay) $("hero").querySelector(".grow").style.animation = "none";
    draws.replay = 0;
    const e = cols[n - 1].split(" ");
    $("hcap").textContent = `12 cells become ${e.join("").length}, ${e.length > 1 ? `in ${e.length} chains` : "still in one chain"}`;
  };
  // ---- the blank parts and the kinds this page picks
  const KN = [
    ["ek", "Somewhere to be", "a grid, what's dissolved in it, how it spreads", "An ocean", "fading daylight, air on top, gases at air level"],
    ["gk", "A group", "who's in it, and groups inside groups", "A filament", "an order, sharing next door, dividing, breaking"],
    ["PA", "A cell", "a mass, stores, a metabolism to solve", "Two kinds of cell", "one fixes carbon, one fixes nitrogen"],
  ];
  const pic = (r, k) => {
    const b = (x, y, c, z = 11) => `<rect x="${x}" y="${y}" width="${z}" height="${z}" rx="2" fill="${c}"/>`,
      o = 'none" stroke="var(--soft)" stroke-width="1.5';
    let s = "";
    if (!r) {
      for (let y = 0; y < 4; y++)
        for (let x = 0; x < 9; x++)
          s += `<rect x="${6 + x * 12}" y="${6 + y * 12}" width="12" height="12" fill="${k ? `color-mix(in srgb,#3aa6c4 ${18 + y * 18}%,var(--card))` : "none"}" stroke="var(--line)"/>`;
      if (k)
        s += '<path d="M6 6q6.75-7 13.5 0t13.5 0 13.5 0 13.5 0 13.5 0 13.5 0 13.5 0 13.5 0" fill="none" stroke="var(--acc)" stroke-width="2.5"/>';
    } else if (r === 1) {
      if (k) for (let i = 0; i < 8; i++) s += b(8 + i * 13, 24, i === 3 || i === 4 ? "var(--dz)" : "var(--pa)");
      else
        s =
          `<rect x="6" y="5" width="108" height="50" rx="14" fill="none" stroke="var(--soft)" stroke-width="1.5" stroke-dasharray="4 4"/>` +
          [
            [20, 14],
            [48, 32],
            [60, 12],
            [88, 26],
            [30, 36],
            [80, 42],
          ]
            .map(([x, y]) => b(x, y - 2, o))
            .join("");
    } else s = k ? b(28, 17, "var(--pa)", 26) + b(66, 17, "var(--dz)", 26) : b(47, 17, o, 26);
    return `<svg viewBox="0 0 120 60" aria-hidden="true">${s}</svg>`;
  };
  draws.f0 = () => {
    const c = S.line[1] ?? START[1],
      on = c === "DZ" ? "PA" : c;
    $("f0").innerHTML = KN.map(
      ([k, a, b, d, e], r) =>
        `<button type="button" class="${k === on ? "on" : ""}" aria-pressed="${k === on}"><span>${pic(r, 0)}<b>${a}</b>${b}</span><i aria-hidden="true"></i><span>${pic(r, 1)}<b>${d}</b>${e}</span></button>`,
    ).join("");
    [...$("f0").children].forEach(
      (b, i) =>
        (b.onclick = () => {
          S.line[1] = KN[i][0];
          all();
          $("f0").children[i].focus({ preventScroll: true });
        }),
    );
  };
  // ---- cells
  draws.f1 = () => {
    const w = W("f1"),
      a = L.find((l) => l.k === (S.line[3] ?? "PA"))?.a;
    let s = "";
    [
      [
        "PA",
        "Carbon cell",
        "--pa",
        [
          ["light", null],
          ["CO2", "co2"],
          ["cyanophycin", "cph"],
        ],
        [
          ["oxygen", "o2"],
          ["ammonia", "nh3"],
          ["glycogen", "glycogen"],
        ],
      ],
      [
        "DZ",
        "Nitrogen cell",
        "--dz",
        [
          ["oxygen", "o2"],
          ["ammonia", "nh3"],
          ["glycogen", "glycogen"],
          ["N₂", "n2"],
        ],
        [
          ["CO2", "co2"],
          ["cyanophycin", "cph"],
        ],
      ],
    ].forEach(([t, nm, col, inn, out], r) => {
      const y = r * 176,
        cx = w / 2,
        sel = S.type === t,
        m = D.mean6[r];
      s += `<g opacity="${sel ? 1 : 0.62}" data-t="${t}" style="cursor:pointer"><rect x="0" y="${y}" width="${w}" height="164" fill="transparent"/><rect x="${cx - 38}" y="${y + 44}" width="76" height="76" rx="14" fill="var(${col})"/><text x="${cx}" y="${y + 88}" text-anchor="middle" style="fill:var(--card);font-weight:800;font-size:19px">${t}</text><text x="${cx}" y="${y + 18}" text-anchor="middle" style="font-weight:700">${nm}</text>`;
      [
        [inn, 0],
        [out, 1],
      ].forEach(([ar, o]) =>
        ar.forEach(([lab, k], i) => {
          const yy = y + 82 + (i - (ar.length - 1) / 2) * 34,
            v = k ? Math.abs(m[F1[k]]) : 0,
            th = k ? 1.5 + 3.4 * Math.sqrt(v) : 4,
            hot = sel && a && k === a,
            al = w < 360 ? 16 : 28,
            x0 = o ? cx + 44 : cx - 50 - al,
            x1 = x0 + al,
            c = hot ? "var(--warm)" : "var(--soft)";
          s += `<line x1="${x0}" x2="${x1}" y1="${yy}" y2="${yy}" stroke="${c}" stroke-width="${th.toFixed(1)}"/><path d="M${x1 - 1} ${yy - 7}l9 7l-9 7z" fill="${c}"/><text x="${o ? x1 + 13 : x0 - 6}" y="${yy - 1}" text-anchor="${o ? "start" : "end"}" style="font-weight:${hot ? 800 : 500}">${lab.replace("CO2", "CO₂")}</text>${k ? `<text class="s" x="${o ? x1 + 13 : x0 - 6}" y="${yy + 14}" text-anchor="${o ? "start" : "end"}" style="font-size:12px">${v.toFixed(2)}</text>` : ""}`;
        }),
      );
      s += "</g>";
    });
    put("f1", w, 344, s);
    $("f1")
      .querySelectorAll("[data-t]")
      .forEach(
        (q) =>
          (q.onclick = () => {
            S.type = S.line[3] = q.dataset.t;
            all();
          }),
      );
  };
  // ---- trade-off
  function meet(p, k) {
    for (let i = 1; i < p.length; i++) {
      const [a, b] = p[i - 1],
        [c, d] = p[i];
      if (d <= k * c) {
        const f = (k * a - b) / (d - b - k * (c - a));
        return [a + f * (c - a), b + f * (d - b)];
      }
    }
    return p[p.length - 1];
  }
  draws.f2 = () => {
    const w = W("f2"),
      t = S.type,
      wt = S.w[t] / 100,
      fs = D.fronts[t],
      f = fs[t === "PA" ? S.cap : 0].p,
      H = 270,
      l = 46,
      b = 42,
      X = (v) => l + (v / 0.085) * (w - l - 8),
      Y = (v) => 12 + (1 - v / 0.68) * (H - b - 12),
      col = t === "PA" ? "var(--pa)" : "var(--dz)";
    const q = meet(f, (1 - wt) / wt);
    let s = "";
    [0, 0.2, 0.4, 0.6].forEach(
      (v) =>
        (s += `<line x1="${l}" x2="${w - 8}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text class="s" x="${l - 7}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`),
    );
    [0, 0.02, 0.04, 0.06, 0.08].forEach((v) => (s += `<text class="s" x="${X(v)}" y="${H - 24}" text-anchor="middle">${v}</text>`));
    s += `<text class="s" x="${(l + w) / 2}" y="${H - 4}" text-anchor="middle">growth, per hour</text><text x="${l + 6}" y="${10}" class="s">${t === "PA" ? "glycogen" : "cyanophycin"} stored</text>`;
    if (t === "PA")
      fs.forEach((o, i) => {
        if (i !== S.cap)
          s += `<path d="M${o.p.map(([x, y]) => X(x) + " " + Y(y)).join("L")}" fill="none" stroke="${col}" opacity=".22" stroke-width="1.5"/>`;
      });
    s += `<path d="M${X(0)} ${Y(0)}L${f.map(([x, y]) => X(x) + " " + Y(y)).join("L")}L${X(0)} ${Y(0)}z" fill="${col}" opacity=".1"/><path d="M${f.map(([x, y]) => X(x) + " " + Y(y)).join("L")}" fill="none" stroke="${col}" stroke-width="3"/><line x1="${X(0)}" y1="${Y(0)}" x2="${X(q[0])}" y2="${Y(q[1])}" stroke="var(--ink)" stroke-dasharray="4 4"/><circle cx="${X(q[0])}" cy="${Y(q[1])}" r="8" fill="var(--warm)" stroke="var(--card)" stroke-width="2.5"/>`;
    put("f2", w, H, s);
    const base = t === "PA" ? 8 : 6;
    $("f2w").value = S.w[t];
    $("f2l").textContent = `Growth weight ${wt.toFixed(2)}`;
    $("f2n").textContent =
      `The cell grows at ${q[0].toFixed(3)} per hour and stores ${q[1].toFixed(2)} mmol per gram per hour. ${S.w[t] === base ? "This is the weight the runs use." : `The runs use ${(base / 100).toFixed(2)}, and this one hasn't been run.`}`;
    seg(
      "f2t",
      [
        ["PA", "Carbon cell"],
        ["DZ", "Nitrogen cell"],
      ],
      () => S.type,
      (v) => {
        S.type = v;
        S.line[4] = v === "PA" ? "wP" : "wD";
      },
    );
    if (t === "PA") {
      seg(
        "f2c",
        fs.map((o, i) => [i, o.cap]),
        () => S.cap,
        (v) => (S.cap = v),
      );
      $("f2c").insertAdjacentHTML("afterbegin", '<span class="fb-hr" style="min-width:0">Cyanophycin it can take</span>');
      [...$("f2c").querySelectorAll("button")].forEach(
        (e, i) =>
          (e.onclick = () => {
            S.cap = i;
            all();
          }),
      );
    } else $("f2c").innerHTML = "";
  };
  $("f2w").oninput = (e) => {
    S.w[S.type] = +e.target.value;
    S.line[4] = S.type === "PA" ? "wP" : "wD";
    yaml();
    draws.f2();
  };
  // ---- chain
  const FN = {
    EX_glycogen: [
      "Glycogen",
      "Carbon cells bank it, and the two nitrogen cells burn it. One carbon cell makes none because its store is already full.",
    ],
    EX_cph: ["Cyanophycin", "The two nitrogen cells make it, and all ten carbon cells take some."],
    EX_n2: ["Nitrogen gas", "Only the two in the middle touch it."],
    EX_co2: ["CO₂", "Carbon cells take it in, and the nitrogen cells breathe it back out."],
  };
  draws.f3 = () => {
    const w = W("f3"),
      c = D.chain,
      v = c[S.flux],
      mx = Math.max(...v.map(Math.abs)),
      u = w / 12,
      H = 250,
      mid = 125;
    let s = `<text class="s" x="0" y="13">makes</text><text class="s" x="0" y="${H - 2}">uses</text>`;
    v.forEach((q, i) => {
      const h = (Math.abs(q) / mx) * 78,
        col = c.type[i] ? "var(--dz)" : "var(--pa)";
      if (h)
        s += `<rect x="${i * u + u * 0.22}" width="${u * 0.56}" y="${q > 0 ? mid - 20 - h : mid + 20}" height="${h}" fill="${col}" opacity=".55"/>`;
      s += `<rect x="${i * u + 1}" y="${mid - 16}" width="${u - 2}" height="32" rx="5" fill="${col}"/>`;
    });
    [0, 5, 6].forEach((i) => {
      const q = v[i];
      if (q) {
        const h = (Math.abs(q) / mx) * 78;
        s += `<text x="${i * u + u / 2}" y="${q > 0 ? mid - 25 - h : mid + 34 + h}" text-anchor="${i === 5 ? "end" : i === 6 ? "start" : "middle"}">${Math.abs(q).toFixed(2)}</text>`;
      }
    });
    put("f3", w, H, s);
    $("f3n").textContent = FN[S.flux][1] + " One chain at hour 1, in mmol per gram per hour.";
    seg(
      "f3t",
      Object.entries(FN).map(([k, a]) => [k, a[0]]),
      () => S.flux,
      (x) => (S.flux = x),
    );
  };
  // ---- water
  const FL = { n2: "nitrogen gas", o2: "oxygen", nh3: "ammonia", co2: "dissolved carbon" };
  draws.f4 = () => {
    const w = Math.min(W("f4"), 460),
      E = D.env[S.gas],
      i = P.f4p.i,
      f = E.f[S.field],
      hi = Math.max(D.env[0].f[S.field].hi, D.env[1].f[S.field].hi),
      a = f.a[i],
      u = w / 25,
      lv = {};
    let mean = 0,
      deep = 0;
    for (let q = 0; q < 625; q++) {
      const v = typeof a === "string" ? f.lo + (((a[q] === "~" ? 92 : a.charCodeAt(q)) - 48) / 47) * (f.hi - f.lo) : a;
      mean += v / 625;
      if (q >= 500) deep += v / 125;
      const t = Math.round((v / hi) * 24);
      lv[t] = (lv[t] || "") + sq((q % 25) * u, ((q / 25) | 0) * u, u + 0.4, u + 0.4);
    }
    let s = `<rect width="${w}" height="${w}" fill="var(--card)"/>`;
    Object.entries(lv).forEach(([t, d]) => (s += `<path d="${d}" fill="color-mix(in srgb,#6f8f3f ${((t / 24) * 62).toFixed(0)}%,var(--card))"/>`));
    const ch = [];
    E.cells[i].forEach((c) => {
      if (c[2] > 1) ch.push([]);
      ch.at(-1).push(c);
    });
    ch.forEach((c) => {
      let h = "";
      const p = ["", ""];
      c.forEach(([x, y, t]) => {
        x = (x / 250) * w;
        y = (y / 250) * w;
        h += sq(x - 3, y - 3, 6.2, 6.2);
        p[t % 2] += sq(x - 1.6, y - 1.6, 3.4, 3.4);
      });
      s += `<path d="${h}" fill="var(--card)"/><path d="${p[0]}" fill="var(--pa)"/><path d="${p[1]}" fill="var(--dz)"/>`;
    });
    s += `<rect width="${w}" height="${w}" fill="none" stroke="var(--line)"/><text x="8" y="18" style="font-weight:700">air above</text>`;
    put("f4", w, w, s);
    $("f4").style.width = w + "px";
    $("f4").style.marginInline = "auto";
    $("f4n").textContent =
      `Greener is more ${FL[S.field]}. The deepest fifth averages ${deep < 10 && deep > 0 ? deep.toFixed(1) : Math.round(deep).toLocaleString("en-US")} µM. Each dot is a cell, and a chain on top of another has a pale edge.`;
    seg(
      "f4t",
      [
        [1, "Gas from the surface only"],
        [0, "Refilled everywhere"],
      ],
      () => S.gas,
      (v) => {
        S.gas = v;
        S.line[2] = "gs";
      },
    );
  };
  // ---- racks
  function rack(id, rows, cols, rh) {
    const w = W(id),
      u = Math.min(15, (w - 30) / cols),
      p = { P: "", D: "", p: "", d: "", x: "", y: "" };
    let s = "",
      bar = "";
    rows.split("/").forEach((r, k) => {
      const y = k * rh + rh / 2;
      s += `<text class="s" x="0" y="${y + 4}">${k + 1}</text>`;
      place(r).forEach((f) => {
        const x0 = 26 + f.x * u,
          L = f.c.length;
        bar += `<rect x="${(x0 - 2.5).toFixed(1)}" y="${(y - rh * 0.25 - 3).toFixed(1)}" width="${(L * u + 4).toFixed(1)}" height="${(rh * 0.5 + 6).toFixed(1)}" rx="4"/>`;
        [...f.c].forEach((q, i) => {
          const h = q === "p" || q === "d" ? rh - 3 : q === "x" || q === "y" ? rh * 0.18 : rh * 0.5;
          p[q] += sq(x0 + i * u, y - h / 2, u - (u < 8 ? 0.6 : 1), h);
        });
      });
    });
    put(
      id,
      w,
      rh * 10,
      s +
        `<g fill="var(--ink)" opacity=".2">${bar}</g>` +
        ["P", "D", "p", "d", "x", "y"].map((q, i) => `<path d="${p[q]}" fill="var(--${["pa", "dz", "pa2", "dz2", "pa", "dz"][i]})"/>`).join(""),
    );
  }
  const stat = (o) => {
    const c = o.replaceAll("/", " ").split(" "),
      l = c.map((x) => x.length).sort((a, b) => a - b),
      n = l.length,
      all = c.join("");
    return {
      n,
      cells: all.length,
      med: (l[(n - 1) >> 1] + l[n >> 1]) / 2,
      lo: l[0],
      hi: l[n - 1],
      stuck: (all.match(/[pd]/g) || []).length,
      tiny: (all.match(/[xy]/g) || []).length,
      dz: Math.round(([...all].filter(isD).length / all.length) * 100),
    };
  };
  draws.f5 = () => {
    const R = D.runs[S.grow ? 3 : 1],
      q = stat(R.rows[P.f5p.i]);
    rack("f5", R.rows[P.f5p.i], Math.max(widest(D.runs[1].rows), widest(D.runs[3].rows)), 24);
    $("f5n").textContent =
      `${q.n} chains, ${q.lo === q.hi ? `all ${q.lo} cells long` : `${q.lo} to ${q.hi} cells long`}. Half are ${q.med} or shorter. ${S.grow ? "This is the finished run." : q.stuck ? `${q.stuck} middle cells are too big and stuck.` : "No middle cell is stuck yet."}`;
    seg(
      "f5t",
      [
        [0, "Only the ends"],
        [1, "Any cell"],
      ],
      () => S.grow,
      (v) => {
        S.grow = v;
        S.line[6] = "dv";
      },
    );
  };
  // ---- one break
  const ST = [
    ["Hour 3.2.", "Two middle cells reach full size in the same step. Only the ends can divide in this run, so they're stuck.", [1]],
    ["The cut.", "The chain breaks beside one of them, which leaves it at an end.", [2, 3]],
    [
      "Hour 3.4.",
      "Now it can divide. The chain is short of nitrogen, so the new cell on the outside is a nitrogen cell, and that starts a second block. The cut end on the right is too small to divide.",
      [4, 5],
    ],
    [
      "Hour 7.8.",
      "A third cell reached full size, and the break beside it started a third block. The dark cell is still stuck, because a cut there would leave a cell on its own.",
      [1, 2, 3, 4, 5],
    ],
  ];
  const CODE = [
    "every step, for each chain of seven or more:",
    "  is a middle cell past division size?",
    "    cut beside the biggest one, if both pieces",
    "    keep two cells and the last cut was an hour ago",
    "  each new end divides if it's big enough:",
    "    chain short of nitrogen? a nitrogen cell",
    "    otherwise a carbon cell",
  ];
  draws.f6 = () => {
    const f = D.film,
      a = f[0].pieces[0],
      pc = [[a], [a.slice(0, 3), a.slice(3)], f[1].pieces, f[2].pieces],
      w = W("f6") - 0,
      k = Math.min(1, (w - 26) / 420);
    $("f6").innerHTML = ST.map((q, i) => {
      let x = 2,
        s = "";
      pc[i].forEach((p, j) => {
        if (j) x += 26 * k;
        p.forEach(([t, m], q) => {
          const z = 34 * Math.sqrt(m / 3100) * k;
          s += `<rect x="${x.toFixed(1)}" y="${(19 - z / 2).toFixed(1)}" width="${z.toFixed(1)}" height="${z.toFixed(1)}" rx="2.5" fill="var(${t ? "--dz" : m >= 1760 && q && q < p.length - 1 ? "--pa2" : "--pa"})"/>`;
          x += z + 2;
        });
      });
      return `<button type="button" class="${S.stage === i ? "on" : ""}" aria-pressed="${S.stage === i}"><svg viewBox="0 0 ${w - 26} 40" style="height:40px" aria-hidden="true">${s}</svg><span><b>${q[0]}</b> ${q[1]}</span></button>`;
    }).join("");
    [...$("f6").children].forEach(
      (b, i) =>
        (b.onclick = () => {
          S.stage = i;
          draws.f6();
          $("f6").children[i].focus({ preventScroll: true });
        }),
    );
    $("f6c").innerHTML = CODE.map((c, i) => `<span class="${ST[S.stage][2].includes(i) ? "on" : ""}">${c}</span>`).join("");
  };
  // ---- the four tries
  const RN = [
    [
      "Any cell, typed by need",
      "Chains stay long, but a new cell becomes whatever the chain is short of, wherever it is. Nitrogen cells end up scattered all along chains that never broke.",
    ],
    ["Only the ends", "No more scatter. But middle cells outgrow their size and cut the chain, 58 times in four days, until it's all short pieces."],
    [
      "Any cell, copied",
      "Chains stay long and each keeps one block. But a tiny nitrogen cell stuffed with stores can still divide, over and over, so three of the blocks balloon with cells that are almost empty.",
    ],
    ["Full-size cells only", "The finished run. No chain breaks, no cell is stuck, and every chain has one block of nitrogen cells."],
  ];
  draws.f7 = () => {
    const r = D.runs[S.run],
      i = P.f7p.i,
      q = stat(r.rows[i]);
    rack("f7", r.rows[i], (D.wide ??= Math.max(...D.runs.map((q) => widest(q.rows)))), 22);
    $("f7s").innerHTML =
      `<div><b>${q.med}</b><span>cells in the median chain, from ${q.lo} to ${q.hi}</span></div><div><b>${q.n}</b><span>chains</span></div><div><b>${q.dz}%</b><span>nitrogen cells</span></div>`;
    $("f7n").innerHTML = `<b>${RN[S.run][0]}.</b> ${RN[S.run][1]}`;
    $("f7tab").innerHTML =
      "<thead><tr><th>After four days</th><th>Chains</th><th>Cells in each</th><th>Nitrogen cells</th><th>Growth per day</th></tr></thead><tbody>" +
      D.runs
        .map((x, j) => {
          const z = stat(x.rows.at(-1));
          return `<tr class="${j === S.run ? "on" : ""}"><td><button type="button">${RN[j][0]}</button></td><td>${z.n}</td><td>${z.lo} to ${z.hi}</td><td>${z.dz}%</td><td>${x.mu.toFixed(3)}</td></tr>`;
        })
        .join("") +
      "</tbody>";
    [...$("f7tab").querySelectorAll("button")].forEach(
      (b, j) =>
        (b.onclick = () => {
          S.run = j;
          S.line[8] = j === 3 ? "sh" : "r1";
          all();
          $("f7tab").querySelectorAll("button")[j].focus({ preventScroll: true });
        }),
    );
  };
  // ---- growth
  draws.f8 = () => {
    const w = W("f8"),
      H = 280,
      l = 34,
      X = (h) => l + (h / 96) * (w - l - 6),
      Y = (v) => 14 + ((3.4 - v) / 2.4) * (H - 50),
      b = D.bio;
    let s = "";
    for (let d = 0; d < 4; d++)
      s += `<rect x="${X(d * 24 + 12)}" width="${X(12) - X(0)}" y="14" height="${H - 50}" fill="var(--ink)" opacity=".06"/>`;
    [1, 2, 3].forEach(
      (v) =>
        (s += `<line x1="${l}" x2="${w - 6}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text class="s" x="${l - 7}" y="${Y(v) + 4}" text-anchor="end">${v}×</text>`),
    );
    [1, 2, 3, 4].forEach((d) => (s += `<text class="s" x="${X(d * 24 - 12)}" y="${H - 16}" text-anchor="middle">day ${d}</text>`));
    const e = (r) => b.map((_, h) => X(h).toFixed(1) + " " + Y(Math.exp((r * h) / 24)).toFixed(1));
    s += `<path d="M${e(0.297).join("L")}L${e(0.245).reverse().join("L")}z" fill="var(--warm)" opacity=".28"/><path d="M${b.map((v, h) => X(h).toFixed(1) + " " + Y(v).toFixed(1)).join("L")}" fill="none" stroke="var(--pa)" stroke-width="3"/><text x="${X(63)}" y="${Y(2.92)}" text-anchor="end" style="font-weight:700">this run</text><text x="${w - 6}" y="${Y(1.6)}" text-anchor="end" style="font-weight:700">measured range</text><line x1="${X(76)}" x2="${X(76)}" y1="${Y(1.74)}" y2="${Y(2.2)}" stroke="var(--ink)"/>`;
    put("f8", w, H, s);
  };
  const figs = ["hero", "f0", "f1", "f2", "f3", "f4", "f5", "f6", "f7", "f8"];
  function all() {
    yaml();
    ["f0", "f1", "f2", "f3", "f4", "f5", "f6", "f7"].forEach((k) => draws[k]());
  }
  document
    .querySelectorAll(".rk")
    .forEach(
      (e) =>
        (e.innerHTML =
          '<span><i style="background:var(--pa)"></i>carbon</span><span><i style="background:var(--dz)"></i>nitrogen</span><span><i class="gapkey"></i>a gap is a break</span><span><i style="background:var(--pa2);height:17px;vertical-align:-4px"></i>too big and stuck</span><span><i style="background:var(--dz);height:4px;vertical-align:3px"></i>almost no structure</span>'),
    );
  fetch(document.querySelector(".fb").dataset.src)
    .then((r) => r.json())
    .then((d) => {
      D = d;
      $("hsel").innerHTML = Array.from({ length: 10 }, (_, i) => `<option value="${i}"${i === 9 ? " selected" : ""}>${i + 1}</option>`).join("");
      $("hsel").onchange = $("hplay").onclick = () => {
        draws.replay = 1;
        draws.hero();
      };
      draws.replay = 1;
      player("f4p", 25, 4, 220, "f4");
      player("f5p", 49, 2, 150, "f5");
      player("f7p", 49, 2, 150, "f7");
      P.f4p.i = 21;
      draws.hero();
      all();
      draws.f8();
      ["f4p", "f5p", "f7p"].forEach((k) => P[k].show());
      const box = document.querySelector(".fb");
      let lw = box.clientWidth;
      if (window.ResizeObserver)
        new ResizeObserver(() => {
          if (box.clientWidth !== lw) {
            lw = box.clientWidth;
            figs.forEach((k) => draws[k]());
          }
        }).observe(box);
    })
    .catch((e) => {
      document.querySelector(".fb-lead").insertAdjacentHTML("afterend", "<p>The figures didn't load. Reload the page to try again.</p>");
      console.error(e);
    });
}
