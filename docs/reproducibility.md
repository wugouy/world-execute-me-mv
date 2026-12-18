# Reproducibility — build and render your own copy

## Prerequisites

- Node.js `^20.19.0 || ^22.13.0 || >=24` and npm
- Python 3.10+ for QA/cover scripts (standard library for QA; Pillow + NumPy + OpenCV for `finalize_cover.py`)
- FFmpeg/FFprobe for muxing, probes and full-decode QA
- Your own rights-cleared full soundtrack WAV (not distributed here)
- Optional: local ComfyUI with Qwen-Image 2.1 weights for regenerating cover candidates (not required to render the existing animation source)

## 1. Install and verify the standalone source

```bash
cd remotion
npm ci
npm run typecheck
npm run render:still:example
```

Expected still: `out/still.png` at 1920×1080 (source frame 206 of `MeosFinalB1`). If headless browser download is blocked, pass `--browser-executable /path/to/chrome-headless-shell-or-chrome`.

If you only want to explore compositions: `npm run studio`.

## 2. Render final 4K60 frames (silent)

```bash
# for B1--B4 (5 batches); use your own output directories
npm run render:final-b1
npm run render:final-b2
npm run render:final-b3i
npm run render:final-b3j
npm run render:final-b4
```

or invoke directly for each composition/out dir, for example:

```bash
npx remotion render src/world-execute-v3/full/entry.tsx MeosFinalB3I out/final_b3i \
  --sequence --image-format=png --muted --scale=2 --concurrency=6
```

Notes:
- These are silent frame renders; the original film was muxed with its soundtrack in FFmpeg after rendering. No WAV path is imported by the Remotion source and none should be committed.
- `MeosFinalB2` includes the native `H03Native` replacement for local frames 1748–2200. Do not substitute the un-spliced `SyncBatch2GH` for those frames; doing so reintroduces stutter.
- Batch sizes: B1 **1783**, B2 **2660**, B3I **2657**, B3J **1720**, B4 **3920** → total **12740**.
- Output PNG naming depends on batch/composition; inspect your output directory and normalize zero-padding carefully. Remotion may name sequences `element-0000.png` or `element-000.png`. Use a join step that maps files to the correct global frame indices.

### Join frames (PowerShell example pattern)

```powershell
# verify first/last frame names and counts for each batch first!
# hardlink/copy in order to one global sequence with a consistent 4+ digit zero padding
```

The private build joined 1783 + 2660 + 2657 + 1720 + 3920 files by hardlink to `element-0000.png..element-12739.png`. Use Python `os.link` or copy; keep original batch directories untouched and assert that each expected index exists before encoding.

If you patch only one section, replace exactly its global indices and rerun `automation/qa/check_duplicate_pngs.py` on the source sequence and affected ranges.

## 3. Mux with your own soundtrack

Set these environment variables in your shell to files you have the right to use:

- `FRAMES_DIR`: directory of the joined `element-%04d.png` sequence
- `AUDIO_WAV`: your rights-cleared full-length soundtrack WAV
- `OUTPUT_MP4`: your local output path

```bash
ffmpeg -y -framerate 60 -start_number 0 -i "$FRAMES_DIR/element-%04d.png" -i "$AUDIO_WAV" \
  -filter_complex "[0:v]scale=in_range=full:out_range=limited:out_color_matrix=bt709,format=yuv420p,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv[v]" \
  -map "[v]" -map 1:a -c:v libx264 -preset veryfast -crf 17 -profile:v high -level 5.2 -g 120 \
  -pix_fmt yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:a aac -b:a 320k -ar 48000 -ac 2 -movflags +faststart "$OUTPUT_MP4"
```

The reference final has video+audio only (no subtitle stream), 12740 frames, 212.333333 seconds and is ~5270 kbps overall. Do not pass `-shortest` blindly; if your audio/video lengths differ, inspect the mismatch instead of hiding it.

## 4. Verify

```bash
python automation/qa/check_av.py "$OUTPUT_MP4" \
  --expect-width 3840 --expect-height 2160 --expect-fps 60 --expect-frames 12740 \
  --expect-duration 212.333333 --expect-subtitle-streams 0 --decode --json-out qa_final.json
```

Optional duplicate-frame check for any PNG batch/section:

```bash
python automation/qa/check_duplicate_pngs.py "$FRAMES_DIR" --start-index 0 --count 12740 \
  --json-out qa_duplicate.json
```

For subtitles: bring your own cues JSON with fields `id, actualStart, actualEnd, en, cn`; then:

```bash
python automation/subtitle/make_external_subs.py path/to/cues.json --outdir out/subs --prefix MY_MV_bilingual --max-duration 212.333333
```

Never commit resulting audio, subtitles, lyrics, frames, or rendered film.

## 5. Optional cover reproduction

- `automation/cover/run_cover.py` submits a Qwen-Image 2.1 image-reference workflow to a **local** ComfyUI at `http://127.0.0.1:8188`; it requires local models/Qwen2.1 custom/core nodes and your own input image placed in ComfyUI's input directory. Model files are not included.
- `automation/cover/finalize_cover.py --input raw.png --outdir out/cover --fonts-dir remotion/public/world-execute-v3/fonts` reproduces the selected R2E cleanup/exports byte-identically for the same raw input. It needs Pillow/NumPy/OpenCV. The raw reference image and raw model output are not in the repo.
- Use the cover under its own **CC BY-NC 4.0** terms; see `media/cover_R2E/LICENSE.md`.

## 6. Known environment notes

- The private build used Node with Remotion 4.0.548 on Windows; package versions are pinned in `remotion/package-lock.json`.
- Headless Chromium may be downloaded on first run; in offline/restricted setups pass a preinstalled Chrome/Chromium with `--browser-executable`.
- Font loading relies on bundled local TTFs via `staticFile()`; do not replace them with unbundled system fonts if you need exact typography. Microsoft YaHei fallback for a couple of Chinese glyphs is not bundled and is not required to compile.
