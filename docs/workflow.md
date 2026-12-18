# Workflow — MV production gates used on this project

This is the practical process that took the film from rejected early candidates to the accepted 4K60 route. The full reusable skill lives in [`skills/mv-production/SKILL.md`](../skills/mv-production/SKILL.md); this page records how it was applied here.

## The rule that mattered most

**Lyrics must become events in the world before they become pictures or text.** A good-looking shot that needs a subtitle bar to explain itself was treated as a failed shot; a strong original component without a caption could win. “Do not be lazy” was enforced as concrete acceptance gates, not as encouragement to add more decoration.

## 1. Direction before style

- Early attempts (v2 3D chrome objects / chrome puppet; giant walls of lyric text; uniform full-sentence subtitle rails) were rejected because they did not preserve the song's causal, program-like voice.
- The accepted direction was 2D **interface-native**: the whole film is a ME.OS desktop; ME is a window with a title-bar face; YOU is the mouse cursor.
- Style was chosen before asset production, but not fixed for future MVs: the core skill treats style as a pluggable pack.

## 2. Lyrics → world event contract

- Build 129 cue timings from the **actual audio line-retime table**, not from an even split.
- For each line define: semantic core, actor, visible event, before/after state, native carrier (object/UI/state), time anchor, and text role (`native`, `native_partial`, `lead_in`, `add_candidate`, `command`).
- `lead_in` needed an explicit linked next cue (e.g. cue 77 `You have left me in` hands off to next line's native `ISOLATED`); it was not a dumping ground.
- Audit actual numbers: e.g. five “You have left” lines require five mementos, five drops, five empty `LEFT` slots; counts in title/status must agree.

## 3. Low-res prototype first

- Build 2D vector scenes quickly; render low-res sequences/contact sheets; judge readability, collision, state clarity and causal clarity.
- Use Python/Pillow overlays or temporary scripts for exploration only. Do not let a low-res composite become the final source.
- Review the whole film at low resolution before spending high-resolution render time; user(s) approve direction, then a local pass focuses only on requested fixes, not a redesign of approved regions.

## 4. Native source before 4K

- The early uniform subtitle draft (even at 1080p60 and with strong technical QA) was rejected as a visual direction. A better-resolution version of the wrong carrier is still wrong.
- Ported missing keyword carriers into real source: `NativeKeywordOverlay.tsx` (13 vector cues) and native JSX in `ActI.tsx` (5 `LEFT` slots).
- Final 4K master frames are produced by Remotion `--scale=2` (native vector scaling), never by upscaling a 540p/1080p film.
- Batch rendering is organized for recovery and parallelization; every batch has an exact frame count and is checked before joining.

## 5. Timing & smoothness gate

- Actual audio time is the master clock. Never “stretch 0.46s to 1.38s” and round to integer frames for fast UI animation.
- H03 was caught by the user as stutter around 1 minute; root cause was the time-warped B2 source (80 adjacent identical pairs in 453 frames). Fix was native `H03Native` at 60 fps, not a codec tweak or optical-flow filter.

## 6. Final QA gate

- Full video decode to expected 12740 frames; full audio decode exit 0.
- ffprobe spec: 3840×2160, 60/1, H.264 High@L5.2, yuv420p tv bt709, AAC LC 48k stereo, 212.333333s, exactly video+audio, no subtitle stream.
- Source WAV and previous master hashes unchanged; final hash recorded.
- QA contact sheets from final frames; native title/readability checked at real render size; external subtitle generation tested and compared byte-for-byte.
- Publish statements filled from verified sources; no placeholders left for the user.

## 7. Release pack

- Code/doc media separation: code and docs tracked; audio/video/frames/reference images excluded; final cover selected separately with its own non-commercial license.
- Final film and subtitle files distributed outside the repo by the publisher under the fan-work statement; no soundtrack-bearing video in git.

## What was learned (keep in every future MV)

1. Full-sentence subtitle rails and always-on HUD/footer layers default to **no**; native carriers first, one-word object carriers only when needed.
2. Adding text can hide missing animation but cannot fix it; mute-and-cover is the test.
3. Count/state consistency is as important as typography: “five lines” vs “four icons” was a design bug even though every keyword was present.
4. Time-warping authored animation is a common source of fake “frame-drop” stutter; verify adjacent duplicates in high-energy sections.
5. Low-res preview is for decisions; final high-res must be native source output.
6. Never overwrite approved masters; preserve hashes/evidence and report what changed and why.
7. User feedback is a locator, not a scope limit guess: fix the whole affected state system (e.g. all five slots), not only the one screenshot.
