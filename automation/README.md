# automation/ — portable scripts

No weights, audio, lyrics, or frames are bundled. Commands below assume the repo root as current directory and a Python 3.10+ interpreter with the packages noted.

## cover/run_cover.py

Submits a Qwen-Image 2.1 image-reference workflow to a **local** ComfyUI server (`http://127.0.0.1:8188`). It assumes the following ComfyUI model files exist under the model names used by the local instance:

- `qwen_image_2.1_int8_convrot.safetensors` (diffusion model)
- `qwen3vl_8b_int8_convrot.safetensors` (text encoder, `CLIPLoader` type `qwen_image`)
- `qwen_image_2.1_vae_bf16.safetensors` (VAE)
- ComfyUI core nodes `TextEncodeQwenImage21`, `QwenImage21Cache`, `UNETLoader`, `CLIPLoader`, `VAELoader`, `KSampler`, `VAEDecode`, `LoadImage`, `SaveImage`

Place your **rights-cleared** reference image at `ComfyUI-Shared/input/moss_00050_cover_ref.png` (or edit the workflow loader value inside the script) and run:

```bash
python automation/cover/run_cover.py --name my_cover_r1 --prompt-file evidence/cover-prompts/r1_a_glass_terminal.txt \
  --seed 1111 --steps 25 --resolution 1536 --cfg 1.0 --sampler euler --scheduler simple \
  --out-dir out/cover_round1
```

- `resolution=1536` with a 16:9 first reference produces about 2048×1152; outputs are RGBA PNGs with mild VAE alpha instability. Use the finalization step before publishing.
- It polls ComfyUI `/history`, downloads the generated PNG and writes a metadata JSON under `meta/` next to the script (generation seed/steps/model names/prompt). `--timeout` default 3600 s.
- Model license: Qwen-Image 2.1 is under Qwen Research License Agreement (non-commercial/research model use; outputs not part of licensed materials per Qwen's clarification). Do not use a commercial workflow without appropriate permission. See `../THIRD_PARTY.md`.

## cover/finalize_cover.py

Reproduces the selected R2E cleanup and exports from a raw 2048×1152 output:

```bash
python automation/cover/finalize_cover.py \
  --input /path/to/raw_r2e.png --outdir out/cover_final \
  --fonts-dir remotion/public/world-execute-v3/fonts --prefix COVER_R2E_FINAL
```

Requires Pillow, NumPy and OpenCV (`cv2`). It inpaints only margin zones, typesets clean ME.OS UI labels with the bundled OFL fonts, and writes: opaque 2048×1152 PNG/JPG, 1280×720 JPG, character-only 1:1 1080 crop, and an explicit `upscaled_3840x2160` derivative. It does not modify the main title or portrait. With the same raw PNG, it reproduced the released master byte-for-byte during packaging (see `../evidence/qa/selftest.json`).

## qa/check_keyword_coverage.py

```bash
python automation/qa/check_keyword_coverage.py coverage.json --json-out report.json
```

Audits a keyword coverage JSON like the project's: `totalCues`, `counts {native,native_partial,lead_in,add_candidate}`, `unresolved`, `resolvedCount`, `rows[{id,status,resolved,...}]`. Exit 0 only when counts agree, rows have unique IDs, all resolve, and no errors. It checks keyword bookkeeping, not semantic quality.

## qa/check_duplicate_pngs.py

```bash
python automation/qa/check_duplicate_pngs.py path/to/png_frames \
  --start-index 1748 --count 453 --max-identical-pairs 0 --json-out report.json
```

Counts adjacent files with identical bytes in the lexicographically sorted sequence. Use zero-padded names. `--max-identical-pairs N` exits 1 when exceeded. Reports duplicate runs, first 100 pair details, and limits; does not judge visual near-duplicates.

## qa/check_av.py

```bash
python automation/qa/check_av.py final.mp4 --ffprobe ffprobe --ffmpeg ffmpeg \
  --expect-width 3840 --expect-height 2160 --expect-fps 60 --expect-frames 12740 \
  --expect-duration 212.333333 --expect-subtitle-streams 0 --decode --json-out report.json
```

Checks stream layout, codecs, dimensions, fps, frame count, duration, subtitle stream count and optional full video+audio decode. Exit 1 on any failed assertion; FFmpeg/FFprobe must be installed.

## subtitle/make_external_subs.py

```bash
python automation/subtitle/make_external_subs.py cues.json --outdir out/subs \
  --prefix MY_MV_bilingual --max-duration 212.333333
```

Reads a cues JSON containing `cues:[{id,actualStart,actualEnd,en,cn}]` (or a list), sorts by actual start, rejects overlapping/invalid times, and writes bilingual/en/zh SRT + bilingual VTT + `subtitles_manifest.json`. Never embeds into a video. Do not commit private lyrics/cues.

## QA evidence from packaging

`../evidence/qa/` has the archived results from the actual project (keyword coverage 129 PASS, H03 80→1 repeated-pair measurement, final 4K check_av PASS). The project-private media needed to rerun A/V/sequence tests is not included.
