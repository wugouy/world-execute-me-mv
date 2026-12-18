# QA evidence — final 4K60 fan MV

All values below were measured on the accepted final render before packaging this repository. The film, frames, WAV and subtitle files themselves are not redistributed; proof files are in `evidence/qa/`.

## 1. Final film specification

| Field | Value |
|---|---|
| Video | 3840×2160, 60 fps, 12740 frames, 212.333333 s |
| Video codec | H.264 High@L5.2, yuv420p, tv range, bt709 primaries/transfer/matrix, ~4.90 Mbps |
| Audio | AAC LC, 48000 Hz, stereo, ~314 kbps (target 320k), full original WAV soundtrack |
| Container | MP4, overall ~5.22 Mbps, faststart |
| File size / SHA-256 | 138,653,189 bytes / `FD4127A18B7BBA19DBF174EA47870E536890718EC55183739D2290496D908C74` |
| Streams | 1 video + 1 audio + **0 subtitle** |
| Full video decode | `frame=12740`, exit 0 (`check_av.py --decode` and raw ffmpeg log) |
| Full audio decode | exit 0 |
| Native source | Remotion `--scale=2` PNG sequence from 1920×1080 design; no upscaled film proxy |
| Source WAV | SHA-256 `83D326C52AA192BD1803CB9257C9C511EB1037EA83044E26B82B7C6A6EA91184` (preserved, unmodified) |
| Previous 1080p60 master | SHA-256 `91B2B9B47E416DFBEA6C51884575C0AC49343861AD605265FBFE2DEF38F67737` (preserved, not overwritten) |

Evidence files: `evidence/qa/ffprobe_final4k.json`, `evidence/qa/final4k_check_av.json`, `evidence/qa/check_av_run.txt`.

## 2. Native render batches

| Batch | Actual frame range | Frames |
|---|---:|---:|
| MeosFinalB1 | 0–1782 | 1783 |
| MeosFinalB2 | 1783–4442 | 2660 |
| MeosFinalB3I | 4443–7099 | 2657 |
| MeosFinalB3J | 7100–8819 | 1720 |
| MeosFinalB4 | 8820–12739 | 3920 |
| **Total** | 0–12739 | **12740** |

The five batches were joined in order by hardlink into the final `element-0000..12739` sequence. Every expected source PNG existed; no gaps. B2 includes the native H03 splice described below.

## 3. H03 smoothness fix evidence

- Range: actual frames **3531–3983**, 58.85–66.383 s (453 frames at 60 fps).
- Old mapped B2 (`start-index 1748`, count 453): **80** adjacent byte-identical PNG pairs; `--max-identical-pairs 0` exit 1.
- New native H03 (`H03Native_fix_4k`, 453 frames): **1** pair (last hold `element-451→452`); `--max-identical-pairs 1` exit 0.
- Replacement frames hash compared after linking the final sequence: mismatch count **0**.
- Source-level permanent fix in `MeosFinalB2` and `MeosFinalFull`; see `docs/architecture.md` / `docs/timing-and-smoothness.md`.

Evidence: `evidence/qa/H03_stutter_fix.json`, `duplicate_old_B2_H03.json`, `duplicate_new_H03Native.json`.

## 4. I11 five-left semantic/state check (cue72–76)

- 5 memento icons initially: heart / eggplant / tomato / cat / halo; one drops per cue.
- 5 final empty slots with native `LEFT / 离开`; `HELD n OF 5` decreases 5→4→3→2→1→0.
- Approximately actual drop times: 111.55 / 112.70 / 113.55 / 114.40 / 115.20 s.
- The former residual dark square after the halo disappeared is removed; halo now follows the same empty-slot rule.
- Key visual checks: 111.20s before drops (5 icons); 111.90s after first drop; 112.90, 113.75, 114.60; 115.70s all five LEFT with no black square. This verification was by inspecting final 4K frames/contact sheet (contact sheet not included in repo to avoid extra media; crop images are not required for reproduction).
- Retrodictive contract: `skills/mv-production/validation/meos-pilot/contract.md`; case summary: `skills/mv-production/case-notes/meos-2026.md`.

## 5. Keyword coverage audit

Tool: `automation/qa/check_keyword_coverage.py` on the 129-cue coverage JSON (private source file contains lyrics, not included).

```json
{"status":"PASS","totalCues":129,"counts":{"native":84,"native_partial":5,"lead_in":22,"add_candidate":18},"topUnresolved":0,"resolvedRows":129,"errors":[]}
```

Evidence: `evidence/qa/keyword_coverage_check.json`. This audit verifies row/count consistency only; semantic pass comes from per-cue contracts, mute/cover review and user review. The I11 “5 lines vs 4 icons” bug proves keyword coverage alone is insufficient.

## 6. External subtitle generation test

`automation/subtitle/make_external_subs.py` generated bilingual/en/zh SRT + bilingual VTT from the final actual-time cue JSON (129 cues, max duration 212.333333s) with exit 0. Regenerated bilingual SRT was byte-identical to the delivered subtitle file. The delivered MP4 was separately checked for 0 subtitle streams. Subtitle files are not redistributed here because they contain full lyrics; see `docs/media-policy.md`.

## 7. QA tools and limits

| Tool | Checks | Does not check |
|---|---|---|
| `check_keyword_coverage.py` | JSON schema basics, status counts, total cues, row resolution, top unresolved=0 | semantic accuracy, motion quality |
| `check_duplicate_pngs.py` | byte-identical adjacent PNG pairs in sorted sequence | near-identical content, judder from low-motion design, narrative quality |
| `check_av.py` | container/stream/video spec, frame/duration expectations, optional full decode, subtitle stream count | visual quality, licence scope |
| `make_external_subs.py` | cue sorting, time validity, no overlaps, SRT/VTT generation, manifest | whether subtitle wording is a good translation |

## 8. Self-test in the standalone repo

`evidence/qa/selftest.json` records the tests performed during packaging: standalone Remotion `npm ci` + `tsc --noEmit` passed, a silent still rendered at 1920×1080 (1,250,613 bytes), `finalize_cover.py` reproduced the delivered R2E master byte-for-byte, and the copied QA tools passed on the archived inputs.
