#!/usr/bin/env python3
"""Check the division rule on a filament run record.

A cell divides where it is and both halves keep its kind, so a filament that
hasn't broken holds the same runs of each kind in the same order from one frame
to the next, however long the runs get. This compares each filament with the one
its cells came from and fails if a run appears or disappears without a break.

Run from the repository root: python3 bin/check_filament_runs.py [run.json ...]
"""
import json
import sys

DASH = "assets/html/filament-run/run.json"


def filaments(frame):
    c, by = frame["cells"], {}
    for f, p, i, t in zip(c["filament"], c["position"], c["id"], c["type"]):
        by.setdefault(f, []).append((p, i, t))
    return {f: ([i for _, i, _ in sorted(v)], [t for _, _, t in sorted(v)]) for f, v in by.items()}


def runs(types):
    return [t for k, t in enumerate(types) if k == 0 or t != types[k - 1]]


def check(run):
    """(filament-frames checked, broken filaments, faults, shortest and longest at the end)."""
    seen, broke, faults, old = 0, 0, [], None
    for frame in run["frames"]:
        now = filaments(frame)
        if old is not None:
            home = {i: f for f, (ids, _) in old.items() for i in ids}
            parent = {f: next((home[i] for i in ids if i in home), None) for f, (ids, _) in now.items()}
            for f, (_, types) in now.items():
                if parent[f] is None or list(parent.values()).count(parent[f]) > 1:
                    broke += 1
                    continue
                seen += 1
                if runs(types) not in (runs(old[parent[f]][1]), runs(old[parent[f]][1])[::-1]):
                    faults.append((frame["t_h"], f))
        old = now
    sizes = [len(ids) for ids, _ in old.values()]
    return seen, broke, faults, min(sizes), max(sizes)


def main(paths):
    failed = False
    for path in paths:
        with open(path) as f:
            seen, broke, faults, lo, hi = check(json.load(f))
        failed |= bool(faults)
        print(
            f"{'FAIL' if faults else 'ok'}  {path}: {seen} filament-frames, {broke} skipped at a break, "
            f"{len(faults)} with a new run and no break; {lo} to {hi} cells at the end"
        )
    return int(failed)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:] or [DASH]))
