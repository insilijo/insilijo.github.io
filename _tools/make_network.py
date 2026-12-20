# Builds assets/json/networks/*.json from the public, MIT-licensed
# borenstein-lab/microbiome-metabolome-curated-data repository.
# Usage: python3 _tools/make_network.py <processed_data/DATASET dir> <out.json> <|r| threshold>
# Method: top 15 prevalent genera (log10 relative abundance) and top 15
# high-confidence named metabolites by variance (log10), z-scored; Pearson r,
# Fisher z p-values, Benjamini-Hochberg; edges with |r| >= threshold and q < 0.05.
# Only the largest connected component is kept, and node positions are fixed
# here (Kamada-Kawai on a 16:9 canvas) so the figure looks the same on every load.
import sys, json, math
import numpy as np, pandas as pd, networkx as nx
d, out = sys.argv[1], sys.argv[2]
g = pd.read_csv(f"{d}/genera.tsv", sep="\t", index_col=0)
m = pd.read_csv(f"{d}/mtb.tsv", sep="\t", index_col=0)
mp = pd.read_csv(f"{d}/mtb.map.tsv", sep="\t")
common = g.index.intersection(m.index); g, m = g.loc[common], m.loc[common]
n = len(common)
# microbes: relative abundance -> keep prevalent genera, log10 with pseudocount
g = g.div(g.sum(axis=1), axis=0)
prev = (g > 0).mean()
g = g.loc[:, prev >= 0.5]
gtop = g.mean().sort_values(ascending=False).index[:15]
G = np.log10(g[gtop] + 1e-6)
# metabolites: high-confidence named compounds only
hc = mp[(mp["High.Confidence.Annotation"] == True)]
names = {c: c.split(": ", 1)[1] for c in hc["Compound"] if ": " in c and c.split(": ", 1)[1] not in ("NA", "nan", "")}
mm = m[[c for c in m.columns if c in names]]
mm = mm.loc[:, mm.notna().mean() >= 0.9]
mm = np.log10(mm.fillna(mm.min()/2) + 1)
mtop = mm.var().sort_values(ascending=False).index[:15]
M = mm[mtop]
X = pd.concat([G, M], axis=1)
X = (X - X.mean()) / X.std()   # z-score per feature
R = np.corrcoef(X.values, rowvar=False)
cols = list(X.columns); k = len(cols)
pairs = []
for i in range(k):
    for j in range(i+1, k):
        r = max(min(R[i, j], 0.999999), -0.999999)
        z = math.atanh(r) * math.sqrt(n - 3)
        p = math.erfc(abs(z) / math.sqrt(2))
        pairs.append((i, j, r, p))
# Benjamini-Hochberg
ps = sorted(range(len(pairs)), key=lambda t: pairs[t][3]); q = [0]*len(pairs); prevq = 1.0
for rank, idx in reversed(list(enumerate(ps, 1))):
    prevq = min(prevq, pairs[idx][3] * len(pairs) / rank); q[idx] = prevq
thr = float(sys.argv[3]) if len(sys.argv) > 3 else 0.6
edges = [(i, j, r, q[t]) for t, (i, j, r, p) in enumerate(pairs) if abs(r) >= thr and q[t] < 0.05]
H = nx.Graph(); H.add_edges_from((i, j) for i, j, r, qq in edges)
lcc = max(nx.connected_components(H), key=len)
edges = [e for e in edges if e[0] in lcc]
H = H.subgraph(lcc).copy()
pos = nx.kamada_kawai_layout(H, scale=1.0)
xs = np.array([p[0] for p in pos.values()]); ys = np.array([p[1] for p in pos.values()])
if (xs.max() - xs.min()) < (ys.max() - ys.min()):   # lay the long axis horizontally
    pos = {k: (v[1], v[0]) for k, v in pos.items()}
    xs, ys = ys, xs
def place(k):
    x, y = pos[k]
    return {"x": round(float((x - xs.min()) / (xs.max() - xs.min()) * 1600), 1),
            "y": round(float((y - ys.min()) / (ys.max() - ys.min()) * 900), 1)}
used = sorted(lcc)
def label(c):
    if c in names: return str(names[c])
    return c.split(";")[-1].replace("g__", "")
els = []; seen = {}
for i in used:
    c = cols[i]; kind = "metabolite" if c in names else "microbe"
    lb = label(c); seen[lb] = seen.get(lb, 0) + 1
    if seen[lb] > 1: lb = f"{lb} ({seen[lb]})"
    els.append({"data": {"id": f"n{i}", "label": lb, "kind": kind, "degree": H.degree(i)}, "position": place(i)})
for i, j, r, qq in edges:
    els.append({"data": {"id": f"e{i}_{j}", "source": f"n{i}", "target": f"n{j}", "r": round(float(r), 3), "q": float(f"{qq:.2e}"), "sign": "pos" if r > 0 else "neg", "cross": (cols[i] in names) != (cols[j] in names)}})
meta = {"dataset": "FRANZOSA_IBD_2019", "samples": int(n), "microbes": len(gtop), "metabolites": len(mtop), "threshold": thr, "edges": len(edges), "cross_edges": sum(1 for e in els if e["data"].get("cross")), "nodes": len(used)}
json.dump({"meta": meta, "elements": els}, open(out, "w"), indent=0)
print(meta)
