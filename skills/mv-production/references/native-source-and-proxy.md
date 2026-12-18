# 原生源与代理（native source & proxy）

## 术语和底线

- **低清代理/proxy**：为节省预览渲染时间的 540p/30、1080p、低码率或只出关键拍的版本。允许、鼓励用于方向/语义/节奏讨论；可以包含快速后期叠加。
- **最终源/native master**：真实源工程按交付规格计算/渲染的帧序列或无损中间，再经编码封装交付。最终片不得来自放大代理。
- “有 3840×2160 容器”不等于原生 4K：若像素只是把 1920×1080 放大，必须标为放大候选，不得冒充原生高规格最终。
- 本片做法：设计空间 1920×1080；Remotion `--scale=2` 直接把矢量层在 3840×2160 栅格化出 PNG；再和原 WAV 编 H.264。不是超分/放大 1080 视频。低清 FIT04 仅用于通过方向。

## 源与叠加的迁移

快速原型：可能用 Python/Pillow/ffmpeg 在已渲染母版上叠字、补图，用于证明方向/位置。可以，但必须记录“哪些是代理叠加”。

进入最终生产前：

1. 列出所有代理叠加项；逐项迁移到真实源（如 ActI.tsx / NativeKeywordOverlay.tsx / 3D 节点/粒子 shader）。
2. 最终高规格必须从迁移后的真实源重出 **全部** 帧；不得只把叠加层替换而沿用旧低清底图。
3. 重出后重新跑语义/重复帧/可读性/数量一致性检查；低清通过不能直接当最终通过。
4. 最终交付时写明 `native_source=true`、源路径/commit、scale/分辨率、是否任何放大/超分（默认不允许）。

## 渲染策略（以本片 Remotion 为参考适配器）

- 先用 1–2s 热点镜头 benchmark 测实际启动+稳定 fps、RAM、磁盘；再估总时长。
- 分 batch 包装 composition（如 B1/B2/B3I/B3J/B4），每个 batch 序列独立目录，失败可恢复。输出 PNG 序列：`--sequence --image-format=png --muted --scale=2`。
- 高分辨率多进程并行：本片 16 物理核/32 线程、31GB RAM，单 Remotion `concurrency=16` 只吃约一半线程 → 5 个 batch 并行各 concurrency=6（共30 tabs）明显更快；并行度按内存/CPU 实测，不要盲抄。
- PNG 编号位数以实际为准：本片 B2 是 `element-0000.png`，H03Native 是 `element-000.png`；拼接前必须检查排序/补零，硬链接统一命名到 `element-0000..N-1`。
- 拼接用 hardlink/复制而非重命名原批次，保留批次原始产物。逐批核对数量总和；拼后查首尾/抽查中段/link mismatch。替换单段（如 H03Native）只替换对应实际帧区间，记录范围。
- 编码：`ffmpeg -framerate 60 -start_number 0 -i frames/element-%04d.png -i final.wav -filter_complex "[0:v]scale=in_range=full:out_range=limited:out_color_matrix=bt709,format=yuv420p,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv[v]" -map "[v]" -map 1:a -c:v libx264 -preset veryfast -crf 17 -profile:v high -level 5.2 -g 120 -pix_fmt yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 320k -ar 48000 -ac 2 -movflags +faststart out.mp4`（本片示例；其他风格按其色调/码控重选，不盲抄 CRF；不用 `-shortest`）。
- 4K60 H.264 需核对 level 支持（本片 High@L5.2）；若平台转码/设备兼容有要求，按目标平台调整编码并记录。

## 适应其他风格

- **2D 插画/矢量**：Remotion/CSS/SVG/Canvas 可原生倍率（scale=2）；高密度纹理先 benchmark 内存，条带/分块可行但保持单帧完整。
- **粒子场**：原生分辨率计算（WebGL/Canvas shader）或高分辨率确定性离线渲染；不要低清粒子放大。固定 seed/确定性采样；输出帧可复现；性能预算按粒子上限、采样数、分辨率实测。
- **2.5D**：深度层/视差/景深按原生分辨率合成；注意透明边缘、遮挡层分辨率、相机变换后重采样；低清预演通过后原生重渲。
- **3D**：预演可用低采样/低分辨率；最终按交付分辨率原生渲染或用可证明的等比高采样离线出帧；记录 renderer/version、samples、denoise、颜色管理；不要拿 upscale 结果补 4K。
- 对任意技术栈：最终交付都必须回答“如何从真实源生成最终帧；有没有任何环节放大/超分；源 commit 与配置是什么”。答不清 → 不算 native。
