# Contributing

Thanks for your interest in improving the open MV workflow, Remotion components, QA tools and documentation.

## Ground rules

1. **No unlicensed media.** Do not add song audio, lyrics (full or translated), reference frames, official illustrations, model weights, or third-party screenshots. Use links and short credits instead. Current rules are in `NOTICE.md`, `THIRD_PARTY.md` and `docs/media-policy.md`.
2. **Respect the non-commercial fan boundary.** The project is not an official Mili project. Do not submit changes that claim official status, endorsement, or commercial licensing rights we do not own.
3. **AI disclosure stays visible.** If you add generated assets, scripts or sample outputs, state the model/tool and how it was used. Do not remove the existing AI disclosure.
4. **Code contributions are MIT; documentation contributions are CC BY 4.0.** By submitting a pull request you confirm you have the right to license your contribution under those terms. Cover/media changes may require a separate discussion.
5. **Keep comments and docs constructive.** Discuss behaviour and evidence, not people. Follow `CODE_OF_CONDUCT.md`.

## Development setup

```bash
cd remotion
npm ci
npm run typecheck
npm run render:still:example
python ../automation/qa/check_keyword_coverage.py --help
```

- For isolated audio-free work, prefer the standalone still command or a silent render. Never commit your local audio path or file.
- Python QA scripts use the standard library plus local `ffprobe/ffmpeg` for A/V checks. Cover finalization additionally needs Pillow, NumPy and OpenCV (`opencv-python`).
- Do not commit `node_modules/`, `out/`, rendered sequences, logs, caches, secrets or local absolute paths.

## Pull requests

- Keep changes focused; explain **what changed, why, and how you verified it**.
- For visual/animation changes, include before/after screenshots or stills that you have the right to share, and describe motion/semantic checks.
- For timing/smoothness changes, run:
  - `automation/qa/check_duplicate_pngs.py` on affected sequences;
  - `automation/qa/check_av.py` on any encoded output;
  - mute-and-cover review for lyric/semantic changes.
- For reference/attribution changes, update `THIRD_PARTY.md` and `evidence/manifests/` with source URLs and an access date. Do not invent credits or permissions.
- For cover changes, include the prompt, seed/steps, model/version and license boundary for any included image. Don't include the raw user reference image unless its rights are cleared for redistribution.

## Reporting issues

Use the repository issue tracker with a concise reproduction, expected/actual behaviour, versions and relevant logs. Do not post private paths, API keys, personal data, or copyrighted media in an issue. Security reports: see `SECURITY.md`.
