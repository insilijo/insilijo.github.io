#!/usr/bin/env python3
"""Check the division rule on a filament run record.

A cell inside a filament can't divide unless the filament breaks there. A
division inside an unbroken filament leaves new cells between two cells that
were already in it, so this compares each frame with the one before and looks
for new cells with old ones on both sides.

Run from the repository root: python3 bin/check_filament_runs.py [run.json ...]
"""
import json
import sys

DASH = "assets/html/filament-run/run.json"


def chains(frame):
    c, by = frame["cells"], {}
    for f, p, i in zip(c["filament"], c["position"], c["id"]):
        by.setdefault(f, []).append((p, i))
    return [[i for _, i in sorted(v)] for v in by.values()]


def inner_divisions(run):
    """(checked filament-frames, [(hour, filament)] with new cells between old ones)."""
    seen, bad, old = 0, [], None
    for frame in run["frames"]:
        now = chains(frame)
        if old is not None:
            for chain in now:
                seen += 1
                kept = [k for k, i in enumerate(chain) if i in old]
                if kept and kept[-1] - kept[0] + 1 != len(kept):
                    bad.append((frame["t_h"], chain))
        old = {i for chain in now for i in chain}
    return seen, bad


def main(paths):
    failed = False
    for path in paths:
        with open(path) as f:
            seen, bad = inner_divisions(json.load(f))
        failed |= bool(bad)
        print(f"{'FAIL' if bad else 'ok'}  {path}: {seen} filament-frames, {len(bad)} with a division inside")
    return int(failed)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:] or [DASH]))
