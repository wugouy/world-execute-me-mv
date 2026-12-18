#!/usr/bin/env python3
"""Audit an MV keyword-coverage JSON (does not replace semantic review).

Usage:
  python check_keyword_coverage.py spec/keyword-coverage.json [--json-out report.json]

Expected core fields: totalCues, counts{native,native_partial,lead_in,add_candidate},
unresolved, resolvedCount, rows[{id,status,resolved,...}]. Missing optional fields are
reported, not invented. Exit 0 only when all rows resolve and counts agree.
"""
import argparse
import json
import sys
from collections import Counter
from pathlib import Path

ALLOWED = ("native", "native_partial", "lead_in", "add_candidate")


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("input", type=Path)
    ap.add_argument("--json-out", type=Path)
    args = ap.parse_args()
    try:
        doc = json.loads(args.input.read_text(encoding="utf-8-sig"))
    except Exception as e:
        print(f"FAIL: cannot read JSON: {e}", file=sys.stderr)
        return 2
    rows = doc.get("rows")
    if not isinstance(rows, list) or not rows:
        print("FAIL: rows must be a non-empty list", file=sys.stderr)
        return 2
    errors, warnings = [], []
    status_counts = Counter(str(r.get("status", "<missing>")) for r in rows)
    bad_status = sorted(k for k in status_counts if k not in ALLOWED)
    if bad_status:
        errors.append(f"unknown status values: {bad_status}")
    missing_id = [i for i, r in enumerate(rows) if r.get("id") in (None, "")]
    if missing_id:
        errors.append(f"rows without id: first index {missing_id[0]}")
    dupe_ids = sorted(k for k, n in Counter(str(r.get("id")) for r in rows).items() if n > 1)
    if dupe_ids:
        errors.append(f"duplicate cue ids: {dupe_ids[:10]}")
    unresolved_rows = []
    for r in rows:
        if r.get("status") == "unresolved" or r.get("resolved") is not True:
            unresolved_rows.append(str(r.get("id")))
    top_unresolved = doc.get("unresolved", 0)
    try:
        top_unresolved = int(top_unresolved)
    except Exception:
        errors.append("top-level 'unresolved' is not an integer")
        top_unresolved = 0
    total = len(rows)
    declared_total = doc.get("totalCues")
    if declared_total is not None and int(declared_total) != total:
        errors.append(f"totalCues={declared_total} != len(rows)={total}")
    expected_sum = sum(status_counts.get(k, 0) for k in ALLOWED)
    if expected_sum + top_unresolved != total:
        errors.append(f"status counts {dict(status_counts)} + top unresolved {top_unresolved} != rows {total}")
    declared_counts = doc.get("counts")
    if isinstance(declared_counts, dict):
        for k in ALLOWED:
            if k not in declared_counts:
                warnings.append(f"counts missing key '{k}'")
            elif int(declared_counts[k]) != status_counts.get(k, 0):
                errors.append(f"counts['{k}']={declared_counts[k]} != counted {status_counts.get(k, 0)}")
        extra = sorted(k for k in declared_counts if k not in ALLOWED)
        if extra:
            warnings.append(f"counts has extra keys: {extra}")
    else:
        warnings.append("no top-level counts object; computed status counts shown")
    if top_unresolved != len(unresolved_rows):
        errors.append(f"top unresolved={top_unresolved}, but unresolved/unresolved rows={len(unresolved_rows)}")
    resolved_decl = doc.get("resolvedCount")
    resolved_rows = total - len(unresolved_rows)
    if resolved_decl is not None and int(resolved_decl) != resolved_rows:
        errors.append(f"resolvedCount={resolved_decl} != resolved rows={resolved_rows}")
    missing_evidence = [str(r.get("id")) for r in rows if r.get("resolved") is True and not any(r.get(k) for k in ("evidence", "resolution", "carrier", "note"))]
    if missing_evidence:
        warnings.append(f"{len(missing_evidence)} resolved rows have no evidence/resolution/carrier/note field")
    report = {
        "file": str(args.input), "status": "PASS" if not errors else "FAIL",
        "totalCues": total, "counts": {k: status_counts.get(k, 0) for k in ALLOWED},
        "topUnresolved": top_unresolved, "resolvedRows": resolved_rows,
        "unresolvedIds": unresolved_rows,
        "errors": errors, "warnings": warnings,
        "note": "Keyword audit != semantic audit. Also complete per-cue lyric-event contract and mute/cover review.",
    }
    print(json.dumps(report, ensure_ascii=False, indent=2))
    if args.json_out:
        args.json_out.parent.mkdir(parents=True, exist_ok=True)
        args.json_out.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return 0 if not errors else 1


if __name__ == "__main__":
    raise SystemExit(main())
