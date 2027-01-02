# Astra 素材清单

## 2027-01-02 · v0.1.9 角色时序更新

[安装包](../shots/attack_3/v004/runtime/v004/dist/Astra-v0.1.9.zip)更新 Astra.dll 和 Astra.json。Astra.pck 与 v0.1.8 逐字节相同。[校验值](../shots/attack_3/v004/runtime/v004/dist/SHA256SUMS.txt) · [斜劈对照录像](review/trial/attack_3/runtime/v004/Astra_slash.mp4)

## 2027-01-01 · 共用骨架与实装包 v0.1.8

[斜劈 v0.1.7 基线](../shots/attack_3/v004/runtime/v001/dist/Astra-v0.1.7.zip)包含 v004 的 96 骨骨架与 61 份分层纹理。[v0.1.8](../shots/attack_3/v004/runtime/v002/dist/SHA256SUMS.txt) 仅替换其中的 attack_3/Astra.tscn，保留其余 478 项资源。待机 96 拍、上挑 72 拍、斜劈四组起手各含 93 拍。见[合包实现](../shots/attack_3/v004/runtime/v002/pack/merge.gd)与[蒙皮记录](review/trial/attack_3/runtime/v002/mesh2/CHECK.md)。

## 2027-01-01 · cast_1 v011 实装

[施法资源](../shots/cast_1/v001/runtime/s02_v011/pack/README.md)包含 Starlight.tscn 与 27 张纹理，使用 Godot 原生 46 骨、107 轨。原 v0.1.5 的 389 个资源保持原路径及字节。合包 417 项，见[安装包校验表](../shots/cast_1/v001/runtime/s02_v011/dist/SHA256SUMS.txt)和[三连发预览](review/trial/cast_1/runtime/v011/cast_1_normal.mp4)。

## 2026-12-30 · 并行制作只读基线

| 内容 | 取用依据 |
| --- | --- |
| 角色、剑、站姿 | [三视图](../refs/cel/v001/)、[无鞘剑 v004](../refs/cel/weapon/v004/)、[待机 A v004](../refs/masters/A/v004/canvas/v001/)、[低血 B v005](../refs/masters/B/v005/canvas/v001/) |
| 运动与造型 | [待机 v003](../shots/idle/v001/review/s01_body_v003/CHECK.md)、[斜劈 v014](../shots/attack_3/v001/review/s01_s04_v014/CHECK.md)、[衔接起手 v002](../shots/idle_attack_3/v002/review/CHECK.md)、[收势 v003](../shots/idle_attack_3/v003/review/CHECK.md) |
| 正在播放的帧 | [207 行清单与 SHA-256](review/trial/godot/v001/sources.csv)。衔接 v002 的 96 张待机和 24 张起手，v014 的 69 张斜劈，衔接 v003 的 11 张斜劈和 7 张收势 |
| 预览与包 | [Godot](../lab/project.godot)、[实机 v001](review/trial/runtime/v001/CHECK.md)、[缩放 v002](review/trial/runtime/v002/CHECK.md)、[安装包](../dist/runtime_v002/Astra-v0.1.1.zip) |

## 归档 · 单手斜劈分段

### 2026-12-29 · S1 通过，S2 等待新原片

- 用户已通过 [S1 K00～K04 组版 v009](../shots/attack_3/v001/paint/S1/v009/canvas/)，保留 0037、0038 袖口修订。
- S2 Flow 输入 v002　[首帧 K04 v013](../shots/attack_3/v001/keys/flow/S2/v002/S2_01_start_K04_v013.png) · [尾帧 K07 v012](../shots/attack_3/v001/keys/flow/S2/v002/S2_02_end_K07_v012.png) · [英文提示词](../shots/attack_3/v001/keys/flow/S2/v002/prompt-en.txt) · [打包下载](../shots/attack_3/v001/keys/flow/S2/Astra_S2_K04-K07_v002.zip)。两张 PNG 均为 1920 × 1080，逐字节继承 v001，另存新版提示词。由用户自行生成。

### S1 · 袖口金边修正 v009

- [完整透明组版](../shots/attack_3/v001/paint/S1/v009/canvas/)、[两帧 PNG 包](review/trial/s1/v012/Astra_S1_0037-0038_v009_PNG.zip)、[全套离线包](review/trial/s1/v012/Astra_S1_0000-0071_v009.zip)。
- [原速局部对照](../shots/attack_3/v001/review/s01_wrist_v001/review.mp4)、[逐帧审片](review/trial/s1/v012/index.html)、[版本来源](review/trial/s1/v012/selection.csv)、[袖口复核](review/trial/s1/v012/cuff.csv)、[全组复核](review/trial/s1/v012/checks.csv)。

### S1 · 全身补绘 72 帧 v008

- [整组透明 PNG](../shots/attack_3/v001/paint/S1/v008/canvas/) 两档各 72 张，2048 × 1536 和 1024 × 768。[逐帧来源](review/trial/s1/v011/selection.csv) 标有已选 v007 的 16 帧及待验收 v008 的 56 帧。
- [运动记录](../shots/attack_3/v001/paint/S1/v008/motion/tracks.json)、[前景校验](../shots/attack_3/v001/paint/S1/v008/lock/validation.csv)、[绘制程序](../shots/attack_3/v001/paint/S1/v008/render.mjs)、[透明帧检查](review/trial/s1/v011/checks.csv)、[位移测量](review/trial/s1/v011/movement.csv)。
- [审片页](review/trial/s1/v011/index.html)、[全幅原速](../shots/attack_3/v001/review/s01_body_v002/original.mp4)、[原片对照](../shots/attack_3/v001/review/s01_body_v002/reference.mp4)、[接触表](../shots/attack_3/v001/review/s01_body_v002/contact.png)、[离线包](review/trial/s1/v011/Astra_S1_0000-0071_v008.zip)。

### S1 · 0030～0045 全身补绘 v007

- [透明序列](../shots/attack_3/v001/paint/S1/v007/canvas/) 含 16 张 2048 × 1536 和 16 张 1024 × 768。来自 [原始拆帧](../shots/attack_3/v001/raw/s01_t01/) 和 [v006](../shots/attack_3/v001/paint/S1/v006/canvas/)，未覆盖旧版。
- [运动轨迹](../shots/attack_3/v001/paint/S1/v007/motion/tracks.json)、[前景分离](../shots/attack_3/v001/paint/S1/v007/lock/validation.csv)、[绘制程序](../shots/attack_3/v001/paint/S1/v007/render.mjs)、[逐帧检查](review/trial/s1/v010/checks.csv)、[摆动检查](review/trial/s1/v010/movement.csv)。
- [审片页](review/trial/s1/v010/index.html)、[原速连看](../shots/attack_3/v001/review/s01_body_v001/review.mp4)、[接触表](../shots/attack_3/v001/review/s01_body_v001/contact.png)、[离线包](review/trial/s1/v010/Astra_S1_0030-0045_v007.zip)。五种视图各 16 帧，另附 6 秒原速连看版。

### S1 · 右臂配色 v006 与动态预览 v003

2026-12-28　[透明组版](../shots/attack_3/v001/paint/S1/v006/canvas/) · [审片页](review/trial/s1/v009/index.html) · [配色对照](../shots/attack_3/v001/review/s01_motion_v003/arm-compare.mp4) · [全身原速](../shots/attack_3/v001/review/s01_motion_v003/original.mp4) · [战斗节奏](../shots/attack_3/v001/review/s01_motion_v003/battle.mp4) · [静态对照](../shots/attack_3/v001/review/s01_motion_v003/arm.png) · [离线包](review/trial/s1/v009/Astra_S1_motion_v003.zip)

两档 144 帧，统一右臂袖影、手套和袖口的色调。[逐帧颜色](review/trial/s1/v009/color.csv) · [全组核对](review/trial/s1/v009/checks.csv) · [检查记录](review/trial/s1/v009/CHECK.md)

### S1 · 右上臂修正 v005 与动态预览 v002

2026-12-28　[透明组版](../shots/attack_3/v001/paint/S1/v005/canvas/) · [审片页](review/trial/s1/v008/index.html) · [同步对照](../shots/attack_3/v001/review/s01_motion_v002/arm-compare.mp4) · [全身原速](../shots/attack_3/v001/review/s01_motion_v002/original.mp4) · [战斗节奏](../shots/attack_3/v001/review/s01_motion_v002/battle.mp4) · [九帧对照](../shots/attack_3/v001/review/s01_motion_v002/arm.png) · [离线包](review/trial/s1/v008/Astra_S1_motion_v002.zip)

两档 144 张透明稿中 14 张更新，范围为 0034～0040 的右臂袖筒和肘部。其余文件沿用 v004。[复核记录](review/trial/s1/v008/CHECK.md) · [轮廓量点](review/trial/s1/v008/arm.csv) · [全组量点](review/trial/s1/v008/checks.csv)

### S1 · 提剑动态预览 v001

2026-12-28　[双版本审片](review/trial/s1/v007/index.html) · [离线包](review/trial/s1/v007/Astra_S1_motion_v001.zip) · [复核记录](review/trial/s1/v007/CHECK.md) · [渲染脚本](../tools/trial-v001/s1-preview-v001.mjs)

- [原速](../shots/attack_3/v001/review/s01_motion_v001/original.mp4) 2048 × 1536，24 fps，72 帧，3 秒。[战斗节奏](../shots/attack_3/v001/review/s01_motion_v001/battle.mp4) 1024 × 768，48 fps，216 帧，三轮共 4.5 秒。均由静稿组 v004 输出，深蓝灰底，无音轨。
- [动作接触表](../shots/attack_3/v001/review/s01_motion_v001/contact.png) · [握剑手特写](../shots/attack_3/v001/review/s01_motion_v001/grip.png) · [视频和源帧对照](../shots/attack_3/v001/review/s01_motion_v001/exposures.csv) · [解码检查](../shots/attack_3/v001/review/s01_motion_v001/decoded-checks.csv)

### S1 · 提剑全组 v004

**2026-12-28 · S1 提剑 0000～0071 静稿组 v004 已齐，待验收。** [72 帧逐帧审查](review/trial/s1/v006/index.html) · [全组透明 PNG](../shots/attack_3/v001/paint/S1/v004/canvas/) · [静态总览](../shots/attack_3/v001/review/s01_repair_v004/overview.png) · [离线包](review/trial/s1/v006/Astra_S1_0000-0071_v004.zip) · [复核记录](review/trial/s1/v006/CHECK.md)

0000～0071 共 144 张 8 位 sRGB RGBA，绘画名 v001 保持逐源帧编号，0034～0040 原件从 v003 收录。离线包含按尺寸分目录的透明序列、72 张视频原帧、手动对照页、全身与握剑接触表及量点。[补绘层与提示词](../shots/attack_3/v001/paint/S1/v004/imagegen-prompts.md) · [导出](../shots/attack_3/v001/paint/S1/v004/register.mjs) · [量点与 SHA-256](review/trial/s1/v006/checks.csv)

### S1 · 提剑七帧组 v003

**2026-12-28 · S1 提剑 0034～0040 七帧静稿。** [手动逐帧查看](review/trial/s1/v005/index.html) · [十四张透明 PNG](../shots/attack_3/v001/paint/S1/v003/canvas/) · [离线包](review/trial/s1/v005/Astra_S1_0034-0040_v003.zip) · [复核记录](review/trial/s1/v005/CHECK.md)

本组新增 0034、0040 的完整静稿 v001，各有 2048 × 1536、1024 × 768 两档。0035～0039 沿用 v002 原件。[局部稿与用词](../shots/attack_3/v001/paint/S1/v003/imagegen-prompts.md) · [配准脚本](../shots/attack_3/v001/paint/S1/v003/register.mjs) · [量点和文件校验值](review/trial/s1/v005/checks.csv)

### S1 · 翻掌五帧组 v002

**2026-12-28 · S1 翻掌 0035～0039 五张静稿。** [逐帧对照](review/trial/s1/v004/index.html) · [全部透明 PNG](../shots/attack_3/v001/paint/S1/v002/canvas/) · [离线包](review/trial/s1/v004/Astra_S1_0035-0039_v002.zip) · [复核记录](review/trial/s1/v004/CHECK.md)

用户认可 0035、0037、0039，原文件不变。组版 v002 新补 0036、0038，均为绘画 v001，待验收。保留手腕从柄上转至柄下的连续动作、独立的呆毛与双角。维持原拍表和选帧表 v011，未合成动画。 两档尺寸各五张。见[提示词与输入](../shots/attack_3/v001/paint/S1/v002/imagegen-prompts.md)和[量点](review/trial/s1/v004/checks.csv)。

### S1 · 0035、0037、0039 透明试修

**2026-12-28 · S1 翻掌试修 v001 已认可。** [静态对照](review/trial/s1/v003/index.html) · [六张透明 PNG](../shots/attack_3/v001/paint/S1/v001/canvas/v002/) · [离线包](review/trial/s1/v003/Astra_S1_0035_0037_0039_v001.zip) · [复核记录](review/trial/s1/v003/CHECK.md)

母稿 2048 × 1536、游戏尺寸 1024 × 768，均为 RGBA8。使用内置 ImageGen [局部底稿](../shots/attack_3/v001/paint/S1/v001/layers/)，最终取 canvas/v002。保留初次导出和原片。

### S1 · s01_t01 原片与静态检查

[原视频副本](../shots/attack_3/v001/takes/s01_t01.mp4) · [全部原帧](../shots/attack_3/v001/raw/s01_t01/) · [时间戳](../shots/attack_3/v001/raw/s01_t01/timestamps.csv) · [静态接触表](../shots/attack_3/v001/review/s01_t01_v001/) · [脚点](review/trial/s1/v002/feet.csv)

**2026-12-28 · S1 提剑原片已拆为 72 张 PNG，暂停在静态检查。** [手动逐帧查看](review/trial/s1/v002/index.html) · [检查记录](review/trial/s1/v002/CHECK.md) · [离线包](review/trial/s1/v002/Astra_S1_72frames_v001.zip) · [逐帧表](review/trial/s1/v002/frames.csv)

原文件 `Animate_sword_strike_preparation_62ab941d_1080p.mp4` 由用户提供。1920 × 1080，24 fps，视频轨 3 秒。`src_0000.png` 到 `src_0071.png` 全部保留。离线包附原图、时间戳、两份检查表和手动看图页。

### S1 · 000～004 提剑，视频输入 v001

[首帧 000 待机 A v004](../shots/attack_3/v001/keys/flow/S1/v001/S1_01_start_K00_A_v004.png) · [尾帧 004 v013](../shots/attack_3/v001/keys/flow/S1/v001/S1_02_end_K04_v013.png) · [英文提示词](../shots/attack_3/v001/keys/flow/S1/v001/prompt-en.txt) · [下载包](review/trial/s1/v001/Astra_S1_K00-K04_v001.zip) · [本地对照图](review/trial/s1/v001/pair.png)

两端均从正式母稿按统一参数导出。尾帧与 S2 的首帧逐字节相同。对照图仅供核对，上传时分开指定两张 PNG。

### S4 v002 · 009～013 起身回待机，方案获认可

[最新选帧表 v011](../shots/attack_3/v001/pick/attack_3_v011_key_selection.csv)只替换 K10～K12，均取 `canvas/v001/`。按[用户指定的 S4 例外](DECISIONS.md)，010 已开始起身，持剑臂放松伸展，随身体自然转回。K09 v007 接入本段，仍为 `review`。K13 继续使用待机 A v004。

| 图号与版本 | 动作 | 来源 | 透明画布 | 状态 |
|---|---|---|---|---|
| K10 v002 | 起身转肩 | [ImageGen 原稿](../shots/attack_3/v001/paint/S4/v002/K10-ease_imagegen.png) | [2048 × 1536](../shots/attack_3/v001/keys/candidates/K10/v002/canvas/v001/astra_attack_3_K10_v002_2048x1536.png) · [1024 × 768](../shots/attack_3/v001/keys/candidates/K10/v002/canvas/v001/astra_attack_3_K10_v002_1024x768.png) | review |
| K11 v002 | 垂臂回转 | [ImageGen 原稿](../shots/attack_3/v001/paint/S4/v002/K11-turn_imagegen.png) | [2048 × 1536](../shots/attack_3/v001/keys/candidates/K11/v002/canvas/v001/astra_attack_3_K11_v002_2048x1536.png) · [1024 × 768](../shots/attack_3/v001/keys/candidates/K11/v002/canvas/v001/astra_attack_3_K11_v002_1024x768.png) | review |
| K12 v002 | 自然归位 | [ImageGen 原稿](../shots/attack_3/v001/keys/candidates/K12/v002/astra_attack_3_K12_v002_imagegen.png) | [2048 × 1536](../shots/attack_3/v001/keys/candidates/K12/v002/canvas/v001/astra_attack_3_K12_v002_2048x1536.png) · [1024 × 768](../shots/attack_3/v001/keys/candidates/K12/v002/canvas/v001/astra_attack_3_K12_v002_1024x768.png) | review |
| K13 v004 | 回到待机 A | [待机原图](../refs/masters/A/v004/astra_idle_A_v004.png) | [2048 × 1536](../refs/masters/A/v004/canvas/v001/astra_idle_A_v004_2048x1536.png) · [1024 × 768](../refs/masters/A/v004/canvas/v001/astra_idle_A_v004_1024x768.png) | selected |

- [交互审片](review/trial/s4/v002/index.html) · [综合预览](../shots/attack_3/v001/review/s04_pose_v002/review.mp4) · [009～013 常速](../shots/attack_3/v001/review/s04_pose_v002/normal.mp4) · [半速](../shots/attack_3/v001/review/s04_pose_v002/half.mp4) · [004～013 连播](../shots/attack_3/v001/review/s04_pose_v002/run.mp4)
- [两版同步对比](../shots/attack_3/v001/review/s04_pose_v002/compare.mp4)（左 v001、右 v002） · [新旧对比图](../shots/attack_3/v001/review/s04_pose_v002/compare.png) · [接触表](../shots/attack_3/v001/review/s04_pose_v002/contact.png) · [浅底](../shots/attack_3/v001/review/s04_pose_v002/light.png) · [头肩](../shots/attack_3/v001/review/s04_pose_v002/heads.png) · [靴底](../shots/attack_3/v001/review/s04_pose_v002/feet.png) · [视频抽帧](../shots/attack_3/v001/review/s04_pose_v002/encoded.png)
- [握剑](../shots/attack_3/v001/review/s04_pose_v002/grip.png) · [整剑](../shots/attack_3/v001/review/s04_pose_v002/weapon.png) · [持剑臂](review/trial/s4/v002/arm.csv) · [逐帧量点](review/trial/s4/v002/points.csv) · [刃轴](review/trial/s4/v002/steel.csv) · [复核记录](review/trial/s4/v002/CHECK.md)
- [配准脚本](../shots/attack_3/v001/paint/S4/v002/register.mjs) · [试播与两版对比脚本](../tools/trial-v001/s4-preview-v002.mjs)

### S4 v001 · 009～013 屈肘版留档

[选帧表 v009](../shots/attack_3/v001/pick/attack_3_v009_key_selection.csv)登记用户选定的 [K08 v001](../shots/attack_3/v001/keys/K08.png)。[历史选帧表 v010](../shots/attack_3/v001/pick/attack_3_v010_key_selection.csv)保留 K04～K09 的版本与路径，K07 v012、K09 v007 仍为 `review`。初版从 K09 接入，表中状态为当时记录。

| 图号与版本 | 动作 | 来源 | 透明画布 | 状态 |
|---|---|---|---|---|
| K10 v001 | 屈肘回收 | [ImageGen 原稿](../shots/attack_3/v001/paint/S4/v001/K10-release_imagegen.png) | [2048 × 1536](../shots/attack_3/v001/keys/candidates/K10/v001/canvas/v001/astra_attack_3_K10_v001_2048x1536.png) · [1024 × 768](../shots/attack_3/v001/keys/candidates/K10/v001/canvas/v001/astra_attack_3_K10_v001_1024x768.png) | review |
| K11 v001 | 低位收腕 | [ImageGen 原稿](../shots/attack_3/v001/keys/candidates/K11/v001/astra_attack_3_K11_v001_imagegen.png) | [2048 × 1536](../shots/attack_3/v001/keys/candidates/K11/v001/canvas/v001/astra_attack_3_K11_v001_2048x1536.png) · [1024 × 768](../shots/attack_3/v001/keys/candidates/K11/v001/canvas/v001/astra_attack_3_K11_v001_1024x768.png) | review |
| K12 v001 | 肩背归位 | [ImageGen 原稿](../shots/attack_3/v001/paint/S4/v001/K12-settle_imagegen.png) | [2048 × 1536](../shots/attack_3/v001/keys/candidates/K12/v001/canvas/v001/astra_attack_3_K12_v001_2048x1536.png) · [1024 × 768](../shots/attack_3/v001/keys/candidates/K12/v001/canvas/v001/astra_attack_3_K12_v001_1024x768.png) | review |
| K13 v004 | 回到待机 A | [待机原图](../refs/masters/A/v004/astra_idle_A_v004.png) | [2048 × 1536](../refs/masters/A/v004/canvas/v001/astra_idle_A_v004_2048x1536.png) · [1024 × 768](../refs/masters/A/v004/canvas/v001/astra_idle_A_v004_1024x768.png) | selected |

- [交互审片](review/trial/s4/v001/index.html) · [综合预览](../shots/attack_3/v001/review/s04_pose_v001/review.mp4) · [009～013 常速](../shots/attack_3/v001/review/s04_pose_v001/normal.mp4) · [半速](../shots/attack_3/v001/review/s04_pose_v001/half.mp4) · [004～013 连播](../shots/attack_3/v001/review/s04_pose_v001/run.mp4)
- [全身接触表](../shots/attack_3/v001/review/s04_pose_v001/contact.png) · [浅底](../shots/attack_3/v001/review/s04_pose_v001/light.png) · [握剑](../shots/attack_3/v001/review/s04_pose_v001/grip.png) · [整剑](../shots/attack_3/v001/review/s04_pose_v001/weapon.png) · [逐帧量点](review/trial/s4/v001/points.csv) · [刃轴](review/trial/s4/v001/steel.csv) · [复核记录](review/trial/s4/v001/CHECK.md)
- [配准脚本](../shots/attack_3/v001/paint/S4/v001/register.mjs) · [试播脚本](../tools/trial-v001/s4-preview.mjs)

### S3 · 007～009 随挥，008 已选

[选帧表 v007](../shots/attack_3/v001/pick/attack_3_v007_key_selection.csv)登记用户选定的 [K05 v001](../shots/attack_3/v001/keys/K05.png)（画布 v002）与 [K06 v002](../shots/attack_3/v001/keys/K06.png)（画布 v001）。两张正式帧位均与对应 2048 原画逐字节一致。K04 v013 不变。

[历史选帧表 v008](../shots/attack_3/v001/pick/attack_3_v008_key_selection.csv)新增 K08 v001。K07 v012、K08 v001、K09 v007 均取画布 v001，当时状态为 `review`。[独立映射](../shots/attack_3/v001/pick/s03_pose_v001/selection.csv)共 4 拍，[衔接映射](../shots/attack_3/v001/pick/s03_pose_v001/run.csv)共 7 拍。

- **K08 v001**　[2048 × 1536 透明原画](../shots/attack_3/v001/keys/candidates/K08/v001/canvas/v001/astra_attack_3_K08_v001_2048x1536.png) · [1024 × 768 透明图](../shots/attack_3/v001/keys/candidates/K08/v001/canvas/v001/astra_attack_3_K08_v001_1024x768.png) · [生成稿](../shots/attack_3/v001/keys/candidates/K08/v001/astra_attack_3_K08_v001_imagegen.png) · [提示词](../shots/attack_3/v001/keys/candidates/K08/v001/astra_attack_3_K08_v001_imagegen-prompt.txt) · [抬肩修订与参考](../shots/attack_3/v001/paint/K08/v001/) · [配准脚本](../shots/attack_3/v001/paint/K08/v001/register.mjs)
- [交互审片](review/trial/s3/v001/index.html) · [综合预览](../shots/attack_3/v001/review/s03_pose_v001/review.mp4) · [常速](../shots/attack_3/v001/review/s03_pose_v001/normal.mp4) · [半速](../shots/attack_3/v001/review/s03_pose_v001/half.mp4) · [004～009 连播](../shots/attack_3/v001/review/s03_pose_v001/run.mp4)
- [全身接触表](../shots/attack_3/v001/review/s03_pose_v001/contact.png) · [浅底](../shots/attack_3/v001/review/s03_pose_v001/light.png) · [握剑](../shots/attack_3/v001/review/s03_pose_v001/grip.png) · [整剑](../shots/attack_3/v001/review/s03_pose_v001/weapon.png) · [逐帧量点](review/trial/s3/v001/points.csv) · [刃轴](review/trial/s3/v001/steel.csv) · [复核记录](review/trial/s3/v001/CHECK.md)
- [试播脚本](../tools/trial-v001/s3-preview.mjs) · [测量脚本](../tools/trial-v001/s3-check.py)

### S2 · 006 伸臂版，已选

[历史选帧表 v006](../shots/attack_3/v001/pick/attack_3_v006_key_selection.csv)只替换第 9 拍的 K06。当时 K04 v013 为 `selected`，K05 v001、K06 v002、K07 v012、K09 v007 为 `review`。[本段映射](../shots/attack_3/v001/pick/s02_pose_v003/selection.csv)只用 004～007，依次停 1、1、1、2 拍。

- **K06 v002 · 画布 v001**　[2048 × 1536 透明原画](../shots/attack_3/v001/keys/candidates/K06/v002/canvas/v001/astra_attack_3_K06_v002_2048x1536.png) · [1024 × 768 透明图](../shots/attack_3/v001/keys/candidates/K06/v002/canvas/v001/astra_attack_3_K06_v002_1024x768.png) · [局部生成稿](../shots/attack_3/v001/keys/candidates/K06/v002/astra_attack_3_K06_v002_imagegen.png) · [提示词](../shots/attack_3/v001/keys/candidates/K06/v002/astra_attack_3_K06_v002_imagegen-prompt.txt) · [配准脚本](../shots/attack_3/v001/paint/K06/v002/register.mjs)
- [新旧对照](../shots/attack_3/v001/review/s02_pose_v003/compare.png) · [交互审片](review/trial/s2/v003/index.html) · [综合预览](../shots/attack_3/v001/review/s02_pose_v003/review.mp4) · [常速](../shots/attack_3/v001/review/s02_pose_v003/normal.mp4) · [半速](../shots/attack_3/v001/review/s02_pose_v003/half.mp4) · [接触表](../shots/attack_3/v001/review/s02_pose_v003/contact.png) · [握剑](../shots/attack_3/v001/review/s02_pose_v003/grip.png) · [整剑](../shots/attack_3/v001/review/s02_pose_v003/weapon.png) · [浅底](../shots/attack_3/v001/review/s02_pose_v003/light.png)
- [逐帧量点](review/trial/s2/v003/points.csv) · [复核记录](review/trial/s2/v003/CHECK.md)。本轮只重画 006 的肩肘，手套与剑一同右移 25 px，母稿右移 50 px。未再使用 Flow。

### S2 · 前版补画 005、006

[前版选帧表 v005](../shots/attack_3/v001/pick/attack_3_v005_key_selection.csv)与[试播映射](../shots/attack_3/v001/pick/s02_pose_v002/selection.csv)留档。下表 005 仍在用，006 v001 仅作伸臂前的对照。

| 斜劈补画 | 2048 × 1536 透明原画 | 1024 × 768 透明图 | 内置 ImageGen 来源 |
|---|---|---|---|
| 005 肩肘前送 | [K05 v001](../shots/attack_3/v001/keys/candidates/K05/v001/canvas/v002/astra_attack_3_K05_v001_2048x1536.png) | [画布 v002](../shots/attack_3/v001/keys/candidates/K05/v001/canvas/v002/astra_attack_3_K05_v001_1024x768.png) | [生成稿](../shots/attack_3/v001/keys/candidates/K05/v001/astra_attack_3_K05_v001_imagegen.png) · [提示词](../shots/attack_3/v001/keys/candidates/K05/v001/astra_attack_3_K05_v001_imagegen-prompt.txt) |
| 006 前臂内旋 | [K06 v001](../shots/attack_3/v001/keys/candidates/K06/v001/canvas/v002/astra_attack_3_K06_v001_2048x1536.png) | [画布 v002](../shots/attack_3/v001/keys/candidates/K06/v001/canvas/v002/astra_attack_3_K06_v001_1024x768.png) | [生成稿](../shots/attack_3/v001/keys/candidates/K06/v001/astra_attack_3_K06_v001_imagegen.png) · [提示词](../shots/attack_3/v001/keys/candidates/K06/v001/astra_attack_3_K06_v001_imagegen-prompt.txt) |

- [局部修订素材与提示词](../shots/attack_3/v001/paint/S2/v001/) · [配准脚本](../shots/attack_3/v001/paint/S2/v001/register-v002.mjs)。修正发束和持剑手，沿用已校准的脸部、下身和原画刃身。
- [交互审片](review/trial/s2/v002/index.html) · [综合预览](../shots/attack_3/v001/review/s02_pose_v002/review.mp4) · [常速](../shots/attack_3/v001/review/s02_pose_v002/normal.mp4) · [半速](../shots/attack_3/v001/review/s02_pose_v002/half.mp4) · [接触表](../shots/attack_3/v001/review/s02_pose_v002/contact.png) · [握剑对照](../shots/attack_3/v001/review/s02_pose_v002/grip.png) · [复核记录](review/trial/s2/v002/CHECK.md)

### S2_t02 · 前次原片，仅作节奏诊断

用户自行发起 **Character performing sword cut**，已从同一 Flow 项目下载。生成模型、参数及扣点未核实。文件实测为 1280 × 720、24 fps、3 秒。

- [下载原件](../shots/attack_3/v001/takes/s02_t02.mp4) · [72 张原帧，0000～0071](../shots/attack_3/v001/raw/s02_t02/) · [时间戳](../shots/attack_3/v001/raw/s02_t02/timestamps.csv)
- [诊断映射](../shots/attack_3/v001/pick/s02_t02_v001/selection.csv)按 005 ← [0007](../shots/attack_3/v001/raw/s02_t02/src_0007.png)、006 ← [0048](../shots/attack_3/v001/raw/s02_t02/src_0048.png)试播，首尾取自 K04 v013、K07 v012 的横屏输入图。两张中间帧均未正式入选。
- [交互审片](review/trial/s2/v001/index.html) · [诊断预览](../shots/attack_3/v001/review/s02_t02_v001/review.mp4) · [接触表](../shots/attack_3/v001/review/s02_t02_v001/contact.png) · [逐帧测量](review/trial/s2/v001/frame_index.csv) · [S2 复核](review/trial/s2/v001/CHECK.md)
- 原片回放 [常速 3 秒](../shots/attack_3/v001/review/s02_t02_v001/source.mp4) · [半速 6 秒](../shots/attack_3/v001/review/s02_t02_v001/source_half.mp4)。004～007 节奏试播 [常速 5 拍](../shots/attack_3/v001/review/s02_t02_v001/normal.mp4) · [半速 10 拍](../shots/attack_3/v001/review/s02_t02_v001/half.mp4)。

### S2_t01 · 端点与原始输入

[前版选帧表 v004](../shots/attack_3/v001/pick/attack_3_v004_key_selection.csv)已选 K04 v013，[正式位](../shots/attack_3/v001/keys/K04.png)与其 2048 版一致，保留[旧位 v010](../shots/attack_3/v001/keys/history/K04_v010.png)。K07 v012、K09 v007 仍为 `review`。当时只上传 K04、K07 两张端点。

两张 1920 × 1080 横屏输入依次为 [S2 首帧 K04 v013](../shots/attack_3/v001/keys/flow/S2/v001/S2_01_start_K04_v013.png) 和 [S2 尾帧 K07 v012](../shots/attack_3/v001/keys/flow/S2/v001/S2_02_end_K07_v012.png)。[英文提示词](../shots/attack_3/v001/keys/flow/S2/v001/prompt-en.txt) · [端点对照](review/trial/s2/v001/pair.png) · [账号操作与生成状态](review/trial/s2/v001/CHECK.md) · [单次授权范围](DECISIONS.md)

[Flow 项目](https://flow.google.com/project/5fb71108-55e8-4027-90ef-f11ca0f8e87b)已上传上述两张端点。S2_t01 生成失败，未产生视频、拆帧或入选中间帧。单次授权已执行，未重试。[操作记录](../shots/attack_3/v001/flow-log.csv)

## 第三阶段 · 试片前静稿（以下按当时状态留档）

### 第三阶段 · K04 v013 掌心向上握剑

以 v011 的右手局部为输入，内置 ImageGen 精修四指，合回两档全身透明稿。当时待验收，v003 表内保留 K04 v011。第四阶段已选 v013。

[同倍率对照](review/trial/k04/v004/compare.png) · [全身预览](review/trial/k04/v004/full.png) · [2048](../shots/attack_3/v001/keys/candidates/K04/v013/canvas/v001/astra_attack_3_K04_v013_2048x1536.png) · [1024](../shots/attack_3/v001/keys/candidates/K04/v013/canvas/v001/astra_attack_3_K04_v013_1024x768.png) · [提示词](../shots/attack_3/v001/keys/candidates/K04/v013/astra_attack_3_K04_v013_imagegen-prompt.txt) · [生成局部](../shots/attack_3/v001/keys/candidates/K04/v013/astra_attack_3_K04_v013_imagegen.png) · [配准](../shots/attack_3/v001/paint/K04/v013/register.mjs) · [复核](review/trial/k04/v004/CHECK.md)

### 第三阶段 · K07 v012 右拳内旋

K04 v011 与 K09 v007 沿用旧稿。K07 v012 使用内置 ImageGen 做手部局部修订，保留 v011 指腹外轮廓，待验收。

[握剑对比](review/trial/k09/v003/close.png) · [三帧验收](review/trial/k09/v003/index.html) · [2048](../shots/attack_3/v001/keys/candidates/K07/v012/canvas/v001/astra_attack_3_K07_v012_2048x1536.png) · [1024](../shots/attack_3/v001/keys/candidates/K07/v012/canvas/v001/astra_attack_3_K07_v012_1024x768.png) · [提示词](../shots/attack_3/v001/keys/candidates/K07/v012/astra_attack_3_K07_v012_imagegen-prompt.txt) · [生成局部](../shots/attack_3/v001/keys/candidates/K07/v012/astra_attack_3_K07_v012_imagegen.png) · [选帧表](../shots/attack_3/v001/pick/attack_3_v003_key_selection.csv) · [复核](review/trial/k09/v003/CHECK.md)

### 第三阶段 · K07 背侧扣柄与 K09 沿柄转拳（上一轮）

[三帧对照](review/trial/k09/v002/index.html) · [局部前后](review/trial/k09/v002/close.png) · [下沉方向](review/trial/k09/v002/direction.png) · [原图、提示词与复核](review/trial/k09/v002/CHECK.md) · [选帧表](../shots/attack_3/v001/pick/attack_3_v002_key_selection.csv)

| 帧号 | 透明原画 | 本轮用途 |
|---|---|---|
| K04 v011 | [2048](../shots/attack_3/v001/keys/candidates/K04/v011/canvas/v001/astra_attack_3_K04_v011_2048x1536.png) · [1024](../shots/attack_3/v001/keys/candidates/K04/v011/canvas/v001/astra_attack_3_K04_v011_1024x768.png) | 沿用原稿 |
| K07 v011 | [2048](../shots/attack_3/v001/keys/candidates/K07/v011/canvas/v001/astra_attack_3_K07_v011_2048x1536.png) · [1024](../shots/attack_3/v001/keys/candidates/K07/v011/canvas/v001/astra_attack_3_K07_v011_1024x768.png) | 只修虎口与缠线，待验收 |
| K09 v006 | [2048](../shots/attack_3/v001/keys/candidates/K09/v006/canvas/v001/astra_attack_3_K09_v006_2048x1536.png) · [1024](../shots/attack_3/v001/keys/candidates/K09/v006/canvas/v001/astra_attack_3_K09_v006_1024x768.png) | 剑尖下沉，转拳前对照 |
| K09 v007 | [2048](../shots/attack_3/v001/keys/candidates/K09/v007/canvas/v001/astra_attack_3_K09_v007_2048x1536.png) · [1024](../shots/attack_3/v001/keys/candidates/K09/v007/canvas/v001/astra_attack_3_K09_v007_1024x768.png) | 指腹沿柄下收，待验收 |

[配准脚本](../shots/attack_3/v001/paint/K09/v004/register.mjs) · [文件清单](review/trial/k09/v002/images.csv) · [实测](review/trial/k09/v002/points.csv)

### 第三阶段 · K09 v005 向对侧砍落（上一轮）

[三帧对照](review/trial/k09/v001/index.html) · [背侧扣柄](review/trial/k09/v001/close.png) · [动作方向](review/trial/k09/v001/direction.png) · [原图与全部提示词](review/trial/k09/v001/CHECK.md) · [选帧表](../shots/attack_3/v001/pick/attack_3_v001_key_selection.csv)

| 帧号 | 透明原画 | 当前用途 |
|---|---|---|
| K04 v011 | [2048](../shots/attack_3/v001/keys/candidates/K04/v011/canvas/v001/astra_attack_3_K04_v011_2048x1536.png) · [1024](../shots/attack_3/v001/keys/candidates/K04/v011/canvas/v001/astra_attack_3_K04_v011_1024x768.png) | 暂选，右肩蓄力 |
| K07 v009 | [2048](../shots/attack_3/v001/keys/candidates/K07/v009/canvas/v001/astra_attack_3_K07_v009_2048x1536.png) · [1024](../shots/attack_3/v001/keys/candidates/K07/v009/canvas/v001/astra_attack_3_K07_v009_1024x768.png) | 暂选，斜上切入 |
| K09 v005 | [2048](../shots/attack_3/v001/keys/candidates/K09/v005/canvas/v002/astra_attack_3_K09_v005_2048x1536.png) · [1024](../shots/attack_3/v001/keys/candidates/K09/v005/canvas/v002/astra_attack_3_K09_v005_1024x768.png) | 画布 v002，背侧扣柄，待验收 |

### 第三阶段 · 待机 A v007 与握剑回退

[验收页](review/trial/k07/v004/index.html) · [全身](review/trial/k07/v004/compare.png) · [握剑](review/trial/k07/v004/grip.png) · [检查记录](review/trial/k07/v004/CHECK.md) · [当前清单](review/trial/k07/v004/images.csv)

- 待机 A v007 仅修正发卷与远角。[方形稿](../refs/masters/A/v007/astra_idle_A_v007.png) · [2048](../refs/masters/A/v007/canvas/v001/astra_idle_A_v007_2048x1536.png) · [1024](../refs/masters/A/v007/canvas/v001/astra_idle_A_v007_1024x768.png)。已确认的 A v004 保持不变。
- 验收页恢复 [K04 v011](../shots/attack_3/v001/keys/candidates/K04/v011/canvas/v001/astra_attack_3_K04_v011_2048x1536.png) 和 [K07 v009](../shots/attack_3/v001/keys/candidates/K07/v009/canvas/v001/astra_attack_3_K07_v009_2048x1536.png)。正式帧位不变。
- 已撤回 [K04 v012](../shots/attack_3/v001/keys/candidates/K04/v012/astra_attack_3_K04_v012_imagegen.png) 和 [K07 v010](../shots/attack_3/v001/keys/candidates/K07/v010/astra_attack_3_K07_v010_imagegen.png)，仅供追溯。[处理脚本](../shots/attack_3/v001/paint/K07/v010/register.mjs)默认只复现 A v007。

### 第三阶段 · K04 v011 和 K07 v009 制作记录

[双帧验收页](review/trial/k07/v003/index.html) · [发顶对照](review/trial/k07/v003/face.png) · [剑宽对照](review/trial/k07/v003/swords.png) · [制作记录](review/trial/k07/v003/CHECK.md) · [数据](review/trial/k07/v003/points.csv) · [文件散列](review/trial/k07/v003/images.csv)

| 版本 | 透明静稿与原图 | 修改范围 |
|---|---|---|
| K04 v011 | [2048](../shots/attack_3/v001/keys/candidates/K04/v011/canvas/v001/astra_attack_3_K04_v011_2048x1536.png) · [1024](../shots/attack_3/v001/keys/candidates/K04/v011/canvas/v001/astra_attack_3_K04_v011_1024x768.png) | 仅修正发卷和龙角，正式帧仍为 v010 |
| K07 v008 | [ImageGen 发顶局部](../shots/attack_3/v001/keys/candidates/K07/v008/astra_attack_3_K07_v008_imagegen.png) · [提示词](../shots/attack_3/v001/keys/candidates/K07/v008/astra_attack_3_K07_v008_imagegen-prompt.txt) | 两帧共享的发顶、双角和呆毛 |
| K07 v009 | [2048](../shots/attack_3/v001/keys/candidates/K07/v009/canvas/v001/astra_attack_3_K07_v009_2048x1536.png) · [1024](../shots/attack_3/v001/keys/candidates/K07/v009/canvas/v001/astra_attack_3_K07_v009_1024x768.png) · [ImageGen 护手局部](../shots/attack_3/v001/keys/candidates/K07/v009/astra_attack_3_K07_v009_imagegen.png) · [提示词](../shots/attack_3/v001/keys/candidates/K07/v009/astra_attack_3_K07_v009_imagegen-prompt.txt) | 使用 v008 发顶、v009 护手和 [K04 v010 的刃身](../shots/attack_3/v001/keys/candidates/K04/v010/astra_attack_3_K04_v010_imagegen.png)。[两帧对位脚本](../shots/attack_3/v001/paint/K07/v009/register.mjs) |

### 第三阶段 · K07 收臂与翻刃 v007（历史）

[2048×1536 透明原画](../shots/attack_3/v001/keys/candidates/K07/v007/canvas/v001/astra_attack_3_K07_v007_2048x1536.png) · [1024×768 导出](../shots/attack_3/v001/keys/candidates/K07/v007/canvas/v001/astra_attack_3_K07_v007_1024x768.png) · [交互验收](review/trial/k07/v002/index.html) · [整剑](review/trial/k07/v002/close.png) · [复核](review/trial/k07/v002/CHECK.md) · [数据](review/trial/k07/v002/points.csv) · [文件散列](review/trial/k07/v002/images.csv)

| 版本 | 内置 ImageGen 局部原图 | 参考与对位 |
|---|---|---|
| v005 | [收臂与发束](../shots/attack_3/v001/keys/candidates/K07/v005/astra_attack_3_K07_v005_imagegen.png) · [提示词](../shots/attack_3/v001/keys/candidates/K07/v005/astra_attack_3_K07_v005_imagegen-prompt.txt) | [上身窗口](../shots/attack_3/v001/keys/candidates/K07/reference/v004-upper.png)，采用空手收回后露出的发束和翼膜 |
| v006 | [第一次转刃](../shots/attack_3/v001/keys/candidates/K07/v006/astra_attack_3_K07_v006_imagegen.png) · [提示词](../shots/attack_3/v001/keys/candidates/K07/v006/astra_attack_3_K07_v006_imagegen-prompt.txt) | [收臂全身](../shots/attack_3/v001/keys/candidates/K07/v006/canvas/v001/astra_attack_3_K07_v006_2048x1536.png) · [对位脚本](../shots/attack_3/v001/paint/K07/v006/register.mjs)，上侧亮面留作反向对照 |
| v007 | [翻至对侧](../shots/attack_3/v001/keys/candidates/K07/v007/astra_attack_3_K07_v007_imagegen.png) · [提示词](../shots/attack_3/v001/keys/candidates/K07/v007/astra_attack_3_K07_v007_imagegen-prompt.txt) | [斜视参照](../shots/attack_3/v001/keys/candidates/K07/reference/prop-roll-corrected45.png) · [对位脚本](../shots/attack_3/v001/paint/K07/v007/register.mjs)，亮刃、金纹与蓝石在下侧 |

### 第三阶段 · K07 斜上切入 v004（历史）

旧版画布 v002。[2048×1536 原画](../shots/attack_3/v001/keys/candidates/K07/v004/canvas/v002/astra_attack_3_K07_v004_2048x1536.png) · [1024×768 导出](../shots/attack_3/v001/keys/candidates/K07/v004/canvas/v002/astra_attack_3_K07_v004_1024x768.png) · [交互验收](review/trial/k07/v001/index.html) · [复核](review/trial/k07/v001/CHECK.md) · [数据](review/trial/k07/v001/points.csv) · [文件散列](review/trial/k07/v001/images.csv)

| 阶段 | 内置 ImageGen 原图 | 输入及制作记录 |
|---|---|---|
| v001 | 请求被拒绝，未出图 | [初次提示词](../shots/attack_3/v001/keys/candidates/K07/v001/astra_attack_3_K07_v001_imagegen-prompt.txt) |
| v002 | [全身](../shots/attack_3/v001/keys/candidates/K07/v002/astra_attack_3_K07_v002_imagegen.png) | [提示词](../shots/attack_3/v001/keys/candidates/K07/v002/astra_attack_3_K07_v002_imagegen-prompt.txt) · [构图单张](../shots/attack_3/v001/keys/candidates/K07/reference/K07-layout-v008.png) |
| v003 | [右手与剑格](../shots/attack_3/v001/keys/candidates/K07/v003/astra_attack_3_K07_v003_imagegen.png) | [提示词](../shots/attack_3/v001/keys/candidates/K07/v003/astra_attack_3_K07_v003_imagegen-prompt.txt) · [握剑窗口](../shots/attack_3/v001/keys/candidates/K07/reference/grip-window-v002.png) · [佩剑斜视](../shots/attack_3/v001/keys/candidates/K07/reference/prop-angle30.png) |
| v004 | [左手局部](../shots/attack_3/v001/keys/candidates/K07/v004/astra_attack_3_K07_v004_imagegen.png) | [提示词](../shots/attack_3/v001/keys/candidates/K07/v004/astra_attack_3_K07_v004_imagegen-prompt.txt) · [空手窗口](../shots/attack_3/v001/keys/candidates/K07/reference/free-hand-window-v002.png) |

[合成脚本 v002](../shots/attack_3/v001/paint/K07/v004/register-v002.mjs)采用三张原图和待机 A 的面部。旧[画布 v001](../shots/attack_3/v001/keys/candidates/K07/v004/canvas/v001/astra_attack_3_K07_v004_2048x1536.png)保留作脚底对位记录。本版仅供对照。

### 第三阶段 · K04 右肩蓄力 v010 与无鞘剑 v004

K04 当时选用 v010，原样归档至正式位，现存[旧位备份](../shots/attack_3/v001/keys/history/K04_v010.png)。右手握向歧义记入 [ART-12](ISSUES.md)。

[交互验收](review/trial/k04/v003/index.html) · [全身](review/trial/k04/v003/compare.png) · [握剑](review/trial/k04/v003/grip.png) · [三版对照](review/trial/k04/v003/options.png) · [复核](review/trial/k04/v003/CHECK.md) · [实测](review/trial/k04/v003/points.csv) · [文件与散列](review/trial/k04/v003/images.csv)

| 素材 | 当前版本 | 来源 |
|---|---|---|
| K04 外翻选稿 v010，画布 v001 | [2048×1536](../shots/attack_3/v001/keys/candidates/K04/v010/canvas/v001/astra_attack_3_K04_v010_2048x1536.png) · [1024×768](../shots/attack_3/v001/keys/candidates/K04/v010/canvas/v001/astra_attack_3_K04_v010_1024x768.png) | [局部原图](../shots/attack_3/v001/keys/candidates/K04/v010/astra_attack_3_K04_v010_imagegen.png) · [提示词](../shots/attack_3/v001/keys/candidates/K04/v010/astra_attack_3_K04_v010_imagegen-prompt.txt) · [合成脚本](../shots/attack_3/v001/paint/K04/v010/register.mjs) |
| 无鞘剑 v004 | [七视图](../refs/cel/weapon/v004/astra_sword_v004_sheet.png) · [外翻方向](../refs/cel/weapon/v004/astra_sword_roll_v004_outward30_detail.png) | [原四视图](../refs/cel/weapon/v003/astra_sword_4view_v003_imagegen.png) · [三幅斜视](../refs/cel/weapon/v004/astra_sword_roll_v004_take01_imagegen.png) · [提示词](../refs/cel/weapon/v004/astra_sword_roll_v004_take01-prompt.txt) · [排版](review/trial/k04/v003/sheet.html) |

大幅侧转试稿按版本保留。[v007](../shots/attack_3/v001/keys/candidates/K04/v007/astra_attack_3_K04_v007_imagegen.png) · [v008](../shots/attack_3/v001/keys/candidates/K04/v008/astra_attack_3_K04_v008_imagegen.png) · [v009](../shots/attack_3/v001/keys/candidates/K04/v009/astra_attack_3_K04_v009_imagegen.png)。各局部原图同目录有提示词。[v009 全身试排](../shots/attack_3/v001/paint/K04/v009/drafts/d-full-2048x1536.png)只供对照。

### 第三阶段 · K04 右肩蓄力原画 v006

画布 v003 作为外翻前的对照。[全身对比](review/trial/k04/v002/compare.png) · [手剑](review/trial/k04/v002/grip.png) · [面容](review/trial/k04/v002/face.png) · [交互验收](review/trial/k04/v002/index.html) · [复核](review/trial/k04/v002/CHECK.md) · [实测](review/trial/k04/v002/points.csv) · [文件与散列](review/trial/k04/v002/images.csv)

| 版本 | 2048×1536 | 1024×768 |
|---|---|---|
| v006 主稿，待机 A 面容 | [母稿](../shots/attack_3/v001/keys/candidates/K04/v006/canvas/v003/astra_attack_3_K04_v006_2048x1536.png) | [静稿](../shots/attack_3/v001/keys/candidates/K04/v006/canvas/v003/astra_attack_3_K04_v006_1024x768.png) |
| v006 对照，v005 面容 | [母稿](../shots/attack_3/v001/keys/candidates/K04/v006/canvas/v003/astra_attack_3_K04_v006_keepV005_2048x1536.png) | [静稿](../shots/attack_3/v001/keys/candidates/K04/v006/canvas/v003/astra_attack_3_K04_v006_keepV005_1024x768.png) |

[局部原始出图](../shots/attack_3/v001/keys/candidates/K04/v006/astra_attack_3_K04_v006_imagegen.png) · [提示词](../shots/attack_3/v001/keys/candidates/K04/v006/astra_attack_3_K04_v006_imagegen-prompt.txt) · [v005 手剑参考](../shots/attack_3/v001/keys/candidates/K04/reference/K04-v005-sword-window.png) · [待机 A 柄尾参考](../shots/attack_3/v001/keys/candidates/K04/reference/K04-idle-A-grip-window.png) · [排版脚本](../shots/attack_3/v001/paint/K04/v006/register.mjs)。局部原图只含持剑区域，整幅图使用上表版本。

### 第三阶段 · 单手斜劈 K04 右肩蓄力原画 v001～v005

[交互验收](review/trial/k04/v001/index.html) · [待机对照](review/trial/k04/v001/compare.png) · [握剑](review/trial/k04/v001/details.png) · [剑线](review/trial/k04/v001/axes.png) · [复核](review/trial/k04/v001/CHECK.md) · [实测](review/trial/k04/v001/points.csv) · [文件与散列](review/trial/k04/v001/images.csv)

用户指定 v005 画布 v001 为精修基础。[原始出图](../shots/attack_3/v001/keys/candidates/K04/v005/astra_attack_3_K04_v005_imagegen.png) · [提示词](../shots/attack_3/v001/keys/candidates/K04/v005/astra_attack_3_K04_v005_imagegen-prompt.txt) · [2048 透明原画](../shots/attack_3/v001/keys/candidates/K04/v005/canvas/v001/astra_attack_3_K04_v005_2048x1536.png) · [1024 静稿](../shots/attack_3/v001/keys/candidates/K04/v005/canvas/v001/astra_attack_3_K04_v005_1024x768.png)。另存 [v003 画布 v002](../shots/attack_3/v001/keys/candidates/K04/v003/canvas/v002/astra_attack_3_K04_v003_2048x1536.png) 作剑线参照。[源图及构图](../shots/attack_3/v001/keys/candidates/K04/)均未覆盖。未占用正式 K04.png。

### 第三阶段 v008 · 单手斜劈 K09 转刃 50°

[交互验收](review/trial/v008/index.html) · [转刃对比](review/trial/v008/k09.png) · [三姿势](review/trial/v008/attack.png) · [落点](review/trial/v008/profile.png) · [复核](review/trial/v008/CHECK.md) · [坐标](review/trial/v008/layout-points.csv) · [当前拍表](review/trial/v008/timing.csv)

### 第三阶段 v007 · 单手斜劈 K09 剑面接近侧视

[交互验收](review/trial/v007/index.html) · [转刃放大对照](review/trial/v007/k09.png) · [侧身落点](review/trial/v007/profile.png) · [三姿势](review/trial/v007/attack.png) · [复核](review/trial/v007/CHECK.md) · [坐标](review/trial/v007/layout-points.csv) · [v007 拍表](review/trial/v007/timing.csv)

### 第三阶段 v006 · 单手斜劈 K09 侧身下压

[交互验收](review/trial/v006/index.html) · [红圈对照](review/trial/v006/k09.png) · [侧身放大](review/trial/v006/profile.png) · [三姿势](review/trial/v006/attack.png) · [复核](review/trial/v006/CHECK.md) · [落点描线](review/trial/v006/target.csv) · [坐标](review/trial/v006/layout-points.csv) · [v006 拍表](review/trial/v006/timing.csv)

### 第三阶段 v005 · 单手斜劈 K07 刃口内扣

[交互验收](review/trial/v005/index.html) · [新旧对照](review/trial/v005/k07.png) · [三姿势](review/trial/v005/attack.png) · [复核](review/trial/v005/CHECK.md) · [坐标](review/trial/v005/layout-points.csv) · [v005 拍表](review/trial/v005/timing.csv)

### 第三阶段 v004 · 头颈、转刃与无鞘剑四视图

[交互验收](review/trial/v004/index.html) · [复核](review/trial/v004/CHECK.md) · [坐标](review/trial/v004/layout-points.csv) · [v004 拍表](review/trial/v004/timing.csv) · [图片散列与输入](review/trial/v004/images.csv)

| 素材 | 用途和状态 |
|---|---|
| [武器 v003 四视图](../refs/cel/weapon/v003/astra_sword_4view_v003_imagegen.png) · [提示词](../refs/cel/weapon/v003/imagegen-prompt.txt) | 1254 × 1254。左为正面、窄侧面，右上剑尖朝镜头，右下柄尾朝镜头。修薄右上刃面，待审 |
| [武器 v002](../refs/cel/weapon/v002/astra_sword_4view_v002_imagegen.png) · [武器 v001](../refs/cel/weapon/v001/astra_sword_3view_v001_imagegen.png) | 四视图初稿、三视图原稿。各自目录留存输入提示词 |
| [跪伏](review/trial/v004/kneel.png) · [转刃](review/trial/v004/attack.png) · [前后对比](review/trial/v004/compare.png) | v004 静态构图，头颈角、剑面、剑格和握拳本轮修订 |
| [其他劈砍握法](review/trial/v004/cuts.png) · [绘图源文件](review/trial/v004/poses.js) | 横斩、上挑、下劈、回身斩的局部示意，未生成新动作帧 |

### 第三阶段 v003 · 斜劈方向、跪伏朝向与低血 B 剑长沿用

[交互验收](review/trial/v003/index.html) · [复核记录](review/trial/v003/CHECK.md) · [绘图源文件](review/trial/v003/poses.js) · [构图坐标](review/trial/v003/layout-points.csv) · [v003 拍表](review/trial/v003/timing.csv)

| 素材 | 用途和状态 |
|---|---|
| [单手斜劈](review/trial/v003/attack.png) · [新旧对照](review/trial/v003/compare.png) | 从自身右肩砍向自身左下。K07 剑尖向画右上 31°，K09 向画右下 36°，离地 88 px |
| [跪伏](review/trial/v003/kneel.png) | 中图朝前方敌人，右图朝镜头。双手在身前拄剑，右膝落地 |
| [低血 B 剑长](review/trial/v003/sword.png) · [同尺度测量](review/trial/v003/blade-length.csv) | 保留 v004 姿势，沿用 v005 图。原图剑长投影与 v001 相差约 0.09 px。未重画 |

### 第三阶段 v002 · 静稿沿用，斜劈与跪伏旧构图留档

[新旧对照](review/trial/v002/index.html) · [参数、来源与全部提示词](review/trial/v002/CHECK.md) · [散列](review/trial/v002/images.csv) · [实测](review/trial/v002/points.csv)

| 素材 | 用途和状态 |
|---|---|
| [K05 v002](../shots/idle/v001/keys/candidates/K05/v002/canvas/v001/astra_idle_K05_v002_2048x1536.png) · [1024](../shots/idle/v001/keys/candidates/K05/v002/canvas/v001/astra_idle_K05_v002_1024x768.png) · [呼吸对照](review/trial/v002/breath.png) | 由 A 和上版吸气峰值生成。上移幅度约 2.58 px，待验收 |
| [B v005](../refs/masters/B/v005/canvas/v001/astra_low_health_B_v005_2048x1536.png) · [1024](../refs/masters/B/v005/canvas/v001/astra_low_health_B_v005_1024x768.png) · [局部对照](review/trial/v002/details.png) | 沿用用户确认的 B v004 姿势。建议 v005，保留 v006、v007 供复核 |
| [用户方向图](../refs/pose/v002/attack_3-user-direction.png) · [构图](review/trial/v002/layout.html) · [前后对比](review/trial/v002/layout-pairs.png) · [拍表](review/trial/v002/timing.csv) | 龙威和跪伏双手持剑，斜劈单手向画面右下方收弧。仅作静态构图参考 |

### 第三阶段 v001 · 初稿留档

[对照页](review/trial/v001/index.html) · [5 张原始输出和逐张提示词](review/trial/v001/CHECK.md) · [尺寸、散列、来源](review/trial/v001/images.csv) · [静态脚点](review/trial/v001/points.csv)

| 素材 | 用途和状态 |
|---|---|
| [待机 K00](../shots/idle/v001/keys/K00.png) · [斜劈 K00](../shots/attack_3/v001/keys/K00.png) · [斜劈 K13](../shots/attack_3/v001/keys/K13.png) | A 2048 母稿的相同副本。K13 仅表示归位的构图参照 |
| [吸气峰值 K05 v001](../shots/idle/v001/keys/candidates/K05/v001/canvas/v001/astra_idle_K05_v001_2048x1536.png) · [1024 版](../shots/idle/v001/keys/candidates/K05/v001/canvas/v001/astra_idle_K05_v001_1024x768.png) | 原始 1448×1086，排版 v001。第 20 拍，待审 |
| [低血 B v004](../refs/masters/B/v004/canvas/v001/astra_low_health_B_v004_2048x1536.png) · [1024 版](../refs/masters/B/v004/canvas/v001/astra_low_health_B_v004_1024x768.png) | 低血分支候选，保留 v001～003。后跟、剑身和饰品需复查 |
| [构图页](review/trial/v001/layout.html) · [静态轮廓](review/trial/v001/layout.png) · [拍表](review/trial/v001/timing.csv) | 4 张边界草图与 3 张斜劈草图。38 个预定位置，尚无视频或选帧 |

**当前母稿**　用户指定以 [astra_idle_A_v004.png](../refs/masters/A/v004/astra_idle_A_v004.png) 当前内容为准，1254×1254 RGBA。经逐字节比对，实际来源是 [v005 中间稿 02](../refs/masters/A/v005/takes/02.png)，对应[第二遍提示词](../refs/masters/A/v005/takes/02-prompt.txt)。同目录的 v004_imagegen 重绘稿只作历史对照。

### 战斗画布 v001 · 第②项已验收

| 文件 | 状态 |
|---|---|
| [2048×1536 标准母稿](../refs/masters/A/v004/canvas/v001/astra_idle_A_v004_2048x1536.png) | 站高 1000 px，P=(896,1344) |
| [1024×768 游戏尺寸静稿](../refs/masters/A/v004/canvas/v001/astra_idle_A_v004_1024x768.png) | 站高 500 px，P=(448,672)。未写入游戏工程 |
| [验收页](review/v004/canvas/v001/index.html) · [报告](review/v004/canvas/v001/CHECK.md) · [坐标](review/v004/canvas/v001/points.csv) · [散列](review/v004/canvas/v001/images.csv) | 同一输入输出两种尺寸，源图不重复计入。预览参考线独立于 PNG |

2026-12-28　[v001 图像清单](review/v001/images.csv)、[v002～v003 新增图片](review/v003/images.csv)、[v004 上传图及重绘稿](review/v004/images.csv)、[v005 精修记录](review/v005/images.csv) 与 [v006 缩短握柄](review/v006/images.csv) 包含相对路径、长宽、通道、位深、完整 SHA-256 与来源。共 21 张工作区原图、6 份同内容参考副本、2 张新上传图、6 张待机候选及 2 张 v005 中间稿。

## 本阶段使用

| 文件 | 尺寸与格式 | 作用 / 状态 |
|---|---|---|
| [02-front.png](../refs/cel/v001/02-front.png) | 1024×1536 RGB | 新正面，头身、眼神、颜色和肩甲 |
| [03-side.png](../refs/cel/v001/03-side.png) | 1024×1536 RGB | 新侧面，白金近肩、发量、靴跟 |
| [01-back.png](../refs/cel/v001/01-back.png) | 1024×1536 RGB | 新背面，披风、翼根、尾根 |
| [04-sword.png](../refs/cel/v001/04-sword.png) | 1024×1536 RGB | 新武器，左剑右鞘 |
| [exec-3e75012e…png](../refs/pose/v001/exec-3e75012e-b4ed-4a30-8e63-ecd7cde74437.png) | 1254×1254 RGBA | 用户指定的唯一待机姿态来源 |
| [attack_start.jpg](../refs/pose/v001/attack_start.jpg) | 2496×1664 RGB | 最初核对的低持剑宽站姿，排除出 A 的输入 |
| [正面色板](../refs/palette/v001/front.csv) | 15 个采样 | 按 02-front 取色，已记录源坐标 |
| [待机 A v001](../refs/masters/A/v001/astra_idle_A_v001_imagegen.png) | 1448×1086 RGBA | 新增一张内置 ImageGen 原始输出，待修、待验收 |
| [v001 提示词](../refs/masters/A/v001/imagegen-prompt.txt) | 英文原文 | 输入顺序为指定姿态、02、04、03、01 |
| [待机 A v002](../refs/masters/A/v002/astra_idle_A_v002_imagegen.png) · [提示词](../refs/masters/A/v002/imagegen-prompt.txt) | 1448×1086 RGBA | 编辑 v001，减弱整体紫调、简化明暗、放松表情。[与初版对照](review/v002/compare.html) |
| [待机 A v003](../refs/masters/A/v003/astra_idle_A_v003_imagegen.png) · [提示词](../refs/masters/A/v003/imagegen-prompt.txt) | 1448×1086 RGBA | 编辑 v002，追加指定姿态图作神态参考。双角偏银灰，眼睑略垂，嘴角放平。[v003 对照](review/v003/compare.html) |
| [图 1](../refs/inputs/idle_A/v004/01-style.png) | 1920×1080 RGBA | 用户上传的半身参考，只用于画风和线条 |
| [图 2](../refs/inputs/idle_A/v004/02-source.png) | 1254×1254 RGBA | 用户上传的持剑全身图，本轮直接重绘的原稿 |
| [待机 A v004](../refs/masters/A/v004/astra_idle_A_v004_imagegen.png) · [提示词](../refs/masters/A/v004/imagegen-prompt.txt) | 1254×1254 RGBA | 弱化深色边线和锐化感，简化发束、护甲与衣褶。[查看对照](review/v004/compare.html) |
| v005 [中间稿 01](../refs/masters/A/v005/takes/01.png) · [提示词](../refs/masters/A/v005/takes/01-prompt.txt) | 1254×1254 RGBA | 输入 v004、04 武器图。剑柄偏长，剑尖下移 29 px，透明区残影较多，保留备查 |
| v005 [中间稿 02](../refs/masters/A/v005/takes/02.png) · [提示词](../refs/masters/A/v005/takes/02-prompt.txt) | 1254×1254 RGBA | 同样输入 v004、04 武器图。改善握法和透明边缘，柄仍偏短，作为最后一次局部修正的输入 |
| [待机 A v005](../refs/masters/A/v005/astra_idle_A_v005_imagegen.png) · [提示词](../refs/masters/A/v005/imagegen-prompt.txt) | 1254×1254 RGBA | 输入中间稿 02。延长握柄、上移链坠、调整空手指尖。[对比验收](review/v005/compare.html) · [静态复核](review/v005/IDLE_A.md) |
| [待机 A v006](../refs/masters/A/v006/astra_idle_A_v006_imagegen.png) · [提示词](../refs/masters/A/v006/imagegen-prompt.txt) | 1254×1254 RGBA | 以 v005 为唯一输入。缩短握柄，预留一只手的位置。[握距对照](review/v006/compare.html) |
| [Flow 提示词](FLOW_IDLE_A.md) | 中文 / English | 独立预备版本，尚未调用 |

四张新版原件位于 [astra-cel-v001](../design/character/astra-cel-v001/)，另读了其 [prompts.md](../design/character/astra-cel-v001/prompts.md)。姿势原件来自 [battle](../battle/)，遵循其中“此处已有文件仅参考动作和构图”的说明。检查副本与来源 SHA-256 全部一致。

## 其他已查阅参考

| 原路径 / 文件 | 识别结果与处理 |
|---|---|
| design/character/Gemini_Generated_Image_09afe3e5f5e304f7，(1)、(2)、(3) 和无后缀序号的 jpeg | 分别为旧正、背、侧和剑鞘设定，均 1664×2496。细线、反光、纹理不覆盖新版 |
| design/character/Gemini_Generated_Image_40a8616d786d2b3a.jpeg | 2688×1512 旧战斗装综合板，含表情、护甲和配件。只作比对 |
| design/character/完整设定图_浏览预览.jpg | 4200×2380 白裙礼服多视图及表情板。排除出战斗造型 |
| battle/attack_start.jpg、attack_windup.jpg、attack3.jpg、attack4.png | 依次为低持剑宽站、横臂蓄势、水平伸剑、剑朝镜头的缩短透视。都不当待机母稿 |
| battle/cast.jpeg | 双手竖剑闭眼，动作语义不适合常规待机 |
| battle/codex-clipboard-91a4dd6f…jpg | 单膝拄剑，另归姿势参考 |
| battle/codex-clipboard-f7bf054d…jpg | 张口后倾、宽站低剑，紧张程度高于待机 |
| battle/heavy_attack1.jpeg、heavy_attack2.jpeg、heavy_attack3.png | 举剑、双手高位、俯身随挥。仅登记旧姿势，未新制任何攻击 |

## 试片前准备情况（早期快照，当前选帧见页首）

| 顺序 | 素材 | 当前状态 |
|---|---|---|
| 先确认 | 新版四张设定、指定姿态、正面色板、五张输入的分工 | 已齐，无需重复上传给本地项目 |
| 待机 A | 静稿、可编辑分层文件与透明母稿、前掌及后跟标注、握拳和剑轴点位 | 静稿、画布、点位和透明边缘检查已验收。未分层 |
| 再补细节 | 右手近景、重击副手接柄近景、薄侧视、光影与线宽样本 | [武器四视图](review/trial/v004/weapon.png)已有窄侧面与两端视角。独立手部原画待补 |
| 验证构图 | 低血 B、最高举剑、最大翼展、最远剑尖、最低倒地 | B 用 v004 姿势与 v005 剑长。龙威按胸前双手握剑试扩边，正式画布未改 |
| 后续试片前 | 单手斜劈关键姿态、待机呼吸峰值、选帧表、实机比例参照 | K05 沿用 v002，斜劈沿用构图 v008，K04 已选 v010，另存 v011 和 K07 v009 待审，K09 尚为构图。拍表已补，选帧和实机比例待验 |

构图 v004 使用内置 ImageGen 补充武器静稿，本地绘制姿势和转刃示意。未调用 Google Flow。
