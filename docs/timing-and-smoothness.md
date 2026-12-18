# Timing, audio truth and the H03 smoothness fix

## Master clock = actual audio

The final soundtrack WAV is the only time source. Cue `actualStart` / `actualEnd` values came from the project's audio line-retime table; authored animation times were mapped through `audioSyncMap.generated.ts`. Frame counts are checked against 60 fps: `212.333333 s × 60 = 12740 frames`.

## The stutter: what it was not

It was **not** a codec bitrate issue, dropped network frames, or a display refresh problem. The user reported that the six-icon stimulus section around one minute felt stuttery at its start.

`MeosFinalB2` originally played the H03 scene through `AudioSyncShift`, which maps authored time to actual audio time by stretching the original 0.46s beat to about 1.38s. The mapping had slope > 1, so `Math.round(syncTime(t)*60)` produced the same integer authored frame for two or more adjacent 60fps output frames.

Measured on actual frames 3531–3983 (58.85–66.383s, 453 frames): **80 adjacent completely identical PNG pairs**, concentrated in the first part of the sequence (roughly 20 distinct frames per second at the start). Changing CRF or re-encoding could not create missing motion.

## The fix

`ActH.tsx` had a native-time renderer:

```tsx
export const H03_NATIVE_START = 58.85;
export const H03_NATIVE_FRAMES = 453;
export const H03Native: React.FC = () => {
  const frame = useCurrentFrame();
  return <H03 t={H03_NATIVE_START + frame / 60} native />;
};
```

Final composition changes:

- `MeosFinalB2`: for local frames `1748..2200` (actual 3531..3983), mount `<Sequence from={1748} durationInFrames={453}><H03Native /></Sequence>`; otherwise render the mapped batch.
- `MeosFinalFull`: overlay `<Sequence from={3531} durationInFrames={453}><H03Native /></Sequence>`.
- Re-render all 453 native frames at native resolution; replace final sequence links 3531..3983; verify hash/mismatch (0 mismatches); re-encode the complete 12740-frame film.

Result measured by `automation/qa/check_duplicate_pngs.py`:

| sequence | analyzed frames | adjacent identical pairs | threshold test |
|---|---:|---:|---|
| old B2 local range 1748–2200 | 453 | **80** | `--max-identical-pairs 0` → exit 1 (detected) |
| `H03Native_fix_4k` | 453 | **1** (last hold pair element-451→452) | `--max-identical-pairs 1` → exit 0 |

A threshold of 0 is appropriate for a rapid continuous section; a final hold can tolerate a small count. Always inspect the reported hotspots and actual contact sheets; the script counts byte-identical adjacent PNGs only and cannot judge near-duplicate low-motion animation.

## Tool usage

```bash
# Inspect any PNG sequence (sorted lexicographically; use zero-padded names)
python automation/qa/check_duplicate_pngs.py path/to/png_frames \
  --start-index 1748 --count 453 --max-identical-pairs 0 --json-out qa_h03_old.json

# On a clean native sequence
python automation/qa/check_duplicate_pngs.py path/to/H03Native_frames --count 453 --json-out qa_h03_new.json
```

The tool writes a JSON report with duplicate runs, first 100 pairs, analyzed file names, and exit code 1 if a configured threshold is exceeded. For 1080p/4K AV checks use `automation/qa/check_av.py` (expects `ffprobe`/`ffmpeg` on PATH or `--ffprobe`/`--ffmpeg`).

## Other timing rules from this project

- During muxing do not use `-shortest` casually; ensure both streams express the intended 212.333333s. Verify full video decode (`frame=12740`) and full audio decode, not just headers.
- `--r 60` on an existing low-fps video cannot restore genuine motion. Render native 60fps frames.
- When updating a section, record actual frame range, number of frames, and frame identity checks. A clean frame count alone does not imply smooth motion.
- Future fast sequences (UI bursts, particle events, quick camera moves) should be authored in actual time from the start; apply this duplicate test before final delivery.
