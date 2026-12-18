# world.execute(me); · ME.OS 界面原生 MV 开源工程

> 歌曲驱动的 2D 界面原生同人 MV 工程：**歌词 → 世界状态事件 → 低清预演 → 原生 4K60 渲染 → 语义/流畅度 QA**。  
> 本仓库开放的是**方法论、源码、工具、提示词与验证证据**，不是原曲音源或含音乐的成片。完整成片按非商业同人作品单独在视频平台发布。

[![status](https://img.shields.io/badge/status-v0.1.0%20public-success)](#版本状态) [![code](https://img.shields.io/badge/code-MIT-blue)](LICENSE) [![docs](https://img.shields.io/badge/docs-CC%20BY%204.0-lightgrey)](LICENSE-CC-BY-4.0.md) [![cover](https://img.shields.io/badge/cover-CC%20BY--NC%204.0-orange)](media/cover_R2E/LICENSE.md)

![最终选定封面 R2E（CC BY-NC 4.0）](media/cover_R2E/COVER_R2E_FINAL_clean_2048x1152.jpg)

**非官方、非商业同人二创。** 与 Mili、歌曲原作者/表演者/录音权利人、Eodslv 或任何被参考作品的权利人无隶属、合作、赞助、授权或背书关系。  
**AI 辅助制作披露**：AI 工具协助编写/调试代码、文档、QA 自动化与封面图像生成；动画全部由确定的 React/Remotion/CSS/SVG 代码渲染；封面由本机 Qwen-Image 2.1 生成并经过程序清理小字。

---

## 这个项目是什么

《world.execute(me);》的 212.333 秒 2D 同人 MV：把整首歌放进一台名为 **ME.OS** 的电脑屏幕。`ME` 是标题栏带表情的小窗口，`YOU` 是唯一的鼠标光标；YOU 安装、使用、离开它，ME 自删碎片、顶撞权限、被反复执行，最后自愿把红键交回。

最终版完成的不是“歌词配插画”，而是一个**能从歌词长出来的事件系统**：

- **全片 129 句歌词**：不烧录整句字幕，原画原生关键词/物件/状态承载为主（`native 84`、`native_partial 5`、`lead_in 22`），缺词处只补 **18 个物件级 cue**（`unresolved = 0`）。
- **2D 界面原生**：象牙白纸张、钴蓝、酸黄、铬质边、窗口/选择框/进度/印章/托盘、鼠标、选项卡/按钮/心电脉冲——所有图元均为代码/SVG/CSS，不依赖原 MV 截图。
- **原生 4K60 产出**：1920×1080 设计坐标 → Remotion `--scale=2` 直接栅格化到 **3840×2160 / 60fps**，12740 帧逐帧 PNG 后再与整轨 WAV 编码封装。
- **被用户退回后修到通过的两个真实问题**：
  - **I11 五句 “You have left”**：从 4 个图标修成 **5 个纪念物**（heart / eggplant / tomato / cat / halo），逐句离槽，5 个空槽依次显示原生 `LEFT / 离开`、`HELD 5 OF 5 → 0 OF 5`；删除太阳槽残留的 18×18 黑框特例。
  - **H03 一分钟六格刺激盘卡顿**：定位为时间拉伸 + 整数帧取整造成的重复帧（453 帧内 80 对相邻完全相同）；改用 `H03Native` 按实际音频时钟原生 60fps 重渲，重复对 **80 → 1**（仅末尾停留帧），并在最终合成源永久替换。
- **外挂字幕**：129 句双语 SRT（另有英/中单语 SRT 与双语 VTT），从最终实际音频 cues 生成，未内嵌进画面。
- **一次独立的 skill 验证**：用已有 I11/H03 片段对工作流规则与脚本实测，见 `skills/mv-production/validation/meos-pilot/pilot-report.md`。

> 完整成片的 3840×2160@60 H.264 + AAC 文件**不随本仓库分发**：它包含受版权保护的原曲录音与歌词。交付规格、哈希与 QA 证据见 [docs/qa-evidence.md](docs/qa-evidence.md)；运行方式和自备音源说明见 [docs/reproducibility.md](docs/reproducibility.md)。

---

## 仓库内容

```text
.
├─ remotion/                最小可构建的 Remotion 工程（实际 v3 源码 + OFL 字体，不含媒体）
├─ automation/
│  ├─ cover/                Qwen-Image 2.1 调 ComfyUI 的封面生成脚本 + R2E 清理/导出脚本
│  ├─ qa/                   关键词覆盖 / 重复帧 / 音视频规格检查
│  └─ subtitle/             外挂字幕生成（SRT/VTT）
├─ skills/mv-production/    从本片沉淀出的 MV 制作工作流 skill（核心规则 + 风格包 + 模板 + 案例）
├─ docs/                    架构、工作流、歌词契约、流畅度、QA、权利与媒体策略
├─ evidence/
│  ├─ qa/                   已执行的 QA JSON/文本证据
│  ├─ cover-prompts/        三轮 12 条封面生成 prompt
│  └─ manifests/            公开可核对的数据摘要（无私人路径）
├─ media/cover_R2E/         用户选定并确认非商业发布的最终封面（CC BY-NC 4.0）
├─ NOTICE.md               署名、非官方声明、答案范围、AI 披露
├─ THIRD_PARTY.md           歌曲/参考/软件/字体/图像模型许可与链接
└─ LICENSE / LICENSE-CC-BY-4.0.md
```

### 快速入口

- [架构：ME.OS 源码如何拆成 5 个最终 batch](docs/architecture.md)
- [工作流：七道阶段门与反偷懒规则](docs/workflow.md)
- [歌词契约：为什么不做整句字幕，以及 5 句→5 图标的教训](docs/lyric-contract.md)
- [时间与流畅度：实际音频时钟、H03 80→1 重复帧](docs/timing-and-smoothness.md)
- [QA 证据：4K60 全解码、129 句审计、I11/H03](docs/qa-evidence.md)
- [发布/权利：Mili 指引、参考分级、MOSS / Qwen 图像模型边界](docs/release-and-rights.md)
- [媒体策略：为什么音源/歌词/参考图/成片不在仓库](docs/media-policy.md)
- [复现指南：自备 WAV、构建源码、静帧/序列/封装命令](docs/reproducibility.md)
- [MV skill 入口](skills/mv-production/SKILL.md)（核心不可妥协项 + 按需读取的路由）

---

## 快速开始

需要 Node.js（`^20.19.0 || ^22.13.0 || >=24`）。媒体不随仓库提供，但源码可以不依赖音频先做类型检查与静帧渲染。

```bash
cd remotion
npm ci
npm run typecheck
npm run studio                         # Remotion Studio，入口为 full/entry.tsx
npm run render:still:example           # 渲染一张 1080p 静帧验证环境
```

如果本机下载/启动 headless 浏览器受限，可传入已安装浏览器：

```bash
npx remotion still src/world-execute-v3/full/entry.tsx MeosFinalB1 out/still.png \
  --frame=206 --scale=1 --image-format=png \
  --browser-executable "/path/to/chrome-headless-shell-or-chrome"
```

最终 4K60 采用 5 个 batch，**由带音频同步源（`MeosFinalB1/B2/B3I/B3J/B4`）以原速 60fps 出帧**；随后按顺序拼接并用 FFmpeg 把 MUTED 视频与**你自己有权使用的原曲 WAV**封装。**不要把原曲 WAV 提交到仓库。** 详见 [docs/reproducibility.md](docs/reproducibility.md) 和 [remotion/README.md](remotion/README.md)。

```bash
# 示意：全 12740 帧沉默出帧 + 自备 WAV 封装；变量由执行者提供
ffmpeg -framerate 60 -start_number 0 -i "$FRAMES_DIR/element-%04d.png" -i "$AUDIO_WAV" \
  -filter_complex "[0:v]scale=in_range=full:out_range=limited:out_color_matrix=bt709,format=yuv420p,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv[v]" \
  -map "[v]" -map 1:a -c:v libx264 -preset veryfast -crf 17 -profile:v high -level 5.2 -g 120 \
  -pix_fmt yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:a aac -b:a 320k -ar 48000 -ac 2 -movflags +faststart "$OUTPUT_MP4"
```

---

## 本次已验证结果（摘要）

| 项 | 结果 |
|---|---|
| 成片（不随仓库分发） | 3840×2160 / 60fps / 12740 帧 / 212.333333s；H.264 High@L5.2 yuv420p tv bt709；AAC LC 48k stereo ~320k；138,653,189 B |
| 成片 SHA-256 | `FD4127A18B7BBA19DBF174EA47870E536890718EC55183739D2290496D908C74` |
| 流结构 | video 1 + audio 1 + **subtitle 0**；全视频解码 `frame=12740`，音频解码 exit 0 |
| 原生性 | Remotion `--scale=2` 从 1080 设计空间直接出 3840×2160 PNG；非 1080/540 放大；4K 封面另标注 upscaled，不与成片混淆 |
| H03 卡顿修复 | 58.85–66.383s 453 帧，相邻完全相同 80 → 1；替换实际帧 3531–3983，逐帧 mismatch=0 |
| I11 五句离开 | 5 图标 = 5 次离槽 = 5 个 `LEFT`；`HELD 5→0`；太阳槽无黑框 |
| 关键词覆盖 | 129 句；native 84 / native_partial 5 / lead_in 22 / add_candidate 18 / unresolved 0 |
| 审计局限 | 关键词覆盖不等于语义通过；语义由逐句契约、静音遮字与审片判断。详见 docs/qa-evidence.md |

---

## 许可与使用边界（先读）

| 内容 | 许可 | 说明 |
|---|---|---|
| `remotion/` 源码、`automation/` 脚本、代码级 skill 脚本 | **MIT** | 见 `LICENSE` |
| 自有文档、README、工作流/风格包/模板文字、QA 说明 | **CC BY 4.0** | 见 `LICENSE-CC-BY-4.0.md` |
| `media/cover_R2E/` 最终封面 | **CC BY-NC 4.0** | 仅非商业分享/改编；不得商用；见 `media/cover_R2E/LICENSE.md` |
| Mili《world.execute(me);》歌曲、歌词、录音、官方插画 | 不包含、不授权 | 权利归原权利人；官方指引见 `THIRD_PARTY.md` |
| Eodslv 等同题参考 / 早期废弃参考板 | 不包含 | 仅方法层借鉴/调研记录；未使用其素材 |
| MOSS-Image / Qwen-Image 2.1 模型权重 | 不包含 | MOSS-Image: Apache-2.0；Qwen-Image 2.1: Qwen Research License；详见 `THIRD_PARTY.md` |

**本仓库不是“无版权素材包”。** 代码可复用来搭建你自己的 MV；但不要将本仓库的文档/声明当作对原曲、角色、参考作品或模型输出的授权。若你要商业发布或再许可，请先取得相应权利人的许可。

---

## 参考、致谢与贡献

- 原作与音乐：**Mili**；作曲/作词/演唱/混音/母带/官方插画署名见 [THIRD_PARTY.md](THIRD_PARTY.md)。
- 方法层直接参考：**Eodslv / 땡닢 — 2017 同人 PV《world.execute(me);》**（Bilibili `BV1sx411C75U`；原链 `cn4M-fH08XY`，搬运页署名，非官方授权合作）。只借“界面即世界、歌词触发事件、爆发与留白交替”，不借画面/UI/文案/镜头表。
- 方法工作流与验证：见 [skills/mv-production/](skills/mv-production/) 与 [evidence/qa/](evidence/qa/)。
- 贡献前请读 [CONTRIBUTING.md](CONTRIBUTING.md)、[CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) 与 [SECURITY.md](SECURITY.md)。提交贡献即表示你有权提交相应内容，并同意代码贡献按 MIT、文档贡献按 CC BY 4.0 发布；不得提交未经许可的音乐、歌词、参考画面或第三方模型权重。
- 本项目非官方，不提供原曲/原画/母带下载；如你是权利人并认为本仓库某内容不当，请通过仓库 Issue 或发布账号联系我们，我们会尽快处理。

## 版本状态

`v0.1.0` — 首次公开：源码/工具/工作流/证据/选定封面。成片、原曲 WAV、歌词字幕、参考素材与模型权重按 `docs/media-policy.md` 保持仓库外分发。变更见 [CHANGELOG.md](CHANGELOG.md)。

---

### English summary

An unofficial, non-commercial fan-made music-video engineering project for Mili's “world.execute(me);”. The open-source repo contains the deterministic Remotion/React/CSS/SVG source, automation and QA tools, the reusable `mv-production` skill, sanitized QA evidence and prompts. It does **not** redistribute the copyrighted audio, full lyrics/subtitles, reference images, model weights or the final soundtrack-bearing film. The selected R2E cover is shared under **CC BY-NC 4.0**. Code is MIT; original docs are CC BY 4.0. See [README.en.md](README.en.md), [NOTICE.md](NOTICE.md), [THIRD_PARTY.md](THIRD_PARTY.md) and [docs/media-policy.md](docs/media-policy.md).
