// Renders every .cy-network div from the JSON file named in its data-src.
(function () {
  function colors() {
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    return {
      text: dark ? "#e8e8e8" : "#2b2b2b",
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
        var c = colors();
        var cy = cytoscape({
          container: el,
          elements: data.elements,
          userZoomingEnabled: false,
          userPanningEnabled: false,
          boxSelectionEnabled: false,
          autoungrabify: false,
          style: [
            {
              selector: "node",
              style: {
                label: "data(label)",
                "font-size": 9,
                color: c.text,
                "text-valign": "bottom",
                "text-margin-y": 3,
                width: 16,
                height: 16,
                "border-width": 1.5,
                "border-color": "#ffffff",
              },
            },
            { selector: 'node[kind = "microbe"]', style: { "background-color": c.microbe } },
            { selector: 'node[kind = "metabolite"]', style: { "background-color": c.metabolite } },
            {
              selector: "edge",
              style: {
                width: 1.5,
                "curve-style": "bezier",
                opacity: 0.75,
              },
            },
            { selector: 'edge[sign = "pos"]', style: { "line-color": c.pos } },
            { selector: 'edge[sign = "neg"]', style: { "line-color": c.neg, "line-style": "dashed" } },
            { selector: "edge[?cross]", style: { width: 2.5 } },
            { selector: ".faded", style: { opacity: 0.12 } },
          ],
          layout: { name: "cose", animate: false, randomize: false, nodeRepulsion: 9000, idealEdgeLength: 60, padding: 12 },
        });
        cy.on("mouseover tap", "node", function (evt) {
          var n = evt.target;
          cy.elements().addClass("faded");
          n.closedNeighborhood().removeClass("faded");
        });
        cy.on("mouseout", "node", function () {
          cy.elements().removeClass("faded");
        });
        cy.on("tap", function (evt) {
          if (evt.target === cy) cy.elements().removeClass("faded");
        });
        window.addEventListener("resize", function () {
          cy.resize();
          cy.fit(undefined, 12);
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
