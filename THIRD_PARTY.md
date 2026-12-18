# Third-party works, tools and licenses

No third-party music, lyrics, reference images, or model weights are bundled in this repository (the selected R2E cover is an exception for the user-provided/AI-generated fan-cover asset under `media/cover_R2E/`, with a separate non-commercial license). This file records attribution and links; it does not grant rights that we do not own.

## 1. Original song and official source

| Item | Detail / source |
|---|---|
| Song | Mili — `world.execute(me);` |
| Credits | Lyrics: momocashew (Cassie Wei); Music: momocashew (Cassie Wei), Yamato Kasai; Arrangement: Yamato Kasai; Vocals: Mili (Cassie Wei / momocashew); Mixing: Satoshi Yoneda; Mastering: KIMKEN STUDIO; official music-video artwork: Kazuki Takakura |
| First public release | 2016-06-12 — [Mili official YouTube video](https://www.youtube.com/watch?v=ESx_hy1n7HA) |
| Album | *Miracle Milk*, 2016-10-12, track 11, catalog SIHT-1004 — [official album page](http://projectmili.com/miracle-milk-en) |
| Official bilibili upload | https://www.bilibili.com/video/BV1ds411e7df |
| Band info | [Mili official About](https://projectmili.com/about) — Cassie Wei (vocals, songwriting); Yamato Kasai (songwriting, arrangements, guitar) |
| Fan-work guidelines | [Mili Copyright Guidelines](https://projectmili.com/copyright-guidelines) — personal non-profit/non-commercial derivative works allowed; commercial/for-profit requires permission; AI fan works must be marked AI-generated; no false official claim |
| Cross-checks | VocaDB song 325009 / public API `https://vocadb.net/api/songs/325009?fields=Artists,Names,MainPicture`; [NamuWiki English](https://en.namu.wiki/w/world.execute(me)%3B) for lyrics/composer/arranger/mixing/mastering details (community wiki, cross-check only); [official Bandcamp track](https://project-mili.bandcamp.com/track/world-execute-me) (Key Ingredient reissue page; not used for original release date) |

All music rights remain with their respective owners. The final film was mixed with the original full WAV supplied to the project; neither the WAV nor lyrics nor the final soundtrack are redistributed here.

## 2. References and research boundary

### Direct methodological reference
- **Eodslv / 땡닢 — 2017 fan PV for “world.execute(me);”**: Bilibili mirror [BV1sx411C75U](https://www.bilibili.com/video/BV1sx411C75U); credited in the mirror as `Movie by 땡닢 | Eodslv`, `Produced by Project MILI`; original YouTube link noted in the mirror description: https://youtu.be/cn4M-fH08XY (not opened directly by our research; credit taken from the mirror page and end titles). The project borrowed the broad method of “the interface is the world; lyrics trigger interface events; bursts alternate with pauses”. No Eodslv frames, UI skins, icons, copy, shot lists, or credits layout are in the final film or this repository.

### Same-song 2026 ecosystem survey (pages/covers/README-level only; not used as assets)
Listed in the project's original reference review (`brief/v3/reference-review.md`, 2026-12-16); these creators do not participate in or endorse this project:
1. DeepSeek × world.execute(me); 我们皆为爱所困 — https://www.bilibili.com/video/av117782884649820
2. Gemini Neon 自制 MV——猫猫的重力展开 — https://www.bilibili.com/video/av117793773068159
3. 6360帧：用代码画出 ChatGPT 眼中的世界 — https://www.bilibili.com/video/av117791726306223
4. 【AI二创PV】桌面上的模拟器 — https://www.bilibili.com/video/av117794226118613
5. New Bing：对话已达上限 / Sydney 正在输入 — https://www.bilibili.com/video/av117795618554692
6. 【OC】【ASCII 动画】Amria 也要 world.execute(me);！ — https://www.bilibili.com/video/av117456668459784
7. GitHub `MisakaZentai/world-execute-me-dsh-pv` — https://github.com/MisakaZentai/world-execute-me-dsh-pv (repository preview/README only)

No screenshots or frames from these works are redistributed.

### Abandoned v2 concept reference board (not in final v3 film)
Early 3D concepts THE OFFER / THE AUDITION were abandoned; the following references influenced only a discarded concept-stage board. Their assets are not used in the final film and are not included in this repository:
- Anish Kapoor — *Cloud Gate* (2004)
- GMUNK / Bot & Dolly — *BOX* (2013) — https://gmunk.com/BOX
- Refik Anadol — *WDCH Dreams* (2018–2019) — https://refikanadol.com/works/wdch-dreams/
- Ryoji Ikeda — *test pattern* (2008–)
- NASA Scientific Visualization Studio — *Perpetual Ocean* (2011)
- Olafur Eliasson — *The weather project* (2003)
- Apple — iPhone 15 Pro titanium advertisement (2023) — Bilibili mirror BV18F411m72X; [Apple Newsroom](https://www.apple.com/newsroom/2023/09/apple-unveils-iphone-15-pro-and-iphone-15-pro-max/)
- Studio Dumbar/DEPT — *D&AD Festival 2022 “be part of more”* — https://studiodumbar.com/work/d-ad-2022

The final ME.OS film is a 2D interface-native reinterpretation. Reference images/frames from these boards are not included.

## 3. Software and fonts

| Component | Version | License / distribution |
|---|---|---|
| Remotion (`remotion`, `@remotion/cli`) | 4.0.548 | Remotion License; see upstream; package not vendored in repo (`npm ci` fetches from npm) |
| React / React DOM | 19.3.1 | MIT |
| TypeScript / @types/react | 5.9.3 / 19.3.0 | Apache-2.0 / MIT (dev tooling) |
| FFmpeg | system/private build | LGPL/GPL depending on build; not distributed |
| Python automation | 3.13 input env | Python Software Foundation License; Pillow, NumPy, OpenCV as third-party deps (not vendored) |
| Space Grotesk | bundled TTF | SIL Open Font License 1.1 — see `remotion/public/world-execute-v3/fonts/SpaceGrotesk-OFL.txt` |
| IBM Plex Mono Regular/Bold | bundled TTF | SIL Open Font License 1.1 — see `IBMPlexMono-OFL.txt` |
| Archivo Black | bundled TTF | SIL Open Font License 1.1 — see `ArchivoBlack-OFL.txt` |
| Instrument Serif Regular/Italic | bundled TTF | SIL Open Font License 1.1 — see `InstrumentSerif-OFL.txt` |
| Microsoft YaHei | not bundled | System fallback only; no font file distributed |

## 4. Image models (not distributed)

- **Qwen-Image 2.1** (Qwen team / Alibaba; local ComfyUI weights from `Comfy-Org/Qwen-Image-2.1`): model card states **Qwen Research License Agreement**; non-commercial/research use of the model, commercial use requires a separate license. Qwen Developers' public clarification (relayed in [Hugging Face discussion #40](https://huggingface.co/Qwen/Qwen-Image-2.1/discussions/40)): outputs are not part of the Licensed Materials; users retain the rights to images they generate. We do not distribute weights; the R2E cover is a user-confirmed non-commercial fan-cover release. Official files: [Qwen/Qwen-Image-2.1](https://huggingface.co/Qwen/Qwen-Image-2.1), [LICENSE](https://huggingface.co/Qwen/Qwen-Image-2.1/blob/main/LICENSE).
- **MOSS-Image** (OpenMOSS): repository license **Apache License 2.0** — https://github.com/OpenMOSS/MOSS-Image/blob/main/LICENSE ; local workflow/model files were available in the authoring environment, but no MOSS weights or reference images are distributed here. The project author-provided reference image `Moss-_00050_.png` is not included; its exact generation provenance is not independently verified by this repository.

## 5. Project-internal research not shipped

The private workspace also contained raw research captures, reference frames, local logs, and full build assets. They are intentionally excluded from the public repository; summary attribution and links are preserved in this file and in `docs/`.
