// Figures for "Three in a jar" (_projects/gut-trio.md).
// Reads data.json: the paper's measurements, and the runs that exist so far. A run that isn't
// there is drawn as an empty slot, so a new one only means a new data.json.
{
  const $ = (i) => document.getElementById(i),
    box = document.querySelector(".gt"),
    draws = {},
    S = { h: 48, web: "RI", dial: "RI", size: 1, fam: "RI", solo: "RI", mix: "FP_BH_ac", join: 1, miss: 1, bar: 1 },
    SP = ["RI", "FP", "BH"],
    NAME = { RI: "R. intestinalis", FP: "F. prausnitzii", BH: "B. hydrogenotrophica" },
    COL = { RI: "var(--ri)", FP: "var(--fp)", BH: "var(--bh)" },
    MIX = {
      RI_FP: { m: ["RI", "FP"], t: "R.i. + F.p.", extra: "acetate" },
      RI_BH_ac: { m: ["RI", "BH"], t: "R.i. + B.h., acetate added", extra: "acetate" },
      RI_BH: { m: ["RI", "BH"], t: "R.i. + B.h." },
      FP_BH_ac: { m: ["FP", "BH"], t: "F.p. + B.h., acetate added", extra: "acetate" },
      FP_BH: { m: ["FP", "BH"], t: "F.p. + B.h.", once: 1 },
      TRI: { m: ["RI", "FP", "BH"], t: "All three" },
    },
    CP = { fructose: "Sugar", acetate: "Acetate", formate: "Formate", butyrate: "Butyrate", lactate: "Lactate", h2: "Hydrogen", co2: "CO₂" },
    LIQ = ["fructose", "acetate", "formate", "butyrate", "lactate"],
    it = (k) => `<i class="n">${NAME[k]}</i>`,
    r1 = (v) => (Math.abs(v) < 10 ? Math.round(v * 10) / 10 : Math.round(v)),
    f = (v) => (+v).toFixed(1);
  let D = null;

  const W = (id) => Math.max(220, $(id).parentElement.clientWidth - (getComputedStyle($(id).parentElement).display === "grid" ? 0 : 28)),
    put = (e, w, h, s) => {
      e = typeof e === "string" ? $(e) : e;
      e.setAttribute("viewBox", `0 0 ${w} ${h}`);
      e.style.height = h + "px";
      e.innerHTML = s;
    },
    T = (x, y, t, o = "") => `<text x="${f(x)}" y="${f(y)}" ${o}>${t}</text>`,
    rc = (x, y, w, h, o = "") => `<rect x="${f(x)}" y="${f(y)}" width="${f(Math.max(0, w))}" height="${f(Math.max(0, h))}" ${o}/>`,
    ln = (a, b, c, d, o = 'stroke="var(--line)"') => `<line x1="${f(a)}" y1="${f(b)}" x2="${f(c)}" y2="${f(d)}" ${o}/>`,
    dia = (x, y, r, o) => `<path d="M${f(x)} ${f(y - r)}l${r} ${r}l${-r} ${r}l${-r} ${-r}z" ${o}/>`,
    RUN = 'fill="var(--ink)" stroke="var(--card)" stroke-width="1.5"',
    SLOT = 'fill="none" stroke="var(--soft)" stroke-width="1.6" stroke-dasharray="3 2.5"',
    mid = 'text-anchor="middle"',
    end = 'text-anchor="end"',
    sm = 'class="s" style="font-size:12px"';

  // a series read at hour h, straight lines between samples
  const at = (q, h) => {
      if (h <= q[0][0]) return q[0][1];
      for (let i = 1; i < q.length; i++) if (h <= q[i][0]) return q[i - 1][1] + ((q[i][1] - q[i - 1][1]) * (h - q[i - 1][0])) / (q[i][0] - q[i - 1][0]);
      return q[q.length - 1][1];
    },
    mean = (sp, c, h) => D.curves[sp].reduce((a, r) => a + at(r[c], h), 0) / D.curves[sp].length;

  function seg(id, list, get, set) {
    const e = $(id);
    e.innerHTML = list.map(([k, t]) => `<button type="button" class="fb-btn" data-k="${k}">${t}</button>`).join("");
    const mark = () => e.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.k === get()));
    e.querySelectorAll("button").forEach(
      (b) =>
        (b.onclick = () => {
          set(b.dataset.k);
          mark();
        })
    );
    mark();
  }
  const three = SP.map((k) => [k, `<i>${NAME[k]}</i>`]);

  // ---- movement. One clock drives everything that swims, and only what is on screen is drawn.
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches,
    live = {},
    seen = new Set();
  let still = calm,
    clock = 0,
    beat = null,
    prev = 0;
  const tick = (n) => {
      beat = null;
      if (still || !seen.size) return;
      if (n - prev > 30) {
        clock += Math.min(0.1, (n - prev) / 1000);
        prev = n;
        seen.forEach((id) => live[id]());
      }
      beat = requestAnimationFrame(tick);
    },
    wake = () => {
      if (!beat && !still) beat = requestAnimationFrame(tick);
    },
    watch = () => {
      if (!window.IntersectionObserver) return;
      const io = new IntersectionObserver((e) => {
        e.forEach((q) => seen[q.isIntersecting ? "add" : "delete"](q.target.id));
        wake();
      });
      Object.keys(live).forEach((id) => io.observe($(id)));
    },
    // run fn once, the first time a figure is well on screen
    first = (id, fn) => {
      if (!window.IntersectionObserver || calm) return;
      const io = new IntersectionObserver(
        (e) => {
          if (!e[0].isIntersecting) return;
          io.disconnect();
          fn();
        },
        { threshold: 0.35 }
      );
      io.observe($(id));
    },
    // count S[key] from 0 to 1 over some seconds, redrawing as it goes
    runs = {},
    sweep = (key, secs, draw, done) => {
      cancelAnimationFrame(runs[key]);
      if (calm) {
        S[key] = 1;
        draw();
        return done && done();
      }
      let a = null;
      const go = (n) => {
        if (a === null) a = n;
        S[key] = Math.min(1, (n - a) / 1000 / secs);
        draw();
        if (S[key] < 1) runs[key] = requestAnimationFrame(go);
        else if (done) done();
      };
      S[key] = 0;
      runs[key] = requestAnimationFrame(go);
    },
    ease = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : p * p * (3 - 2 * p)),
    // where swimmer i has drifted to: the jars were stirred, so nobody keeps a place
    drift = (i, a) => [Math.sin(clock * 0.9 + i * 2.4) * a + Math.sin(clock * 0.37 + i) * a, Math.cos(clock * 0.7 + i * 1.7) * a + Math.sin(clock * 0.51 + i * 3.1) * a],
    // a crowd of little rods as one path, so hundreds stay cheap
    swim = (pts, col, r, a = 3) => {
      let d = "";
      pts.forEach(([x, y, i]) => {
        const [p, q] = drift(i, a),
          an = i * 2.399 + Math.sin(clock * 0.6 + i) * 1.1,
          c = Math.cos(an) * r * 0.75,
          s = Math.sin(an) * r * 0.75;
        d += `M${f(x + p - c)} ${f(y + q - s)}L${f(x + p + c)} ${f(y + q + s)}`;
      });
      return `<path d="${d || "M0 0"}" fill="none" stroke="${col}" stroke-width="${r * 1.7}" stroke-linecap="round"/>`;
    },
    // specks of sugar
    specks = (pts, r = 3) => {
      let d = "";
      pts.forEach(([x, y, i]) => {
        const [p, q] = drift(i + 500, 2);
        d += `M${f(x + p - r / 2)} ${f(y + q)}h${r}`;
      });
      return `<path d="${d || "M0 0"}" fill="none" stroke="var(--ink)" stroke-width="${r}" opacity=".5"/>`;
    };

  // ---- the three jars
  // fixed places for the dots, scattered evenly: the same dot always turns up in the same spot
  const spots = Array.from({ length: 160 }, (_, i) => [(0.5 + (i + 1) * 0.7548776662) % 1, (0.5 + (i + 1) * 0.5698402909) % 1]);
  const jar = (x, y, w, h) =>
    `<path d="M${f(x + 5)} ${f(y)}V${f(y + h - 12)}Q${f(x + 5)} ${f(y + h)} ${f(x + 17)} ${f(y + h)}H${f(x + w - 17)}Q${f(x + w - 5)} ${f(y + h)} ${f(x + w - 5)} ${f(y + h - 12)}V${f(y)}" fill="none" stroke="var(--glass)" stroke-width="2.5"/>` +
    ln(x, y, x + w, y, 'stroke="var(--glass)" stroke-width="4" stroke-linecap="round"');
  const crowd = {};
  live.jars = () =>
    SP.forEach((k) => {
      const g = $("jars").querySelector(".m" + k),
        c = crowd[k];
      if (g) g.innerHTML = specks(c.sugar, c.R * 0.9) + swim(c.cells, COL[k], c.R);
    });
  draws.jars = () => {
    const w = W("jars"),
      s0 = w < 520,
      L = s0 ? 58 : 78,
      g = s0 ? 8 : 22,
      cw = (w - L - g * 2) / 3,
      jw = Math.min(cw, 190),
      jh = s0 ? 150 : 210,
      top = s0 ? 40 : 28,
      R = s0 ? 2.6 : 4,
      by = top + jh + 34,
      rh = 25;
    let s = "";
    SP.forEach((k, j) => {
      const x = L + j * (cw + g),
        jx = x + (cw - jw) / 2,
        c = mean(k, "cells", S.h),
        n = Math.round(c / 0.5),
        nm = NAME[k].split(" ");
      s += s0
        ? T(x + cw / 2, 12, nm[0], `${mid} style="font-weight:700;font-style:italic;font-size:12px"`) +
          T(x + cw / 2, 27, nm[1].length > 12 ? nm[1].slice(0, 7) + "…" : nm[1], `${mid} style="font-weight:700;font-style:italic;font-size:12px"`)
        : T(x + cw / 2, 14, NAME[k], `${mid} style="font-weight:700;font-style:italic;font-size:14px"`);
      s += `<path d="M${f(jx + 5)} ${f(top + 16)}V${f(top + jh - 12)}Q${f(jx + 5)} ${f(top + jh)} ${f(jx + 17)} ${f(top + jh)}H${f(jx + jw - 17)}Q${f(jx + jw - 5)} ${f(top + jh)} ${f(jx + jw - 5)} ${f(top + jh - 12)}V${f(top + 16)}z" fill="var(--fill)"/>`;
      s += `<g class="m${k}"></g>`;
      const pad = R * 2 + 5,
        place = ([a, b]) => [jx + 5 + pad + a * (jw - 10 - pad * 2), top + 16 + pad + b * (jh - 20 - pad * 2)],
        nf = Math.min(160, c / 0.5),
        up = mean(k, "cells", Math.min(48, S.h + 0.5)) >= c;
      crowd[k] = {
        R,
        // a new cell sets off from one that was already there; when the count falls they just go
        cells: Array.from({ length: Math.min(n, 160) }, (_, i) => {
          const [x, y] = place(spots[i]),
            [u, v] = place(spots[i >> 1]),
            e = up && i ? ease((nf - i + 0.5) / (2 + nf * 0.18)) : 1;
          return [u + (x - u) * e, v + (y - v) * e, i];
        }),
        sugar: Array.from({ length: Math.max(0, Math.round(mean(k, "fructose", S.h))) }, (_, i) => [...place([(spots[i][0] + 0.37) % 1, (spots[i][1] + 0.61) % 1]), i]),
      };
      s += jar(jx, top, jw, jh) + T(x + cw / 2, top + jh + 19, `${c < 0.95 ? Math.round(c * 100) + " million" : f(c / 10) + " billion"}`, `${mid} class="s" style="font-size:${s0 ? 12 : 13}px"`);
      LIQ.forEach((q, i) => {
        const v = Math.max(0, mean(k, q, S.h)),
          y = by + 14 + i * rh;
        s +=
          rc(x, y, cw - 26, 12, 'rx="3" fill="var(--fill)"') +
          rc(x, y, ((cw - 26) * v) / 62, 12, `rx="3" fill="${q === "fructose" ? "var(--ink)" : COL[k]}"`) +
          T(x + cw, y + 11, Math.round(v), `${end} style="font-size:12px;font-variant-numeric:tabular-nums"`);
      });
    });
    s += T(0, top + jh + 19, "cells/mL", 'class="s" style="font-size:12px"');
    LIQ.forEach((q, i) => (s += T(0, by + 25 + i * rh, CP[q], `style="font-size:${s0 ? 12 : 13}px"`)));
    put("jars", w, by + 14 + LIQ.length * rh + 2, s);
    live.jars();
  };
  function player() {
    $("jarP").innerHTML =
      '<button type="button" class="fb-btn go">Play</button><input type="range" min="0" max="48" step="0.5" value="48" aria-label="Hour"><span class="fb-hr" style="min-width:4.6em"></span>';
    const [b, r, l] = $("jarP").children;
    let t = null,
      used = false;
    const show = () => {
        r.value = S.h;
        l.textContent = `Hour ${Math.floor(S.h)}`;
        draws.jars();
      },
      stop = () => {
        cancelAnimationFrame(t);
        t = null;
        b.textContent = "Play";
      };
    r.oninput = () => {
      used = true;
      stop();
      S.h = +r.value;
      show();
    };
    b.onclick = () => {
      used = true;
      if (t) return stop();
      if (S.h >= 48) S.h = 0;
      b.textContent = "Pause";
      let last = performance.now();
      const go = (n) => {
        S.h = Math.min(48, S.h + ((n - last) / 1000) * 4.5);
        last = n;
        show();
        if (S.h >= 48) return stop();
        t = requestAnimationFrame(go);
      };
      t = requestAnimationFrame(go);
    };
    // it plays itself once, the first time it's on screen
    first("jars", () => used || b.click());
    show();
    const q = $("calm"),
      say = () => (q.textContent = still ? "Let them swim" : "Hold still");
    q.onclick = () => {
      still = !still;
      say();
      wake();
    };
    say();
  }

  // ---- who feeds whom
  // dots run along each line that's lit, more of them for more mM
  let flows = [];
  live.web = () => {
    const g = $("web").querySelector(".mv");
    if (!g) return;
    let d = "";
    flows.forEach(([p, c, q, mM]) => {
      const L = (Math.hypot(q[0] - p[0], q[1] - p[1]) + Math.hypot(c[0] - p[0], c[1] - p[1]) + Math.hypot(q[0] - c[0], q[1] - c[1])) / 2,
        gap = 640 / mM;
      for (let x = (clock * 42) % gap; x < L - 9; x += gap) {
        const u = x / L,
          a = (1 - u) * (1 - u),
          b = 2 * u * (1 - u);
        d += `M${f(a * p[0] + b * c[0] + u * u * q[0])} ${f(a * p[1] + b * c[1] + u * u * q[1])}h.1`;
      }
    });
    g.innerHTML = d ? `<path d="${d}" stroke="var(--card)" stroke-width="11" stroke-linecap="round"/><path d="${d}" stroke="${COL[S.web]}" stroke-width="7.5" stroke-linecap="round"/>` : "";
  };
  draws.web = () => {
    flows = [];
    const w = W("web"),
      s0 = w < 520,
      H = s0 ? 330 : 350,
      R = s0 ? 39 : 50,
      P = { RI: [R + 6, 150], FP: [w - R - 6, 150], BH: [w / 2, H - R - 8] },
      sug = [w / 2, 30],
      ends = D.ends[S.web];
    let s = "";
    const lit = (k) => k === S.web,
      arrow = (a, b, k, o = {}) => {
        // from a to b, stopping short of both, with an optional bow
        const dx = b[0] - a[0],
          dy = b[1] - a[1],
          L = Math.hypot(dx, dy),
          ux = dx / L,
          uy = dy / L,
          p = [a[0] + ux * (o.a || 0), a[1] + uy * (o.a || 0)],
          q = [b[0] - ux * (o.b || 0), b[1] - uy * (o.b || 0)],
          c = [(p[0] + q[0]) / 2 - uy * (o.bow || 0), (p[1] + q[1]) / 2 + ux * (o.bow || 0)],
          an = Math.atan2(q[1] - c[1], q[0] - c[0]),
          col = lit(k) ? COL[k] : "var(--soft)",
          op = lit(k) ? 1 : 0.38;
        if (lit(k) && o.c && Math.abs(ends[o.c][0]) > 0.5) flows.push([p, c, q, Math.abs(ends[o.c][0])]);
        s += `<path d="M${f(p[0])} ${f(p[1])}Q${f(c[0])} ${f(c[1])} ${f(q[0])} ${f(q[1])}" fill="none" stroke="${col}" stroke-width="${lit(k) ? 3 : 1.8}" opacity="${op}" ${o.dash ? 'stroke-dasharray="5 5"' : ""}/>`;
        s += `<path d="M0 0L-10 -5.5V5.5z" fill="${col}" opacity="${op}" transform="translate(${f(q[0] + Math.cos(an) * 3)} ${f(q[1] + Math.sin(an) * 3)}) rotate(${f((an * 180) / Math.PI)})"/>`;
      },
      pill = (x, y, t) => {
        const pw = t.length * 7.4 + 18;
        return rc(x - pw / 2, y - 13, pw, 26, 'rx="13" fill="var(--card)" stroke="var(--line)" stroke-width="1.5"') + T(x, y + 4.5, t, `${mid} style="font-weight:600"`);
      };
    const fo = [w / 2, s0 ? 160 : 165],
      ac = [w / 2, s0 ? 104 : 104],
      gasL = [s0 ? w * 0.17 : w * 0.24, H - 62];
    arrow(sug, P.RI, "RI", { a: 34, b: R + 6, c: "fructose" });
    arrow(sug, P.FP, "FP", { a: 34, b: R + 6, c: "fructose" });
    arrow([sug[0] - 24, sug[1] + 15], [P.BH[0] - R * 0.78, P.BH[1] - R * 0.72], "BH", { b: 5, bow: s0 ? 62 : 96, c: "fructose" });
    // acetate: made by B.h., used by the other two
    arrow([P.BH[0] + R * 0.78, P.BH[1] - R * 0.72], [ac[0] + 24, ac[1] + 14], "BH", { a: 3, b: 3, bow: s0 ? 44 : 64, c: "acetate" });
    arrow(ac, P.RI, "RI", { a: 38, b: R + 6, c: "acetate" });
    arrow(ac, P.FP, "FP", { a: 38, b: R + 6, c: "acetate" });
    // formate: made by the other two, used by B.h.
    arrow(P.RI, fo, "RI", { a: R + 4, b: 40, c: "formate" });
    arrow(P.FP, fo, "FP", { a: R + 4, b: 40, c: "formate" });
    arrow(fo, P.BH, "BH", { a: 16, b: R + 6, c: "formate" });
    // hydrogen: R.i. makes it, B.h. might use it
    arrow(P.RI, gasL, "RI", { a: R + 2, b: 18, c: "h2" });
    arrow(gasL, P.BH, "BH", { a: s0 ? 40 : 42, b: R + 6, dash: 1 });
    s += '<g class="mv" fill="none"></g>';
    s += pill(...sug, "Sugar") + pill(...ac, "Acetate") + pill(...fo, "Formate") + pill(...gasL, "Hydrogen");
    SP.forEach((k) => {
      const [x, y] = P[k],
        on = lit(k),
        nm = NAME[k].split(" ");
      s +=
        `<g data-k="${k}" style="cursor:pointer"><circle cx="${f(x)}" cy="${f(y)}" r="${R}" fill="${COL[k]}" opacity="${on ? 1 : 0.42}"/>` +
        T(x, y + 6, nm[0][0] + "." + nm[1][0] + ".", `${mid} style="font-weight:800;font-size:${s0 ? 17 : 21}px;font-style:italic;fill:#fff"`) +
        "</g>";
    });
    put("web", w, H, s);
    live.web();
    $("web")
      .querySelectorAll("[data-k]")
      .forEach((g) => (g.onclick = () => $("webP").querySelector(`[data-k="${g.dataset.k}"]`).click()));
    const took = [],
      gave = [];
    Object.keys(CP).forEach((c) => {
      const v = ends[c][0];
      if (Math.abs(v) < 0.5) return;
      (v < 0 ? took : gave).push([Math.abs(v), `${r1(Math.abs(v))} ${c === "fructose" ? "of 50 sugar" : c === "co2" ? "CO₂" : CP[c].toLowerCase()}`]);
    });
    const say = (q) =>
      q
        .sort((a, b) => b[0] - a[0])
        .map((x) => x[1])
        .join(", ")
        .replace(/, ([^,]*)$/, " and $1");
    $("webT").innerHTML =
      `${it(S.web)} alone, in mM over two days: took in ${say(took)}, and gave off ${say(gave)}. ` +
      {
        RI: "It gets through all its sugar. It's given acetate here, and the paper saw it use some only when there was as much acetate as sugar.",
        FP: "It needs acetate to grow, and it stops with half its sugar still there. Extra yeast extract got it further, so the authors think it runs short of something in there.",
        BH: "It's the one that eats formate, which the other two make. It could live on hydrogen as well, but the paper couldn't tell if it did, so that line is dashed.",
      }[S.web];
  };

  // ---- the authors' own model
  draws.bar = () => {
    const w = W("bar"),
      s0 = w < 520,
      l = s0 ? 112 : 190,
      mx = 3.7,
      rh = 30,
      X = (v) => l + 6 + (v / mx) * (w - l - 40),
      seen = ["FP", "RI_BH_ac", "FP_BH_ac"],
      H = 24 + D.theirs.length * rh + 34;
    let s = "";
    [0, 1, 2, 3].forEach((v) => (s += ln(X(v), 20, X(v), H - 24) + T(X(v), H - 8, v, `${mid} ${sm}`)));
    D.theirs.forEach(([k, a, b], i) => {
      const y = 34 + i * rh + (i > 2 ? 10 : 0),
        name = MIX[k] ? (s0 ? MIX[k].t.replace(", acetate added", " (ac.)") : MIX[k].t) : s0 ? NAME[k].replace("hydrogenotrophica", "hydrogen…") : NAME[k];
      if (i === 0) s += T(0, 12, "Alone", sm);
      if (i === 3) s += ln(0, y - 19, w, y - 19) ;
      s += T(0, y + 4, name, `style="font-size:${s0 ? 12 : 13}px${MIX[k] ? "" : ";font-style:italic"}"`);
      s += ln(X(a), y, X(b), y, 'stroke="var(--soft)" stroke-width="2" opacity=".5"');
      s += `<circle cx="${f(X(a) + (X(b) - X(a)) * ease(S.bar))}" cy="${f(y)}" r="5.5" fill="var(--card)" stroke="var(--acc)" stroke-width="2.2"/>` + `<circle cx="${f(X(a))}" cy="${f(y)}" r="6" fill="var(--warm)"/>`;
      if (seen.includes(k)) s += T(Math.max(X(a), X(b)) + 13, y + 4, s0 ? "taught" : "taught on this one", sm);
    });
    put("bar", w, H + 10, s);
    $("barK").innerHTML =
      '<span><i style="background:var(--warm);border-radius:50%"></i>taught on solos only</span><span><i style="border:2px solid var(--acc);border-radius:50%"></i>taught again with two pairs</span>';
  };

  // ---- one cell's choice, by its size
  const phi = (z) => {
      const t = 1 / (1 + 0.2316419 * Math.abs(z)),
        p = 1 - Math.exp((-z * z) / 2) * 0.3989422804 * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
      return z >= 0 ? p : 1 - p;
    },
    // growth against products as a group, for a cell whose line started at place p. The curves are in data.json
    grow = (p, m) => {
      const { from, step, grow } = D.dial,
        g = grow[p],
        i = Math.max(0, Math.min(g.length - 1, (m - from) / step)),
        j = Math.min(Math.floor(i), g.length - 2);
      return g[j] + (i - j) * (g[j + 1] - g[j]);
    },
    // the places this species' recorded cells started from
    places = (k) => (D.runs[k].starts || []).map((v) => D.dial.places.findIndex((q) => Math.abs(q - v) < 0.01)),
    split = (m) => (m > 1 ? phi((m - 1) / 0.2) - 0.5 : 0);
  draws.dial = () => {
    const w = Math.max(170, $("dial").parentElement.clientWidth - (innerWidth < 640 ? 92 : 186)),
      H = 210,
      l = 36,
      X = (m) => l + ((m - 0.5) / 1.1) * (w - l - 10),
      Y = (v) => 14 + (1 - v) * (H - 58),
      k = S.dial,
      m = S.size;
    let s = "";
    [0, 0.5, 1].forEach((v) => (s += ln(l, Y(v), w - 4, Y(v)) + T(l - 6, Y(v) + 4, v * 100 + "%", `${end} ${sm}`)));
    [0.5, 1, 1.5].forEach((v) => (s += T(X(v), H - 26, v === 1 ? "average" : v === 0.5 ? "half" : "1.5×", `${mid} ${sm}`)));
    s += T(X(1.05), H - 8, "size of the cell", `${mid} ${sm}`);
    const path = (fn) => {
      let d = "";
      for (let q = 0.5; q <= 1.6001; q += 0.01) d += (d ? "L" : "M") + f(X(q)) + " " + f(Y(fn(q)));
      return d;
    };
    const mine = places(k);
    D.dial.places.forEach((_, i) => mine.includes(i) || (s += `<path d="${path((q) => grow(i, q))}" fill="none" stroke="var(--soft)" stroke-width="1.4" opacity=".45"/>`));
    mine.forEach((i) => (s += `<path d="${path((q) => grow(i, q))}" fill="none" stroke="${COL[k]}" stroke-width="3"/>`));
    s += `<path d="${path(split)}" fill="none" stroke="var(--ink)" stroke-width="2" stroke-dasharray="6 4"/>`;
    s += ln(X(m), 8, X(m), Y(0), 'stroke="var(--soft)" stroke-dasharray="2 3"');
    mine.forEach((i) => (s += `<circle cx="${f(X(m))}" cy="${f(Y(grow(i, m)))}" r="7" fill="${COL[k]}" stroke="var(--card)" stroke-width="2"/>`));
    s += `<circle cx="${f(X(m))}" cy="${f(Y(split(m)))}" r="5.5" fill="var(--ink)" stroke="var(--card)" stroke-width="2"/>`;
    put("dial", w, H, s);
    // the cell itself, a rod with its area set by its size
    const cw = innerWidth < 640 ? 84 : 170,
      u = (cw / 170) * Math.sqrt(m),
      a = 46 * u,
      b = 25 * u;
    put(
      "cell",
      cw,
      150,
      rc(cw / 2 - a, 75 - b, a * 2, b * 2, `rx="${f(b)}" fill="${COL[k]}"`) +
        (split(m) > 0.02 ? ln(cw / 2, 75 - b, cw / 2, 75 + b, `stroke="var(--card)" stroke-width="${f(1 + split(m) * 6)}" stroke-dasharray="4 3"`) : "")
    );
    const g = mine.map((i) => `<b>${Math.round(grow(i, m) * 100)}%</b>`).join(" or "),
      p = Math.round(split(m) * 100);
    $("dialT").innerHTML =
      "Each curve is a line of cells that started in a different place, and shows how much of its top growth a cell goes for. The lower it sits, the more goes to products. The dashed curve is the chance of splitting in the next 15 minutes. " +
      (mine.length
        ? `The colored ones are where ${it(k)}'s cells started in the run I recorded, the one before the missing nutrient went in. At this size they go for ${g}, with `
        : `My recording of ${it(k)} isn't in yet, so I can't show which ones it used. At this size a cell has `) +
      `${p ? `a <b>${p}%</b> chance` : "<b>no</b> chance"} of splitting.`;
  };

  // ---- the solo cultures, measured and run
  const HEAD = { ...CP, cells: "Cells" };
  let hov = null;
  function solo() {
    const k = S.solo,
      run = D.runs[k];
    $("solo").innerHTML = [...LIQ, "cells"].map((c) => `<div><h4>${HEAD[c]}<span data-v="${c}"></span></h4><svg data-c="${c}" role="img" aria-label="${HEAD[c]} in ${NAME[k]}'s solo cultures over 48 hours"></svg></div>`).join("");
    const paint = () =>
      $("solo")
        .querySelectorAll("svg")
        .forEach((e) => {
          const c = e.dataset.c,
            w = Math.max(120, e.parentElement.clientWidth),
            H = 128,
            l = 24,
            reps = D.curves[k],
            two = !run.curve && run.rows ? points(k, c) : [];
          let top = c === "cells" ? Math.max(...reps.flatMap((r) => r.cells.map((q) => q[1])), ...two.map((q) => q[1]), ...(run.curve ? run.curve.cells.map((q) => q[1]) : [])) * 1.08 : 70;
          if (run.curve && c !== "cells") top = Math.max(top, ...run.curve[c].map((q) => q[1]));
          const X = (h) => l + (h / 48) * (w - l - 8),
            Y = (v) => 8 + (1 - v / top) * (H - 32),
            step = c === "cells" ? (top > 60 ? 40 : top > 20 ? 20 : 5) : 25;
          let s = "";
          for (let v = 0; v <= top; v += step) s += ln(l, Y(v), w, Y(v)) + T(l - 5, Y(v) + 4, c === "cells" ? v / 10 : v, `${end} class="s" style="font-size:11px"`);
          [0, 24, 48].forEach((h) => (s += T(X(h), H - 6, h === 48 && w > 150 ? "48 h" : h, `text-anchor="${h === 48 ? "end" : "middle"}" class="s" style="font-size:11px"`)));
          const line = (q) => q.map((p, i) => (i ? "L" : "M") + f(X(Math.min(48, p[0]))) + " " + f(Y(p[1]))).join("");
          reps.forEach((r) => {
            s += `<path d="${line(r[c])}" fill="none" stroke="${COL[k]}" stroke-width="1.4" opacity=".6"/>`;
            r[c].forEach((p) => (s += `<circle cx="${f(X(Math.min(48, p[0])))}" cy="${f(Y(p[1]))}" r="2.3" fill="${COL[k]}"/>`));
          });
          if (run.curve) s += `<path d="${line(run.curve[c])}" fill="none" stroke="var(--ink)" stroke-width="2.4"/>`;
          two.forEach((p) => (s += dia(X(p[0]), Y(p[1]), 6, RUN)));
          if (hov !== null) s += ln(X(hov), 6, X(hov), H - 24, 'stroke="var(--ink)" stroke-width="1"');
          put(e, w, H, s);
          const h = hov === null ? 48 : hov,
            v = mean(k, c, h);
          e.parentElement.querySelector("[data-v]").textContent = (c === "cells" ? (v < 0.95 ? Math.round(v * 100) + "M" : f(v / 10) + "B") : r1(v)) + (hov === null ? "" : ` at ${Math.round(h)} h`);
          e.onpointermove = (ev) => {
            const b = e.getBoundingClientRect();
            hov = Math.max(0, Math.min(48, ((((ev.clientX - b.left) / b.width) * w - l) / (w - l - 8)) * 48));
            paint();
          };
          e.onpointerdown = e.onpointermove;
          e.onpointerleave = () => {
            hov = null;
            paint();
          };
        });
    draws.solo = paint;
    paint();
    $("soloK").innerHTML =
      `<span><i style="background:${COL[k]};border-radius:50%"></i>measured, one line for each repeat</span>` +
      (run.curve
        ? '<span><i style="background:var(--ink);height:3px;width:18px;vertical-align:4px"></i>my run</span>'
        : run.rows
          ? '<span><i style="background:var(--ink);transform:rotate(45deg) scale(.8)"></i>my run, provisional</span>'
          : '<span><i style="border:2px dashed var(--soft);transform:rotate(45deg) scale(.8)"></i>no run to show yet</span>');
    $("soloT").innerHTML =
      "Acids and sugar in mM, cells in billions per milliliter. " +
      (run.curve
        ? (k === "FP" ? "Its cells are drawn the way the counter reads them, about four to a count. " : "") + "Slide across a chart to read the measured average at any hour."
        : run.rows
          ? "I only have two points of the run so far for each chart, where it was nearly done changing and where it ended. The full curve goes here once its hourly record is in."
          : run.state === "running"
            ? `The run of ${it(k)} is still going.`
            : `The run of ${it(k)} has to be redone, so there's nothing to compare yet.`);
  }
  // without the hourly record, a run still has two known points: nine tenths done, and the end
  const points = (k, c) => {
    const r = D.runs[k].rows,
      s = D.runs[k].starts || {};
    if (c === "cells")
      return [
        [r.stops, r.peak * 0.95],
        [48, r.final],
      ];
    if (r[c] === undefined || r["t90_" + c] === undefined) return [];
    return [
      [r["t90_" + c], Math.max(0, s[c] + r[c] * 0.9)],
      [48, Math.max(0, s[c] + r[c])],
    ];
  };

  // ---- how far each check lands from its range
  const ROWS = [
      ["What it used and made, in mM", "mM", ["fructose", "acetate", "butyrate", "formate", "lactate", "h2", "co2"]],
      ["When it was nine tenths done, in hours", "h", ["t90_fructose", "t90_acetate", "t90_butyrate", "t90_formate", "t90_lactate"]],
      ["Cells, and the bookkeeping", "", ["peak", "final", "stops", "recovery", "acid"]],
    ],
    LAB = { peak: "Most cells, billions", final: "Cells at 48 h, billions", stops: "Stops growing, hour", recovery: "Carbon accounted for", acid: "Acid given off" },
    UNIT = { peak: " ", final: " ", stops: "h", recovery: "%", acid: "mM" };
  draws.miss = () => {
    const k = S.solo,
      run = D.runs[k],
      rows = D.rows[k],
      w = W("miss"),
      s0 = w < 520,
      l = s0 ? 122 : 176,
      off = (id) => (run.rows && run.rows[id] !== undefined ? (run.rows[id] - rows[id][0]) / rows[id][1] : null),
      ids = ROWS.flatMap((g) => g[2]).filter((i) => rows[i]),
      far = Math.max(4, ...ids.map((i) => Math.abs(off(i) || 0))) * 1.06,
      X = (v) => l + 8 + ((v + far) / (2 * far)) * (w - l - 18),
      num = (id, v) => {
        const c = CP[id];
        if (c) return `${v < -0.05 ? "used" : "made"} ${r1(Math.abs(v))}`;
        return `${id === "peak" || id === "final" ? f(v / 10) : r1(v)}${id === "recovery" ? "%" : ""}`;
      };
    let y = 6,
      s = "";
    ROWS.forEach(([t, , q]) => {
      q = q.filter((i) => rows[i]);
      if (!q.length) return;
      s += T(0, y + 14, t, `style="font-weight:700"`);
      y += 24;
      q.forEach((id) => {
        const o = off(id),
          [m] = rows[id],
          lab = CP[id] || LAB[id] || CP[id.slice(4)],
          u = UNIT[id] || (id.startsWith("t90") ? "h" : "mM");
        s += ln(0, y, w, y);
        s += rc(X(-1), y + 5, X(1) - X(-1), 32, 'rx="4" fill="var(--warm)" opacity=".24"');
        s += T(0, y + 17, lab, `style="font-size:13px"`);
        const mt = num(id, m);
        s += T(0, y + 33, o === null ? `measured ${mt} ${u === "%" ? "" : u}` : `${num(id, run.rows[id])}, real ${CP[id] && Math.sign(m) === Math.sign(run.rows[id]) ? mt.replace(/^\w+ /, "") : mt}`, sm);
        if (o === null) s += dia(X(0), y + 21, 6, SLOT);
        else {
          const at = X(0) + (X(o) - X(0)) * ease(S.miss);
          s += ln(X(0), y + 21, at, y + 21, 'stroke="var(--acc)" stroke-width="2" opacity=".5"');
          s += `<circle cx="${f(at)}" cy="${y + 21}" r="5.5" fill="${Math.abs(o) <= 1 ? "var(--acc)" : "var(--card)"}" stroke="var(--acc)" stroke-width="2.4"/>`;
        }
        y += 42;
      });
      y += 12;
    });
    put("miss", w, y, s);
    const n = ids.length,
      hit = ids.filter((i) => off(i) !== null && Math.abs(off(i)) <= 1).length;
    $("missH").innerHTML = `How far off ${it(k)}'s run is`;
    $("missN").innerHTML = run.rows
      ? `<b>${hit} of ${n}</b> land in the measured range.`
      : `<b>No score yet.</b> ${run.state === "running" ? "The run is still going" : "It needs a rerun"}. These are the ${n} checks it'll face.`;
    const got = (id) => num(id, run.rows[id]),
      real = (id) => num(id, rows[id][0]),
      times = (id) => r1(run.rows[id] / rows[id][0]);
    $("missT").innerHTML =
      "The shaded strip is the measured range, drawn the same width for every check so they can be compared. A filled dot lands. " +
      (!run.rows
        ? ""
        : {
            RI: `The timing is right and so are most of the totals. It ${got("butyrate")} mM of butyrate where the real one ${real("butyrate")}, and ${got("acetate")} of acetate where the real one ${real("acetate")}. Those two go together, because it builds butyrate partly out of acetate. So how it takes in acetate is the thing to work on.`,
            FP: `The sugar now stops where the real one stops, because the model has something in the medium that runs out. That was the piece it was missing: the authors ruled out extra butyrate, oxygen, an oxidizer, more acid and half the sugar, and only twice the yeast extract left less sugar behind. What's left is the same pair as ${it("RI")}: it takes in ${r1(Math.abs(run.rows.acetate))} mM of acetate where the real one takes ${r1(Math.abs(rows.acetate[0]))}, and makes ${r1(run.rows.butyrate)} of butyrate against ${r1(rows.butyrate[0])}. It also still grows ${times("peak")} times the cells.`,
            BH: `The same nutrient stops it here, and its sugar, formate, hydrogen and gas now land. For this species the paper tested nothing of the kind, so that is my reading of it rather than theirs. What's left is the acetate: it makes ${r1(run.rows.acetate)} mM against the real one's ${r1(rows.acetate[0])}, which is also why its carbon adds up to ${r1(run.rows.recovery)}% where the paper accounts for ${r1(rows.recovery[0])}%. And it still does everything within a day, where the real one is still changing at two.`,
          }[k]) +
      (k === "FP" ? " Its two cell counts are in a rougher unit. The counter seems to read about four of its cells as one, somewhere between three and six, so I've multiplied by four." : "");
  };

  // ---- the mixes
  draws.mix = () => {
    const k = S.mix,
      M = MIX[k],
      e = D.ends[k],
      run = D.runs[k],
      w = W("mix"),
      s0 = w < 520,
      l = s0 ? 66 : 84,
      rr = s0 ? 60 : 92,
      X = (v) => l + ((v + 55) / 190) * (w - l - rr),
      rh = 48,
      H = 26 + 7 * rh + 26;
    let s = T(w, 13, s0 ? "my run" : "my run (mM)", `${end} ${sm}`) + T(X(0) - 6, 13, "used", `${end} ${sm}`) + T(X(0) + 6, 13, "made", sm);
    [-50, 50, 100].forEach((v) => (s += ln(X(v), 22, X(v), H - 22) + T(X(v), H - 6, Math.abs(v), `${mid} ${sm}`)));
    s += ln(X(0), 18, X(0), H - 22, 'stroke="var(--soft)" stroke-width="1.5"') + T(X(0), H - 6, "0", `${mid} ${sm}`);
    Object.keys(CP).forEach((c, i) => {
      const y = 26 + i * rh + rh / 2,
        [m, sd, win] = e[c],
        now = m * ease((S.join - 0.35) / 0.65),
        lo = X(Math.max(c === "h2" || c === "co2" ? 0 : -99, m - (sd === null ? 0 : win))),
        hi = X(m + (sd === null ? 0 : win));
      s += ln(0, y - rh / 2, w, y - rh / 2);
      s += T(0, y + 4, CP[c]);
      if (sd !== null) s += rc(lo, y - 13, Math.max(4, hi - lo), 26, 'rx="4" fill="var(--warm)" opacity=".26"');
      s += rc(X(now) - 1.75, y - 15, 3.5, 30, 'rx="1.5" fill="var(--ink)"');
      M.m.forEach((q, j) => {
        const v = D.ends[q][c][0];
        s += `<circle cx="${f(X(v))}" cy="${f(y + (M.m.length === 3 ? (j - 1) * 10 : (j - 0.5) * 12))}" r="4.6" fill="${COL[q]}" stroke="var(--card)" stroke-width="1.5"/>`;
      });
      if (run.rows && run.rows[c] !== undefined) {
        s += dia(X(run.rows[c]), y, 7, RUN) + T(w, y + 4, r1(run.rows[c]), end);
      } else s += dia(w - (s0 ? 18 : 34), y, 7, SLOT);
    });
    put("mix", w, H, s);
    $("mixK").innerHTML =
      '<span><i style="background:var(--ink);width:4px;height:14px"></i>measured in the mix</span>' +
      (M.once ? "" : '<span><i style="background:color-mix(in srgb,var(--warm) 26%,transparent);width:20px"></i>range that counts as a hit</span>') +
      M.m.map((q) => `<span><i style="background:${COL[q]};border-radius:50%"></i><em class="n">${NAME[q]}</em> alone</span>`).join("") +
      (run.rows ? '<span><i style="background:var(--ink);transform:rotate(45deg) scale(.8)"></i>my run</span>' : '<span><i style="border:2px dashed var(--soft);transform:rotate(45deg) scale(.8)"></i>not run yet</span>');
    const a = (q, c) => r1(Math.abs(D.ends[q][c][0])),
      v = (c) => r1(Math.abs(e[c][0]));
    $("mixT").innerHTML =
      {
        RI_FP: `Close to ${it("RI")} alone, except for the hydrogen, ${v("h2")} against ${a("RI", "h2")}.`,
        RI_BH_ac: `Alone, ${it("RI")} leaves ${a("RI", "formate")} mM of formate behind. Here there's none, because ${it("BH")} eats it.`,
        RI_BH: `No acetate added this time, and the pair ends up with ${v("acetate")} mM of its own. It makes about half the butyrate ${it("RI")} makes alone with acetate to help.`,
        FP_BH_ac: `Alone, one used ${a("FP", "fructose")} mM of sugar and the other ${a("BH", "fructose")}, out of 50. Together they use ${v("fructose")}. The two gas ranges are so wide that almost anything would land, so they won't count for much.`,
        FP_BH: `This one was only grown once, so it has no range and doesn't count as a check. The sugar goes here too.`,
        TRI: `All three together, on nothing but sugar. They leave ${v("acetate")} mM of acetate, where ${it("RI")} and ${it("FP")} alone were using it up.`,
      }[k] + ` The solos aren't quite like for like. ${it("RI")} and ${it("FP")} were given acetate when they grew alone, and ${it("BH")} was given formate.`;
  };

  // ---- put them in one jar. Only the start and the end were measured.
  let pool = [];
  live.pour = () => {
    const g = $("pour").querySelector(".mv");
    if (g) g.innerHTML = pool.map((q) => (q.sugar ? specks(q.pts, q.r) : swim(q.pts, q.col, q.r, 2.4))).join("");
  };
  draws.pour = () => {
    const w = W("pour"),
      s0 = w < 520,
      M = MIX[S.mix].m,
      n = M.length,
      g = s0 ? 8 : 18,
      gap = s0 ? 26 : 56,
      jw = s0 ? Math.min(62, (w - gap - 92 - g * n) / n) : 104,
      big = s0 ? 92 : 190,
      x0 = (w - (n * jw + (n - 1) * g + gap + big)) / 2,
      top = 44,
      h = s0 ? 96 : 118,
      H = s0 ? 128 : 156,
      base = top + H,
      xb = x0 + n * jw + (n - 1) * g + gap,
      R = s0 ? 3 : 4,
      left = (k) => Math.max(0, 50 + D.ends[k].fructose[0]),
      inJar = (x, y, jw, jh, [a, b]) => [x + 14 + a * (jw - 28), y + 18 + b * (jh - 34)],
      fly = S.join / 0.35,
      ate = ease((S.join - 0.35) / 0.65),
      now = 50 - (50 - left(S.mix)) * ate,
      sugar = (x, y, jw, jh, mM) => ({ sugar: 1, r: s0 ? 3 : 3.6, pts: Array.from({ length: Math.round(mM / 2) }, (_, i) => [...inJar(x, y, jw, jh, spots[i + 60]), i]) });
    pool = [];
    let s = "";
    M.forEach((k, j) => {
      const x = x0 + j * (jw + g),
        y = base - h,
        pts = Array.from({ length: 12 }, (_, i) => [...inJar(x, y, jw, h, spots[i * 3 + j]), i + j * 20]);
      s += rc(x + 5, y + 12, jw - 10, h - 13, 'rx="8" fill="var(--fill)"') + jar(x, y, jw, h);
      s += T(x + jw / 2, y - 10, NAME[k].split(" ").map((q) => q[0]).join(".") + ".", `${mid} style="font-weight:700;font-style:italic"`) + T(x + jw / 2, base + 19, r1(left(k)), `${mid} style="font-weight:700"`);
      pool.push(sugar(x, y, jw, h, left(k)), { col: COL[k], r: R, pts });
      // a copy of each goes up, over the rim and into the new jar
      pool.push({
        col: COL[k],
        r: R,
        pts: pts.flatMap(([a, b, i], z) => {
          const e = ease(fly * 1.5 - (z / 12) * 0.5),
            [c, d] = inJar(xb, base - H, big, H, spots[z * n + j]);
          if (!e) return [];
          const mx = (a + c) / 2,
            u = 1 - e;
          return [[u * u * a + 2 * u * e * mx + e * e * c, u * u * b + 2 * u * e * (top - 90) + e * e * d, i + 60]];
        }),
      });
    });
    s += rc(xb + 5, top + 12, big - 10, H - 13, 'rx="8" fill="var(--fill)"') + jar(xb, top, big, H);
    s += T(xb + big / 2, top - 10, "together", `${mid} style="font-weight:700"`) + T(xb + big / 2, base + 19, r1(now), `${mid} style="font-weight:700"`);
    s += T(xb - gap / 2, base - h / 2 + 5, "→", `${mid} class="s" style="font-size:20px"`);
    s += T(w / 2, base + 38, `mM of sugar left${S.join < 1 ? "" : " after two days"}, out of 50`, `${mid} ${sm}`);
    pool.push(sugar(xb, top, big, H, now));
    put("pour", w, base + 44, s + '<g class="mv"></g>');
    live.pour();
  };
  const together = () =>
    sweep("join", 5, () => {
      draws.pour();
      draws.mix();
    });

  // ---- one cell, its daughters and theirs
  // Plays a recording: every cell's parent, when it was born, and its size and growth at each step.
  // A saved run can bring its own; until then the splitting rule makes one up here, new each time.
  const FAM = {},
    turn = {};
  function family(k) {
    const saved = D.runs[k].families;
    if (saved && saved.length) {
      turn[k] = ((turn[k] === undefined ? -1 : turn[k]) + 1) % saved.length;
      return tree({ ...saved[turn[k]], cells: saved[turn[k]].cells.map((c) => ({ ...c })), real: 1 });
    }
    const w = D.dial.made,
      cells = [{ p: -1, t: 0, m: [0.7], g: [grow(w, 0.7)], slot: 0 }],
      dt = D.dial.hours;
    let on = [0],
      t = 0;
    while (on.length < 64 && t < 80) {
      t++;
      on = on.flatMap((i) => {
        const c = cells[i],
          q = c.m[c.m.length - 1];
        if (Math.random() < split(q))
          return [0, 1].map((side) => {
            cells.push({ p: i, t, m: [q / 2], g: [grow(w, q / 2)], slot: side ? cells.reduce((a, z) => Math.max(a, z.slot), 0) + 1 : c.slot });
            return cells.length - 1;
          });
        const big = q * Math.exp(D.dial.top[k] * dt * grow(w, q));
        c.m.push(big);
        c.g.push(grow(w, big));
        return [i];
      });
    }
    return tree({ dt, cells, end: t + 1.5 });
  }
  // rows for the family tree: each last cell gets one, each parent sits between its daughters
  function tree(F) {
    const kids = F.cells.map(() => []);
    F.cells.forEach((c, i) => c.p >= 0 && kids[c.p].push(i));
    // a recording needn't say where to draw anyone: one daughter keeps its parent's place, the other gets a new one
    let free = 0;
    F.cells.forEach((c, i) => {
      if (c.slot === undefined) c.slot = c.p >= 0 && kids[c.p][0] === i ? F.cells[c.p].slot : free++;
    });
    F.end = F.end || Math.max(...F.cells.map((c) => c.t + c.m.length - 1));
    let row = 0;
    const walk = (i) => {
      const c = F.cells[i];
      c.kids = kids[i];
      if (!c.kids.length) c.y = row++;
      else c.y = c.kids.map(walk).reduce((a, b) => a + b, 0) / c.kids.length;
      return c.y;
    };
    F.cells.forEach((c, i) => c.p < 0 && walk(i));
    F.rows = row;
    return F;
  }
  S.famT = 1;
  const born = (c, now) => ease((now - c.t) / 1.5),
    size = (c, now) => {
      const x = Math.min(c.m.length - 1, now - c.t),
        i = Math.floor(x),
        j = Math.min(i + 1, c.m.length - 1);
      return [c.m[i] + (c.m[j] - c.m[i]) * (x - i), c.g[i]];
    },
    alive = (F, now) => F.cells.filter((c) => c.t <= now && (!c.kids.length || F.cells[c.kids[0]].t > now));
  let nest = null;
  live.fam = () => {
    const F = FAM[S.fam],
      g = $("fam").querySelector(".mv");
    if (!F || !g) return;
    const { x, y, w, h, u } = nest,
      now = S.famT * F.end,
      home = (q) => [x + 24 + spots[q % 160][0] * (w - 48), y + 24 + spots[q % 160][1] * (h - 48)],
      col = COL[S.fam];
    let s = "",
      food = "",
      out = "";
    alive(F, now).forEach((c) => {
      const [m, gr] = size(c, now),
        a = c.p < 0 ? [x + w / 2, y + h / 2] : home(F.cells[c.p].slot),
        b = home(c.slot),
        e = c.p < 0 ? ease(now / 8) : born(c, now),
        [p, q] = drift(c.slot, 5),
        cx = a[0] + (b[0] - a[0]) * e + p,
        cy = a[1] + (b[1] - a[1]) * e + q,
        an = c.slot * 137.5 + Math.sin(clock * 0.5 + c.slot) * 40,
        L = u * (1 + 1.5 * m);
      s += `<g transform="translate(${f(cx)} ${f(cy)}) rotate(${f(an)})">` + rc(-L / 2, -u / 2, L, u, `rx="${f(u / 2)}" fill="var(--card)"`) + rc(-L / 2, -u / 2, L, u, `rx="${f(u / 2)}" fill="${col}" fill-opacity="${(0.12 + 0.88 * gr).toFixed(2)}" stroke="${col}" stroke-width="1.6"`) + (split(m) > 0.02 ? ln(0, -u / 2, 0, u / 2, `stroke="var(--card)" stroke-width="${f(1 + split(m) * 3)}"`) : "") + "</g>";
      // sugar in, and products out more often the more it holds back from growing
      const v = clock * 0.8 + c.slot * 0.37,
        n = Math.floor(v),
        z = v - n,
        th = (n * 2.4 + c.slot * 1.3) % 6.283,
        far = u * 3.4;
      food += `M${f(cx + Math.cos(th) * far * (1 - z) - 1.5)} ${f(cy + Math.sin(th) * far * (1 - z))}h3`;
      if ((n * 0.618 + c.slot * 0.271) % 1 > gr) out += `M${f(cx - Math.cos(th) * far * z)} ${f(cy - Math.sin(th) * far * z)}h.1`;
    });
    g.innerHTML = `<path d="${food || "M0 0"}" stroke="var(--ink)" stroke-width="3" opacity=".55"/><path d="${out || "M0 0"}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><path d="${out || "M0 0"}" stroke="var(--fill)" stroke-width="2.2" stroke-linecap="round"/>${s}`;
  };
  draws.fam = () => {
    const F = (FAM[S.fam] = FAM[S.fam] || family(S.fam)),
      w = W("fam"),
      s0 = w < 620,
      cw = s0 ? w : w * 0.46,
      ch = s0 ? 236 : 300,
      tx = s0 ? 6 : cw + 34,
      ty = s0 ? ch + 34 : 16,
      tw = w - tx - 8,
      th = s0 ? 210 : ch - 40,
      now = S.famT * F.end,
      X = (t) => tx + (t / F.end) * tw,
      Y = (r) => ty + ((r + 0.5) / F.rows) * th,
      k = Math.min(3.4, (th / F.rows) * 0.75),
      col = COL[S.fam];
    nest = { x: 0, y: 0, w: cw, h: ch, u: s0 ? 9 : 11 };
    let s = rc(1, 1, cw - 2, ch - 2, 'rx="14" fill="var(--fill)" stroke="var(--glass)" stroke-width="2"') + '<g class="mv" fill="none"></g>',
      d = "",
      j = "";
    F.cells.forEach((c) => {
      if (c.t > now) return;
      const last = c.kids.length ? F.cells[c.kids[0]].t : F.end,
        e = Math.min(last, now),
        a = Math.max(0.5, c.m[0] * k),
        b = Math.max(0.5, size(c, e)[0] * k),
        y = Y(c.y);
      d += `M${f(X(c.t))} ${(y - a / 2).toFixed(2)}L${f(X(e))} ${(y - b / 2).toFixed(2)}V${(y + b / 2).toFixed(2)}L${f(X(c.t))} ${(y + a / 2).toFixed(2)}z`;
      if (c.kids.length && last <= now) j += `M${f(X(last))} ${f(Y(F.cells[c.kids[0]].y))}V${f(Y(F.cells[c.kids[c.kids.length - 1]].y))}`;
    });
    s += `<path d="${d}" fill="${col}"/><path d="${j || "M0 0"}" fill="none" stroke="${col}" stroke-width="1.4"/>`;
    const hrs = F.end * F.dt,
      by = hrs > 24 ? 12 : 2;
    s += ln(tx, ty + th + 6, tx + tw, ty + th + 6);
    for (let q = 0; q <= hrs; q += by) s += T(X(q / F.dt), ty + th + 22, q ? q : "0 h", `${mid} ${sm}`);
    if (now < F.end) s += ln(X(now), ty, X(now), ty + th + 6, 'stroke="var(--soft)" stroke-dasharray="2 3"');
    put("fam", w, Math.max(ch + 4, ty + th + 28), s);
    live.fam();
    const n = alive(F, now).length;
    $("famN").textContent = `Hour ${f(now * F.dt)}, ${n} ${n === 1 ? "cell" : "cells"}`;
    $("famR").value = S.famT;
    $("famK").innerHTML = `<span><i style="background:${col};border-radius:6px;width:22px"></i>growing</span><span><i style="border:2px solid ${col};border-radius:6px;width:22px"></i>making products</span><span><i style="background:var(--ink);opacity:.6;width:6px;height:6px"></i>sugar in</span><span><i style="border:2px solid ${col};border-radius:50%;width:8px;height:8px"></i>products out</span>`;
    $("famT").innerHTML = F.real
      ? `These are cells from my model, recorded in a smaller copy of the ${it(S.fam)} run, from the version before the missing nutrient went in, where each one stands for about ${D.runs[S.fam].each > 2e9 ? Math.round(D.runs[S.fam].each / 1e9) + " billion" : Math.round(D.runs[S.fam].each / 1e8) * 100 + " million"} real ones. This line started at ${Math.round(F.start * 100)}% and kept it. The jars were stirred, so where a cell sits means nothing. The tree ${s0 ? "underneath" : "on the right"} is who came from whom, and a line gets thicker as that cell grows.`
      : `This one is an illustration, because my recording of ${it(S.fam)} isn't in yet. It's the size rule from above and nothing else, so the sugar never runs out. I set the pace so the crowd doubles about as fast as ${it(S.fam)} did at its quickest in the paper. The jars were stirred, so where a cell sits means nothing. The tree ${s0 ? "underneath" : "on the right"} is who came from whom, and a line gets thicker as that cell grows.`;
  };
  function nursery() {
    const [b, r, , again] = $("famP").children;
    const done = () => (b.textContent = "Play"),
      play = () => {
        b.textContent = "Pause";
        sweep("famT", 13, draws.fam, done);
      },
      stop = () => {
        cancelAnimationFrame(runs.famT);
        done();
      };
    b.onclick = () => (b.textContent === "Pause" ? stop() : play());
    r.oninput = () => {
      stop();
      S.famT = +r.value;
      draws.fam();
    };
    again.onclick = () => {
      delete FAM[S.fam];
      play();
    };
    seg("famS", three, () => S.fam, (k) => {
      S.fam = k;
      play();
    });
    first("fam", play);
  }

  // ---- six jars, two endings
  let six = [];
  live.won = () => {
    const g = $("won").querySelector(".mv");
    if (g) g.innerHTML = six.map((q) => swim(q.pts, q.col, q.r, 2.2)).join("");
  };
  draws.won = () => {
    six = [];
    const w = W("won"),
      s0 = w < 520,
      n = 6,
      g = s0 ? 6 : 14,
      cut = s0 ? 14 : 34,
      jw = Math.min(110, (w - g * 4 - cut) / n),
      tot = jw * n + g * 4 + cut,
      x0 = (w - tot) / 2,
      jh = s0 ? 92 : 128,
      y0 = 44;
    let s = "";
    const X = (i) => x0 + i * jw + (i > 1 ? (i - 1) * g + cut : i * g);
    [0, 1, 2, 3, 4, 5].forEach((i) => {
      const x = X(i),
        k = i < 2 ? "RI" : "FP";
      s += rc(x + 5, y0 + 12, jw - 10, jh - 13, 'rx="8" fill="var(--fill)"');
      const m = s0 ? 20 : 34,
        R = s0 ? 3 : 4.4;
      const pad = R * 2 + 3,
        pts = Array.from({ length: m }, (_, j) => [x + 6 + pad + spots[j][0] * (jw - 12 - pad * 2), y0 + 14 + pad + spots[j][1] * (jh - 18 - pad * 2), j + i * 40]);
      six.push({ r: R * 0.9, col: COL.BH, pts: pts.filter((_, j) => j % 5 < 3) }, { r: R * 0.9, col: COL[k], pts: pts.filter((_, j) => j % 5 > 2) });
      s += jar(x, y0, jw, jh);
    });
    const c1 = (X(0) + X(1) + jw) / 2,
      c2 = (X(2) + X(5) + jw) / 2;
    s += T(c1, 14, s0 ? "with R.i." : "with R. intestinalis", `${mid} style="font-weight:700;font-style:italic"`) + T(c1, 31, "2 of 6", `${mid} ${sm}`);
    s += T(c2, 14, "with F. prausnitzii", `${mid} style="font-weight:700;font-style:italic"`) + T(c2, 31, "4 of 6", `${mid} ${sm}`);
    const y = y0 + jh + 34;
    s += T(c1, y, "37.5", `${mid} style="font-size:24px;font-weight:800"`) + T(c2, y, "23.5", `${mid} style="font-size:24px;font-weight:800"`);
    s += T(c1, y + 18, "mM butyrate", `${mid} ${sm}`) + T(c2, y + 18, "mM butyrate", `${mid} ${sm}`);
    put("won", w, y + 26, s + '<g class="mv"></g>');
    live.won();
  };

  // ---- what's in, what isn't
  const tally = (k) => {
    const r = D.runs[k].rows,
      q = Object.entries(D.rows[k] || {});
    return [r ? q.filter(([i, [m, w]]) => r[i] !== undefined && Math.abs(r[i] - m) <= w).length : 0, q.length];
  };
  function board() {
    const R = D.runs,
      dots = (m) => m.map((q) => `<i class="d" style="background:${COL[q]}"></i>`).join(""),
      list = [...SP.map((k) => [k, [k], `<i class="n"><span class="lg">${NAME[k]}</span><span class="st">${NAME[k].split(" ").map((q) => q[0]).join(".")}.</span></i> alone`]), ...Object.entries(MIX).map(([k, m]) => [k, m.m, m.t])],
      mixes = Object.keys(MIX).filter((k) => R[k].rows).length,
      solos = SP.filter((k) => R[k].rows).length;
    $("board").innerHTML =
      "<div><span>Culture</span><span>In range</span><span>What it's for</span></div>" +
      list
        .map(([k, m, t]) => {
          const r = R[k],
            done = !!r.rows,
            [h, n] = tally(k);
          return `<div><span>${dots(m)} ${t}</span><span>${done ? `<s class="${h > n / 2 ? "y" : "h"}">${h} of ${n}</s>` : r.state === "running" ? "<s>running</s>" : "<s>not run yet</s>"}</span><span><s class="h">${!MIX[k] ? "training" : MIX[k].once ? "not scored" : "test"}</s></span></div>`;
        })
        .join("");
    const solo = SP.filter((k) => R[k].rows).map((k) => `${it(k)} lands ${tally(k)[0]} of ${tally(k)[1]}`);
    $("wip").innerHTML = `<b>This is a work in progress.</b> ${solos < 3 ? `${["None", "One", "Two"][solos]} of my three solo runs ${solos > 1 ? "are" : "is"} in.` : "My three solo runs are in."} ${solo.length ? "Of the measured values, " + solo.join(", ").replace(/, ([^,]*)$/, " and $1") + "." : ""} ${mixes ? `${mixes} of the six mixes ${mixes === 1 ? "has" : "have"} been run.` : "The mixes, which are the test, are running on this version."} Last updated ${R.asof}.`;
    $("boardL").innerHTML = `All nine cultures are measured${solos === 3 ? ", and I've run the three solos" : ""}. ${mixes ? "" : "They showed me the piece that was missing, a nutrient in the medium that two of the three use up, and that is now in the model. The mixes are running on this version."} The mixes' hour-by-hour files are still closed. So are the files for ten more solo cultures with changed recipes, like extra acetate or half the sugar, though the paper's text says how some of them went.`;
    const cards = [
      ["Five places to start", `Every line of cells starts somewhere on the trade-off, from a sixth to five sixths of its top growth, and keeps it. ${SP.filter((k) => R[k].starts).map((k) => `${it(k)}'s cells started at ${R[k].starts.map((q) => Math.round(q * 100) + "%").join(" and ")} in the run I recorded`).join(", and ")}. I picked the shares that best match what each species made alone and how fast it grew. That daughters keep their mother's start is my choice, not something anyone has measured.`],
      ["0.3 picograms", "What a cell weighs, dry. I couldn't find it measured for any of the three, so it's one round number for all of them."],
      ["20%", "How much cell size varies. It sets how sharply a cell shifts from growing to making things. It's a placeholder."],
      ["9.9 mmol of ATP", "What a gram of cells burns every hour just to stay alive. ATP is the cell's fuel. The number comes from <a href='https://doi.org/10.1002/bit.260420415'>a general rule</a> for microbes that live without oxygen, not from these species."],
      ["4 cells a count", "How I read the counter for <i class='n'>F. prausnitzii</i>, because it grows as long cells or chains. It could be anywhere from three to six."],
    ]
      .map(([b, p]) => `<div class="fb-card"><b>${b}</b><p>${p}</p></div>`);
    $("guess").innerHTML = `${cards[0]}<div class="fb-two">${cards.slice(1).join("")}</div>`;
    const cols = Object.keys(CP),
      cell = ([m, sd]) => `${m < 0 ? "−" : ""}${Math.abs(m)}${sd === null ? "" : ` ± ${sd}`}`;
    $("tab").innerHTML =
      `<table><thead><tr><th>mM over 48 h</th>${cols.map((c) => `<th>${CP[c]}</th>`).join("")}</tr></thead><tbody>${list.map(([k, , t]) => `<tr><td>${t}</td>${cols.map((c) => `<td>${cell(D.ends[k][c])}</td>`).join("")}</tr>`).join("")}</tbody></table><p class="fb-cap">Minus means used. The ± is the paper's spread between repeat cultures.</p>`;
  }

  const all = () => Object.values(draws).forEach((q) => q());
  fetch(box.dataset.src)
    .then((r) => r.json())
    .then((d) => {
      D = d;
      board();
      player();
      const go = (key, name) => (v) => {
        S[key] = v;
        draws[name]();
      };
      seg("webP", three, () => S.web, go("web", "web"));
      $("dialP").innerHTML = '<span class="fb-row" id="dialS" style="margin:0"></span><input type="range" id="dialR" min="0.5" max="1.6" step="0.01" value="1" aria-label="Size of the cell, as a share of the average">';
      seg("dialS", three, () => S.dial, go("dial", "dial"));
      $("dialR").oninput = (e) => {
        S.size = +e.target.value;
        draws.dial();
      };
      seg(
        "soloP",
        three,
        () => S.solo,
        (v) => {
          S.solo = v;
          hov = null;
          solo();
          sweep("miss", 1.1, draws.miss);
        }
      );
      seg("mixP", Object.entries(MIX).map(([k, m]) => [k, m.t]), () => S.mix, (k) => {
        S.mix = k;
        together();
      });
      // these wait at their start until they're looked at
      if (window.IntersectionObserver && !calm) S.miss = S.bar = S.join = S.famT = 0;
      nursery();
      $("joinB").onclick = together;
      solo();
      all();
      watch();
      first("pour", together);
      first("miss", () => sweep("miss", 1.1, draws.miss));
      first("bar", () => sweep("bar", 1.4, draws.bar));
      let lw = box.clientWidth;
      if (window.ResizeObserver)
        new ResizeObserver(() =>
          requestAnimationFrame(() => {
            if (box.clientWidth !== lw) {
              lw = box.clientWidth;
              all();
            }
          })
        ).observe(box);
    })
    .catch((e) => {
      box.append("The figures didn't load. Reload the page to try again.");
      console.error(e);
    });
}
