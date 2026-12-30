// "Forty chains in one square of water" on the Anabaena page (_includes/anabaena_chain.liquid).
// Reads grid.json, a recording of the same run with more chains seeded. Its own file so that
// chain.js and data.json stay as they are.
{
  const $ = (i) => document.getElementById(i),
    box = document.querySelector(".ab-grid");
  if (box) {
    const f = (v) => (+v).toFixed(1),
      T = (x, y, t, o = "") => `<text x="${f(x)}" y="${f(y)}" ${o}>${t}</text>`,
      rc = (x, y, w, h, o = "") => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" ${o}/>`,
      ln = (a, b, c, d, o = "") => `<line x1="${f(a)}" y1="${f(b)}" x2="${f(c)}" y2="${f(d)}" ${o}/>`,
      W = (id) => Math.max(240, $(id).parentElement.clientWidth - 28),
      put = (id, w, h, s) => {
        const e = $(id);
        e.setAttribute("viewBox", `0 0 ${f(w)} ${f(h)}`);
        e.style.height = h + "px";
        e.innerHTML = s;
      },
      sm = 'class="s"',
      mid = 'text-anchor="middle"',
      BAND = [8, 14];
    let D = null,
      P = null;

    // ---- the square of water, hour by hour
    const map = () => {
      const w = W("gmap"),
        fr = D.frames[P.i],
        n = D.grid.nx,
        side = Math.min(w, 420),
        u = side / n,
        x0 = (w - side) / 2,
        H = side + 30,
        most = Math.max(...D.frames.map((q) => Math.max(...q.sq.map((z) => z[2] + z[3] + z[4]))));
      let s = "";
      for (let i = 0; i < n; i++)
        for (let j = 0; j < D.grid.ny; j++) s += rc(x0 + i * u, j * u, u - 1, u - 1, 'rx="2" fill="var(--line)" opacity=".35"');
      fr.sq.forEach(([ix, iy, v, t, h]) => {
        const all = v + t + h,
          x = x0 + ix * u,
          y = iy * u,
          k = Math.min(1, Math.sqrt(all / most));
        s += rc(x, y, u - 1, u - 1, `rx="2" fill="var(--pa)" opacity="${(0.18 + 0.72 * k).toFixed(2)}"`);
        if (h + t) {
          const part = ((h + t) / all) * (u - 1);
          s += rc(x, y + (u - 1 - part), u - 1, part, `rx="2" fill="var(${h ? "--dz" : "--hun"})" opacity=".92"`);
        }
      });
      s += T(x0, H - 8, `Hour ${fr.t.toFixed(0)}`, 'style="font-weight:700"') +
        T(x0 + side, H - 8, `${fr.n.toLocaleString()} cells in ${fr.sq.length} of ${n * D.grid.ny} squares`, `text-anchor="end" ${sm}`);
      put("gmap", w, H, s);
    };

    // ---- the share of nitrogen cells over the run
    const share = () => {
      const w = W("gshare"),
        H = 150,
        X = (h) => 34 + (h / D.hours) * (w - 44),
        top = 20,
        Y = (v) => 12 + (1 - v / top) * (H - 50);
      let s = rc(X(0), Y(BAND[1]), X(D.hours) - X(0), Y(BAND[0]) - Y(BAND[1]), 'fill="var(--warm)" opacity=".2"');
      [0, 10, 20].forEach((v) => (s += ln(X(0), Y(v), X(D.hours), Y(v), 'stroke="var(--line)"') + T(X(0) - 7, Y(v) + 4, v + (v === 20 ? "%" : ""), `text-anchor="end" ${sm}`)));
      [0, 6, 12, 18].forEach((h) => (s += T(X(h), H - 20, h === 18 ? "hour 18" : h, `text-anchor="${h === 18 ? "end" : "middle"}" ${sm}`)));
      const line = (k, c, sw) =>
        `<path d="M${D.share.map(([h, v, t]) => `${f(X(h))} ${f(Y(Math.min(k === 1 ? v : t, top)))}`).join("L")}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round"/>`;
      s += line(2, "var(--hun)", 1.8) + line(1, "var(--dz)", 2.6);
      s += T(X(D.hours) - 4, Y(BAND[1]) + 14, "measured", `text-anchor="end" style="font-size:12px"`) +
        T(X(0), H - 3, "Nitrogen cells, and cells on their way", sm) +
        `<circle cx="${f(X(P.i * (D.hours / (D.frames.length - 1))))}" cy="${f(Y(Math.min(top, D.share[Math.min(D.share.length - 1, Math.round((P.i * (D.hours / (D.frames.length - 1))) * 2))][1])))}" r="4" fill="var(--dz)"/>`;
      put("gshare", w, H, s);
    };

    const all = () => {
      map();
      share();
    };
    const player = () => {
      const n = D.frames.length;
      P = { i: n - 1, t: null };
      $("gridP").innerHTML = `<button type="button" class="fb-btn go">Play</button><input type="range" min="0" max="${n - 1}" value="${n - 1}" aria-label="Hour"><span class="fb-hr" style="min-width:4.6em"></span>`;
      const [b, r, l] = $("gridP").children,
        show = () => {
          r.value = P.i;
          l.textContent = `Hour ${D.frames[P.i].t.toFixed(0)}`;
          all();
        },
        stop = () => {
          cancelAnimationFrame(P.t);
          P.t = null;
          b.textContent = "Play";
        };
      r.oninput = () => {
        stop();
        P.i = +r.value;
        show();
      };
      b.onclick = () => {
        if (P.t) return stop();
        if (P.i >= n - 1) P.i = 0;
        b.textContent = "Pause";
        let last = performance.now();
        const go = (t) => {
          if (t - last > 420) {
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
      show();
      if (window.IntersectionObserver && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        P.i = 0;
        const io = new IntersectionObserver(
          (e) => {
            if (!e[0].isIntersecting) return;
            io.disconnect();
            b.click();
          },
          { threshold: 0.5 }
        );
        io.observe($("gmap"));
      }
      show();
    };

    const one = (x, d = 1) => x[0].toFixed(d),
      pm = (x, d = 1) => `${x[0].toFixed(d)} ± ${x[1].toFixed(d)}`;
    fetch(box.dataset.src)
      .then((r) => r.json())
      .then((d) => {
        D = d;
        player();
        $("gridT").innerHTML =
          `Each square is ${D.grid.square_um} µm across and holds whatever cells are in it: the darker it is, the more there are, and the orange part is the share of them fixing nitrogen or on their way. ` +
          `Seeding ${D.chains} chains instead of two is a choice for the picture, not a measurement. No rule and no number changed, and nothing died in any of the ${D.forty.seeds + D.two.seeds} runs.`;
        $("gridN").innerHTML =
          `<table><thead><tr><th>Over the last 6 hours</th><th>${D.chains} chains, ${D.forty.seeds} starts</th><th>2 chains, ${D.two.seeds} starts</th></tr></thead><tbody>` +
          [
            ["Cells fixing nitrogen", `${pm(D.forty.fix)}%`, `${pm(D.two.fix)}%`],
            ["On their way", `${pm(D.forty.way)}%`, `${pm(D.two.way)}%`],
            ["Hours to double, by cells", pm(D.forty.dc), pm(D.two.dc)],
            ["Hours to double, by weight", pm(D.forty.dm), pm(D.two.dm)],
            ["Cells in a chain at 18 h", one(D.forty.per, 0), one(D.two.per, 0)],
            ["Squares holding a cell", `${one(D.forty.sq, 0)} of 100`, `${one(D.two.sq, 0)} of 100`],
          ]
            .map(([a, b, c]) => `<tr><td>${a}</td><td>${b}</td><td>${c}</td></tr>`)
            .join("") +
          "</tbody></table>";
        let lw = box.clientWidth;
        if (window.ResizeObserver)
          new ResizeObserver(() =>
            requestAnimationFrame(() => {
              if (box.clientWidth === lw) return;
              lw = box.clientWidth;
              all();
            })
          ).observe(box);
      })
      .catch((e) => {
        box.append("That figure didn't load. Reload the page to try again.");
        console.error(e);
      });
  }
}
