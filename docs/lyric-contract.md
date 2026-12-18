# Lyric contract — keywords as in-world carriers, not subtitles

> This page intentionally contains no lyric text beyond single keywords needed to document the audit method.

## The problem with subtitle rails

The first full-film subtitle approach overlaid a uniform bilingual N+S line on the already-designed film. It was technically readable but rejected: it flattened every shot into the same typographic layout, covered the native art, and turned the visuals into illustration for the captions. The rejected candidates were not fixed by improving font size or resolution; the carrier strategy itself was changed.

**Production default for this route:** external subtitles are separate files. The film carries only native in-world text and, where strictly necessary, object-bound keyword overlays. See `docs/media-policy.md` for why subtitle files are not in the repo.

## Four audit categories

| Status | Meaning |
|---|---|
| `native` | The scene already contains an in-world word/object/state that clearly carries the cue's keyword or equivalent carrier |
| `native_partial` | Native art carries part of the phrase; the whole semantic beat is closed by the visible action |
| `lead_in` | No separate word this cue; it hands off explicitly to a linked next cue's native word/action (e.g. cue 77 → next native `ISOLATED`) |
| `add_candidate` | Native art lacks a necessary carrier; a single object-level word/cue is added with explicit binding |

Final results on the 129 cues: `native 84`, `native_partial 5`, `lead_in 22`, `add_candidate 18`, `unresolved 0`. The raw coverage audit checks totals and row resolution; it does **not** prove semantic or motion quality.

## How the 18 add candidates were handled

- Five `LEFT` cues in I11 were solved **natively in the world state** (each depleted slot displays `LEFT / 离开`; no overlay layer).
- Thirteen remaining cues are implemented as vector carriers in `NativeKeywordOverlay.tsx`: each is one word or short pair attached to a concrete in-world object/control (e.g. installation inspection stamp, setup window title, brightness readout, zipper tape, capture-viewer state, trance ring label, cleanup tool, heart grid window state, undo pill, top breadcrumb, heart-pulse window state).
- Every add is bound to an object/control and has an in/out lifetime. A small word floating in a corner with no object relationship would be a subtitle in disguise and does not qualify.

## The I11 lesson (five lines vs four icons)

The user found two real bugs at the 1:53–1:56 section:

1. A 18×18 dark square remained after the fourth (sun) icon disappeared. Root cause: an old special-case `<div>` for halo with `i===3 && t>=d+0.18` and no removal condition. Removing the special-case box and using the uniform empty-slot state fixed it.
2. There are five “You have left” lines (cue72–76) but only four memento icons. Fix: add `heart` as the first memento; slots become `heart / eggplant / tomato / cat / halo`; every cue triggers one drop; the first slot displays empty `LEFT` immediately. Face, footer, decay and `HELD n OF 5` all derive from five items.

**Rule:** if lyric count, object count, slot count, drop count or counter disagree, the problem is semantic, not typography. Audit the variable table in the contract before touching pixels.

## Mute-and-cover test

For every cue (or at least the first/trickiest/rapid-count/high-emotion cues), mute audio and cover all text; ask:

1. Who/what did something to whom/what?
2. Can I point to a visible before → after difference (or an explicit numeric progression)?
3. Does the action belong to this world's rules rather than arbitrary floating/swapping colors?

If any answer fails, do not add a subtitle to patch it. Change the world event first. Text is allowed as primary motion when the text itself is the command/count/thing being operated on and the world state changes accordingly; even then it is not an excuse for a static text card.

## Evidence in this repo

- `skills/mv-production/SKILL.md` — core rule and gate routing.
- `skills/mv-production/references/lyric-to-world.md`, `visual-carrier-grammar.md`, `anti-laziness-gates.md`.
- `skills/mv-production/case-notes/meos-2026.md` — fuller case history.
- `skills/mv-production/validation/meos-pilot/contract.md` — cue72–76 retrodictive contract, 5 icons = 5 drops = 5 LEFT, held count 5→0.
- `evidence/qa/keyword_coverage_check.json` — machine audit pass.
