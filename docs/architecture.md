# Architecture — ME.OS in Remotion

## 1. Overview

The final film is a 212.333-second 2D screen-native reinterpretation of `world.execute(me);`. Everything is deterministic React + Remotion + CSS/SVG; no video clips, official MV frames or third-party illustration assets are composited. All colors, windows, characters, icons, geometry, sparklines, grids and typographic overlays are code.

- Design canvas: **1920×1080** at 60 fps.
- Final output: **3840×2160**, produced by Remotion `--scale=2` vector rasterization, 12740 PNG frames.
- Source entry for final: `remotion/src/world-execute-v3/full/entry.tsx`.
- Final-master pipeline: Remotion PNG sequence + full-length original WAV → FFmpeg libx264 High@L5.2 CRF17, AAC 320k, MP4 faststart; **no subtitle stream**. (Audio and final master are not distributed here.)

## 2. Source layout

```text
remotion/src/world-execute-v3/
├─ full/
│  ├─ entry.tsx                # all compositions + final 4K batch wrappers
│  ├─ ActA.tsx                 # boot / install / setup / simulation entry
│  ├─ ActT.tsx                 # title/command hook 16–29.7s
│  ├─ ActG.tsx                 # geometry: points, dimension, circumference, tangents, limits, AC/DC
│  ├─ ActH.tsx                 # 47.7–74s: blind/deeply, AD/BC, H03 six-cell stimulus, RUN; H03Native
│  ├─ ActI.tsx                 # 74–120.8s: offerings, god/gender/day-night, trance, completion, five-left tray
│  ├─ ActJ1.tsx / ActJ05.tsx   # isolation, fragment cleanup, access/arguments, queue intro
│  ├─ ActL1.tsx / ActL07.tsx   # execution, return/undo, study, love, final red key, shut-down
│  ├─ Phase2*.tsx              # native lyric/phase-2 components
│  ├─ NativeKeywordOverlay.tsx # 13 in-world vector keyword carriers ported from prototypes
│  ├─ G04Variants.tsx          # G04 alternates
│  ├─ audioSyncMap.generated.ts # authored-time -> actual-audio-time mapping
│  └─ phase2SampleCues.generated.ts
├─ semantic/                   # original component samples/variants + shared font/color helpers
├─ semantic-v2/                # final J/K/L semantic sample components (used by entry)
└─ sample/                     # early standalone execution sample
```

Fonts are under `remotion/public/world-execute-v3/fonts/`: Space Grotesk, IBM Plex Mono Regular/Bold, Archivo Black, Instrument Serif Regular/Italic, each with its OFL text. Font faces are loaded through `fontFaceCss()` / `useMeosFonts()` in `semantic/shared.tsx` and `staticFile()`.

## 3. Compositions and final frames

| Composition | Actual frame range | Duration | Notes |
|---|---:|---:|---|
| `MeosFinalB1` | 0–1782 | 1783 | Act A/T first part |
| `MeosFinalB2` | 1783–4442 | 2660 | Act G/H; actual frames 3531–3983 natively replaced by `H03Native` (453 frames) |
| `MeosFinalB3I` | 4443–7099 | 2657 | Act I incl. I11 five-left tray |
| `MeosFinalB3J` | 7100–8819 | 1720 | Act J |
| `MeosFinalB4` | 8820–12739 | 3920 | Act L (execution/love/end) |
| `MeosFinalFull` | 0–12739 | 12740 | single-composition preview; master was rendered in the five batches |

Each batch wrapper uses `useSyncFrame()` local frames and `AudioSyncShift` to map authored scene time to actual audio time. `NativeKeywordOverlay` receives `t = (batchOffset + f)/60`.

### Why B2 is special

`ActH.tsx` includes both the original H03 renderer and `H03Native` (starts at actual 58.85s). Normal B2 playback uses time-mapped `AudioSyncShift`, which is fine for slow motion but **not** for the rapid six-cell stimulus segment: rounding the stretched mapping produced repeated frames. The final `MeosFinalB2` conditionally mounts `H03Native` for local frames 1748–2200 and otherwise renders `SyncBatch2GH`. `MeosFinalFull` overlays the same `Sequence from={3531} durationInFrames={453}`. Keep these two splices when editing.

## 4. I11 state machine (ActI.tsx)

- Five memento slots: `heart`, `eggplant`, `tomato`, `cat`, `halo` (x 527/651/775/899/1023, w 116) + completion badge slot (x 1147, w 246).
- Five drop times are authored per cue; `timeAnchor`/actual drops are ~111.55 / 112.70 / 113.55 / 114.40 / 115.20s.
- Each slot transitions to a dashed native `LEFT / 离开` slot; face, footer copy, decay and `HELD n OF 5` all use the same `DROPS.length` / `SLOTS.slice(0,5)`.
- Cat droop binds to `slot.kind === "cat"`, halo uses `slot.kind === "halo"`; do not reintroduce fixed index special cases such as the removed 18×18 dark square.
- `MiniMemento` narrows out `badge` via `slot.kind !== "badge"` guard (needed for strict TypeScript).

## 5. Layer model

1. **World/background**: paper mesh backgrounds, large fields of ivory, cobalt, acid yellow, signal red; desktop and windows.
2. **Scene actors**: ME window (bracket face), YOU cursor, controls, offerings, tray, execution rings.
3. **Native text / overlays**: scene text belongs to its window/label/chip; `NativeKeywordOverlay` draws only the 13 approved object-level vector carriers for FIT02/FIT03 cues whose native art lacked a keyword; `LEFT` is native in ActI, not overlay.
4. **State evidence**: bottom status strips and icon counts (e.g. `HELD n OF 5`) are part of the machine state, not decorative HUD.

## 6. Time base

- `phase1_lyrics/lyrics.cues.json` (private source data) held 129 cue actualStart/End values derived from the final audio line-retime table. The repo does not redistribute that file because it contains full lyrics; timing principles are in `docs/timing-and-smoothness.md`.
- `audioSyncMap.generated.ts` maps authored scene times to actual audio times. For rapid sequences, prefer native-time components (as `H03Native`) over stretching integer frames.

## 7. Determinism and native output

No random seed or wall-clock dependency is used in the v3 render; output is a pure function of frame number and source code. Fonts are bundled local files. For the final, every frame was rendered as PNG at scale 2; FFmpeg only raster-range conversion/encoding, not spatial upscaling. The cover pipeline is separate and does not affect film source.
