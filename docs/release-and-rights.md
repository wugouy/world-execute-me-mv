# Release, references, and image-model rights

## 1. Fan-work release posture

- Project: unofficial, non-commercial 2D fan MV for Mili's “world.execute(me);”.
- No affiliation/endorsement by Mili, songwriters, performers, recording rights holders, or any referenced creator.
- The film / subtitles are distributed separately from this code repository under the project's release statement. This repo does not grant music or lyric rights.
- Mili official [Copyright Guidelines](https://projectmili.com/copyright-guidelines) (read 2026-12-18):
  - personal non-profit / non-commercial derivative works may be created without contacting them;
  - commercial / for-profit use needs permission (JASRAC/NexTone or contacting Mili; original recording commercial use also requires contact);
  - AI fan works, wholly or partly AI-created, must clearly say they are AI-generated;
  - do not make works falsely appear official or claim official status.
- We therefore mark the project as unofficial, non-commercial, AI-assisted, and state clearly that public performance/licensing requires the appropriate permission. We do not describe the project as officially licensed.

## 2. Verified song credits

See `THIRD_PARTY.md` for the full source list. Credits as of 2026-12-18: lyrics momocashew (Cassie Wei); music momocashew (Cassie Wei) and Yamato Kasai; arrangement Yamato Kasai; vocals Mili (Cassie Wei / momocashew); mixing Satoshi Yoneda; mastering KIMKEN STUDIO; official MV artwork Kazuki Takakura; first public video 2016-06-12; album *Miracle Milk* 2016-10-12, track 11, SIHT-1004. We did not distribute or reuse the official illustration; the artwork credit is kept because the song/film is a derivative fan work and source attribution should be complete.

## 3. Reference ledger summary

**Direct method-level reference:** Eodslv / 땡닢 2017 fan PV (Bilibili mirror `BV1sx411C75U`; original YouTube `cn4M-fH08XY` noted by mirror). Borrowed broad approach only: interface as world, lyric events, burst/pause rhythm. Not reused: frames, UI/icon assets, text, shot sequence, desktop skins, credits layout.

**Same-song 2026 survey:** seven projects listed in `THIRD_PARTY.md` — pages/covers/README-level review only; no assets reused.

**Abandoned v2 reference board:** Anish Kapoor *Cloud Gate*, GMUNK *BOX*, Refik Anadol *WDCH Dreams*, Ryoji Ikeda *test pattern*, NASA *Perpetual Ocean*, Olafur Eliasson *The weather project*, Apple iPhone 15 Pro titanium ad, Studio Dumbar/DEPT D&AD 2022 — only influenced an abandoned 3D concept; none of these assets are in the final film/repo.

## 4. Image model licenses (key answers)

### MOSS-Image (OpenMOSS)
- Official repository LICENSE: **Apache License 2.0** — https://github.com/OpenMOSS/MOSS-Image/blob/main/LICENSE
- Model card/workflow notes list Apache 2.0; no non-commercial clause was found in that model license.
- Consequence: the model license does not prevent you from publishing generated images. However, Apache-2.0 does not clear third-party input images, characters, trademarks, or guarantees about the output's copyrightability. The reference image `Moss-_00050_.png` was provided by the project author and is not included in the repo; the author confirmed the default non-commercial cover release plan. We do not independently claim its generation provenance here.

### Qwen-Image 2.1 (Qwen team / local ComfyUI weights)
- Model card/license: **Qwen Research License Agreement** (not Apache-2.0) — https://huggingface.co/Qwen/Qwen-Image-2.1 ; https://huggingface.co/Qwen/Qwen-Image-2.1/blob/main/LICENSE
- Restriction: non-commercial/research/evaluation use of the model; commercial use of the model requires a separate commercial license. We do NOT redistribute weights and do NOT use them for a commercial service.
- Output clarification: Qwen Developers publicly stated that outputs are not part of the licensed Materials and users retain the rights to images/content they generate (relayed in https://huggingface.co/Qwen/Qwen-Image-2.1/discussions/40). This is an official-team clarification, not verbatim text in the license. Therefore the generated cover can be published non-commercially under the user's chosen terms, but we do not label the model “Apache-2.0” and we do not grant a commercial license to the output.
- `media/cover_R2E/` is therefore **CC BY-NC 4.0** for non-commercial sharing/adaptation, not MIT and not a commercial license. Any commercial use requires clearing the underlying referenced-image/AI-output rights and Qwen's model terms.

## 5. Release checklist (used)

- [x] Do not ask the user to research/supply credits; researched official sources and filled statements (Mili site, official YouTube, VocaDB/NamuWiki cross-checks).
- [x] Separate direct reference / ecosystem survey / abandoned concepts.
- [x] Declare non-affiliation, non-commercial, AI assistance and image-model attribution.
- [x] Exclude audio/lyrics/reference assets/model weights from open-source licensing.
- [x] Final cover license is separate (CC BY-NC 4.0) with attribution/notice.
- [x] No “[fill in author]” placeholders in the public statement; contact goes through official Mili channel for licensing and publishing account/issue tracker for takedown.
