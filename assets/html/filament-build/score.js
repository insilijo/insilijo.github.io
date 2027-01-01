// The scorecards: every check as a row, the measured range as a band, a dot for each run.
// Each .sc block names its own JSON. Used by the filament and Anabaena pages.
// A file with "close": true is scored by distance from each measured value, with no passes.
document.querySelectorAll(".sc").forEach((box) => {
  const el = (h) => {
      const t = document.createElement("template");
      t.innerHTML = h.trim();
      return t.content.firstChild;
    },
    NAME = { hit: "In range", miss: "Out of range" },
    MARK = { hit: "✓", miss: "✕" },
    f = (v) => v.toFixed(1),
    draws = [];
  const strip =
    (svg, r, [lo, hi]) =>
    () => {
      const w = svg.clientWidth || 160,
        X = (v) => 6 + ((Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo)) * (w - 12);
      let s = `<line x1="0" x2="${w}" y1="19" y2="19" stroke="var(--line)"/>`;
      if (r.band)
        s += `<rect x="${f(X(r.band[0]))}" y="4" width="${f(Math.max(3, X(r.band[1]) - X(r.band[0])))}" height="30" rx="4" fill="var(--warm)" opacity=".24"/>`;
      if (r.flat != null)
        s += `<line x1="${f(X(r.flat))}" x2="${f(X(r.flat))}" y1="3" y2="35" stroke="var(--ink)" stroke-width="1.6" stroke-dasharray="3 3"/>`;
      if (r.v != null) s += `<line x1="${f(X(r.v))}" x2="${f(X(r.v))}" y1="2" y2="36" stroke="var(--warm)" stroke-width="3"/>`;
      const R = r.pts.length > 8 ? 3 : 4.2,
        put = [];
      r.pts.forEach((v) => {
        // dots that would sit on each other stack up and down, then sideways
        const inn = !r.band || r.v != null || (v >= r.band[0] && v <= r.band[1]);
        let x = X(v),
          y = 19;
        for (let k = 1; put.some(([a, b]) => Math.hypot(a - x, b - y) < R * 1.7) && k < 60; k++) {
          const q = k % 5;
          y = 19 + Math.ceil(q / 2) * (q % 2 ? -1 : 1) * R * 1.75;
          x = X(v) + Math.ceil(Math.floor(k / 5) / 2) * (Math.floor(k / 5) % 2 ? 1 : -1) * R * 1.75;
        }
        put.push([x, y]);
        s += `<circle cx="${f(x)}" cy="${f(y)}" r="${R}" fill="${inn ? "var(--acc)" : "var(--card)"}" stroke="var(--acc)" stroke-width="2"/>`;
      });
      svg.setAttribute("viewBox", `0 0 ${w} 38`);
      svg.innerHTML = s;
    };
  const axis = (svg, g) => () => {
    const w = svg.clientWidth || 160,
      [lo, hi] = g.axis;
    svg.setAttribute("viewBox", `0 0 ${w} 20`);
    svg.innerHTML = g.ticks
      .map(
        (v, i) =>
          `<text class="s" style="font-size:12px" x="${f(6 + ((v - lo) / (hi - lo)) * (w - 12))}" y="14" text-anchor="middle">${v}${i === g.ticks.length - 1 ? g.pct || "" : ""}</text>`
      )
      .join("");
  };
  fetch(box.dataset.src)
    .then((r) => r.json())
    .then((d) => {
      if (d.close) return near(d);
      const rows = d.groups.flatMap((g) => g.rows),
        jump = {};
      const tally = el(
        `<div class="fb-card sc-tally"><p><b>${rows.filter((r) => r.k === "hit").length} of ${rows.length}</b>tests in range</p><div></div></div>`
      );
      ["hit", "miss"].forEach((k) =>
        rows
          .filter((r) => r.k === k)
          .forEach((r) => {
            const b = el(`<button type="button" class="sc-m ${k}" aria-label="${r.full}: ${NAME[k].toLowerCase()}">${MARK[k]}</button>`);
            b.onclick = () => jump[r.id]();
            tally.lastElementChild.append(b);
          })
      );
      box.append(tally);
      const foot = (card, g) => {
        const a = el('<div class="sc-ax"><span></span><span></span><svg height="20" aria-hidden="true"></svg><span></span></div>');
        card.append(a);
        draws.push(axis(a.querySelector("svg"), g));
      };
      const grid = el('<div class="fb-two"></div>');
      box.append(grid);
      d.groups.forEach((g) => {
        const card = el(`<div class="fb-card"><h3>${g.t}</h3><div class="sc-rows"></div></div>`),
          list = card.lastElementChild;
        g.rows.forEach((r) => {
          const b = el(
              `<button type="button" aria-expanded="false" aria-label="${r.full}: ${NAME[r.k].toLowerCase()}, ${r.n}"><span class="sc-m ${r.k}">${MARK[r.k]}</span><span>${r.t}</span><svg height="38" aria-hidden="true"></svg><b>${r.n}</b></button>`
            ),
            n = el(`<p class="sc-n" hidden>${r.note}</p>`),
            set = (o) => {
              n.hidden = !o;
              b.setAttribute("aria-expanded", o);
            };
          b.onclick = () => set(n.hidden);
          jump[r.id] = () => {
            set(true);
            b.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
            b.focus({ preventScroll: true });
          };
          list.append(b, n);
          if (r.open) set(true);
          draws.push(strip(b.querySelector("svg"), r, g.axis));
        });
        foot(card, g);
        grid.append(card);
      });
      box.append(
        el(
          '<div class="fb-key"><span><i style="background:color-mix(in srgb,var(--warm) 24%,transparent);width:20px"></i>measured</span><span><i style="background:var(--acc);border-radius:50%"></i>one run, in range</span><span><i style="border:2px solid var(--acc);border-radius:50%"></i>one run, out of range</span><span>A tick means the average of the runs is in range.</span></div>'
        )
      );
      (d.days || []).length && days(d.days);
      // rows the run couldn't have missed: shown, with the reason, and never counted
      if (d.out) {
        const one = d.out.flatMap((g) => g.rows).length === 1;
        box.append(
          el(`<h3 class="sc-h">${one ? "This isn't a test" : "These aren't tests"}</h3>`),
          el(
            `<p>${d.outText || (one ? "It lands in range because of how the model is set up, so it doesn't count." : "They land in range because of how the model is set up, so they don't count.")}</p>`
          )
        );
        const g2 = el('<div class="fb-two"></div>');
        box.append(g2);
        d.out.forEach((g) => {
          const card = el(`<div class="fb-card sc-out"><h3>${g.t}</h3><div class="sc-rows"></div></div>`),
            list = card.lastElementChild;
          g.rows.forEach((r) => {
            const b = el(
              `<div class="sc-row"><span class="sc-m easy" aria-hidden="true">–</span><span>${r.t}</span><svg height="38" aria-hidden="true"></svg><b>${r.n}</b></div>`
            );
            list.append(b, el(`<p class="sc-n">${r.note}</p>`));
            draws.push(strip(b.querySelector("svg"), r, g.axis));
          });
          foot(card, g);
          card.append(el(`<p class="sc-w"><b>What would test it:</b> ${g.would}</p>`));
          g2.append(card);
        });
      }
      ready();
    })
    .catch((e) => {
      box.append(el("<p>The scorecard didn't load. Reload the page to try again.</p>"));
      console.error(e);
    });
  function ready() {
    const all = () => draws.forEach((q) => q());
    all();
    let lw = box.clientWidth;
    if (window.ResizeObserver)
      new ResizeObserver(() =>
        requestAnimationFrame(() => {
          if (box.clientWidth !== lw) ((lw = box.clientWidth), all());
        })
      ).observe(box);
  }
  // distance from each measured value: the measurement as a line, a dot for each run, the gap as a percent
  function near(d) {
    const cards = (list, out) => {
      const grid = el('<div class="fb-two"></div>');
      box.append(grid);
      list.forEach((g) => {
        const card = el(`<div class="fb-card sc-near"><h3>${g.t}</h3><div class="sc-rows"></div></div>`),
          rows = card.lastElementChild;
        g.rows.forEach((r) => {
          const far = r.n || `${r.off}% off`,
            b = el(
              `<button type="button" aria-expanded="false" aria-label="${r.full}: ${far}"><span>${r.t}</span><svg height="38" aria-hidden="true"></svg><b>${far}</b></button>`
            ),
            n = el(`<p class="sc-n" hidden>${r.note}</p>`),
            set = (o) => {
              n.hidden = !o;
              b.setAttribute("aria-expanded", o);
            };
          b.onclick = () => set(n.hidden);
          rows.append(b, n);
          if (r.open) set(true);
          draws.push(strip(b.querySelector("svg"), r, g.axis));
        });
        const a = el('<div class="sc-ax"><span></span><svg height="20" aria-hidden="true"></svg><span></span></div>');
        card.append(a);
        draws.push(axis(a.querySelector("svg"), g));
        if (out) card.append(el(`<p class="sc-w"><b>What would test it:</b> ${g.would}</p>`));
        grid.append(card);
      });
    };
    box.append(
      el(
        `<div class="fb-card sc-tally"><p><b>${d.avg}% off</b>on average</p><p><b>${d.flatAvg}% off</b>for a model that holds everything level all day and doesn't notice the light</p></div>`
      )
    );
    cards(d.groups);
    box.append(
      el(
        '<div class="fb-key"><span><i style="background:var(--warm);width:3px;height:14px;vertical-align:-2px"></i>measured</span><span><i style="background:color-mix(in srgb,var(--warm) 24%,transparent);width:20px"></i>its spread</span><span><i style="background:var(--acc);border-radius:50%"></i>one run</span><span><i style="border-left:2px dashed var(--ink);border-radius:0;width:2px;height:14px;vertical-align:-2px"></i>level all day, same at both lights</span></div>'
      )
    );
    const top = Math.max(...d.versions.map((v) => v.v)),
      bars = d.versions
        .map(
          (v) =>
            `<div class="sc-bar ${v.k}"><span>${v.t}</span><i aria-hidden="true"><i style="width:${f((100 * v.v) / top)}%"></i></i><b>${v.v}%</b></div>`
        )
        .join("");
    box.append(
      el(
        `<div class="fb-card sc-bars"><h3>The same average for changes I've tried on copies of the model, closest first</h3>${bars}<p class="sc-w">${d.versionsNote}</p></div>`
      )
    );
    days(d.days);
    box.append(el('<h3 class="sc-h">Left out of the average</h3>'), el(`<p>${d.outText}</p>`));
    cards(d.out, true);
    ready();
  }
  // two quantities through a day: runs as thin lines, their mean bold, measurements as dots
  function days(list) {
    const grid = el('<div class="fb-two"></div>');
    box.append(grid);
    list.forEach((g) => {
      const c = el(
          `<div class="fb-card"><h3>${g.t}</h3><svg height="190" role="img" aria-label="${g.alt}"></svg><p class="fb-cap">${g.note}</p></div>`
        ),
        svg = c.querySelector("svg");
      grid.append(c);
      draws.push(() => {
        const w = svg.clientWidth || 300,
          H = 190,
          X = (h) => 34 + (h / g.x) * (w - 40),
          Y = (v) => 12 + (1 - v / g.y) * (H - 44),
          line = (q, o) => `<path d="M${q.map(([h, v]) => `${f(X(h))} ${f(Y(v))}`).join("L")}" fill="none" ${o}/>`;
        let s = g.x > 12 ? `<rect x="${f(X(12))}" y="12" width="${f(X(g.x) - X(12))}" height="${H - 44}" fill="var(--soft)" opacity=".13"/>` : "";
        g.yt.forEach(
          ([v, t]) =>
            (s += `<line x1="34" x2="${w - 6}" y1="${f(Y(v))}" y2="${f(Y(v))}" stroke="var(--line)"/><text class="s" x="28" y="${f(Y(v) + 4)}" text-anchor="end" style="font-size:12px">${t}</text>`)
        );
        g.xt.forEach((h) => (s += `<text class="s" x="${f(X(h))}" y="${H - 14}" text-anchor="middle" style="font-size:12px">${h}</text>`));
        s += `<text class="s" x="${w - 6}" y="${H}" text-anchor="end" style="font-size:12px">hours after lights on</text>`;
        g.meas.forEach((q) => {
          s += line(q, 'stroke="var(--warm)" stroke-width="1.6" stroke-dasharray="4 4"');
          q.forEach(
            ([h, v]) => (s += `<circle cx="${f(X(h))}" cy="${f(Y(v))}" r="4.6" fill="var(--warm)" stroke="var(--card)" stroke-width="1.5"/>`)
          );
        });
        g.runs.forEach((q) => (s += line(q, 'stroke="var(--acc)" stroke-width="1" opacity=".45"')));
        s += line(g.mean, 'stroke="var(--acc)" stroke-width="2.8" stroke-linejoin="round"');
        svg.setAttribute("viewBox", `0 0 ${w} ${H}`);
        svg.innerHTML = s;
      });
    });
    box.append(
      el(
        '<div class="fb-key"><span><i style="background:var(--warm);border-radius:50%"></i>measured, read off the published figure</span><span><i style="background:var(--acc);height:3px;width:18px;vertical-align:4px"></i>the model on day three, each run and the average</span></div>'
      )
    );
  }
});
