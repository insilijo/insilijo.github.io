// Figures and settings for "How to build a filament" (_projects/filament-run.md).
// Reads data.json, a trimmed record of the runs shown on the page.
{
  const $ = (i) => document.getElementById(i),
    S = { type: "PA", size: { PA: 100, DZ: 100 }, cap: 1, gly: 2, short: 1, flux: "EX_glycogen", field: "n2", gas: 1, grow: 1, stage: 0, run: 9, shade: "bio", line: {} };
  const BAND = { gly: [0.367, 0.543], cph: [0.068, 0.12] };
  let D = null;
  const draws = {};
  const F1 = { glycogen: 0, cph: 1, co2: 2, o2: 3, n2: 4, hco3: 7 };
  // ---- the settings: t text, s steps that show it, k id, n note, f act on press, on lit?, off dimmed?, w in the whole file
  S.ends = () => S.run > 0 && S.run < 4; // tries 2 to 4 divide only at the ends
  const L = [
    { t: "environment:", s: [1, 2, 8] },
    {
      t: "  uptake_in_excess: [o2]",
      s: [8],
      r: 3,
      k: "ox",
      n: () =>
        S.run < 3
          ? "Left out, cells crowded into one square share its oxygen, and at night that isn't enough to burn their stores. Press to put it in."
          : "Each cell can take as much oxygen as its square holds, however crowded it is. That's how the published code does it.",
      f: () => (S.run = S.run < 3 ? 3 : 2),
    },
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
      t: "    hco3: {initial_uM: 2500, diffusivity_um2_s: 1000}",
      s: [2],
      k: "hco3",
      n: "Bicarbonate, where nearly all of the sea's carbon is. Each cell takes it from its own square. Press to map it.",
      f: () => (S.field = "hco3"),
    },
    {
      t: "    co2: {initial_uM: 13.6, diffusivity_um2_s: 1880}",
      s: [2],
      k: "co2",
      n: "CO₂ itself, which is scarce in seawater. Cells take it too. It has its own field, as in the published code.",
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
          ? "Here nitrogen gas is left out, so it only enters at the surface, and each cell takes it from its own square."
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
    {
      t: "      equilibrium_uM: {co2: 13.6, hco3: 2500}",
      s: [2],
      k: "cr",
      n: "Both kinds of carbon go back to seawater level each step, as in the published code. This page used to refill carbon slowly, at a rate I had fitted to growth. That number is gone.",
      f: () => (S.field = "hco3"),
    },
    { t: "    - type: filament_walk", s: [2], k: "fw", n: "Chains glide and turn at random, one cell length at a time. That's how the published code moves them." },
    { t: "cells:", s: [1, 3, 4, 5, 6, 7, 8] },
    { t: "  types:", s: [1, 3, 4] },
    {
      t: "    PA:                    # fixes carbon",
      s: [1, 3, 4],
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
      t: "      flux_max: {EX_biomass: 0.0251}",
      s: [4],
      k: "gP",
      n: "The growth cap, from the published code. No cell grows faster than the rate the model was trained to. That's the flat top of the curve. It means growth can come out too slow here, but never much too fast.",
      f: () => (S.type = "PA"),
    },
    {
      t: "      store_cost: {EX_cph: 0.0001}",
      s: [4],
      k: "sP",
      n: "Often a cell can reach the same point several ways. It picks the one that takes least of its partner's store. My 2023 paper solves each cell a second time for storage. Here a tiny cost does that step in the same solve, too small to move the curve.",
      f: () => (S.type = "PA"),
    },
    {
      t: "      release_least: [EX_nh3]",
      s: [4],
      k: "rP",
      n: "Before anything else, a cell in the light leaks as little ammonium as it can. Putting that first, and only in the light, was my call. No paper gives the order.",
      f: () => (S.type = "PA"),
    },
    {
      t: "    DZ:                    # fixes nitrogen",
      s: [1, 3, 4],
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
    {
      t: "      flux_max: {EX_biomass: 0.0241}",
      s: [4],
      k: "gD",
      n: "A nitrogen cell's cap is a little lower than a carbon cell's. Where its curve leaves the flat top, storage starts to cost it growth.",
      f: () => (S.type = "DZ"),
    },
    {
      t: "      store_cost: {EX_glycogen: 0.0001}",
      s: [4],
      k: "sD",
      n: "The same rule for a nitrogen cell. Once its growth and cyanophycin are settled, it takes as little glycogen as it can.",
      f: () => (S.type = "DZ"),
    },
    {
      t: "      release_least: [EX_nh3]",
      s: [4],
      k: "rD",
      n: "Before anything else, a cell in the light leaks as little ammonium as it can. Putting that first, and only in the light, was my call. No paper gives the order.",
      f: () => (S.type = "DZ"),
    },
    { t: "  topology:", s: [1, 5, 6, 7, 8] },
    {
      t: "    kind: filament",
      s: [1, 5],
      k: "gk",
      n1: "Blank, a group knows who is in it, and a group can sit inside another group. A filament adds an order along the chain, sharing with the cells next door, dividing, and breaking.",
      n: "A filament is one kind of group. It puts its cells in order and brings three rules: sharing, below, then dividing and breaking in the next two steps.",
    },
    { t: "    n_filaments: 10", s: [5], k: "nf", n: "Ten of these chains go in the water, 150 cells in all." },
    { t: "    cells_per_filament: 15", s: [5], k: "cf", n: "Fifteen cells to a chain, as in the paper's main runs." },
    { t: "    seeding:", s: [5] },
    { t: "      pattern: central_block", s: [5] },
    { t: "      count: 4", s: [5], k: "ct", n: "Four nitrogen cells, side by side in the middle, to eleven carbon cells." },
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
    { t: "    division:", s: [6, 7, 8] },
    {
      t: "      kind: anywhere",
      w: 0,
      s: [7],
      k: "dv7",
      n: "Any cell can split where it stands, not only the two at the ends. That part is mine. The published model divides at the ends.",
    },
    {
      t: () => (S.grow ? "      kind: anywhere" : "      kind: ends_only"),
      d: "      kind: anywhere",
      s: [6],
      k: "dv",
      n: () =>
        S.grow
          ? "Any cell can split where it is. This is my change. Press to see the published rule."
          : "The published rule. Only the two end cells may divide, and the new cell goes on the outside. Press to let any cell divide.",
      f: () => (S.grow = 1 - S.grow),
    },
    {
      t: () => (S.ends() ? "      kind: ends_only" : "      kind: anywhere"),
      w: 0,
      s: [8],
      k: "r1",
      n: () =>
        S.ends()
          ? "The published rule. Only the two end cells may divide."
          : "Any cell can split where it is. Press to go back to the published rule.",
      f: () => (S.run = [1, 0, 4, 4, 3, 3, 3, 3, 3, 3][S.run]),
    },
    {
      t: () => (S.grow ? "      size_rule: text_2019" : "      size_rule: itery101"),
      d: "      size_rule: text_2019",
      s: [6],
      k: "sz",
      n: () =>
        S.grow
          ? "How big is big enough? Each step draws a size at random from the spread of cell sizes. A cell splits if the draw is above average and the cell is bigger than it. So big cells go first, and the timing is a little random. It's the rule in my 2019 paper."
          : "How big is big enough? The published code draws a size at random, each time it asks, from the spread of cell sizes. So a small cell sometimes gets to divide.",
    },
    {
      t: "      size_rule: text_2019",
      w: 0,
      s: [7],
      k: "sz7",
      n: "Each step draws a size at random from the spread of cell sizes. A cell splits if the draw is above average and the cell is bigger than it.",
    },
    {
      t: "      inside: by_need",
      s: [7],
      k: "need",
      n: "One half stays what its mother was. The other becomes the kind the chain is short of. My 2023 paper picks new cells that way at the ends of a chain. Doing it inside one is an assumption.",
    },
    {
      t: "      max_regions: 3",
      s: [7],
      k: "mr",
      n: "A cell inside a chain can't start another stretch of nitrogen cells once there are three, the most my 2023 paper gives one. A cut end still can, so a few chains reach four or five.",
    },
    { t: "    split:", s: [6, 7, 8] },
    {
      t: () => (S.grow ? "      kind: longest_run_middle" : "      kind: itery101"),
      w: 0,
      s: [6],
      k: "sp6",
      n: () =>
        S.grow
          ? "A chain that's short of nitrogen breaks in the middle of its longest stretch of one kind, as my 2019 paper has it."
          : "The published code's breaking rule. A chain can break beside a middle cell that has outgrown its size.",
    },
    {
      t: "      kind: longest_run_middle",
      s: [7],
      k: "bb",
      n: "When nitrogen is what holds a chain back, it breaks in the middle of its longest stretch of one kind, so both pieces get a share of each.",
    },
    { t: "      held_by: diazocyte", s: [7], k: "hb", n: "A chain with a nitrogen cell at either end waits before it breaks." },
    { t: "      min_piece: 6", s: [7], k: "mp", n: "A break has to leave at least six cells on each side. That's the published code's number." },
    {
      t: () => (S.ends() ? "      kind: itery101" : S.run < 8 ? "      kind: break_at_biggest" : "      kind: longest_run_middle"),
      w: 0,
      s: [8],
      k: "sp",
      n: () =>
        S.ends()
          ? "Chains break by the published code's rule."
          : S.run < 8
            ? "A chain only breaks beside a middle cell that has outgrown its size, and here none do."
            : "A chain that's short of nitrogen breaks in the middle of its longest stretch of one kind, as my 2019 paper has it.",
      f: () => (S.run = S.run < 8 ? 8 : 7),
    },
    { t: "  group_uptake:", s: [5], w: 1 },
    {
      t: "    exchange: EX_n2",
      s: [5],
      k: "gu5",
      n: "Every cell collects nitrogen gas from its own square, carbon cells too, and passes it along the chain. The nitrogen cells use it, and what's left leaks back out. The published model has this rule.",
      f: () => (S.flux = "EX_n2"),
    },
    { t: "    share_diffusivity_um2_per_s: 1880", s: [5], k: "gs5", n: "How fast the gas moves from cell to cell.", f: () => (S.flux = "EX_n2") },
    { t: "    membrane_diffusivity_um2_per_s: 1880", s: [5], k: "gm5", n: "How fast the leftover gas leaks back out.", f: () => (S.flux = "EX_n2") },
    { t: "  differentiation:", s: [7] },
    {
      t: "    rule: training_point_comparison",
      s: [7],
      k: "df",
      n: "How a chain knows what it's short of. If its nitrogen cells are working closer to their measured best than its carbon cells are, nitrogen is what's holding it back, and the next new cell is a nitrogen cell.",
    },
    {
      t: "  shortfall_rule: {kind: clip_uptake, reposition: true}",
      s: [8],
      r: 2,
      k: "sf",
      n: () =>
        S.run < 2
          ? "Left out, a cell short of one thing slows everything it does by the same fraction. Press to put it in."
          : "A cell that's short of something solves its metabolism again with what it can get. The published code solves inside those limits too.",
      f: () => (S.run = S.run < 2 ? 2 : 1),
    },
    {
      t: "  dark_maintenance: {cell_types: [PA, DZ]}",
      w: 0,
      s: [8],
      r: 3,
      x: 8,
      k: "dk",
      n: () =>
        S.run < 3
          ? "Left out, cells keep trying to grow and store all night. Press to put it in."
          : S.run < 8
            ? "In the dark a cell stops growing, storing and fixing nitrogen, and pays its upkeep out of its stores. This one is my rule. The published runs were all daylight."
            : "Taken out again in try 9. At night a cell now solves its metabolism without light, on the stores it has.",
      f: () => (S.run = S.run < 3 ? 3 : S.run < 8 ? 2 : 7),
    },
    {
      t: "  group_uptake: {exchange: EX_n2}",
      w: 0,
      s: [8],
      r: 5,
      k: "gu",
      n: () =>
        S.run < 5
          ? "Left out, a nitrogen cell only gets the gas in its own square, and shares that with any cell that's there with it. Press to put it in."
          : "Every cell in the chain collects nitrogen gas and passes it along to the ones that use it. The published model has this rule.",
      f: () => (S.run = S.run < 5 ? 5 : 4),
    },
    {
      t: "  regimes: {own_store: every_step}",
      w: 0,
      s: [8],
      r: 9,
      k: "os",
      n: () =>
        S.run < 9
          ? "Left out, a cell opens its own store only when it can't live any other way. Press to put it in."
          : "A cell can spend its own store in any step, day or night, as the published code allows.",
      f: () => (S.run = S.run < 9 ? 9 : 8),
    },
    { t: "  types:", w: 0, s: [8] },
    {
      t: "    PA: {store_cost: {EX_cph: 0.0001}}",
      w: 0,
      s: [8],
      r: 6,
      k: "sc",
      n: () =>
        S.run < 6
          ? "Left out, a cell with several equally good ways to live takes whichever the solver lands on first. Press to put it in."
          : "With growth and its own store settled, a cell takes as little of its partner's store as it can. My 2023 paper solves each cell a second time for storage, and this is how that step works here.",
      f: () => (S.run = S.run < 6 ? 6 : 5),
    },
    {
      t: "    DZ: {store_cost: {EX_glycogen: 0.0001}}",
      w: 0,
      s: [8],
      r: 6,
      k: "sc2",
      n: () =>
        S.run < 6
          ? "Left out, a cell with several equally good ways to live takes whichever the solver lands on first. Press to put it in."
          : "With growth and its own store settled, a cell takes as little of its partner's store as it can. My 2023 paper solves each cell a second time for storage, and this is how that step works here.",
      f: () => (S.run = S.run < 6 ? 6 : 5),
    },
    {
      t: "    PA: {release_least: [EX_nh3]}",
      w: 0,
      s: [8],
      r: 9,
      k: "rl",
      n: () =>
        S.run < 9
          ? "Left out, a carbon cell eats cyanophycin for its carbon and leaks most of the nitrogen as ammonium. Press to put it in."
          : "In the light, a cell first finds the way to live that leaks the least ammonium, then grows and stores. Putting that first is an assumption.",
      f: () => (S.run = S.run < 9 ? 9 : 8),
    },
    {
      t: "    DZ: {release_least: [EX_nh3]}",
      w: 0,
      s: [8],
      r: 9,
      k: "rl2",
      n: () =>
        S.run < 9
          ? "Left out, a carbon cell eats cyanophycin for its carbon and leaks most of the nitrogen as ammonium. Press to put it in."
          : "In the light, a cell first finds the way to live that leaks the least ammonium, then grows and stores. Putting that first is an assumption.",
      f: () => (S.run = S.run < 9 ? 9 : 8),
    },
    { t: "  o2_rule:", w: 0, s: [8] },
    {
      t: "    {inside_cell_uM: 450, restarts_at_dawn: true}",
      w: 0,
      s: [8],
      r: 7,
      k: "dl",
      n: () =>
        S.run < 7
          ? "Without this, nitrogen cells fix at full speed from the first minute of light. Press to put it in."
          : "Nitrogen fixation starts slow at dawn and builds up over four hours, on a curve taken from measured chains. Oxygen inside the cell sets how hard that bites. My 2023 paper has this rule. The earlier tries had it too, with the oxygen set too low for it to do anything.",
      f: () => (S.run = S.run < 7 ? 7 : 6),
    },
    { t: "  o2_rule:", s: [7] },
    {
      t: "    fix_only_if_short: true",
      s: [7],
      k: "fs7",
      n: "A nitrogen cell doesn't fix any while the nitrogen it has stored covers what it needs. My 2023 paper has that rule. Where exactly enough begins is an assumption.",
    },
    {
      t: "    ramp_storage: true           # assumed",
      s: [7],
      k: "rs7",
      n: "An assumption, with no paper behind it. My 2023 paper has fixing build up over the morning. Here a nitrogen cell's storing builds up on the same curve.",
    },
    {
      t: "    fix_only_if_short: true",
      w: 0,
      s: [8],
      r: 9,
      k: "fs",
      n: () =>
        S.run < 9
          ? "Left out, nitrogen cells fix all day whether they need to or not. Press to put it in."
          : "No fixing while stored nitrogen covers what the cell needs, as in my 2023 paper. Where exactly enough begins is an assumption.",
      f: () => (S.run = S.run < 9 ? 9 : 8),
    },
    {
      t: "    ramp_storage: true           # assumed",
      w: 0,
      s: [8],
      r: 9,
      k: "rs",
      n: () =>
        S.run < 9
          ? "Left out, a nitrogen cell stores at full speed from first light. Press to put it in."
          : "An assumption, with no paper behind it. My 2023 paper has fixing build up over the morning. Here a nitrogen cell's storing builds up on the same curve.",
      f: () => (S.run = S.run < 9 ? 9 : 8),
    },
    {
      t: "  regimes: {model: solve_order}",
      s: [4],
      k: "so",
      n: "What a cell does when it can't manage both. First it tries to grow and store together. Then it grows as much as it can and stores what's left over. Then it only stores. Then it just stays alive.",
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
      t: "  partner_bins: [0, 0.005, 0.01, 0.02, 0.04, 0.08,",
      s: [4],
      k: "pb",
      n: "How much of the other kind's store a cell can eat, in mmol per gram per hour. A nitrogen cell may use its whole glycogen pool in a step, so the levels go past what it could ever use.",
      f: () => (S.type = "DZ"),
    },
    { t: "    0.16, 0.32, 0.64, 1.28, 2.56, 5.12]", s: [4] },
    {
      t: "  light_tolerance_rel: 0.001",
      s: [4],
      k: "lt",
      n: "The surface light is 100, but just under the surface it reads 99.99, and rounding down would use the curve for 50. This closes that gap. An earlier version of this page ran without it.",
    },
    {
      t: "  growth_edge: true",
      s: [4],
      k: "ge",
      n: "A cell short of nitrogen hits its top growth early. It stops on the edge under the curve, where storage is still in step with growth, instead of storing all it can. All the runs here have it.",
      f: () => {
        S.type = "PA";
        S.cap = 0;
      },
    },
    { t: "strategy:", s: [4] },
    {
      t: "  kind: held_objective",
      s: [4],
      k: "ho",
      n: "Each kind has a pair of weights, one on growth and one on storage. They came from matching the published model to culture data, so they're fitted. A cell of average size uses them as they are.",
    },
    { t: "strategy:", w: 0, s: [8] },
    {
      t: "  size_adjustment: true",
      s: [4],
      k: "sa",
      n: "The weights move as a cell gets bigger. A small one leans toward growing, and a big one toward storing. The rule is in my 2019 paper. Drag the slider to see it.",
    },
    {
      t: "  size_adjustment: true",
      w: 0,
      s: [8],
      r: 8,
      k: "sa8",
      n: () =>
        S.run < 8
          ? "Left out, every cell of a kind keeps the same two weights its whole life. Press to put it in."
          : "Small cells lean toward growing and big ones toward storing, and every cell works out its own weights each step. The rule is in my 2019 paper.",
      f: () => (S.run = S.run < 8 ? 8 : 7),
    },
    {
      t: "  size_counts_stores: true",
      s: [4],
      k: "sc4",
      n: "Size here is everything the cell weighs, stores included.",
    },
    {
      t: "  compared_with: kind_in_chain   # assumed",
      s: [4],
      k: "cw",
      n: "Bigger than what? I compare a cell with the average of its own kind in its own chain. The paper doesn't say whose average it means, so that's an assumption.",
    },
    { t: "  objective:", s: [4] },
    { t: "    PA: {growth: 0.08, storage: 0.92}", s: [4], k: "wP", n: "Carbon cells lean hard toward storing.", f: () => (S.type = "PA") },
    { t: "    DZ: {growth: 0.06, storage: 0.94}", s: [4], k: "wD", n: "Nitrogen cells lean a little further.", f: () => (S.type = "DZ") },
    { t: "simulation:", s: [9] },
    { t: "  dt_h: 0.1", s: [9], k: "dt", n: "Six minutes a step, 960 steps in all." },
    { t: "  hours: 96", s: [9] },
    {
      t: "  seed: 0",
      s: [9],
      k: "sd",
      n: "One seed. Five others, over three days, broke 16 to 21 times and grew at 0.237 to 0.247 a day.",
    },
    { t: "  light_schedule:", s: [9] },
    { t: "    kind: square", s: [9] },
    { t: "    surface: 100           # uE/m2/s", s: [9] },
    { t: "    photoperiod_h: 12", s: [9], k: "pp", n: "Twelve hours on, twelve off." },
    { t: "    period_h: 24", s: [9] },
  ];
  // a setting comes in at try r + 1, and out again at try x + 1
  const inRun = (l) => S.run >= l.r && !(l.x && S.run >= l.x);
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
  const START = { 1: "ek", 2: "gs", 3: "PA", 4: "sa", 5: "ct", 6: "dv", 7: "need", 8: "fs", 9: "sd" };
  function yaml() {
    document.querySelectorAll(".yaml").forEach((el) => {
      const st = +el.dataset.step,
        cur = S.line[st] ?? START[st];
      const ls = st ? L.filter((l) => l.s.includes(st) && (!l.q || l.q())) : L.filter((l) => l.w !== 0);
      const sx = el.querySelector(".ylines")?.scrollLeft || 0,
        fo = document.activeElement?.dataset?.k,
        had = el.contains(document.activeElement);
      el.innerHTML =
        `<div class="yhead"><span>settings</span><span>${st ? "block " + st + " of 9" : "the finished run"}</span></div><div class="ylines">` +
        ls
          .map((l) => {
            const t = st ? val(l.t) : l.d || val(l.t);
            if (!st || !l.k) return `<div class="${st && !l.k && /:$/.test(t) ? "dim" : ""}">${paint(t)}</div>`;
            return `<button type="button" data-k="${l.k}" class="${l.k === cur ? "on" : ""}${st === 8 && l.r && !inRun(l) ? " off" : ""}"${st === 8 && l.r ? ` aria-pressed="${inRun(l)}"` : ""}>${paint(t)}</button>`;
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
      deep = D.shade[S.shade].map((r) => r.split("/")[k].replaceAll(" ", "")), // one digit a cell, 0 to 9, and - for no score
      n = cols.length,
      cw = w / n,
      mx = Math.max(...cols.map(span)),
      H = w < 500 ? 360 : 430,
      u = Math.min(11, H / (mx + 2)),
      p = {};
    let s = `<rect width="${w}" height="${H}" rx="6" fill="var(--day)"/>`;
    for (let d = 0; d < 4; d++)
      s += `<rect x="${((d * 24 + 13) * cw).toFixed(1)}" width="${(12 * cw).toFixed(1)}" height="${H}" fill="var(--night)"/>`;
    cols.forEach((c, h) => {
      const ni = h > 0 && (h - 0.01) % 24 >= 12 ? 1 : 0,
        y0 = (H - span(c) * u) / 2;
      let j = 0;
      place(c).forEach((f) =>
        [...f.c].forEach((q, i) => {
          const z = deep[h][j++],
            key = ni + (z === "-" ? "--" : "PD"[isD(q)] + z);
          p[key] = (p[key] || "") + sq(h * cw, y0 + (f.x + i) * u, cw + 0.3, i < f.c.length - 1 ? u + 0.2 : u);
        }),
      );
    });
    // opacity is mixed with what's behind, so that cells which overlap by a hair don't show a seam
    const ink = { "0P": "var(--pa)", "0D": "var(--dz)", "0-": "#8a8a86", "1P": "#3aa6c4", "1D": "#ff8f6b", "1-": "#8a8a86" },
      fade = (c, z, on) => `color-mix(in srgb,${c} ${z === "-" ? 45 : Math.round(18 + (82 * z) / 9)}%,${on})`;
    s += `<g class="grow">${Object.entries(p)
      .map(([q, d]) => `<path d="${d}" fill="${fade(ink[q.slice(0, 2)], q[2], q[0] === "1" ? "var(--night)" : "var(--day)")}"/>`)
      .join("")}</g>`;
    const old = $("hero").querySelector(".grow");
    put("hero", w, H, s);
    if (old && !draws.replay) $("hero").querySelector(".grow").style.animation = "none";
    draws.replay = 0;
    seg(
      "hshade",
      [
        ["bio", "Biomass"],
        ["eff", "Efficiency"],
      ],
      () => S.shade,
      (v) => {
        S.shade = v;
        draws.hero();
      },
    );
    const ramp = [0, 3, 6, 9].map((z) => `<i style="background:${fade("var(--pa)", z, "var(--day)")}"></i>`).join("");
    $("hkey").innerHTML =
      S.shade === "bio"
        ? `<span class="ramp">450 pg ${ramp} 1,050 pg</span>`
        : `<span class="ramp">0 ${ramp} 0.9</span><span><i style="background:${fade("#8a8a86", "-", "var(--day)")}"></i>no score</span>`;
    $("hnote").textContent =
      S.shade === "bio"
        ? "The more solid the color, the more the cell weighs, leaving out its stores. A cell that fades has just split in two."
        : "The more solid the color, the nearer the cell is to the best it could do that hour: its growth and its storing, each as a share of the most its own trade-off allowed, averaged. Carbon cells fade at night because they barely grow. Gray cells have no score, because they went for growth alone that hour. At the very start nothing has a score yet.";
    const e = cols[n - 1].split(" ");
    const blocks = (cols[n - 1].match(/[Ddy]+/g) || []).length;
    $("hcap").textContent =
      `15 cells become ${e.join("").length}, ${e.length > 1 ? `in ${e.length} chains` : "still in one chain"}, with ${blocks} block${blocks > 1 ? "s" : ""} of nitrogen cells`;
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
          ["bicarbonate", "hco3"],
          ["CO2", "co2"],
          ["cyanophycin", "cph"],
        ],
        [
          ["oxygen", "o2"],
          ["glycogen", "glycogen"],
        ],
      ],
      [
        "DZ",
        "Nitrogen cell",
        "--dz",
        [
          ["oxygen", "o2"],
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
  const AVG = { PA: 0.08, DZ: 0.06 };
  // the share of cells smaller than this one, sizes spread 43.3% about the average
  const below = (z) => {
    const u = 1 / (1 + 0.2316419 * Math.abs(z)),
      q = 0.3989423 * Math.exp((-z * z) / 2) * u * (0.3193815 + u * (-0.3565638 + u * (1.781478 + u * (-1.821256 + u * 1.330274))));
    return z > 0 ? 1 - q : q;
  };
  const weight = (t, size) => {
    const F = below((size - 1) / 0.433),
      g = (1 - F) * AVG[t];
    return g / (g + F * (1 - AVG[t]));
  };
  function meet(p, k) {
    for (let i = 1; i < p.length; i++) {
      const [a, b] = p[i - 1],
        [c, d] = p[i];
      if (d <= k * c) {
        const f = (k * a - b) / (d - b - k * (c - a));
        return [a + f * (c - a), b + f * (d - b)];
      }
    }
    const e = p[p.length - 1];
    return [e[0], k * e[0]];
  }
  // rows of level buttons under the trade-off: [label, names, get, set]
  const levels = (id, rows) => {
    $(id).innerHTML = rows
      .map(
        ([label, names, get]) =>
          `<div class="fb-row" style="margin:10px 0 0"><span class="fb-hr" style="min-width:0">${label}</span>${names.map((t, i) => `<button type="button" class="fb-btn" aria-pressed="${get() === i}">${t}</button>`).join("")}</div>`,
      )
      .join("");
    const all_ = () => [...$(id).querySelectorAll("button")];
    let n = 0;
    rows.forEach(([, names, , set]) =>
      names.forEach((_, i) => {
        const k = n++;
        all_()[k].onclick = () => {
          set(i);
          all();
          all_()[k].focus({ preventScroll: true });
        };
      }),
    );
  };
  draws.f2 = () => {
    const w = W("f2"),
      t = S.type,
      pa = t === "PA",
      sz = S.size[t] / 100,
      wt = weight(t, sz),
      fs = pa ? D.fronts.PA : D.fronts.DZ.slice(3 * S.short, 3 * S.short + 3),
      at = pa ? S.cap : S.gly,
      f = fs[at].p,
      top = f.at(-1),
      made = pa ? "glycogen" : "cyanophycin",
      H = 270,
      l = 46,
      b = 42,
      X = (v) => l + (v / (pa ? 0.52 : 0.82)) * (w - l - 14),
      Y = (v) => 24 + (1 - v / 0.026) * (H - b - 24),
      col = pa ? "var(--pa)" : "var(--dz)",
      line = (p) => "M" + p.map(([g, m]) => X(m) + " " + Y(g)).join("L");
    const q = meet(f, (1 - wt) / wt);
    let s = "";
    [0, 0.01, 0.02].forEach(
      (v) =>
        (s += `<line x1="${l}" x2="${w - 14}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text class="s" x="${l - 7}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`),
    );
    (pa ? [0, 0.1, 0.2, 0.3, 0.4, 0.5] : [0, 0.2, 0.4, 0.6, 0.8]).forEach(
      (v) => (s += `<text class="s" x="${X(v)}" y="${H - 24}" text-anchor="middle">${v}</text>`),
    );
    s += `<text class="s" x="${(l + w) / 2}" y="${H - 4}" text-anchor="middle">${made} made, mmol per gram per hour</text><text x="4" y="12" class="s">growth, per hour</text>`;
    fs.forEach((o, i) => {
      if (i !== at) s += `<path d="${line([...o.p, [o.p.at(-1)[0], 0]])}" fill="none" stroke="${col}" opacity=".25" stroke-width="1.5"/>`;
    });
    s += `<path d="${line([[0, 0], ...f, [top[0], 0]])}z" fill="${col}" opacity=".1"/><path d="${line([top, [top[0], 0]])}" stroke="${col}" stroke-width="3" stroke-dasharray="2 4"/><path d="${line(f)}" fill="none" stroke="${col}" stroke-width="3"/><path d="${line([[0, 0], q])}" stroke="var(--ink)" stroke-dasharray="4 4"/><circle cx="${X(q[1])}" cy="${Y(q[0])}" r="8" fill="var(--warm)" stroke="var(--card)" stroke-width="2.5"/>`;
    put("f2", w, H, s);
    const capped = top[0] > 0.024;
    $("f2w").value = S.size[t];
    $("f2l").textContent = sz === 1 ? "An average-size cell" : `${sz.toFixed(2)} times average size`;
    $("f2n").textContent =
      `The cell grows at ${q[0].toFixed(3)} per hour and makes ${q[1].toFixed(2)} mmol of ${made} per gram per hour. ${q[0] === top[0] ? (capped ? "It's at the growth cap, on the flat top. " : "With this little nitrogen it can't grow any faster, so it stores only what matches that growth. ") : ""}Its weight on growth is ${wt < 0.01 ? wt.toFixed(3) : wt.toFixed(2)}${sz === 1 ? ", the pair in the settings" : sz < 1 ? ", up from " + AVG[t] : ", down from " + AVG[t]}.`;
    seg(
      "f2t",
      [
        ["PA", "Carbon cell"],
        ["DZ", "Nitrogen cell"],
      ],
      () => S.type,
      (v) => {
        S.type = v;
        S.line[4] = "sa";
      },
    );
    levels(
      "f2c",
      pa
        ? [["Cyanophycin it can eat", fs.map((o) => o.cap), () => S.cap, (v) => (S.cap = v)]]
        : [
            ["Glycogen it can eat", fs.map((o, i) => o.gly + (i === 2 ? " or more" : "")), () => S.gly, (v) => (S.gly = v)],
            ["Its square holds", ["More oxygen", "Less oxygen", "Least oxygen"], () => S.short, (v) => (S.short = v)],
          ],
    );
  };
  $("f2w").oninput = (e) => {
    S.size[S.type] = +e.target.value;
    S.line[4] = "sa";
    yaml();
    draws.f2();
  };
  // ---- chain
  const FN = { EX_glycogen: "Glycogen", EX_cph: "Cyanophycin", EX_n2: "Nitrogen gas", EX_hco3: "Bicarbonate" };
  const some = (n, all, what) =>
    n === all ? `all ${all} ${what}` : n === 0 ? `none of the ${all} ${what}` : `${["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n] || n} of the ${all} ${what}`;
  const up = (t) => t[0].toUpperCase() + t.slice(1);
  const chainSays = (k) => {
    const c = D.chain,
      n = (t, up) => c[k].filter((v, i) => c.type[i] === t && (up ? v > 0.0005 : v < -0.0005)).length,
      P = c.type.filter((t) => !t).length,
      N = c.type.length - P;
    return {
      EX_glycogen: `${up(some(n(0, 1), P, "carbon cells"))} bank it, and ${some(n(1, 0), N, "nitrogen cells")} burn it.`,
      EX_cph: `${up(some(n(1, 1), N, "nitrogen cells"))} make it, and ${some(n(0, 0), P, "carbon cells")} take some.`,
      EX_n2: `${up(some(n(1, 0), N, "nitrogen cells"))} fix it at this moment. The whole chain helps collect it.`,
      EX_hco3: `${up(some(n(0, 0), P, "carbon cells"))} take it in. The rest live on CO₂.`,
    }[k];
  };
  draws.f3 = () => {
    const w = W("f3"),
      c = D.chain,
      v = c[S.flux],
      mx = Math.max(...v.map(Math.abs)),
      u = w / v.length,
      H = 250,
      mid = 125;
    let s = `<text class="s" x="0" y="13">makes</text><text class="s" x="0" y="${H - 2}">uses</text>`;
    v.forEach((q, i) => {
      const h = (Math.abs(q) / (mx || 1)) * 78,
        col = c.type[i] ? "var(--dz)" : "var(--pa)";
      if (h)
        s += `<rect x="${i * u + u * 0.22}" width="${u * 0.56}" y="${q > 0 ? mid - 20 - h : mid + 20}" height="${h}" fill="${col}" opacity=".55"/>`;
      s += `<rect x="${i * u + 1}" y="${mid - 16}" width="${u - 2}" height="32" rx="5" fill="${col}"/>`;
    });
    [0, c.type.indexOf(1), v.length - 1].forEach((i) => {
      const q = v[i];
      if (q) {
        const h = (Math.abs(q) / mx) * 78;
        s += `<text x="${i === v.length - 1 ? w : i ? i * u + u / 2 : 2}" y="${q > 0 ? mid - 25 - h : mid + 34 + h}" text-anchor="${i === v.length - 1 ? "end" : i ? "middle" : "start"}">${Math.abs(q).toFixed(2)}</text>`;
      }
    });
    put("f3", w, H, s);
    $("f3n").textContent = `${chainSays(S.flux)} One chain at hour ${c.h}, in mmol per gram per hour.`;
    seg(
      "f3t",
      Object.entries(FN),
      () => S.flux,
      (x) => (S.flux = x),
    );
  };
  // ---- water
  const FL = { n2: "nitrogen gas", o2: "oxygen", nh3: "ammonia", co2: "CO₂", hco3: "bicarbonate" };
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
  const ENDS = 10,
    FINI = 9;
  function lines(id, key, sel, all, o) {
    const w = W(id),
      H = o.h || 210,
      l = 36,
      B = BAND[key],
      hi = o.hi,
      X = (h) => l + (h / 96) * (w - l - 6),
      Y = (v) => 10 + (1 - v / hi) * (H - 34);
    let s = "";
    for (let d = 0; d < 4; d++)
      s += `<rect x="${X(d * 24 + 12)}" width="${X(12) - X(0)}" y="10" height="${H - 34}" fill="var(--ink)" opacity=".06"/>`;
    s += `<rect x="${l}" width="${w - l - 6}" y="${Y(B[1])}" height="${Y(B[0]) - Y(B[1])}" fill="var(--warm)" opacity=".24"/>`;
    o.t.forEach(
      (v) =>
        (s += `<line x1="${l}" x2="${w - 6}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text class="s" x="${l - 6}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`),
    );
    [1, 2, 3, 4].forEach((d) => (s += `<text class="s" x="${X(d * 24 - 12)}" y="${H - 6}" text-anchor="middle">day ${d}</text>`));
    const p = (k) => `M${D.runs[k][key].map((v, h) => X(h).toFixed(1) + " " + Y(v).toFixed(1)).join("L")}`;
    all.filter((k) => k !== sel).forEach((k) => (s += `<path d="${p(k)}" fill="none" stroke="var(--soft)" stroke-width="1.3" opacity=".6"/>`));
    s += `<path d="${p(sel)}" fill="none" stroke="var(--${key === "gly" ? "pa" : "dz"})" stroke-width="3" stroke-linejoin="round"/>`;
    [11, 35, 59, 83].forEach(
      (h) =>
        (s += `<circle cx="${X(h).toFixed(1)}" cy="${Y(D.runs[sel][key][h]).toFixed(1)}" r="4.5" fill="var(--${key === "gly" ? "pa" : "dz"})" stroke="var(--card)" stroke-width="2"/>`),
    );
    put(id, w, H, s);
  }
  draws.f5 = () => {
    const R = D.runs[S.grow ? FINI : ENDS],
      i = P.f5p.i,
      q = stat(R.rows[i]);
    rack("f5", R.rows[i], Math.max(widest(D.runs[ENDS].rows), widest(D.runs[FINI].rows)), 24);
    $("f5n").textContent =
      `${q.n} chains, ${q.lo === q.hi ? `all ${q.lo} cells long` : `${q.lo} to ${q.hi} cells long`}. Half are ${Math.floor(q.med)} or shorter. ${R.breaks[i] ? `${R.breaks[i]} breaks so far.` : "None has broken yet."}`;
    // lengths on a log scale, one dot a chain
    {
      const w = W("f5b"),
        H = 190,
        X = (v) => 12 + (Math.log(v) / Math.log(170)) * (w - 24),
        b = H - 62,
        L = R.rows[i]
          .replaceAll("/", " ")
          .split(" ")
          .map((c) => c.length),
        n = {};
      let s = `<rect x="${X(3)}" width="${X(150) - X(3)}" y="${b + 5}" height="9" rx="3" fill="var(--warm)" opacity=".3"/>`;
      const z = Math.min(9, (b - 6) / Math.max(...Object.values(L.reduce((a, v) => ((a[v] = (a[v] || 0) + 1), a), {}))));
      L.forEach((v) => {
        n[v] = (n[v] || 0) + 1;
        s += `<circle cx="${X(v).toFixed(1)}" cy="${(b - n[v] * z + z / 2).toFixed(1)}" r="${(z * 0.44).toFixed(1)}" fill="var(--pa)"/>`;
      });
      s += `<line x1="12" x2="${w - 12}" y1="${b}" y2="${b}" stroke="var(--soft)"/>`;
      [1, 3, 10, 30, 100].forEach((v) => (s += `<text class="s" x="${X(v)}" y="${b + 30}" text-anchor="middle">${v}</text>`));
      [13, 57, 100].forEach((v) => (s += `<path d="M${X(v) - 5} ${b + 5}h10l-5 9z" fill="var(--warm)"/>`));
      s += `<text class="s" x="${w / 2}" y="${b + 50}" text-anchor="middle">cells in the chain. Band and marks: measured</text>`;
      put("f5b", w, H, s);
    }
    lines("f5c", "cph", S.grow ? FINI : ENDS, [ENDS, FINI], { hi: 0.2, t: [0, 0.1, 0.2], h: 190 });
    seg(
      "f5t",
      [
        [1, "Any cell"],
        [0, "Only the ends"],
      ],
      () => S.grow,
      (v) => {
        S.grow = v;
        S.line[6] = "dv";
      },
    );
  };
  // ---- one division
  const ST = [
    ["Hour 2.4.", "Two of the four nitrogen cells, outlined, are about to divide.", [1]],
    ["Hour 2.6.", "Each splits where it stands. One makes another nitrogen cell. The other makes a carbon cell, so the stretch of nitrogen cells is now two.", [2, 3, 4, 5]],
    ["Hour 7.4.", "There are 24 cells, and the chain is short of nitrogen. Its longest stretch is the carbon cells on the right.", [6, 7]],
    ["Hour 7.6.", "It breaks in the middle of that stretch. The short piece has no nitrogen cell at all.", [8]],
    ["Hour 12.2.", "So the next cell it makes is one. The cell at the cut end divides, and the new half is a nitrogen cell.", [2, 3, 5]],
    ["Hour 96.", "After four days the one chain is four, with a nitrogen cell in every one of them.", []],
  ];
  const CODE = [
    "every step, for each cell:",
    "  bigger than this step's draw?",
    "    split in two where it stands",
    "    each half gets half the mass and stores",
    "    one half stays its mother's kind",
    "    the other is what the chain is short of",
    "then, for each chain of twelve or more:",
    "  short of nitrogen, and carbon at both ends?",
    "    break in the middle of its longest stretch",
  ];
  draws.f6 = () => {
    const pc = D.film.map((q) => q.pieces),
      w = W("f6") - 0,
      fit = (q) => Math.min(1, (w - 30) / Math.max(...q.map((p) => p.flat().reduce((a, [, m]) => a + 34 * Math.sqrt(m / 3100) + 2, 0) + 26 * (p.length - 1)))),
      most = fit(pc.slice(0, -1)),
      last = fit(pc);
    $("f6").innerHTML = ST.map((q, i) => {
      let x = 2,
        s = "";
      const k = i < ST.length - 1 ? most : last;
      pc[i].forEach((p, j) => {
        if (j) x += 26 * k;
        p.forEach(([t, m, mark]) => {
          const z = 34 * Math.sqrt(m / 3100) * k;
          s += `<rect x="${x.toFixed(1)}" y="${(19 - z / 2).toFixed(1)}" width="${z.toFixed(1)}" height="${z.toFixed(1)}" rx="${k < 0.6 ? 1.5 : 2.5}" fill="var(${t ? "--dz" : "--pa"})"${mark ? ' stroke="var(--ink)" stroke-width="2.5"' : ""}/>`;
          x += z + 2 * k;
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
  draws.f6b = () => {
    const w = W("f6b"),
      d = D.when.divs,
      u = w / 24,
      m = Math.max(...d),
      h = 132,
      t = (q) => q.reduce((a, c) => a + c, 0);
    let s = `<rect x="${12 * u}" width="${12 * u}" y="0" height="${h + 14}" fill="var(--ink)" opacity=".06"/>`;
    d.forEach((v, i) => {
      const y = (v / m) * (h - 18);
      if (v)
        s += `<rect x="${(i * u + 1).toFixed(1)}" width="${(u - 2).toFixed(1)}" y="${(h - y).toFixed(1)}" height="${y.toFixed(1)}" rx="2" fill="var(--pa)"/>`;
    });
    [
      [0, "dawn", "start"],
      [6, "midday", "middle"],
      [12, "dusk", "middle"],
      [18, "midnight", "middle"],
    ].forEach(([i, t, a]) => (s += `<text class="s" x="${i * u}" y="${h + 32}" text-anchor="${a}">${t}</text>`));
    put("f6b", w, 172, s);
    $("f6bn").textContent =
      `All four days together, by hour of the day: ${t(d)} divisions, ${t(d.slice(0, 12))} of them by day. Cells grow fastest in the light. The chains broke ${t(D.when.breaks)} times, ${t(D.when.breaks.slice(0, 12))} of them by day.`;
  };
  // ---- the ten tries
  const PICK = ["r1", "r1", "sf", "dk", "r1", "gu", "sc", "dl", "sa8", "fs"];
  const RN = [
    [
      "Any cell can divide",
      "Chains grow to about 20 cells and none of them breaks, so no new nitrogen cells ever start. Cyanophycin is nearly gone by day two.",
    ],
    [
      "Only the ends",
      "The published rules. Chains break 29 times and start new nitrogen cells at the cuts. Cyanophycin still nearly runs out, and growth is half what it should be.",
    ],
    [
      "Short cells solve again",
      "A cell short of oxygen no longer slows everything it does by the same amount. Growth and cyanophycin come up into range. But nothing rests at night, and glycogen sinks well under its range.",
    ],
    [
      "Rest at night",
      "Cells get enough oxygen in the dark to burn their stores, and nothing grows or fixes nitrogen until morning. Glycogen drops every night and is back in range by dusk. The price is too many nitrogen cells, so cyanophycin runs over its range, and growth ends up a hair under.",
    ],
    [
      "Any cell again",
      "With the night rules in, letting any cell divide works after all. Growth, glycogen and the share of nitrogen cells land in range, and the chains are long. Cyanophycin sits just under for four days, then falls.",
    ],
    [
      "Share the nitrogen gas",
      "Nitrogen cells were crowding into the same squares and running short of gas. Now the whole chain collects it and passes it along. Growth holds up over a week, but cyanophycin still sits just under its range.",
    ],
    [
      "Spare the partner's store",
      "Carbon cells were eating cyanophycin they didn't need. Now they take the least that gives the same growth and glycogen. From the second day on, cyanophycin is in range too.",
    ],
    [
      "Hold fixation back at dawn",
      "My published model starts nitrogen fixation at 30% at dawn and builds it up over four hours. That rule was in every try, but with so little oxygen inside the cell that it did nothing. Now it holds. The chains and stores hardly change, and the first day's cyanophycin drops a little.",
    ],
    [
      "Let the weights shift",
      "Every cell now sets its own weights from its size, every step. It takes carbon from its own square, lives on its stores at night instead of stopping, and divides and breaks by rules from my papers. Chains come in pieces again, 6 to 44 cells long, and growth is in range. But carbon cells burn through cyanophycin, and by hour 11 on day one it's only at 0.053. On average it lands 46% off what was measured.",
    ],
    [
      "Stop fixing when there's enough",
      "The finished run. Cells leak as little ammonium as they can, nitrogen cells stop fixing while they have enough, and their storing builds up over the morning. That last one is an assumption. Cyanophycin lands in range at hour 11 on every day. Growth pays for it, and ends up just under its range. On average it lands 38% off what was measured.",
    ],
  ];
  draws.f7 = () => {
    const x = D.runs[S.run],
      i = P.f7p.i,
      q = stat(x.rows[i]),
      f = (v) => v.toFixed(2),
      T = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    rack("f7", x.rows[i], (D.wide ??= Math.max(...T.map((k) => widest(D.runs[k].rows)))), 22);
    $("f7n").innerHTML = `<b>${RN[S.run][0]}.</b> ${RN[S.run][1]}`;
    lines("f7g", "gly", S.run, T, { hi: 0.7, t: [0, 0.2, 0.4, 0.6] });
    lines("f7c", "cph", S.run, T, { hi: 0.2, t: [0, 0.1, 0.2] });
    seg(
      "f7t",
      T.map((k) => [k, `Try ${k + 1}`]),
      () => S.run,
      (v) => {
        S.run = v;
        S.line[8] = PICK[v];
      },
    );
    $("f7tab").innerHTML =
      "<thead><tr><th>After four days</th><th>Chains</th><th>Cells in each</th><th>Nitrogen cells</th><th>Glycogen, last dusk</th><th>Burned by dawn</th><th>Cyanophycin, hour 11 of day 4</th><th>Growth per day</th></tr></thead><tbody>" +
      T.map((k) => {
        const x = D.runs[k],
          z = stat(x.rows.at(-1)),
          g = x.gly[84] - x.gly[96];
        return `<tr class="${k === S.run ? "on" : ""}"><td><button type="button">${k + 1}. ${RN[k][0]}</button></td><td>${z.n}</td><td>${z.lo} to ${z.hi}, median ${z.med}</td><td>${z.dz}%</td><td>${f(x.gly[84])}</td><td>${g > 0.004 ? f(g) : "none"}</td><td>${x.cph[83].toFixed(3)}</td><td>${x.mu.toFixed(3)}</td></tr>`;
      }).join("") +
      "<tr><td><b>Measured</b></td><td></td><td>3 to 150</td><td>15 to 30%</td><td>0.455 ± 0.044</td><td></td><td>0.094 ± 0.013</td><td>0.271 ± 0.013</td></tr></tbody>";
    [...$("f7tab").querySelectorAll("button")].forEach(
      (b, j) =>
        (b.onclick = () => {
          S.run = j;
          S.line[8] = PICK[j];
          all();
          $("f7tab").querySelectorAll("button")[j].focus({ preventScroll: true });
        }),
    );
  };
  // ---- a week of cyanophycin: try 8 and the finished run, with dots at the hour cultures were measured
  const weekFrame = (id, hi, ticks, band, H, X, Y, w, l, r) => {
    let s = "";
    for (let d = 0; d < 7; d++)
      s += `<rect x="${X(d * 24 + 12)}" width="${X(12) - X(0)}" y="10" height="${H - 34}" fill="var(--ink)" opacity=".06"/><text class="s" x="${X(d * 24 + 12)}" y="${H - 6}" text-anchor="middle">${(w < 480 && d ? "" : "day ") + (d + 1)}</text>`;
    s += `<rect x="${l}" width="${w - l - r}" y="${Y(band[1])}" height="${Y(band[0]) - Y(band[1])}" fill="var(--warm)" opacity=".24"/>`;
    ticks.forEach(
      (v) =>
        (s += `<line x1="${l}" x2="${w - r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text class="s" x="${l - 6}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`),
    );
    return s;
  };
  draws.f9 = () => {
    const w = W("f9"),
      H = 260,
      l = 36,
      r = 8,
      X = (h) => l + (h / 168) * (w - l - r),
      Y = (v) => 10 + (1 - v / 0.15) * (H - 34),
      [a, b] = D.week,
      q = (p, k) => p.map((v, i) => X(i * k).toFixed(1) + " " + Y(v).toFixed(1)).join("L");
    let s = weekFrame("f9", 0.15, [0, 0.05, 0.1, 0.15], BAND.cph, H, X, Y, w, l, r);
    s += `<path d="M${q(a, 2)}" fill="none" stroke="var(--soft)" stroke-width="1.8" stroke-dasharray="5 4"/><path d="M${q(b, 1)}" fill="none" stroke="var(--dz)" stroke-width="2.6" stroke-linejoin="round"/>`;
    D.weekh11.forEach((z) => z.forEach((v, d) => (s += `<circle cx="${X(d * 24 + 11).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="4" fill="var(--dz)" stroke="var(--card)" stroke-width="1.6"/>`)));
    put("f9", w, H, s);
  };
  // ---- growth, a dot for each run and day
  draws.f10 = () => {
    const w = W("f10"),
      H = 230,
      l = 40,
      r = 8,
      X = (h) => l + (h / 168) * (w - l - r),
      Y = (v) => 10 + ((0.32 - v) / 0.14) * (H - 34),
      m = D.weekmu[0].map((_, d) => D.weekmu.reduce((t, z) => t + z[d], 0) / D.weekmu.length);
    let s = weekFrame("f10", 0.32, [0.2, 0.25, 0.3], [0.245, 0.297], H, X, Y, w, l, r).replace(/<rect[^>]*opacity=".06"\/>/g, "");
    s += `<path d="M${m.map((v, d) => X(d * 24 + 12).toFixed(1) + " " + Y(v).toFixed(1)).join("L")}" fill="none" stroke="var(--pa)" stroke-width="2.6"/>`;
    D.weekmu.forEach((z) =>
      z.forEach((v, d) => {
        const inn = v >= 0.2452;
        s += `<circle cx="${X(d * 24 + 12).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="4.5" fill="var(--${inn ? "pa" : "card"})" stroke="var(--pa)" stroke-width="2"/>`;
      }),
    );
    put("f10", w, H, s);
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
    s += `<path d="M${e(0.297).join("L")}L${e(0.245).reverse().join("L")}z" fill="var(--warm)" opacity=".28"/><path d="M${b.map((v, h) => X(h).toFixed(1) + " " + Y(v).toFixed(1)).join("L")}" fill="none" stroke="var(--pa)" stroke-width="3"/><text x="${X(63)}" y="${Y(2.45)}" text-anchor="end" style="font-weight:700">this run</text><text x="${w - 6}" y="${Y(1.6)}" text-anchor="end" style="font-weight:700">measured range</text><line x1="${X(76)}" x2="${X(76)}" y1="${Y(1.74)}" y2="${Y(2.2)}" stroke="var(--ink)"/>`;
    put("f8", w, H, s);
  };
  const figs = ["hero", "f0", "f1", "f2", "f3", "f4", "f5", "f6", "f6b", "f7", "f8", "f9", "f10"];
  function all() {
    yaml();
    ["f0", "f1", "f2", "f3", "f4", "f5", "f6", "f7"].forEach((k) => draws[k]());
  }
  document
    .querySelectorAll(".rk")
    .forEach(
      (e) =>
        (e.innerHTML =
          '<span><i style="background:var(--pa)"></i>carbon</span><span><i style="background:var(--dz)"></i>nitrogen</span><span><i class="gapkey"></i>a gap is a break</span><span><i style="background:var(--pa2);height:17px;vertical-align:-4px"></i>past full size</span><span><i style="background:var(--dz);height:4px;vertical-align:3px"></i>almost no structure</span>'),
    );
  fetch(document.querySelector(".fb").dataset.src)
    .then((r) => r.json())
    .then((d) => {
      D = d;
      $("hsel").innerHTML = Array.from({ length: 10 }, (_, i) => `<option value="${i}"${i === 0 ? " selected" : ""}>${i + 1}</option>`).join("");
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
      draws.f6b();
      draws.f8();
      draws.f9();
      draws.f10();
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
