# Changelog

All notable changes to the open-source MV engineering repo are recorded here.

## [0.1.0] — 2026-12-19 — first public release

### Added

- Standalone Remotion 4.0.548 project for the finished 2D interface-native MV source:
  - `ActA`, `ActT`, `ActG`, `ActH`, `ActI`, `ActJ1`, `ActJ05`, `ActL1`, `ActL07`, phase-2 samples, `semantic` / `semantic-v2` components.
  - Final batch wrappers `MeosFinalB1/B2/B3I/B3J/B4` and `MeosFinalFull`.
  - OFL fonts (Space Grotesk, IBM Plex Mono, Archivo Black, Instrument Serif) with license texts.
- `skills/mv-production`: core MV rules, 7 references, 5 style packs (1 validated + 4 starter), templates, 4 QA scripts, ME.OS 2026 case notes and pilot validation.
- Cover automation: local ComfyUI/Qwen-Image 2.1 runner and the selected R2E cleanup/exporter; 12 prompts from 3 iterations.
- QA evidence: final 4K60 stream/frame/decoding results, H03 stutter fix (80→1 adjacent identical frame pairs), keyword coverage 129 cues, duplicate-frame and keyword-coverage tool outputs.
- Selected final cover kit `media/cover_R2E/` (2048×1152, 1280×720, 1:1 crop, explicitly-labelled upscaled 4K derivative), under CC BY-NC 4.0.
- Documentation: architecture, workflow, lyric contract, timing/smoothness, QA evidence, rights/model-license boundaries, media policy, reproducibility, contributing/security/conduct.

### Known limitations

- 4K cover files are upscaled from the 2048×1152 Qwen output (not native model 4K) and explicitly labelled.
- Keyword coverage audit does not replace mute-and-cover semantic review.
- 2D illustration, particle, 2.5D and 3D style packs are starter material, not validated styles.
- `MeosFinalB2` natively splices `H03Native` for actual frames 3531–3983; keep this splice when editing timing. `MeosFinalFull` is a single-composition preview; long-form master was rendered in 5 batches.
- No copyrighted audio, full lyrics/subtitles, reference frames, final film or model weights are distributed here.
