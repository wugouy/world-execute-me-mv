# world.execute(me); · ME.OS — open-source MV engineering

> A lyric-driven, interface-native 2D fan MV project: **lyrics → world-state events → low-res review → native 4K60 rendering → semantic / smoothness QA**.  
> This repository opens the **method, source code, tools, prompts and verification evidence**, not the copyrighted song audio or the soundtrack-bearing film.

**Unofficial, non-commercial fan work.** Not affiliated with, sponsored by, authorized by, or endorsed by Mili, the songwriters, performers, recording rights holders, Eodslv, or any referenced creator. **AI disclosure:** AI tools assisted with code/documentation/QA automation and image generation; the animation is deterministic React/Remotion/CSS/SVG code; the selected cover was generated locally with Qwen-Image 2.1 and cleaned programmatically.

![Selected R2E cover (CC BY-NC 4.0)](media/cover_R2E/COVER_R2E_FINAL_clean_2048x1152.jpg)

## What is here

- `remotion/` — a minimal standalone Remotion 4.0.548 project with the actual 2D ME.OS v3 source and bundled OFL fonts. No audio, lyrics, or reference frames.
- `skills/mv-production/` — the reusable MV production skill (core gates, style packs, templates, QA scripts, case notes).
- `automation/` — local ComfyUI/Qwen-Image 2.1 cover runner, selected R2E cleanup/exporter, keyword-coverage / duplicate-frame / A/V checks, external subtitle generator.
- `docs/` — architecture, workflow, lyric contract, timing/smoothness, QA evidence, rights and media policy.
- `evidence/` — sanitized machine-check results and the 12 cover prompts from three iteration rounds.
- `media/cover_R2E/` — the selected final cover kit, released under **CC BY-NC 4.0**.

## Verified results (summary)

- Final film (not redistributed): **3840×2160 @ 60 fps**, 12740 frames, 212.333333 s, H.264 High@L5.2 yuv420p tv bt709, AAC LC 48k stereo; 138,653,189 bytes; SHA-256 `FD4127A18B7BBA19DBF174EA47870E536890718EC55183739D2290496D908C74`.
- Streams: video 1 + audio 1 + **subtitle 0**; full video decode = 12740 frames; full audio decode exit 0.
- Native source: Remotion `--scale=2` produces 3840×2160 PNGs from the 1920×1080 design; the final film is not an upscaled 1080/540 proxy.
- H03 smoothness fix: actual frames 3531–3983 (58.85–66.383 s), adjacent identical PNG pairs **80 → 1** after switching to `H03Native` at native 60 fps.
- I11 five-line sequence: 5 memento icons (heart, eggplant, tomato, cat, halo) = 5 drops = 5 native `LEFT` slots; `HELD 5→0`; no leftover black box.
- 129 lyric cues audited: native 84 / native_partial 5 / lead_in 22 / add_candidate 18; unresolved 0. Keyword coverage is not a substitute for semantic review.

## Quick start

```bash
cd remotion
npm ci
npm run typecheck
npm run studio
npm run render:still:example
```

The source compiles and renders silent frames without the audio. To reproduce the full film, bring your own rights-cleared WAV, render the five final batches at scale 2 with PNG sequences, concatenate in order and mux with FFmpeg. See [docs/reproducibility.md](docs/reproducibility.md).

## License boundaries

- **Code** (Remotion source, automation and code-level skill scripts): **MIT** (`LICENSE`).
- **Original documentation/workflows**: **CC BY 4.0** (`LICENSE-CC-BY-4.0.md`).
- **`media/cover_R2E/`**: **CC BY-NC 4.0**; non-commercial sharing/adaptation only (`media/cover_R2E/LICENSE.md`).
- **Not included / not licensed here**: Mili's song/recording/lyrics/artwork; Eodslv PV and other reference assets; full subtitles with lyrics; the soundtrack-bearing film; MOSS-Image / Qwen-Image 2.1 weights. See [NOTICE.md](NOTICE.md) and [THIRD_PARTY.md](THIRD_PARTY.md).

## Credits and references

- Song: Mili — “world.execute(me);”. Lyrics: momocashew (Cassie Wei); Music: momocashew (Cassie Wei), Yamato Kasai; Arrangement: Yamato Kasai; Vocals: Mili; Mixing: Satoshi Yoneda; Mastering: KIMKEN STUDIO; official MV artwork: Kazuki Takakura.
- Direct methodological reference: Eodslv / 땡닢 2017 fan PV (Bilibili `BV1sx411C75U`; original link `cn4M-fH08XY` noted by mirror). Only broad method-level ideas borrowed; no frames, UI, copy, or shot list reused.
- Mili's official [Copyright Guidelines](https://projectmili.com/copyright-guidelines) permit personal non-profit/non-commercial derivative works, require permission for commercial use, and ask for clear AI labeling. No official endorsement is claimed.
- Cover generation used local **Qwen-Image 2.1** (Qwen Research License Agreement; outputs not part of licensed materials and users retain rights to generated images per Qwen's public clarification). **MOSS-Image** is Apache-2.0. No model weights are distributed; see [THIRD_PARTY.md](THIRD_PARTY.md).
