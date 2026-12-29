// Figures for "Beads on a string" (_projects/anabaena-chain.md).
// Reads data.json, a trimmed record of the runs shown on the page.
{
  const $ = (i) => document.getElementById(i),
    S = { ch: 0, by: "short", id: null, birth: 0, run: "base" },
    BAND = [8, 14],
    draws = {};
  let D = null,
    P = null;
  // hero frames: [mass, hours short (the upper half of its scale is a cell on its way), glutamine, sugar, flux row, id], one entry a cell; "~" marks a nitrogen cell
  // "!" stands for a backslash, which the site's JSON minifier can't read
  const lev = (s, i) => ((s[i] === "!" ? 92 : s.charCodeAt(i)) - 48) / 77,
    isH = (c, i) => c[1][i] === "~",
    isT = (c, i) => !isH(c, i) && lev(c[1], i) > 0.515,
    kind = (c, i) => (isH(c, i) ? 1 : isT(c, i) ? 2 : 0),
    TURN = 3.5,
    WORK = 6,
    hours = (c, i) => ((q) => (q < 39.5 ? (q / 38) * TURN : TURN + ((q - 40) / 37) * (WORK - TURN)))(lev(c[1], i) * 77),
    F = { growth: 0, suc: 1, gln: 2, glu: 3, dic: 4, co2: 5, o2: 6, n2: 7 },
    fx = (c, i, k) => D.hero.flux[c[4][i]][F[k]];
  const mix = (a, b, t) => `color-mix(in srgb, var(${b}) ${Math.round(t * 100)}%, var(${a}))`,
    hungry = (t) => mix("--pa", "--hun", t),
    WAY = mix("--hun", "--dz", 0.42);
  const BY = {
    short: {
      t: "Countdown to turning",
      a: "--pa",
      b: "--hun",
      lo: "not counting",
      hi: "3.5 hours short of nitrogen",
      v: (c, i) => hours(c, i) / TURN,
    },
    growth: {
      t: "Growth",
      a: "--card",
      b: "--pa",
      lo: "none",
      hi: "0.2 per hour",
      v: (c, i) => fx(c, i, "growth") / 0.2008,
    },
    gln: {
      t: "Glutamine",
      a: "--card",
      b: "--pa",
      lo: "none",
      hi: "0.05 mmol per gram",
      v: (c, i) => (lev(c[2], i) * 0.26) / 0.05,
    },
    suc: { t: "Sugar", a: "--card", b: "--pa", lo: "none", hi: "0.3 mmol per gram", v: (c, i) => lev(c[3], i) },
  };
  const shade = (c, i) =>
    isH(c, i)
      ? "var(--dz)"
      : S.by === "short" && isT(c, i)
        ? WAY
        : mix(BY[S.by].a, BY[S.by].b, Math.min(1, Math.max(S.by === "short" ? 0 : 0.06, BY[S.by].v(c, i))));
  const W = (id) => Math.max(240, $(id).parentElement.clientWidth - 28),
    put = (id, w, h, s) => {
      const e = $(id);
      e.setAttribute("viewBox", `0 0 ${w} ${h}`);
      e.style.height = h + "px";
      e.innerHTML = s;
    },
    T = (x, y, t, o = "") => `<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" ${o}>${t}</text>`,
    rc = (x, y, w, h, o = "") => `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" ${o}/>`,
    ln = (a, b, c, d, o = "") => `<line x1="${a.toFixed(1)}" y1="${b.toFixed(1)}" x2="${c.toFixed(1)}" y2="${d.toFixed(1)}" ${o}/>`;
  const seg = (id, opts, get, set) => {
    $(id).innerHTML = opts.map(([v, t]) => `<button type="button" class="fb-btn" aria-pressed="${get() === v}">${t}</button>`).join("");
    [...$(id).children].forEach(
      (b, i) =>
        (b.onclick = () => {
          set(opts[i][0]);
          seg(id, opts, get, set);
          $(id).children[i].focus({ preventScroll: true });
        })
    );
  };
  const hr = (h) => (h % 1 ? h.toFixed(1) : String(h));

  // ---- the chain as beads on a winding string
  // H is 1 for a nitrogen cell (rounder, thick-walled, with a plug at each end), 2 for one on its way
  const bead = (x, y, a, rx, ry, fill, H, on, i) => {
    const t = `transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})"`;
    return (
      `<g ${t}${i === undefined ? "" : ` data-i="${i}"`}>` +
      (on ? `<ellipse rx="${(rx + 4.5).toFixed(1)}" ry="${(ry + 4.5).toFixed(1)}" fill="none" stroke="var(--ring)" stroke-width="2.4"/>` : "") +
      `<ellipse rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="${fill}" stroke="${H === 1 ? "var(--dz2)" : H ? "var(--dz)" : "color-mix(in srgb, var(--ink) 34%, transparent)"}" stroke-width="${H ? Math.max(1.6, ry * 0.2).toFixed(1) : 1}"/>` +
      (H === 1
        ? `<circle cx="${(-rx * 0.62).toFixed(1)}" r="${(ry * 0.17).toFixed(1)}" fill="var(--card)"/><circle cx="${(rx * 0.62).toFixed(1)}" r="${(ry * 0.17).toFixed(1)}" fill="var(--card)"/>`
        : "") +
      "</g>"
    );
  };
  const chain = () => D.hero.frames[P.i][S.ch];
  // straight rows joined by half circles; s runs along the string from its middle
  function string(w, rows, gap) {
    const r = gap / 2,
      m = r + 14,
      L = w - 2 * m,
      arc = Math.PI * r,
      tot = rows * L + (rows - 1) * arc;
    return {
      tot,
      at(s) {
        s = Math.max(-40, Math.min(tot + 40, s + tot / 2));
        const k = Math.max(0, Math.min(rows - 1, Math.floor(s / (L + arc)))),
          q = s - k * (L + arc),
          y = 26 + k * gap,
          d = k % 2 ? -1 : 1,
          x0 = d > 0 ? m : w - m;
        if (q <= L || k === rows - 1) return [x0 + d * q, y, d > 0 ? 0 : 180];
        const t = (q - L) / r;
        return [x0 + d * (L + r * Math.sin(t)), y + r - r * Math.cos(t), (d > 0 ? 0 : 180) + (d * t * 180) / Math.PI];
      },
    };
  }
  draws.beads = () => {
    const w = W("beads"),
      c = chain(),
      n = c[0].length,
      t = P.i / (D.hero.frames.length - 1),
      rows = w < 460 ? 5 : w < 640 ? 4 : 3,
      gap = 62,
      path = string(w, rows, gap),
      big = Math.min(38, w / 12),
      end = Math.min(big, (path.tot - 10) / 100),
      p = big * Math.pow(end / big, t),
      len = [...c[0]].map((_, i) => (isH(c, i) ? 1.12 : 0.62 + 0.62 * lev(c[0], i)) * p),
      all = len.reduce((a, b) => a + b, 0),
      H = 26 + (rows - 1) * gap + 30;
    let s = -all / 2,
      o = "",
      top = "",
      d = "";
    for (let q = -path.tot / 2; q <= path.tot / 2; q += 7) {
      const [x, y] = path.at(q);
      d += `${d ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    for (let i = 0; i < n; i++) {
      const [x, y, a] = path.at(s + len[i] / 2),
        h = isH(c, i),
        on = c[5][i] === S.id,
        b = bead(x, y, a, len[i] / 2 - 0.4, Math.min(h ? p * 0.56 : p * 0.46, 21), shade(c, i), kind(c, i), on, i);
      s += len[i];
      if (on || kind(c, i)) top += b;
      else o += b;
    }
    put("beads", w, H, `<path d="${d}" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="1 7" stroke-linecap="round"/>` + o + top);
    const hs = [...c[1]].filter((q) => q === "~").length,
      ts = c[5].filter((_, i) => isT(c, i)).length;
    const both = D.hero.frames[P.i].map((q) => q[1]).join("");
    $("heroK").innerHTML =
      `<span><i class="ab-ramp" style="--from:${S.by === "short" ? "var(--pa)" : mix(BY[S.by].a, BY[S.by].b, 0.06)};--to:var(${BY[S.by].b})"></i>${BY[S.by].lo} to ${BY[S.by].hi}</span><span><i style="background:var(--dz);border-radius:50%"></i>nitrogen cell</span><span><i style="background:${WAY};border:2px solid var(--dz);border-radius:50%"></i>on its way</span>` +
      `<span>This chain: <b style="color:var(--ink)">${n} cells, ${hs} fixing nitrogen${ts ? `, ${ts} on ${ts > 1 ? "their" : "its"} way` : ""}</b>. Both chains: ${((100 * both.split("~").length - 100) / both.length).toFixed(1)}%</span>`;
    pick("beads");
  };
  const pick = (id) =>
    $(id)
      .querySelectorAll("[data-i]")
      .forEach(
        (g) =>
          (g.onclick = () => {
            S.id = chain()[5][+g.dataset.i];
            hero();
          })
      );
  // ---- the same chain laid out straight
  draws.strip = () => {
    const w = W("strip"),
      c = chain(),
      n = c[0].length,
      u = Math.min(26, w / n),
      x0 = (w - u * n) / 2,
      H = 92,
      b = 74,
      m = BY[S.by];
    let s = ln(0, b + 0.5, w, b + 0.5, 'stroke="var(--line)"');
    for (let i = 0; i < n; i++) {
      const v = Math.min(1, S.by === "short" ? hours(c, i) / WORK : m.v(c, i)),
        x = x0 + i * u,
        on = c[5][i] === S.id;
      s += `<g data-i="${i}">` + rc(x, 0, u, H, 'fill="transparent"');
      if (isH(c, i)) s += rc(x + u * 0.12, 0, Math.max(1.5, u * 0.76), b + 9, 'fill="var(--dz)" opacity=".9" rx="1.5"');
      else
        s += rc(
          x + 0.4,
          b - 1.5 - v * 62,
          Math.max(0.8, u - Math.min(1.6, u * 0.2)),
          v * 62 + 1.5,
          `fill="${isT(c, i) ? WAY : S.by === "short" ? hungry(Math.min(1, m.v(c, i))) : "var(--pa)"}"`
        );
      if (on) s += `<path d="M${(x + u / 2 - 6).toFixed(1)} ${b + 18}h12l-6 -8z" fill="var(--ring)"/>`;
      s += "</g>";
    }
    put("strip", w, H, s);
    pick("strip");
  };
  // ---- the picked cell
  draws.cell = () => {
    const c = chain();
    let i = c[5].indexOf(S.id);
    if (i < 0) {
      // start on a cell some way out, where the food runs thin
      i = Math.min(c[0].length - 1, [...c[1]].indexOf("~") + 11);
      S.id = c[5][i];
    }
    const h = isH(c, i),
      n = c[0].length;
    let near = 1e9;
    for (let j = 0; j < n; j++) if (isH(c, j) && j !== i) near = Math.min(near, Math.abs(j - i));
    $("face").innerHTML = bead(29, 29, 0, h ? 21 : 13 + 12 * lev(c[0], i), h ? 21 : 17, shade(c, i), kind(c, i));
    const f = (k, d = 2) => Math.abs(fx(c, i, k)).toFixed(d),
      g = Math.max(0, fx(c, i, "growth")),
      sh = hours(c, i);
    let held = 0; // 1 for a nitrogen cell within eight places, 2 for one on its way
    for (let j = Math.max(0, i - 8); j < Math.min(n, i + 9); j++) if (j !== i && kind(c, j) && held !== 1) held = kind(c, j);
    $("cellT").innerHTML = P.i
      ? h
        ? `<b>Cell ${i + 1} of ${n} fixes nitrogen.</b> It takes in ${f("n2", 1)} N₂ and burns ${f("suc")} sugar to do it, and gives its neighbors ${f("gln", 1)} glutamine. It doesn't grow or divide.`
        : isT(c, i)
          ? `<b>Cell ${i + 1} of ${n} is on its way.</b> It's been short of nitrogen for ${sh.toFixed(1)} hours and starts fixing at 6. Until then it lives like a carbon cell, but it can't divide and can't go back.`
          : `<b>Cell ${i + 1} of ${n} fixes carbon.</b> The nearest nitrogen cell is ${near === 1 ? "next door" : near + " cells away"}. ${g < 0.001 ? "Almost no glutamine reaches it, and it isn't growing." : `It gets ${f("gln", 1)} glutamine and grows at ${g.toFixed(2)} per hour.`} ${sh < 0.05 ? (g >= 0.1 ? "It isn't short of nitrogen." : held ? `It's hungry, but ${held === 1 ? "a nitrogen cell" : "a cell on its way"} within eight places holds it off, so it can't turn.` : "It's just gone hungry.") : `It's been short of nitrogen for ${sh < 0.95 ? Math.max(1, Math.round(sh * 60)) + " minutes" : sh.toFixed(1) + " hours"}.`}`
      : `<b>Cell ${i + 1} of ${n} ${h ? "fixes nitrogen" : "fixes carbon"}.</b> The run hasn't started. Press play or drag the slider.`;
    // its trade-off
    const w = innerWidth < 620 ? W("strip") : 190,
      H = 118,
      l = 8,
      X = (v) => l + 28 + (v / 1.7) * (w - l - 36),
      Y = (v) => 16 + (1 - v / 0.21) * (H - 48);
    if (h || !P.i)
      return put(
        "front",
        w,
        H,
        h
          ? T(w / 2, 52, "It makes only glutamine,", 'text-anchor="middle" class="s"') +
              T(w / 2, 70, "so there's no trade to draw.", 'text-anchor="middle" class="s"')
          : ""
      );
    const top = g,
      p = D.hero.front;
    let s = ln(X(0), Y(0), w - 4, Y(0), 'stroke="var(--line)"') + ln(X(0), Y(0), X(0), 12, 'stroke="var(--line)"');
    p.forEach(([gm, s0, s1]) => {
      const me = Math.abs(gm - top) < 0.0004;
      s += `<path d="M${X(s0)} ${Y(0)}L${X(s1)} ${Y(gm)}H${X(0)}" fill="none" stroke="var(--pa)" stroke-width="${me ? 2.6 : 1}" opacity="${me ? 1 : 0.28}"/>`;
    });
    s += `<circle cx="${X(fx(c, i, "suc"))}" cy="${Y(g)}" r="6" fill="var(--warm)" stroke="var(--card)" stroke-width="2"/>`;
    s +=
      T(X(0) - 2, 9, "growth", 'class="s" style="font-size:12px"') +
      T(w - 4, H - 6, "sugar made", 'text-anchor="end" class="s" style="font-size:12px"');
    put("front", w, H, s);
  };
  const hero = () => ["beads", "strip", "cell"].forEach((k) => draws[k]());

  function player() {
    const n = D.hero.frames.length;
    P = { i: n - 1, t: null };
    $("heroP").innerHTML =
      `<button type="button" class="fb-btn go">Play</button><input type="range" min="0" max="${n - 1}" value="${n - 1}" aria-label="Hour"><span class="fb-hr" style="min-width:4.6em"></span><span id="heroC" class="fb-row" style="margin:0"></span>`;
    let seen = false;
    const [b, r, l] = $("heroP").children,
      show = () => {
        r.value = P.i;
        l.textContent = `Hour ${(P.i * D.hero.dt).toFixed(1)}`;
        hero();
      },
      stop = () => {
        cancelAnimationFrame(P.t);
        P.t = null;
        b.textContent = "Play";
      };
    r.oninput = () => {
      seen = true;
      stop();
      P.i = +r.value;
      show();
    };
    b.onclick = () => {
      seen = true;
      if (P.t) return stop();
      if (P.i >= n - 1) P.i = 0;
      b.textContent = "Pause";
      let last = performance.now();
      const go = (t) => {
        if (t - last > 70) {
          last = t;
          P.i++;
          show();
        }
        if (P.i >= n - 1) return stop();
        P.t = requestAnimationFrame(go);
      };
      show();
      P.t = requestAnimationFrame(go);
    };
    seg(
      "heroC",
      [
        [0, "Chain 1"],
        [1, "Chain 2"],
      ],
      () => S.ch,
      (v) => {
        S.ch = v;
        S.id = null;
        hero();
      }
    );
    seg(
      "heroM",
      Object.entries(BY).map(([k, o]) => [k, o.t]),
      () => S.by,
      (v) => {
        S.by = v;
        hero();
      }
    );
    // it plays itself once, the first time it's on screen
    if (window.IntersectionObserver && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      P.i = 0;
      const io = new IntersectionObserver(
        (e) => {
          if (!e[0].isIntersecting) return;
          io.disconnect();
          if (!seen) b.click();
        },
        { threshold: 0.6 }
      );
      io.observe($("beads"));
    }
    show();
  }

  // ---- who feeds whom
  draws.trade = () => {
    const w = W("trade"),
      sm = w < 560,
      v = D.mean.V,
      h = D.mean.H,
      cy = sm ? 168 : 150,
      cx = sm ? w - 52 : w / 2,
      R = sm ? 38 : 46,
      dx = Math.min(270, w / 2 - 60),
      cells = sm ? [40, w - 52, null] : [cx - dx, cx, cx + dx];
    let s = "";
    const flow = (x0, x1, y, col, lab, val) => {
      const d = Math.sign(x1 - x0),
        n = Math.max(2, Math.floor(Math.abs(x1 - x0) / 22)),
        st = (Math.abs(x1 - x0) - 8) / n;
      let q = ln(x0, y, x1 - d * 5, y, `stroke="${col}" stroke-width="2" opacity=".35"`) + `<path d="M${x1} ${y}l${-d * 9} -5.5v11z" fill="${col}"/>`;
      q += `<g class="drift" style="--dx:${(d * st).toFixed(1)}px">`;
      for (let i = 0; i < n - (sm ? 1 : 0); i++) q += `<circle cx="${(x0 + d * (i * st + 2)).toFixed(1)}" cy="${y}" r="3.4" fill="${col}"/>`;
      return (
        q +
        "</g>" +
        (lab
          ? T(
              (x0 + x1) / 2,
              y - 9,
              `${lab}${val ? ` <tspan class="s" style="font-weight:500">${val}</tspan>` : ""}`,
              'text-anchor="middle" style="font-weight:700;font-size:' + (sm ? 12 : 13) + 'px"'
            )
          : "")
      );
    };
    const a = cells[0] + R + 4,
      b = cx - R - 6,
      a2 = cells[2] - R - 4,
      b2 = cx + R + 6;
    [
      [-30, 0, "--pa", "sugar", h.suc.toFixed(2)],
      [4, 1, "--dz", "glutamine", h.gln.toFixed(1)],
      [38, 0, "--need", "glutamate", h.glu.toFixed(1)],
    ].forEach(([y, out, col, lab, val]) => {
      const go = (p, q, v) => (s += out ? flow(q, p, cy + y, `var(${col})`, lab, v) : flow(p, q, cy + y, `var(${col})`, lab, v));
      go(a, b, val);
      if (!sm) go(a2, b2, "");
    });
    s +=
      bead(cells[0], cy, 0, R, R * 0.86, "var(--pa)", 0) +
      (sm ? "" : bead(cells[2], cy, 0, R, R * 0.86, "var(--pa)", 0)) +
      bead(cx, cy, 0, R, R, "var(--dz)", 1);
    // what comes from and goes to the water
    const gas = (x, y, inn, lab, val) => {
      const up = y < cy,
        y0 = up ? 62 : cy + (sm ? 92 : 98),
        y1 = up ? cy - R - 6 : cy + R + 6,
        f = inn ? [y0, y1] : [y1, y0],
        d = Math.sign(f[1] - f[0]);
      return (
        ln(x, f[0], x, f[1] - d * 5, 'stroke="var(--soft)" stroke-width="2"') +
        `<path d="M${x} ${f[1]}l-5.5 ${-d * 9}h11z" fill="var(--soft)"/>` +
        T(x, up ? 40 : y0 + 17, lab, `text-anchor="middle" style="font-weight:700"`) +
        T(x, up ? 55 : y0 + 32, val, `text-anchor="middle" class="s"`)
      );
    };
    const e = sm ? 20 : 26,
      name = (x, t) => T(x, 16, t, 'text-anchor="middle" style="font-weight:800"');
    s +=
      gas(cx - e, 0, 1, "N₂", h.n2.toFixed(1)) +
      gas(cx + e, 0, 1, "light", "") +
      gas(cx, 999, 0, "CO₂", h.co2.toFixed(1)) +
      name(cx, "Nitrogen cell");
    s +=
      gas(cells[0] - e, 0, 1, "CO₂", (v.dic + v.co2).toFixed(1)) +
      gas(cells[0] + e, 0, 1, "light", "") +
      gas(cells[0], 999, 0, "O₂", v.o2.toFixed(1)) +
      name(cells[0], "Carbon cell");
    if (!sm) s += gas(cells[2], 999, 0, "O₂", v.o2.toFixed(1)) + name(cells[2], "Carbon cell");
    put("trade", w, cy + (sm ? 128 : 134), s);
  };

  // ---- one stretch, before and after a new nitrogen cell
  draws.film = () => {
    const w = W("film"),
      B = D.births[S.birth],
      on = B.w - B.k,
      rows = [-30, -10, 0, 10, 20, on, on + 10].filter((q) => D.hero.frames[B.k + q]).map((q) => ({ q, c: D.hero.frames[B.k + q][B.ch] })),
      l = w < 480 ? 78 : 118,
      cut = ({ c }) => [c[5].indexOf(B.L), c[5].indexOf(B.R)],
      wide = Math.max(...rows.map((r) => cut(r)[1] - cut(r)[0] + 1)),
      u = Math.min(30, (w - l - 4) / wide),
      rh = Math.max(34, u + 14);
    let s = "";
    rows.forEach((r, k) => {
      const [L, R] = cut(r),
        y = k * rh + rh / 2 + 4,
        n = R - L + 1,
        x0 = l + (w - l - n * u) / 2,
        big = r.q === 0 || r.q === on;
      s += T(
        0,
        y + 5,
        r.q < 0
          ? `${-r.q / 10} h before`
          : r.q === 0
            ? "starts to turn"
            : r.q === on
              ? "fixes nitrogen"
              : r.q < on
                ? `${r.q / 10} h in`
                : "1 h later",
        `class="${big ? "" : "s"}" style="${big ? "font-weight:800;" : ""}font-size:${w < 480 ? 10.5 : 13}px"`
      );
      for (let i = L; i <= R; i++) {
        const h = isH(r.c, i),
          t = isT(r.c, i);
        s += bead(
          x0 + (i - L + 0.5) * u,
          y,
          0,
          u * (h ? 0.5 : 0.36 + 0.12 * lev(r.c[0], i)),
          h ? u * 0.52 : u * 0.42,
          h ? "var(--dz)" : t ? WAY : hungry(Math.min(1, hours(r.c, i) / TURN)),
          kind(r.c, i),
          r.c[5][i] === B.id && r.q >= 0
        );
      }
    });
    put("film", w, rows.length * rh + 8, s);
    $("filmN").textContent =
      `Hour ${(B.k / 10).toFixed(1)}. ${B.n} carbon cells sit between two nitrogen cells. The eight at each end are held off, so only the ones in the middle count down, and the yellowest is nearest its turn. When one starts to turn it holds off the eight on each side of it. It feeds nobody for another ${(on / 10).toFixed(1)} hours.`;
  };

  // ---- the runs
  const px = (w) => (v) => 8 + (v / 19.5) * (w - 16);
  draws.runs = () => {
    const el = $("runs"),
      rows = D.runs;
    el.innerHTML = rows
      .map(
        (r) =>
          `<button type="button" class="${S.run === r.k ? "on" : ""}" aria-pressed="${S.run === r.k}"><span>${r.t}</span><svg aria-hidden="true"></svg></button>`
      )
      .join("");
    [...el.children].forEach((b, i) => {
      const g = b.querySelector("svg"),
        r = rows[i],
        w = Math.max(90, g.clientWidth || el.clientWidth - 191),
        X = px(w),
        far = X(r.now) > w - 36, // no room on the right: the label goes left of both dots
        lx = far ? Math.min(X(r.was ?? r.now), X(r.now)) - 11 : Math.max(X(r.now), r.was != null && r.was > r.now ? X(r.was) : 0) + 11;
      let s = rc(X(BAND[0]), 0, X(BAND[1]) - X(BAND[0]), 36, 'fill="var(--warm)" opacity=".2"');
      if (r.was != null) s += ln(X(r.was) + 5, 18, X(r.now), 18, 'stroke="var(--soft)" stroke-width="1.5" opacity=".6"');
      if (r.was != null) s += `<circle cx="${X(r.was)}" cy="18" r="4.6" fill="var(--card)" stroke="var(--soft)" stroke-width="2"/>`;
      s +=
        `<circle cx="${X(r.now)}" cy="18" r="6" fill="var(--dz)" stroke="var(--card)" stroke-width="1.5"/>` +
        T(lx, 22.5, r.now.toFixed(1), `text-anchor="${far ? "end" : "start"}" style="font-size:12.5px"`);
      g.setAttribute("viewBox", `0 0 ${w} 36`);
      g.innerHTML = s;
      b.setAttribute("aria-label", `${r.t}: ${r.now} percent nitrogen cells`);
      b.onclick = () => {
        S.run = r.k;
        ["runs", "kymo", "share"].forEach((k) => draws[k]());
        el.children[i].focus({ preventScroll: true });
      };
    });
    const g = el.querySelector("svg"),
      off = Math.max(0, el.clientWidth - (g.clientWidth || el.clientWidth - 191)),
      w = el.clientWidth || 300,
      X = px(w - off);
    put(
      "runsX",
      w,
      40,
      [0, 5, 10, 15].map((v) => T(off + X(v), 13, v + (v === 15 ? "%" : ""), 'text-anchor="middle" class="s"')).join("") +
        T(w, 33, "nitrogen cells, hours 12 to 18", 'text-anchor="end" class="s"')
    );
    $("runsK").innerHTML =
      '<span><i style="background:var(--dz);border-radius:50%"></i>now</span><span><i style="border:2px solid var(--soft);border-radius:50%"></i>before the measured hold</span><span><i style="background:color-mix(in srgb,var(--warm) 20%,transparent);width:18px"></i>measured</span>';
  };
  const KX = (w) => (h) => 34 + (h / 18) * (w - 40);
  // each column a moment, each row a cell, lined up on the nitrogen cell the chain began with
  draws.kymo = () => {
    const r = D.run[S.run],
      w = W("kymo"),
      H = w < 420 ? 300 : 360,
      X = KX(w),
      rows = r.rows.map((q) => q[0]),
      up = Math.max(...rows.map((q) => q[1])),
      dn = Math.max(...rows.map((q) => q[0].length - q[1])),
      u = Math.min(9, (H - 8) / (up + dn)),
      y0 = 4 + (H - 8 - u * (up + dn)) / 2 + up * u,
      cw = X(r.step) - X(0),
      p = {};
    rows.forEach(([s, a], k) => {
      let i = 0;
      while (i < s.length) {
        let j = i;
        const of = (z) => (z === "H" || z === "T" ? z : z >> 1),
          q = of(s[i]);
        while (j < s.length && of(s[j]) === q) j++;
        const y = y0 + (i - a) * u,
          h = (j - i) * u;
        p[q] =
          (p[q] || "") +
          `M${X(k * r.step).toFixed(1)} ${(q === "H" || q === "T" ? y - Math.max(0, 1.3 - u / 2) : y).toFixed(1)}h${(cw + 0.3).toFixed(1)}v${(q === "H" || q === "T" ? Math.max(h, 2.6) : h + 0.15).toFixed(1)}h${(-cw - 0.3).toFixed(1)}z`;
        i = j;
      }
    });
    let s = "";
    [0, 1, 2, 3, 4].forEach((q) => p[q] && (s += `<path d="${p[q]}" fill="${hungry(q / 4)}"/>`));
    if (p.T) s += `<path d="${p.T}" fill="${WAY}"/>`;
    s += `<path d="${p.H}" fill="var(--dz)"/>`;
    if (r.hours < 18) s += T(X(r.hours) + 10, H / 2, "stopped at", 'class="s"') + T(X(r.hours) + 10, H / 2 + 16, `hour ${r.hours}`, 'class="s"');
    put("kymo", w, H, s);
    $("kymoT").textContent = D.runs.find((q) => q.k === S.run).t;
    $("kymoN").textContent = D.runs.find((q) => q.k === S.run).n;
  };
  draws.share = () => {
    const w = W("share"),
      H = 150,
      X = KX(w),
      top = 28,
      Y = (v) => 10 + (1 - v / top) * (H - 48);
    let s = rc(X(0), Y(BAND[1]), X(18) - X(0), Y(BAND[0]) - Y(BAND[1]), 'fill="var(--warm)" opacity=".2"');
    [0, 10, 20].forEach(
      (v) =>
        (s += ln(X(0), Y(v), X(18), Y(v), 'stroke="var(--line)"') + T(X(0) - 7, Y(v) + 4, v + (v === 20 ? "%" : ""), 'text-anchor="end" class="s"'))
    );
    [0, 6, 12, 18].forEach((h) => (s += T(X(h), H - 20, h === 18 ? "hour 18" : h, `text-anchor="${h === 18 ? "end" : "middle"}" class="s"`)));
    const line = (k) => {
      const r = D.run[k];
      return "M" + r.share.map((v, i) => `${X(i * r.step).toFixed(1)} ${Y(Math.min(v, top)).toFixed(1)}`).join("L");
    };
    Object.keys(D.run).forEach((k) => k !== S.run && (s += `<path d="${line(k)}" fill="none" stroke="var(--soft)" stroke-width="1" opacity=".4"/>`));
    s += `<path d="${line(S.run)}" fill="none" stroke="var(--dz)" stroke-width="2.6" stroke-linejoin="round"/>`;
    s +=
      T(X(18) - 4, Y(BAND[1]) + 14, "measured", 'text-anchor="end" style="font-size:12px"') +
      T(X(0), H - 3, "Nitrogen cells, both chains", 'class="s"');
    put("share", w, H, s);
  };

  // ---- what's wrong
  const avg = (k) => D.seeds.reduce((a, q) => a + q[k], 0) / D.seeds.length;
  const bars = (id, rows, max, fmt) => {
    const w = W(id),
      l = w < 340 ? 88 : 108,
      X = (v) => l + (v / max) * (w - l - 52);
    let s = "";
    rows.forEach(([lab, v, col, sub], i) => {
      const y = i * 34 + (sub !== undefined ? sub : 0);
      s +=
        T(0, y + 20, lab, 'style="font-size:13px"') +
        rc(l, y + 6, Math.max(2, X(v) - l), 20, `rx="3" fill="${col}"`) +
        T(X(v) + 8, y + 21, fmt(v), 'style="font-weight:700"');
    });
    put(id, w, rows.length * 34 + (rows.at(-1)[3] || 0) + 4, s);
  };
  draws.w1 = () =>
    bars(
      "w1",
      [
        ["This run", avg(2), "var(--pa)"],
        ["Measured", 3.8, "color-mix(in srgb, var(--warm) 45%, var(--card))"],
      ],
      7,
      (v) => v.toFixed(1) + " h"
    );
  draws.w2 = () => {
    const m = "color-mix(in srgb, var(--warm) 45%, var(--card))";
    bars(
      "w2",
      [
        ["180 µE, gets", 12, "var(--pa)"],
        ["needs", 26, m],
        ["20 µE, gets", 1.3, "var(--pa)", 12],
        ["needs", 21, m, 12],
      ],
      28,
      (v) => String(v)
    );
  };
  // four random starts, a dot each, against what was counted
  draws.w3 = () => {
    const w = W("w3"),
      l = w < 340 ? 74 : 90,
      X = (v) => l + (v / 15) * (w - l - 12);
    let s = "";
    [0, 5, 10, 15].forEach(
      (v) =>
        (s +=
          ln(X(v), 4, X(v), 92, 'stroke="var(--line)"') +
          T(X(v), 108, v + (v === 15 ? "%" : ""), `text-anchor="${v === 15 ? "end" : "middle"}" ${v === 15 ? 'dx="10"' : ""} class="s"`))
    );
    [
      ["Fixing", 0, BAND, "var(--dz)", "var(--card)"],
      ["On the way", 1, [2, 3], WAY, "var(--dz)"],
    ].forEach(([t, k, [a, b], f, st], i) => {
      const y = 26 + i * 44;
      s += T(0, y + 5, t, 'style="font-size:13px"') + rc(X(a), y - 14, X(b) - X(a), 28, 'rx="4" fill="var(--warm)" opacity=".24"');
      D.seeds.forEach(
        (q, j) =>
          (s += `<circle cx="${X(q[k]).toFixed(1)}" cy="${(y - 9 + j * 6).toFixed(1)}" r="4.6" fill="${f}" stroke="${st}" stroke-width="1.4"/>`)
      );
    });
    put("w3", w, 114, s);
  };
  // how well a cell grows by its distance from the nearest nitrogen cell, and which of them may not turn
  draws.w4 = () => {
    const w = W("w4"),
      n = D.feed.length,
      u = w / (n + 1.3),
      b = 96,
      x = (i) => u * (1.3 + i);
    let s = bead(u * 0.62, b - u * 0.5, 0, u * 0.52, u * 0.52, "var(--dz)", 1) + ln(0, b + 0.5, w, b + 0.5, 'stroke="var(--line)"');
    s += T(w, 14, "how fast each cell grows", 'text-anchor="end" class="s" style="font-size:12.5px"');
    D.feed.forEach((v, i) => {
      const h = Math.max(2, v * 74);
      s += rc(x(i) + 1.5, b - h, u - 3, h, `rx="2" fill="${v >= 0.5 ? "var(--pa)" : "var(--hun)"}"`);
      s += T(x(i) + u / 2, b + 15, i + 1, 'text-anchor="middle" class="s" style="font-size:11.5px"');
    });
    s +=
      `<path d="M${x(0).toFixed(1)} ${b + 22}v7H${x(8).toFixed(1)}v-7" fill="none" stroke="var(--dz)" stroke-width="2"/>` +
      T((x(0) + x(8)) / 2, b + 45, "held off, so they can't turn", 'text-anchor="middle" style="font-size:12.5px;font-weight:700"') +
      T(w, b + 45, "free to turn", 'text-anchor="end" class="s" style="font-size:12.5px"');
    put("w4", w, b + 54, s);
  };
  // no hold on neighbors, hour 18: both chains wrapped, touching nitrogen cells ringed
  draws.clus = () => {
    const w = W("clus"),
      rows = D.run.nohold.rows.at(-1).map((q) => q[0]),
      per = Math.min(Math.max(...rows.map((c) => c.length)), Math.floor(w / 8.2)),
      u = w / per;
    let s = "",
      y = 0;
    rows.forEach((c) => {
      const at = (i) => [((i % per) + 0.5) * u, y + (((i / per) | 0) + 0.5) * (u + 9) + 4];
      [...c].forEach((q, i) => {
        const h = q === "H",
          [x, yy] = at(i);
        s += `<circle cx="${x.toFixed(1)}" cy="${yy.toFixed(1)}" r="${(u * (h ? 0.5 : 0.42)).toFixed(1)}" fill="${h ? "var(--dz)" : q === "T" ? WAY : "var(--pa)"}" opacity="${h || q === "T" ? 1 : 0.45}"/>`;
      });
      for (const g of c.matchAll(/HH+/g))
        for (let i = g.index, e = i + g[0].length; i < e;) {
          const z = Math.min(e, ((i / per) | 0) * per + per), // a group can run over the end of a row
            [x, yy] = at(i);
          s += rc(
            x - u * 0.5 - 3,
            yy - u * 0.5 - 3,
            (z - i) * u + 6,
            u + 6,
            `rx="${(u * 0.5 + 3).toFixed(1)}" fill="none" stroke="var(--ring)" stroke-width="2"`
          );
          i = z;
        }
      y += Math.ceil(c.length / per) * (u + 9) + 9;
    });
    put("clus", w, y, s);
  };

  // ---- where the numbers come from
  const SRC = [
    [
      "This strain",
      "solid",
      [
        "The metabolism, 892 genes",
        "Carbon uptake, set to give the measured growth",
        "Light at 1500 µE, day and night",
        "The 3.5 hours before a cell turns",
        "The 6 before it fixes nitrogen",
        "The 8 to 14% it's checked against",
      ],
    ],
    ["Another species", "dashed", ["How fast sugar crosses between cells", "The eight cells a nitrogen cell holds off on each side"]],
    [
      "Assumed",
      "dotted",
      [
        "Cell mass",
        "How big the stores are",
        "A nitrogen cell gets as much light as its neighbors",
        "Amino acids cross as fast as sugar",
        "Hungry means under half the growth it could have",
        "The gases in the water",
        "Holding off is all or nothing, eight cells and no fade",
      ],
    ],
  ];
  draws.src = () =>
    ($("src").innerHTML = SRC.map(
      ([t, c, a]) => `<div style="--b:${c}"><h3><b>${a.length}</b> ${t}</h3>${a.map((q) => `<span>${q}</span>`).join("")}</div>`
    ).join(""));

  // ---- two organisms
  draws.both = () => {
    const w = W("both"),
      A = [...D.hero.frames.at(-1)[0][1]].map((q) => +(q === "~")),
      Tr = [...D.tricho].map(Number),
      n = Math.max(A.length, Tr.length);
    const u = Math.max(w / n, w < 480 ? 7.2 : 0),
      per = Math.floor(w / u + 0.01);
    let s = "",
      y = 0;
    [
      ["Trichodesmium", Tr],
      ["Anabaena", A],
    ].forEach(([t, c], k) => {
      s += T(
        0,
        y + 14,
        `<tspan style="font-style:italic;font-weight:800">${t}</tspan>  <tspan class="s">${c.length} cells, ${c.reduce((a, b) => a + b, 0)} fixing nitrogen</tspan>`
      );
      const nr = Math.ceil(c.length / per);
      c.forEach((h, i) => {
        const r = (i / per) | 0,
          len = r === nr - 1 ? c.length - r * per : per,
          x = (w - len * u) / 2 + ((i % per) + 0.5) * u,
          yy = y + 34 + r * (u + 6);
        s += k
          ? `<ellipse cx="${x.toFixed(1)}" cy="${yy.toFixed(1)}" rx="${(u * (h ? 0.52 : 0.44)).toFixed(1)}" ry="${(u * (h ? 0.7 : 0.5)).toFixed(1)}" fill="var(${h ? "--dz" : "--pa"})"/>`
          : rc(x - u * 0.45, yy - u * 0.6, u * 0.9, u * 1.2, `rx="1" fill="var(${h ? "--dz" : "--pa"})"`);
      });
      y += 34 + nr * (u + 6) + 16;
    });
    put("both", w, y, s);
  };

  fetch(document.querySelector(".ab").dataset.src)
    .then((r) => r.json())
    .then((d) => {
      D = d;
      player();
      seg(
        "filmB",
        D.births.map((b, i) => [i, `Chain ${b.ch + 1}, hour ${(b.k / 10).toFixed(1)}`]),
        () => S.birth,
        (v) => {
          S.birth = v;
          draws.film();
        }
      );
      const rest = ["trade", "film", "runs", "kymo", "share", "clus", "w1", "w2", "w3", "w4", "src", "both"];
      rest.forEach((k) => draws[k]());
      const box = document.querySelector(".ab");
      let lw = box.clientWidth;
      if (window.ResizeObserver)
        new ResizeObserver(() =>
          requestAnimationFrame(() => {
            if (box.clientWidth === lw) return;
            lw = box.clientWidth;
            hero();
            rest.forEach((k) => draws[k]());
          })
        ).observe(box);
    })
    .catch((e) => {
      document.querySelector(".fb-lead").insertAdjacentHTML("afterend", "<p>The figures didn't load. Reload the page to try again.</p>");
      console.error(e);
    });
}
