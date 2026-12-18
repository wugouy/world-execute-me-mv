#!/usr/bin/env python3
"""Generate external subtitles from the final audio-synced cues JSON.

Outputs in --outdir:
  <prefix>_bilingual.srt, <prefix>_en.srt, <prefix>_zh.srt, <prefix>_bilingual.vtt,
  subtitles_manifest.json. Never touches the MP4. Existing output files are overwritten.

Cues input: {"cues":[{id,actualStart,actualEnd,en,cn,...}]} or a list of such objects.
Exit 2 on missing fields, invalid cue times or overlapping cues (>=1ms).
"""
import argparse
import json
import re
import sys
from pathlib import Path


def tc(t: float) -> str:
    ms = int(round(max(0.0, t) * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def vttc(t: float) -> str:
    return tc(t).replace(",", ".")


def clean(s) -> str:
    return re.sub(r"\s+", " ", str(s or "").strip())


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("cues", type=Path)
    ap.add_argument("--outdir", type=Path, required=True)
    ap.add_argument("--prefix", default="MV_FINAL_bilingual")
    ap.add_argument("--max-duration", type=float, help="If set, assert every cue ends by this many seconds.")
    args = ap.parse_args()
    try:
        doc = json.loads(args.cues.read_text(encoding="utf-8-sig"))
    except Exception as e:
        print(f"FAIL: cannot read cues JSON: {e}", file=sys.stderr)
        return 2
    cues = doc.get("cues") if isinstance(doc, dict) else doc
    if not isinstance(cues, list) or not cues:
        print("FAIL: cues list missing/empty", file=sys.stderr)
        return 2
    errors = []
    clean_rows = []
    for c in cues:
        try:
            cid = c.get("id", c.get("id "))
            st, en = float(c["actualStart"]), float(c["actualEnd"])
            en_text, zh_text = clean(c.get("en", "")), clean(c.get("cn", c.get("zh", "")))
        except Exception as e:
            errors.append(f"bad cue: {c!r}: {e}")
            continue
        if not en_text:
            errors.append(f"cue {cid}: empty en")
        if st < 0 or en <= st:
            errors.append(f"cue {cid}: invalid times {st}..{en}")
        if args.max_duration is not None and en > args.max_duration + 0.001:
            errors.append(f"cue {cid}: end {en} beyond max duration {args.max_duration}")
        clean_rows.append({"id": cid, "actualStart": st, "actualEnd": en, "en": en_text, "zh": zh_text})
    clean_rows.sort(key=lambda c: c["actualStart"])
    for i in range(1, len(clean_rows)):
        prev, cur = clean_rows[i - 1], clean_rows[i]
        if cur["actualStart"] < prev["actualEnd"] - 0.001:
            errors.append(f"overlap: cue {prev['id']} ends {prev['actualEnd']}, cue {cur['id']} starts {cur['actualStart']}")
    if errors:
        print("FAIL:\n- " + "\n- ".join(errors), file=sys.stderr)
        return 2
    args.outdir.mkdir(parents=True, exist_ok=True)
    prefix = args.prefix

    def write_srt(name, body):
        out = []
        for i, c in enumerate(clean_rows, 1):
            out.append(f"{i}\n{tc(c['actualStart'])} --> {tc(c['actualEnd'])}\n{body(c)}\n")
        (args.outdir / name).write_text("\n".join(out), encoding="utf-8", newline="\n")

    write_srt(f"{prefix}_bilingual.srt", lambda c: c["en"] + "\n" + c["zh"])
    write_srt(f"{prefix}_en.srt", lambda c: c["en"])
    write_srt(f"{prefix}_zh.srt", lambda c: c["zh"])
    out = ["WEBVTT", ""]
    for i, c in enumerate(clean_rows, 1):
        out += [str(i), f"{vttc(c['actualStart'])} --> {vttc(c['actualEnd'])}", c["en"], c["zh"], " "]
    (args.outdir / f"{prefix}_bilingual.vtt").write_text("\n".join(out), encoding="utf-8", newline="\n")
    manifest = {
        "cues": len(clean_rows), "prefix": prefix, "sourceCues": str(args.cues),
        "embedded": False, "first": clean_rows[0], "last": clean_rows[-1],
        "files": [f"{prefix}_bilingual.srt", f"{prefix}_en.srt", f"{prefix}_zh.srt", f"{prefix}_bilingual.vtt"],
    }
    (args.outdir / "subtitles_manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"status": "OK", "outdir": str(args.outdir), "cues": len(clean_rows), "files": manifest["files"]}, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
