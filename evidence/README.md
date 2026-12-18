# Evidence index

This folder contains only **text/JSON evidence**, prompts, and hashes. No audio, lyrics, video, film frames, raw reference images, or raw AI RGBA outputs are included.

- `qa/keyword_coverage_check.json` — machine audit: 129 rows, native 84 / native_partial 5 / lead_in 22 / add_candidate 18 / unresolved 0.
- `qa/H03_stutter_fix.json` — old/new duplicate-frame measurement and replacement range for actual frames 3531–3983 (80 → 1 adjacent identical pairs).
- `qa/duplicate_old_B2_H03.json`, `qa/duplicate_new_H03Native.json` — tool outputs backing the H03 fix. Paths were sanitized to logical labels.
- `qa/final4k_check_av.json`, `qa/check_av_run.txt` — final film spec/assertions and full-decode pass (private MP4 file not included).
- `qa/ffprobe_final4k.json` — raw ffprobe summary of final film.
- `qa/selftest.json` — standalone repository checks (typecheck, silent still, portable cover finalization reproducibility, scripts).
- `cover-prompts/*.txt` — 12 prompts across R1/R2/R3; no reference image or model weights are included.
- `manifests/final-film.json` — final-film metadata/hashes and preserved-source hashes.
- `manifests/cover_R2E.json` — selected cover deliverable sizes/SHA-256.

Private media needed to re-run checks is intentionally absent; see `../docs/media-policy.md`. Scripts that produced these are in `../automation/` and `../skills/mv-production/scripts/`.
