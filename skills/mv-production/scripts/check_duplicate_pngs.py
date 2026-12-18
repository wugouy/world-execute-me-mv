#!/usr/bin/env python3
"""Report adjacent identical PNGs in a rendered frame sequence (stutter/retime probe).

Usage:
  python check_duplicate_pngs.py RENDER_DIR [--start-index 0] [--count N]
         [--pattern "*.png"] [--hash sha256|md5] [--max-identical-pairs N]
         [--json-out report.json]

Files are sorted lexicographically: ensure zero-padding is consistent. Hash equality
detects exactly identical PNG bytes, not near-identical content or low-motion design.
Exit 0 when no max threshold is exceeded (or none set); exit 1 when over threshold or
when count/start is invalid. Inspect reported hotspots visually and per timing rules.
"""
import argparse
import hashlib
import json
import sys
from pathlib import Path


def digest(path: Path, algo: str) -> str:
    h = hashlib.new(algo)
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("render_dir", type=Path)
    ap.add_argument("--pattern", default="*.png")
    ap.add_argument("--start-index", type=int, default=0)
    ap.add_argument("--count", type=int)
    ap.add_argument("--hash", choices=("sha256", "md5"), default="sha256")
    ap.add_argument("--max-identical-pairs", type=int)
    ap.add_argument("--json-out", type=Path)
    args = ap.parse_args()
    if not args.render_dir.is_dir():
        print(f"FAIL: directory not found: {args.render_dir}", file=sys.stderr)
        return 2
    files = sorted(args.render_dir.glob(args.pattern), key=lambda p: p.name)
    if args.start_index < 0 or args.start_index >= len(files):
        print(f"FAIL: start-index {args.start_index} outside found files ({len(files)})", file=sys.stderr)
        return 2
    files = files[args.start_index:]
    if args.count is not None:
        if args.count <= 0:
            print("FAIL: count must be > 0", file=sys.stderr)
            return 2
        if len(files) < args.count:
            print(f"FAIL: requested {args.count} frames, only {len(files)} available", file=sys.stderr)
            return 2
        files = files[:args.count]
    prev_digest, prev_name, prev_pos = None, None, None
    dup_pairs, runs, current_run = [], [], None
    for pos, p in enumerate(files):
        d = digest(p, args.hash)
        if prev_digest is not None and d == prev_digest:
            dup_pairs.append({"previous": prev_name, "current": p.name, "current_position": pos})
            if current_run is None:
                current_run = {"start_frame": prev_name, "end_frame": p.name, "identical_pairs": 1}
            else:
                current_run["end_frame"] = p.name
                current_run["identical_pairs"] += 1
        elif current_run is not None:
            runs.append(current_run)
            current_run = None
        prev_digest, prev_name, prev_pos = d, p.name, pos
    if current_run is not None:
        runs.append(current_run)
    exceeded = args.max_identical_pairs is not None and len(dup_pairs) > args.max_identical_pairs
    report = {
        "directory": str(args.render_dir), "pattern": args.pattern, "hash": args.hash,
        "start_index": args.start_index, "analyzedFrames": len(files),
        "firstFile": files[0].name, "lastFile": files[-1].name,
        "identicalAdjacentPairs": len(dup_pairs), "duplicateRuns": runs,
        "duplicatePairs": dup_pairs[:100], "duplicatePairsTruncated": len(dup_pairs) > 100,
        "maxIdenticalPairs": args.max_identical_pairs, "thresholdExceeded": exceeded,
        "status": "FAIL" if exceeded else "PASS",
        "note": "Only byte-identical adjacent PNGs counted. PASS does not prove visual smoothness; review content/motion and contact sheets.",
    }
    print(json.dumps(report, ensure_ascii=False, indent=2))
    if args.json_out:
        args.json_out.parent.mkdir(parents=True, exist_ok=True)
        args.json_out.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return 1 if exceeded else 0


if __name__ == "__main__":
    raise SystemExit(main())
