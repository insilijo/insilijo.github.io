// Renders every .cy-network div from the JSON file named in its data-src.
// Node positions come fixed from the JSON (see _tools/make_network.py), so the
// figure is the same on every load. Sizes are set in screen pixels after the
// network is fitted to its box, so text stays readable at any width.
(function () {
  function colors(el) {
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    return {
      text: dark ? "#e8e8e8" : "#2b2b2b",
      bg: getComputedStyle(el).backgroundColor || "#ffffff",
      microbe: "#16a37a",
      metabolite: "#7d3c98",
      pos: "#4a90c8",
      neg: "#e06666",
    };
  }
  function render(el) {
    fetch(el.dataset.src)
      .then(function (r) {
        return r.json();
      })
      .then(function (data) {
        el.innerHTML = "";
        var c = colors(el);
        var cy = cytoscape({
          container: el,
          elements: data.elements,
          userZoomingEnabled: false,
          userPanningEnabled: false,
          boxSelectionEnabled: false,
          autoungrabify: true,
          layout: { name: "preset", fit: true, padding: 28 },
          style: [
            {
              selector: "node",
              style: {
                label: "data(label)",
                color: c.text,
                "text-valign": "bottom",
                "text-background-color": c.bg,
                "text-background-opacity": 0.8,
                "text-background-shape": "roundrectangle",
                "border-color": c.bg,
                "z-index": 10,
              },
            },
            { selector: 'node[kind = "microbe"]', style: { "background-color": c.microbe } },
            { selector: 'node[kind = "metabolite"]', style: { "background-color": c.metabolite } },
            { selector: "node.nolabel", style: { label: "" } },
            { selector: "edge", style: { "curve-style": "haystack", opacity: 0.55, "z-index": 1 } },
            { selector: 'edge[sign = "pos"]', style: { "line-color": c.pos } },
            { selector: 'edge[sign = "neg"]', style: { "line-color": c.neg, "line-style": "dashed" } },
            { selector: "edge.hi", style: { opacity: 0.95, "z-index": 5 } },
            { selector: ".faded", style: { opacity: 0.1, "text-opacity": 0 } },
          ],
        });
        // labels: "all" in a wide box, "hubs" in a mid-sized one, "none" in a
        // small one (they appear on hover or tap). Marks shrink with the box.
        var labels = "all";
        function size() {
          cy.resize();
          cy.fit(undefined, 28);
          var s = 1 / cy.zoom();
          var w = el.clientWidth;
          var k = Math.min(1, Math.max(0.55, w / 760));
          labels = w < 400 ? "none" : w < 560 ? "hubs" : "all";
          var narrow = labels !== "all";
          cy.nodes().forEach(function (n) {
            var d = (9 + 1.3 * n.data("degree")) * k;
            n.style({
              width: d * s,
              height: d * s,
              "border-width": 1.5 * s,
              "font-size": (narrow ? 10 : 11) * s,
              "text-margin-y": 2 * s,
              "text-background-padding": 1.5 * s,
            });
          });
          cy.edges().forEach(function (e) {
            e.style({ width: (e.data("cross") ? 2.4 : 1.2) * k * s, "line-dash-pattern": [5 * s, 4 * s] });
          });
          reset();
        }
        function reset() {
          cy.elements().removeClass("faded hi");
          cy.nodes().forEach(function (n) {
            var hide = labels === "none" || (labels === "hubs" && n.data("degree") < 8);
            n.toggleClass("nolabel", hide);
          });
        }
        function focus(n) {
          var hood = n.closedNeighborhood();
          cy.elements().addClass("faded").removeClass("hi");
          hood.removeClass("faded nolabel");
          hood.edges().addClass("hi");
        }
        cy.on("mouseover tap", "node", function (evt) {
          focus(evt.target);
        });
        cy.on("mouseout", "node", reset);
        cy.on("tap", function (evt) {
          if (evt.target === cy) reset();
        });
        size();
        var t;
        window.addEventListener("resize", function () {
          clearTimeout(t);
          t = setTimeout(size, 150);
        });
      });
  }
  function init() {
    if (typeof cytoscape === "undefined" || window.__cyNetworkInit) return;
    window.__cyNetworkInit = true;
    document.querySelectorAll(".cy-network").forEach(render);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
