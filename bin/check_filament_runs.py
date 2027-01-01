#!/usr/bin/env python3
"""Check the cell rules on a filament run record.

A cell keeps its kind for life. A cell inside a chain starts a new stretch of
nitrogen cells only while the chain has fewer than three, though a cut end can
add one more. A break leaves at least six cells on each side. This goes through
a record frame by frame and fails if a cell changes kind, a chain gains a fourth
or later stretch anywhere but at an end, or a chain is shorter than six cells.

Run from the repository root: python3 bin/check_filament_runs.py [run.json ...]
"""
import json
import sys

DASH = "assets/html/filament-run/run.json"
NITROGEN, MOST, SHORTEST = 1, 3, 6


def chains(frame):
    c, by = frame["cells"], {}
    for f, p, t in zip(c["filament"], c["position"], c["type"]):
        by.setdefault(f, []).append((p, t))
    return {f: [t for _, t in sorted(v)] for f, v in by.items()}


def stretches(types):
    return sum(t == NITROGEN and (k == 0 or types[k - 1] != NITROGEN) for k, t in enumerate(types))


def check(run):
    """(cells followed, faults, shortest and longest chain at the end)."""
    kind, faults, before = {}, [], {}
    for frame in run["frames"]:
        for i, t in zip(frame["cells"]["id"], frame["cells"]["type"]):
            if kind.setdefault(i, t) != t:
                faults.append((frame["t_h"], f"cell {i} changed kind"))
        now = chains(frame)
        for f, c in now.items():
            n = stretches(c)
            if n > max(MOST, before.get(f, 0)) and NITROGEN not in (c[0], c[-1]):
                faults.append((frame["t_h"], f"stretch {n} started inside a chain"))
            if len(c) < SHORTEST:
                faults.append((frame["t_h"], f"a chain of {len(c)}"))
        before = {f: stretches(c) for f, c in now.items()}
    sizes = [len(c) for c in now.values()]
    return len(kind), faults, min(sizes), max(sizes)


def main(paths):
    failed = False
    for path in paths:
        with open(path) as f:
            cells, faults, lo, hi = check(json.load(f))
        failed |= bool(faults)
        print(f"{'FAIL' if faults else 'ok'}  {path}: {cells} cells followed, {len(faults)} faults {faults[:3]}; {lo} to {hi} cells at the end")
    return int(failed)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:] or [DASH]))
