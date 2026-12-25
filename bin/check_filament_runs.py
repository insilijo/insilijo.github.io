#!/usr/bin/env python3
"""Check the division rule on a filament run record.

Only the two end cells of a chain may divide, and the new cell goes on the
outside. So in a chain that hasn't broken, every middle cell of one frame is
still there in the next, in the same order and of the same kind, and anything
new sits outside them. This compares each chain with the one its cells came from
and fails if a middle cell divided, moved or changed kind without a break. A
chain that lost a cell to starvation is skipped, and so is one that broke.

Run from the repository root: python3 bin/check_filament_runs.py [run.json ...]
"""
import json
import sys

DASH = "assets/html/filament-run/run.json"


def filaments(frame):
    c, by = frame["cells"], {}
    for f, p, i, t in zip(c["filament"], c["position"], c["id"], c["type"]):
        by.setdefault(f, []).append((p, i, t))
    return {f: [(i, t) for _, i, t in sorted(v)] for f, v in by.items()}


def holds(chain, middle):
    """Whether ``middle`` runs unbroken through ``chain``, either way round."""
    n = len(middle)
    return any(m == chain[k : k + n] for m in (middle, middle[::-1]) for k in range(len(chain) - n + 1))


def check(run):
    """(chain-frames checked, chains skipped at a break, faults, shortest and longest at the end)."""
    seen, broke, faults, old, deaths = 0, 0, [], None, 0
    for frame in run["frames"]:
        now, died = filaments(frame), frame["snapshot"].get("deaths", 0)
        if old is not None and died == deaths:
            home = {i: f for f, chain in old.items() for i, _ in chain}
            parent = {f: next((home[i] for i, _ in chain if i in home), None) for f, chain in now.items()}
            heirs = list(parent.values())
            for f, chain in now.items():
                if parent[f] is None or heirs.count(parent[f]) > 1:
                    broke += 1
                    continue
                before = old[parent[f]]
                if len(chain) < len(before):  # the other piece holds only new cells
                    broke += 1
                    continue
                seen += 1
                if not holds(chain, before[1:-1]):
                    faults.append((frame["t_h"], f))
        old, deaths = now, died
    sizes = [len(chain) for chain in old.values()]
    return seen, broke, faults, min(sizes), max(sizes)


def main(paths):
    failed = False
    for path in paths:
        with open(path) as f:
            seen, broke, faults, lo, hi = check(json.load(f))
        failed |= bool(faults)
        print(
            f"{'FAIL' if faults else 'ok'}  {path}: {seen} chain-frames, {broke} skipped at a break, "
            f"{len(faults)} where a middle cell changed; {lo} to {hi} cells at the end"
        )
    return int(failed)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:] or [DASH]))
