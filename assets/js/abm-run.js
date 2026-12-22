// Plays back one recorded agent-based run for every .abm-run div, from the JSON
// file named in its data-src (see _tools/make_abm_run.py). Each frame is a
// snapshot of the cells (position, type, stores) and the fields around them;
// the charts below the grid show the whole run, and a tap on a chart jumps the
// grid to that time. No libraries.
(function () {
  "use strict";
  var TYPE_COLOURS = ["#2e9d5b", "#c0582b"];
  function theme() {
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    return {
      dark: dark,
      text: dark ? "#e8e8e8" : "#2b2b2b",
      muted: dark ? "#9c9c9c" : "#6b6b6b",
      grid: dark ? "#3a3a3a" : "#e3e3e3",
      bg: dark ? "#1e1e1e" : "#f7f7f7",
      night: dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)",
      accent: dark ? "#6aa8ff" : "#2b6fd6",
      gly: dark ? "#e0b341" : "#b8860b",
      cph: dark ? "#d78bff" : "#7d3c98",
    };
  }
  function decode(b64) {
    var s = atob(b64), out = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  }
  function el(tag, attrs, parent) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) {
      if (k === "text") e.textContent = attrs[k];
      else e.setAttribute(k, attrs[k]);
    }
    if (parent) parent.appendChild(e);
    return e;
  }
  function clock(t) {
    var day = Math.floor(t / 24) + 1, h = t % 24;
    var hh = Math.floor(h), mm = Math.round((h - hh) * 60);
    if (mm === 60) { hh += 1; mm = 0; }
    return "Day " + day + ", hour " + String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0");
  }

  function render(root, D) {
    root.innerHTML = "";
    var F = D.frames, n = F.length, i = 0, playing = null, picked = null;
    var bar = el("div", { class: "abm-controls" }, root);
    var play = el("button", { type: "button", text: "Play" }, bar);
    var slider = el("input", { type: "range", min: 0, max: n - 1, value: 0, "aria-label": "time" }, bar);
    var colourSel = el("select", { "aria-label": "colour cells by" }, bar);
    [["type", "Cells: type"], ["gly", "Cells: glycogen"], ["cph", "Cells: cyanophycin"]].forEach(function (o) {
      el("option", { value: o[0], text: o[1] }, colourSel);
    });
    var fieldSel = el("select", { "aria-label": "background field" }, bar);
    el("option", { value: "", text: "Background: none" }, fieldSel);
    Object.keys(D.fields).forEach(function (k) {
      el("option", { value: k, text: "Background: " + D.fields[k].label }, fieldSel);
    });
    var now = el("div", { class: "abm-now" }, root);
    var cv = el("canvas", { class: "abm-grid", "aria-label": "cells in the water, seen from the side" }, root);
    var info = el("div", { class: "abm-info" }, root);
    var legend = el("div", { class: "abm-legend" }, root);
    var charts = el("div", { class: "abm-charts" }, root);
    var box = D.view; // [x0, y0, x1, y1] in um
    var ctx = cv.getContext("2d");
    var fieldCache = {};

    function fieldAt(k, f) {
      var key = k + f;
      if (!fieldCache[key]) fieldCache[key] = decode(D.fields[k].frames[f]);
      return fieldCache[key];
    }
    function size() {
      var w = cv.clientWidth || 600;
      var h = Math.round(w * (box[3] - box[1]) / (box[2] - box[0]));
      var r = window.devicePixelRatio || 1;
      cv.width = Math.round(w * r);
      cv.height = Math.round(h * r);
      cv.style.height = h + "px";
      ctx.setTransform(r, 0, 0, r, 0, 0);
      return [w, h];
    }
    function ramp(v, c0, c1) {
      // v in [0, 1]; mixes two #rrggbb colours
      var a = parseInt(c0.slice(1), 16), b = parseInt(c1.slice(1), 16);
      var r = Math.round(((a >> 16) & 255) * (1 - v) + ((b >> 16) & 255) * v);
      var g = Math.round(((a >> 8) & 255) * (1 - v) + ((b >> 8) & 255) * v);
      var bl = Math.round((a & 255) * (1 - v) + (b & 255) * v);
      return "rgb(" + r + "," + g + "," + bl + ")";
    }
    function draw() {
      var T = theme(), wh = size(), w = wh[0], h = wh[1];
      var sx = w / (box[2] - box[0]), sy = h / (box[3] - box[1]);
      var fr = F[i];
      ctx.fillStyle = T.bg;
      ctx.fillRect(0, 0, w, h);
      var fk = fieldSel.value;
      if (fk) {
        var fd = D.fields[fk], q = fieldAt(fk, i), g = D.field_box; // [ix0, iy0, nx, ny]
        var dx = D.grid.dx_um;
        for (var yy = 0; yy < g[3]; yy++) {
          for (var xx = 0; xx < g[2]; xx++) {
            ctx.fillStyle = ramp(q[yy * g[2] + xx] / 255, T.bg, T.accent);
            ctx.fillRect(((g[0] + xx) * dx - box[0]) * sx, ((g[1] + yy) * dx - box[1]) * sy,
                         dx * sx + 1, dx * sy + 1);
          }
        }
        legend.textContent = fd.label + ": " + fd.lo + " to " + fd.hi + " " + fd.units +
          (fd.log ? " (log scale)" : "") + ". Darker is higher.";
      } else {
        legend.textContent = "";
      }
      var c = fr.cells, by = colourSel.value, L = D.cell_um;
      var s = Math.max(2, L * sx);
      for (var k = 0; k < c.x.length; k++) {
        if (by === "type") ctx.fillStyle = TYPE_COLOURS[c.k[k]] || T.muted;
        else ctx.fillStyle = ramp(Math.min(1, c[by][k] / D.store_max[by]), T.dark ? "#333333" : "#dddddd",
                                  by === "gly" ? T.gly : T.cph);
        ctx.fillRect((c.x[k] - box[0]) * sx - s / 2, (c.y[k] - box[1]) * sy - s / 2, s, s);
      }
      if (picked !== null && picked < c.x.length) {
        ctx.strokeStyle = T.text;
        ctx.lineWidth = 1.5;
        ctx.strokeRect((c.x[picked] - box[0]) * sx - s, (c.y[picked] - box[1]) * sy - s, 2 * s, 2 * s);
      }
      typeKey.style.display = by === "type" ? "" : "none";
      storeKey.textContent = by === "type" ? "" :
        (by === "gly" ? "Glycogen" : "Cyanophycin") + " stored: pale is none, full colour is " +
        D.store_max[by] + " g per g dry weight or more.";
      var lit = fr.light > 0;
      now.textContent = clock(fr.t) + " · " + (lit ? "light, " + fr.light + " µE" : "dark") + " · " +
        c.x.length + " cells · " + Math.round(100 * fr.dz) + "% nitrogen-fixing";
      slider.value = i;
      showPicked();
      drawCharts();
    }
    function showPicked() {
      var c = F[i].cells;
      if (picked === null || picked >= c.x.length) {
        info.textContent = "Tap a cell for its stores.";
        return;
      }
      info.textContent = D.type_labels[c.k[picked]] + " cell: glycogen " + c.gly[picked].toFixed(2) +
        " g/g, cyanophycin " + c.cph[picked].toFixed(3) + " g/g of its dry weight.";
    }
    cv.addEventListener("click", function (e) {
      var r = cv.getBoundingClientRect();
      var x = box[0] + (e.clientX - r.left) / r.width * (box[2] - box[0]);
      var y = box[1] + (e.clientY - r.top) / r.height * (box[3] - box[1]);
      var c = F[i].cells, best = null, bd = Infinity;
      for (var k = 0; k < c.x.length; k++) {
        var d = (c.x[k] - x) * (c.x[k] - x) + (c.y[k] - y) * (c.y[k] - y);
        if (d < bd) { bd = d; best = k; }
      }
      picked = bd < Math.pow(4 * D.cell_um, 2) ? best : null;
      draw();
    });

    // charts: one svg per series group
    var groups = D.charts;
    function drawCharts() {
      var T = theme();
      charts.innerHTML = "";
      groups.forEach(function (gp) {
        var fig = el("figure", { class: "abm-chart" }, charts);
        el("figcaption", { text: gp.title }, fig);
        var W = 320, H = 120, P = { l: 38, r: 8, t: 6, b: 18 };
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 " + W + " " + H);
        svg.setAttribute("role", "img");
        svg.setAttribute("aria-label", gp.title + " over the run");
        fig.appendChild(svg);
        var t = D.series.t, t1 = t[t.length - 1];
        var hi = 0;
        gp.lines.forEach(function (ln) { D.series[ln.key].forEach(function (v) { if (v > hi) hi = v; }); });
        if (gp.band) hi = Math.max(hi, gp.band[1]);
        hi = hi * 1.08 || 1;
        function X(v) { return P.l + (W - P.l - P.r) * v / t1; }
        function Y(v) { return H - P.b - (H - P.t - P.b) * v / hi; }
        function add(tag, a) {
          var e = document.createElementNS("http://www.w3.org/2000/svg", tag);
          for (var k in a) e.setAttribute(k, a[k]);
          svg.appendChild(e);
          return e;
        }
        D.nights.forEach(function (nt) {
          add("rect", { x: X(nt[0]), y: P.t, width: X(Math.min(nt[1], t1)) - X(nt[0]), height: H - P.t - P.b, fill: T.night });
        });
        if (gp.band) {
          add("rect", { x: P.l, y: Y(gp.band[1]), width: W - P.l - P.r, height: Y(gp.band[0]) - Y(gp.band[1]),
                        fill: T.cph, "fill-opacity": 0.12 });
        }
        [0, hi / 2].forEach(function (v) {
          add("line", { x1: P.l, x2: W - P.r, y1: Y(v), y2: Y(v), stroke: T.grid, "stroke-width": 1 });
          var tx = add("text", { x: P.l - 4, y: Y(v) + 3, "text-anchor": "end", "font-size": 9, fill: T.muted });
          tx.textContent = v < 10 ? v.toFixed(2) : Math.round(v);
        });
        for (var d = 0; d <= t1; d += 24) {
          var tx2 = add("text", { x: X(d), y: H - 5, "text-anchor": "middle", "font-size": 9, fill: T.muted });
          tx2.textContent = d + " h";
        }
        gp.lines.forEach(function (ln) {
          var v = D.series[ln.key], pts = [];
          for (var k = 0; k < v.length; k++) pts.push(X(t[k]).toFixed(1) + "," + Y(v[k]).toFixed(1));
          add("polyline", { points: pts.join(" "), fill: "none", stroke: T[ln.colour] || ln.colour, "stroke-width": 1.8 });
        });
        add("line", { x1: X(F[i].t), x2: X(F[i].t), y1: P.t, y2: H - P.b, stroke: T.text, "stroke-width": 1 });
        var key = el("div", { class: "abm-key" }, fig);
        gp.lines.forEach(function (ln) {
          var sw = el("span", { class: "abm-sw" }, key);
          sw.style.background = T[ln.colour] || ln.colour;
          el("span", { text: ln.label }, key);
        });
        if (gp.band) el("span", { class: "abm-bandkey", text: "shaded: " + gp.band_label }, key);
        svg.addEventListener("click", function (e) {
          var r = svg.getBoundingClientRect();
          var tt = ((e.clientX - r.left) / r.width * W - P.l) / (W - P.l - P.r) * t1;
          var best = 0;
          for (var k = 0; k < n; k++) if (Math.abs(F[k].t - tt) < Math.abs(F[best].t - tt)) best = k;
          i = best;
          draw();
        });
      });
    }

    var typeKey = el("div", { class: "abm-legend" }, root);
    D.type_labels.forEach(function (lab, k) {
      var sw = el("span", { class: "abm-sw" }, typeKey);
      sw.style.background = TYPE_COLOURS[k];
      el("span", { text: lab }, typeKey);
    });
    root.insertBefore(typeKey, info);
    var storeKey = el("div", { class: "abm-legend" });
    root.insertBefore(storeKey, info);

    slider.addEventListener("input", function () { i = +slider.value; draw(); });
    colourSel.addEventListener("change", draw);
    fieldSel.addEventListener("change", draw);
    play.addEventListener("click", function () {
      if (playing) { clearInterval(playing); playing = null; play.textContent = "Play"; return; }
      if (i >= n - 1) i = 0;
      play.textContent = "Pause";
      playing = setInterval(function () {
        if (i >= n - 1) { clearInterval(playing); playing = null; play.textContent = "Play"; return; }
        i += 1;
        draw();
      }, 140);
    });
    window.addEventListener("resize", draw);
    new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    draw();
  }

  function load(root) {
    fetch(root.dataset.src)
      .then(function (r) { return r.json(); })
      .then(function (d) { render(root, d); })
      .catch(function () { /* keep the fallback image */ });
  }
  function start() {
    document.querySelectorAll(".abm-run[data-src]").forEach(function (root) {
      if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (es) {
          if (es[0].isIntersecting) { io.disconnect(); load(root); }
        }, { rootMargin: "200px" });
        io.observe(root);
      } else {
        load(root);
      }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
