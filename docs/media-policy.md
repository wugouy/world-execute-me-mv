# Media policy — what is excluded and why

## Core rule

This is an **engineering + documentation repository**, not a distribution channel for copyrighted music or reference assets. It should remain small, replicable, and license-clean. Large rendered media and any material we don't own are intentionally excluded.

## Excluded from the repository

| Category | Examples from the private production workspace | Reason |
|---|---|---|
| Music | original full-length WAV, AAC/MP3 intermediates, original album files | copyrighted sound recording and composition; Mili's derivative-work guideline does not make these ours to relicense |
| Final film with soundtrack | 4K60 final MP4, 1080p60 master, low-res full accepted preview | contains copyrighted music; can be published on platform only under non-commercial fan-work terms, separately from repo license |
| Lyrics/subtitles | full cue JSON with lyric lines/translations, SRT/VTT/ASS files | copyrighted lyrics; full subtitles are released separately only in fan-work context |
| Reference images/videos | desktop `Moss-_00050_.png`, Eodslv screenshots, reference board thumbnails, research captures | third-party/user-provided assets; no right to redistribute in open repo |
| Build intermediates | frame sequences, PNG/PPM previews, contact sheets containing film frames, batch renders, analysis logs | hundreds of GB and/or duplicate; regenerable from source + rights-cleared audio |
| Generated cover raw outputs | original 12 RGBA PNGs, raw ComfyUI outputs | only selected final R2E cover is intentionally included; raw outputs are intermediate AI artifacts with unclear third-party rights |
| Models/deps | Qwen/MOSS weights, ComfyUI custom nodes, `node_modules`, `.venv`, model caches | huge binaries with separate terms; not needed for source reading |
| Private material | absolute local paths, usernames, raw web scrapes, environment logs, unrelated projects, secrets/tokens | privacy/security/size |

## The single media exception: selected cover

`media/cover_R2E/` includes the user-selected final cover and its platform derivatives. It was generated with local Qwen-Image 2.1 from the author-provided reference, cleaned and typeset with OFL fonts. It is released **only for non-commercial sharing/adaptation under CC BY-NC 4.0**; it is not MIT/CC BY. Attribution text and license are in `media/cover_R2E/LICENSE.md`, `NOTICE.md`, and `THIRD_PARTY.md`.

The raw reference image is not in the repo. Anyone reproducing the cover locally must supply their own rights-cleared reference and model environment.

## Subtitles

The private delivery included external bilingual/en/zh SRT + bilingual VTT generated from final cues. Those contain full lyrics and are not in this repo. The tool `automation/subtitle/make_external_subs.py` is included; bring your own rights-cleared cue data. No subtitle stream is embedded in the final MP4 (verified 0 subtitle streams).

## How to get a full film from this repo

1. Bring your own legally available soundtrack WAV and do not commit it.
2. Render the five batches from the Remotion source at `--scale=2` with `--image-format=png --muted`.
3. Concatenate PNG sequences and mux with FFmpeg per `docs/reproducibility.md`.
4. Generate your own external subtitles from a lyrics/licensing source you are entitled to use; do not add them to git.
5. If you are a rights holder or want commercial use, get the necessary permission from Mili and other rights holders; this repo is not a substitute for such permission.
