// Figures and settings for "How to build a filament" (_projects/filament-run.md).
// Reads data.json, a trimmed record of the runs shown on the page.
{
  const $ = (i) => document.getElementById(i),
    S = { type: "PA", w: { PA: 8, DZ: 6 }, cap: 1, flux: "EX_glycogen", field: "n2", gas: 1, grow: 1, stage: 0, run: 4, line: {} };
  let D = null;
  const draws = {};
  const F1 = { glycogen: 0, cph: 1, co2: 2, o2: 3, n2: 4, nh3: 5 };
  // ---- the settings: t text, s steps that show it, k id, n note, f act on press, on lit?, off dimmed?, w in the whole file
  const g = (a, b) => () => (S.grow ? b : a),
    sw = (i, t) => () => t.replace("true", S.run >= i ? "true" : "false");
  const flip = (i) => () => {
    S.run = S.run >= i ? i - 1 : i;
  };
  const L = [
    { t: "cells:", s: [1, 3, 5, 6, 7] },
    { t: "  types:", s: [1] },
    {
      t: "    PA:                    # fixes carbon",
      s: [1],
      k: "PA",
      n: "PA is a photoautotroph, a plain photosynthetic cell. It has light, but it needs its nitrogen from someone else.",
      f: () => (S.type = "PA"),
    },
    { t: "      genome: iTri101", s: [1] },
    {
      t: "      produces: EX_glycogen",
      s: [1],
      k: "PAg",
      n: "Its store is glycogen, a sugar reserve. Whatever it banks, its neighbors can use.",
      f: () => (S.type = "PA"),
      a: "glycogen",
    },
    {
      t: "      consumes: EX_cph",
      s: [1],
      k: "PAc",
      n: "cph is cyanophycin, the nitrogen store that the other kind makes.",
      f: () => (S.type = "PA"),
      a: "cph",
    },
    {
      t: "    DZ:                    # fixes nitrogen",
      s: [1],
      k: "DZ",
      n: "DZ is a diazocyte. It pulls nitrogen gas out of the water, and burns oxygen to protect the enzyme that does it.",
      f: () => (S.type = "DZ"),
    },
    { t: "      genome: iTri101", s: [1] },
    { t: "      produces: EX_cph", s: [1], k: "DZc", n: "It banks fixed nitrogen as cyanophycin.", f: () => (S.type = "DZ"), a: "cph" },
    {
      t: "      consumes: EX_glycogen",
      s: [1],
      k: "DZg",
      n: "It gets its carbon and energy from the glycogen its neighbors make.",
      f: () => (S.type = "DZ"),
      a: "glycogen",
    },
    { t: "  topology:", s: [3, 5, 6, 7] },
    { t: "    kind: filament", s: [3] },
    { t: "    n_filaments: 10", s: [3], k: "nf", n: "Ten of these chains go in the water, 120 cells in all." },
    { t: "    cells_per_filament: 12", s: [3], k: "cf", n: "Twelve cells to a chain, as the published code seeds them." },
    { t: "    seeding:", s: [3] },
    { t: "      pattern: central_block", s: [3] },
    { t: "      count: 2", s: [3], k: "ct", n: "Two nitrogen cells, side by side in the middle." },
    { t: "    store_sharing:", s: [3] },
    {
      t: "      kind: free_diffusion",
      s: [3],
      k: "ss",
      n: "Stores move along the chain on their own, no pumps. A chain nearly evens out within one step.",
    },
    { t: "      diffusivity_um2_per_s:", s: [3] },
    {
      t: "        EX_glycogen: 488",
      s: [3],
      k: "dg",
      n: "How fast glycogen spreads. Press to see who makes it and who uses it.",
      f: () => (S.flux = "EX_glycogen"),
    },
    {
      t: "        EX_cph: 1307",
      s: [3],
      k: "dc",
      n: "How fast cyanophycin spreads, more than twice as fast as glycogen.",
      f: () => (S.flux = "EX_cph"),
    },
    { t: "    division:", s: [5, 6, 7] },
    {
      t: g("      kind: in_place", "      kind: ends_only"),
      s: [5],
      w: 0,
      k: "dv",
      n: g(
        "Any cell past division size splits where it is. Press to let only the ends divide.",
        "Only the two end cells may divide, and the new cell goes on the outside.",
      ),
      f: () => (S.grow = 1 - S.grow),
    },
    { t: "      kind: ends_only", s: [7] },
    { t: "      shorter_end: false", s: [], w: 1 },
    {
      t: "      dz_share_cap: 0.5",
      s: [7],
      k: "cap",
      n: "A new nitrogen cell is turned into a carbon cell if it would bring the chain to half nitrogen cells. On in all five runs.",
    },
    {
      t: sw(1, "      close_cut_ends: true"),
      s: [7],
      r: 1,
      k: "r1",
      n: "An orange end that a break exposed keeps dividing until a carbon cell closes it.",
      f: flip(1),
    },
    {
      t: sw(2, "      dz_only_at_cuts: true"),
      s: [7],
      r: 2,
      k: "r2",
      n: "Nitrogen cells can only be made at an end that a break exposed.",
      f: flip(2),
    },
    {
      t: sw(4, "      seed_bare_pieces: true"),
      s: [6, 7],
      r: 4,
      k: "r4",
      n: "A piece left with no nitrogen cells makes one at its cut end first.",
      f: flip(4),
    },
    { t: "    split:", s: [5, 6, 7] },
    {
      t: g("      kind: longest_filler_run", "      kind: expose_diazocytes"),
      s: [5],
      w: 0,
      k: "sp",
      n: g(
        "Chains only break past 100 cells, so none break here.",
        "A break goes through the middle of the nitrogen cells, so both pieces end in one. These two lines changed together.",
      ),
      f: () => (S.grow = 1 - S.grow),
    },
    {
      t: "      kind: length_by_growth",
      s: [6],
      k: "lg",
      n: "Breaks a chain that is short of nitrogen, or longer than cultures grow. No chain here got long enough for the second one.",
    },
    { t: "      min_piece: 3", s: [6, 7], k: "mp", n: "Neither piece of a break can be shorter than three cells." },
    {
      t: sw(3, "      break_on_overgrown: true"),
      s: [6, 7],
      r: 3,
      k: "r3",
      n: "A chain also breaks beside its biggest middle cell once that cell is past division size.",
      f: flip(3),
    },
    {
      t: sw(4, "      share_guard: true"),
      s: [6, 7],
      r: 4,
      k: "r5",
      n: "No cut may leave a piece that is half or more nitrogen cells. This and seed_bare_pieces went in together.",
      f: flip(4),
    },
    {
      t: g("    arrangement: null", "    arrangement: {kind: one_block, cell_type: DZ}"),
      d: "    arrangement: {kind: one_block, cell_type: DZ}",
      s: [5],
      k: "ar",
      n: g(
        "The one-block rule is off in this run, so the problem can show. With it on, the same run keeps one block in every chain.",
        "A new cell can't start a second block of nitrogen cells. It stays the kind its mother was. The five runs in step 7 come out the same with this on or off.",
      ),
    },
    { t: "  division:", s: [5] },
    { t: "    rule: size_quantile", s: [5] },
    { t: "    z: 1.645", s: [5], k: "z", n: "Division size is the 95th percentile of cell mass, 1,762 pg." },
    { t: "  differentiation:", s: [6] },
    {
      t: "    rule: nitrogen_for_growth",
      s: [6],
      k: "df",
      n: "A new cell at a cut end fixes nitrogen while the chain fixes less than its growth needs. Otherwise it fixes carbon.",
    },
    { t: "genomes:", s: [1] },
    { t: "  iTri101:", s: [1] },
    {
      t: "    network: iTery101_adj",
      s: [1],
      k: "net",
      n: "The adjusted network that shipped with the published model. Every cell solves its own copy of it.",
    },
    { t: "fronts:", s: [2] },
    { t: "  n_points: 21", s: [2], k: "np", n: "Fix growth at 21 levels, find the most storage possible at each one, and join the dots." },
    {
      t: "  light_bins: [0, 12.5, 25, 50, 100, 200]",
      s: [2],
      k: "lb",
      n: "Curves are worked out ahead of time for set light levels, and a cell looks up the nearest one below.",
    },
    {
      t: "  light_tolerance_rel: 0.001",
      s: [2],
      k: "lt",
      n: "The surface light is 100, but just under the surface it reads 99.99, and rounding down would use the curve for 50. This closes that gap. An earlier version of this page ran without it.",
    },
    { t: "strategy:", s: [2] },
    {
      t: "  kind: held_objective",
      s: [2],
      k: "ho",
      n: "The weights stay fixed for the whole run. They came from matching the published model to culture data, so they're fitted.",
    },
    { t: "  objective:", s: [2] },
    {
      t: () => `    PA: {growth: ${(S.w.PA / 100).toFixed(2)}, storage: ${(1 - S.w.PA / 100).toFixed(2)}}`,
      d: "    PA: {growth: 0.08, storage: 0.92}",
      s: [2],
      k: "wP",
      n: "Carbon cells lean hard toward storing. Drag the slider to change it.",
      f: () => (S.type = "PA"),
    },
    {
      t: () => `    DZ: {growth: ${(S.w.DZ / 100).toFixed(2)}, storage: ${(1 - S.w.DZ / 100).toFixed(2)}}`,
      d: "    DZ: {growth: 0.06, storage: 0.94}",
      s: [2],
      k: "wD",
      n: "Nitrogen cells lean a little further.",
      f: () => (S.type = "DZ"),
    },
    { t: "environment:", s: [4] },
    { t: "  grid: {nx: 25, ny: 25, dx_um: 100}", s: [4], k: "gr", n: "25 by 25 squares, each 0.1 mm across. A chain can span a few." },
    { t: "  fields:", s: [4] },
    {
      t: "    co2: {initial_uM: 2502.3, diffusivity_um2_s: 1900}",
      s: [4],
      k: "co2",
      n: "Dissolved carbon. Press to map it.",
      f: () => (S.field = "co2"),
    },
    {
      t: "    o2:  {initial_uM: 210, diffusivity_um2_s: 2100}",
      s: [4],
      k: "o2",
      n: "Oxygen, which the carbon cells make and the nitrogen cells have to get rid of.",
      f: () => (S.field = "o2"),
    },
    {
      t: "    nh3: {initial_uM: 0, diffusivity_um2_s: 1600}",
      s: [4],
      k: "nh3",
      n: "Ammonia that leaks out of the cells.",
      f: () => (S.field = "nh3"),
    },
    {
      t: "    n2:  {initial_uM: 480, diffusivity_um2_s: 1900}",
      s: [4],
      k: "n2",
      n: "Nitrogen gas, the only nitrogen the chains start with outside their own stores.",
      f: () => (S.field = "n2"),
    },
    { t: "  agents:", s: [4] },
    { t: "    - type: diffusion", s: [4] },
    { t: "    - type: surface_exchange", s: [4], k: "se", n: "The top row trades gas with the air each step." },
    { t: "      edge: top", s: [4] },
    { t: "    - type: gas_saturation", s: [4] },
    {
      t: () => (S.gas ? "      equilibrium_uM: {o2: 210}" : "      equilibrium_uM: {o2: 210, n2: 480}"),
      d: "      equilibrium_uM: {o2: 210, n2: 480}",
      s: [4],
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
      s: [4],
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
    { t: "    - type: gas_saturation", s: [4] },
    { t: "      equilibrium_uM: {co2: 2502.3}", s: [4] },
    {
      t: "      rate_per_step: 0.05",
      s: [4],
      k: "cr",
      n: "Dissolved carbon refills slowly. This rate was fitted so that growth matched cultures.",
      f: () => (S.field = "co2"),
    },
    { t: "    - type: filament_walk", s: [4], k: "fw", n: "Chains glide one cell length at a time and turn at random." },
    { t: "simulation:", s: [8] },
    { t: "  dt_h: 0.1", s: [8], k: "dt", n: "Six minutes a step, 960 steps in all." },
    { t: "  hours: 96", s: [8] },
    { t: "  seed: 0", s: [8], k: "sd", n: "One seed. Another would break the chains at different times, and I haven't run one with these rules." },
    { t: "  light_schedule:", s: [8] },
    { t: "    kind: square", s: [8] },
    { t: "    surface: 100           # uE/m2/s", s: [8] },
    { t: "    photoperiod_h: 12", s: [8], k: "pp", n: "Twelve hours on, twelve off." },
    { t: "    period_h: 24", s: [8] },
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
  const START = { 1: "PA", 2: "wP", 3: "ct", 4: "gs", 5: "dv", 6: "r3", 7: "r4", 8: "sd" };
  function yaml() {
    document.querySelectorAll(".yaml").forEach((el) => {
      const st = +el.dataset.step,
        cur = S.line[st] ?? START[st];
      const ls = st ? L.filter((l) => l.s.includes(st)) : L.filter((l) => l.w !== 0);
      const sx = el.querySelector(".ylines")?.scrollLeft || 0,
        fo = document.activeElement?.dataset?.k,
        had = el.contains(document.activeElement);
      el.innerHTML =
        `<div class="yhead"><span>settings</span><span>${st ? "block " + st + " of 8" : "the finished run"}</span></div><div class="ylines">` +
        ls
          .map((l) => {
            const t = st ? val(l.t) : l.d || (l.r ? val(l.t).replace("false", "true") : val(l.t));
            if (!st || !l.k) return `<div class="${st && !l.k && /:$/.test(t) ? "dim" : ""}">${paint(t)}</div>`;
            return `<button type="button" data-k="${l.k}" class="${l.k === cur ? "on" : ""}${st === 7 && l.r && S.run < l.r ? " off" : ""}"${st === 7 && l.r ? ` aria-pressed="${S.run >= l.r}"` : ""}>${paint(st === 6 && l.r ? t.replace("false", "true") : t)}</button>`;
          })
          .join("") +
        "</div>" +
        (st ? `<div class="fb-note" aria-live="polite">${val(L.find((l) => l.k === cur && l.s.includes(st)).n)}</div>` : "");
      el.querySelector(".ylines").scrollLeft = sx;
      el.querySelectorAll("button").forEach(
        (b) =>
          (b.onclick = () => {
            const l = L.find((q) => q.k === b.dataset.k && q.s.includes(st));
            S.line[st] = l.k;
            if (l.f && st !== 6) l.f();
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
  const GAP = 2.2,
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
        [...f.c].forEach((q, i) => (p[q.toUpperCase() + ni] += sq(h * cw, y0 + (f.x + i) * u, cw + 0.3, i < f.c.length - 1 ? u + 0.2 : u))),
      );
    });
    s += `<g class="grow"><path d="${p.P0}" fill="var(--pa)"/><path d="${p.D0}" fill="var(--dz)"/><path d="${p.P1}" fill="#3aa6c4"/><path d="${p.D1}" fill="#ff8f6b"/></g>`;
    const old = $("hero").querySelector(".grow");
    put("hero", w, H, s);
    if (old && !draws.replay) $("hero").querySelector(".grow").style.animation = "none";
    draws.replay = 0;
    const e = cols[n - 1].split(" ");
    $("hcap").textContent = `12 cells become ${e.join("").length}, in ${e.length} chains`;
  };
  // ---- 1 cells
  draws.f1 = () => {
    const w = W("f1"),
      a = L.find((l) => l.k === (S.line[1] ?? "PA"))?.a;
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
            S.type = S.line[1] = q.dataset.t;
            all();
          }),
      );
  };
  // ---- 2 trade-off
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
        S.line[2] = v === "PA" ? "wP" : "wD";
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
    S.line[2] = S.type === "PA" ? "wP" : "wD";
    yaml();
    draws.f2();
  };
  // ---- 3 chain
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
  // ---- 4 water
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
      const v = typeof a === "string" ? f.lo + ((a.charCodeAt(q) - 48) / 47) * (f.hi - f.lo) : a;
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
        S.line[4] = "gs";
      },
    );
  };
  // ---- racks
  const blocks = (c) => (c.toUpperCase().match(/D+/g) || []).length;
  function rack(id, rows, cols, rh) {
    const w = W(id),
      u = Math.min(15, (w - 30) / cols),
      p = { P: "", D: "", p: "", d: "" };
    let s = "",
      ring = "",
      bar = "";
    rows.split("/").forEach((r, k) => {
      const y = k * rh + rh / 2;
      s += `<text class="s" x="0" y="${y + 4}">${k + 1}</text>`;
      place(r).forEach((f) => {
        const x0 = 26 + f.x * u,
          L = f.c.length;
        bar += `<rect x="${(x0 - 2.5).toFixed(1)}" y="${(y - rh * 0.25 - 3).toFixed(1)}" width="${(L * u + 4).toFixed(1)}" height="${(rh * 0.5 + 6).toFixed(1)}" rx="4"/>`;
        [...f.c].forEach((q, i) => {
          const big = q === "p" || q === "d",
            h = big ? rh - 3 : rh * 0.5;
          p[q] += sq(x0 + i * u, y - h / 2, u - 1, h);
          if (q.toUpperCase() === "D" && (!i || i === L - 1))
            ring += `<rect x="${(x0 + i * u - 1.5).toFixed(1)}" y="${y - rh * 0.25 - 2.5}" width="${(u + 2).toFixed(1)}" height="${rh * 0.5 + 5}" fill="none" stroke="var(--ink)" stroke-width="1.8"/>`;
        });
      });
    });
    put(
      id,
      w,
      rh * 10,
      s +
        `<g fill="var(--ink)" opacity=".2">${bar}</g>` +
        `<path d="${p.P}" fill="var(--pa)"/><path d="${p.D}" fill="var(--dz)"/><path d="${p.p}" fill="var(--pa2)"/><path d="${p.d}" fill="var(--dz2)"/>` +
        ring,
    );
  }
  const stat = (o) => {
    const c = o.replaceAll("/", " ").split(" "),
      up = c.map((x) => x.toUpperCase());
    return {
      n: c.length,
      mixed: up.filter((x) => blocks(x) > 1).length,
      closed: up.filter((x) => x.includes("D") && x[0] === "P" && x.at(-1) === "P").length,
      stuck: (o.match(/[pd]/g) || []).length,
      cells: up.join("").length,
    };
  };
  draws.f5 = () => {
    const o = D.grow[S.grow][P.f5p.i],
      q = stat(o);
    rack("f5", o, widest([D.grow[0].at(-1), D.grow[1].at(-1)]), 24);
    $("f5n").textContent = S.grow
      ? `${q.n} chains, ${q.closed} with their nitrogen cells closed in on both sides. A chain that ends in a nitrogen cell is bare.`
      : `This is the problem the step fixes, run with the one-block rule off. Nothing breaks, and ${q.mixed} of ${q.n} chains have nitrogen cells in more than one place.`;
    seg(
      "f5t",
      [
        [0, "Any cell divides (the problem)"],
        [1, "Only the ends (the fix)"],
      ],
      () => S.grow,
      (v) => {
        S.grow = v;
        S.line[5] = "dv";
      },
    );
  };
  // ---- 6 one break
  const ST = [
    ["Hour 24.0.", "Two middle cells are past division size. Only ends can divide, so they're stuck.", [1]],
    [
      "The cut.",
      "Breaking beside the bigger one would leave a piece that's half nitrogen cells, so that cut isn't allowed. The chain breaks beside the other one, at 1,817 pg.",
      [2, 3],
    ],
    [
      "Hour 24.2.",
      "The right piece has nitrogen cells already, so its cut end splits into two carbon cells and it's closed. The left piece has none, so its cut end makes one.",
      [4, 5, 7],
    ],
    [
      "Hour 24.4.",
      "The next cell on the left is a carbon cell. Both pieces are closed, and one chain of 10 is now two chains with 13 cells. The biggest cell is still stuck.",
      [7],
    ],
  ];
  const CODE = [
    "every step, for each chain:",
    "  a middle cell is too big, or nitrogen is short?",
    "    cut there, if both pieces keep 3 cells",
    "    and stay under half nitrogen cells",
    "  for each cut end, divide:",
    "    no nitrogen cell in this piece? make one",
    "    chain short of nitrogen? make another",
    "    otherwise make a carbon cell: closed, stop",
  ];
  draws.f6 = () => {
    const f = D.film,
      a = f[0].pieces[0],
      pc = [[a], [a.slice(0, 3), a.slice(3)], f[1].pieces, f[2].pieces],
      w = W("f6") - 0,
      k = Math.min(1, (w - 26) / 330);
    $("f6").innerHTML = ST.map((q, i) => {
      let x = 2,
        s = "";
      pc[i].forEach((p, j) => {
        if (j) x += 26 * k;
        p.forEach(([t, m], q) => {
          const z = 34 * Math.sqrt(m / 3100) * k;
          s += `<rect x="${x.toFixed(1)}" y="${(19 - z / 2).toFixed(1)}" width="${z.toFixed(1)}" height="${z.toFixed(1)}" rx="2.5" fill="var(${t ? "--dz" : m >= 1762 && q && q < p.length - 1 ? "--pa2" : "--pa"})"/>`;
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
  // ---- 7 the five runs
  const RN = [
    ["Starting rules", "28 of 38 chains end in a bare nitrogen cell. The cap on nitrogen cells doesn't close anything by itself."],
    ["Close the cut ends", "Every cut end closes now. But ends that were never cut keep making new nitrogen cells, and 14 chains are still bare."],
    [
      "Nitrogen cells only at cuts",
      "All 23 chains are closed. But only 3 breaks happen after the first 1.2 hours, so 91 middle cells sit past division size with nowhere to go.",
    ],
    [
      "Break at oversized cells",
      "Now big cells trigger breaks too, 63 breaks in all, and only 18 cells are stuck. But some cuts land badly: 4 chains have no nitrogen cells and 11 are half or more.",
    ],
    [
      "Keep every piece balanced",
      "A cut can't leave a piece half nitrogen cells, and a piece with none makes one. All 48 chains close. The guard blocks a lot of cuts, though, so 47 cells are stuck.",
    ],
  ];
  draws.f7 = () => {
    const r = D.runs[S.run],
      i = P.f7p.i,
      q = stat(r.rows[i]);
    rack("f7", r.rows[i], (D.wide ??= Math.max(...D.runs.map((q) => widest(q.rows)))), 22);
    $("f7s").innerHTML =
      `<div><b>${q.closed} of ${q.n}</b><span>chains closed on both sides</span></div><div><b>${q.stuck}</b><span>middle cells too big, stuck</span></div><div><b>${r.breaks[i]}</b><span>breaks so far</span></div>`;
    $("f7n").innerHTML = `<b>${RN[S.run][0]}.</b> ${RN[S.run][1]}`;
    $("f7tab").innerHTML =
      "<thead><tr><th>After four days</th><th>Closed</th><th>Stuck</th><th>Breaks</th><th>Growth per day</th></tr></thead><tbody>" +
      D.runs
        .map((x, j) => {
          const z = stat(x.rows.at(-1));
          return `<tr class="${j === S.run ? "on" : ""}"><td><button type="button">${RN[j][0]}</button></td><td>${z.closed} of ${z.n}</td><td>${z.stuck}</td><td>${x.breaks.at(-1)}</td><td>${x.mu.toFixed(3)}</td></tr>`;
        })
        .join("") +
      "</tbody>";
    [...$("f7tab").querySelectorAll("button")].forEach(
      (b, j) =>
        (b.onclick = () => {
          S.run = j;
          S.line[7] = ["cap", "r1", "r2", "r3", "r4"][j];
          all();
          $("f7tab").querySelectorAll("button")[j].focus({ preventScroll: true });
        }),
    );
  };
  // ---- 8 growth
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
  const figs = ["hero", "f1", "f2", "f3", "f4", "f5", "f6", "f7", "f8"];
  function all() {
    yaml();
    ["f1", "f2", "f3", "f4", "f5", "f6", "f7"].forEach((k) => draws[k]());
  }
  document
    .querySelectorAll(".rk")
    .forEach(
      (e) =>
        (e.innerHTML =
          '<span><i style="background:var(--pa)"></i>carbon</span><span><i style="background:var(--dz)"></i>nitrogen</span><span><i class="gapkey"></i>a gap is a break</span><span><i style="background:var(--pa2);height:17px;vertical-align:-4px"></i>too big, can\'t divide</span><span><i style="background:var(--dz);outline:2px solid var(--ink);outline-offset:1px"></i>bare end</span>'),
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
      player("f5p", 25, 1, 220, "f5");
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
