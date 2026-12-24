#!/usr/bin/env python3
"""Check the run data behind the "How to build a filament" page.

An unbroken filament holds its diazocytes in one block, and a second block may
only turn up across a break: PPPDPPP passes, PPPDPPDDDDPPPPP doesn't. This checks
every filament in every frame the page and its dashboard publish. The run where
any cell divides is the fault step 5 shows, so it has to fail.

Run from the repository root: python3 bin/check_filament_runs.py
"""
import json
import re
import sys

BUILD = "assets/html/filament-build/data.json"
DASH = "assets/html/filament-run/run.json"


def blocks(chain):
    return len(re.findall("D+", chain.upper()))


def rows(frames):
    """Chains from the walkthrough's rows: '/' between founders, ' ' at a break."""
    return [c for frame in frames for row in frame.split("/") for c in row.split()]


def record(run):
    """Chains from a run record, each in order along the filament."""
    out, dz = [], run["cell_types"].index("DZ")
    for frame in run["frames"]:
        c, by = frame["cells"], {}
        for f, p, t in zip(c["filament"], c["position"], c["type"]):
            by.setdefault(f, []).append((p, "D" if t == dz else "P"))
        out += ["".join(t for _, t in sorted(v)) for v in by.values()]
    return out


def main():
    data, run = json.load(open(BUILD)), json.load(open(DASH))
    sets = {f"step 7, run {i}": rows(r["rows"]) for i, r in enumerate(data["runs"], 1)}
    sets["opening figure"] = rows(data["tap"])
    sets["step 5, only the ends"] = rows(data["grow"][1])
    sets["dashboard"] = record(run)
    failed = False
    for name, chains in sets.items():
        bad = [c for c in chains if blocks(c) > 1]
        failed |= bool(bad)
        print(f"{'FAIL' if bad else 'ok'}  {name}: {len(chains)} filament-frames, {len(bad)} with a second block {bad[:3] or ''}")
    fault = [c for c in rows(data["grow"][0]) if blocks(c) > 1]
    failed |= not fault
    print(f"{'ok' if fault else 'FAIL'}  step 5, any cell divides: {len(fault)} with a second block, as it should")
    return int(failed)


if __name__ == "__main__":
    sys.exit(main())
