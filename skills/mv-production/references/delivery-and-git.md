# 交付、外挂字幕、证据与 Git（delivery）

## 命名和版本

- 候选版本放 `build/.../fast_iter_XX_<purpose>/` 或项目自定候选路径；**已通过/已交付母版不覆盖**。修 bug 时新版本/新 hash；若覆盖同名交付副本，先保留旧版归档并在 manifest 标记 superseded。
- 文件名明确规格：如 `WORLD_EXECUTE_ME_FINAL_4K60_2160p.mp4`；不要只叫 `final.mp4` 或 `final_final(3).mp4`。
- 保留原音轨、原素材只读；不要改写原 WAV。记录原件 SHA-256 与最终成片 SHA-256。

## 交付目录至少包含

```text
release/
  <FINAL>.mp4
  subtitles_external/
    <FINAL>_bilingual.srt     # 主字幕（除非另有需求）
    <FINAL>_en.srt / _zh.srt  # 可选
    <FINAL>_bilingual.vtt     # 可选网页版
    subtitles_manifest.json
  qa/
    ffprobe_*.json
    decode_video_*.log
    H03_*.json / duplicate_*.json（如适用）
    keyword_coverage.json
  source/                   # 关键源码快照（ActI.tsx、entry.tsx、Overlay 等）
  FINAL_cover_contact.png / FINAL_add18_contact.png / FINAL_<fix>_contact.png
  README.md
  qa.md
  manifest.json
  release-statement.md（发布声明，已填全）
  credits-and-sources.md（署名与来源）
  V5...plan / project decisions（需要时）
```

- 交付副本必须和 build 原件 hash 一致，复制后复核一次（不是只看文件存在）。
- 媒体（mp4/png/wav/字体二进制等）不入 Git；代码、markdown、JSON、轻量脚本可入库。不要强制 add 被 ignore 的媒体。

## 外挂字幕

- **MV 默认外挂，不内嵌**。除非用户明确要求烧录；不可因为“有字幕方便”把它烧进画面或把外挂当默认内嵌。
- 用 `scripts/make_external_subs.py` 从最终实际 cues JSON 生成；不手抄时间。
- 主文件通常为双语 SRT：每字幕后两行英文原文、中文译文；平台兼容性最好。可另出 en/zh 单语 SRT 与 WebVTT。UTF-8 无 BOM，CRLF 或 LF 均可但保持稳定。
- SRT 时间格式 `HH:MM:SS,mmm --> HH:MM:SS,mmm`，序号从1递增；VTT 用 `HH:MM:SS.mmm` 与 WEBVTT 头。起止不得倒置/重叠（若原文允许叠唱，应在 cues 层显式处理或在字幕层标记）；每条在片长内。
- 与最终音轨 cues 一致；生成后至少抽首/中/尾和关键歌词对照 final 视频，校验总条数（本片129）、无重叠、边界正确。
- 若用户要求外挂：最终 MP4 仍应为 **video+audio 两流无 subtitle stream**；在 README/qa 写明“未内嵌”，交付给用户单独 subtitle 文件。

## QA 清单（终版）

1. `ffprobe` JSON：容器/视频编码 profile/level/resolution/pix_fmt/color range/space/primaries/transfer/fps/nb_frames/duration/audio codec/sample_rate/channels/bit_rate/streams 数量。
2. 全视频流解码末尾期望帧数（exit 0）；全音频流解码（exit 0）。
3. 期望帧数与时长：帧数 = fps×时长 取整核对（本片12740=60×212.333333）；音视频未 `-shortest` 截断。
4. 外挂字幕文件存在且解析通过/条数正确；MP4 无内嵌 subtitle 流。
5. 主修项验证：如 I11，给逐拍图标数量/LEFT 数/HELD 数值；如 H03，给旧/新重复帧数、替换帧区间、mismatch=0。
6. 旧母版/旧候选/原 WAV hash 未变；最终交付副本 hash 与 build 原件一致。
7. 联系表与关键 crop 来自最终帧/最终成片；目检遮挡、错位、残影、黑框、字被裁/不可读。
8. `qa.md`/`manifest.json` 写明原生源/倍率/是否放大；媒体不入 git。

## Git 纪律（代码/文档；不要自动 push）

- 用户未要求不 push、不创建新仓库。Remotion 源码仓库和 workspace 仓库分别看 `git status --short`。
- 只 add 本次相关代码/文档/JSON templates，不把其他项目未完成改动或媒体带入。
- workspace 常见 `.gitignore` 为 default deny + whitelist；新增可追踪目录（如 `skills/`、`fast_iter_.../`）按现有风格加白名单，再 `git diff --cached --name-only` 确认没有 `.mp4/.png/.wav/.ttf`。
- 提交前读回关键 docs/manifest；hash/字节数/旧版本未动核对过再写“完成”。
- 交付最终回复：先给可点链接（final mp4、字幕、README/QA、声明），再简洁列规格和修复证据；避免用户执行命令清单。
