# Astra 制作进度

## 2027-01-02 · v0.1.9 固定角色动画速度

角色动作沿用普通模式时序。四场隔离实机测试包括普通、快速、瞬时与快速混合战斗，共 19 次命中，原速与慢放中均可见。8,448 组控制器测试与上一版普通模式逐项一致。[实机记录](review/trial/attack_3/runtime/v004/CHECK.md) · [控制器复验](review/trial/attack_3/runtime/v004/parity/CHECK.md)

## 2027-01-01 · v0.1.8 统一待机和攻击

[v0.1.7](review/trial/attack_3/runtime/v001/CHECK.md) 接入骨骼斜劈并锁定肩部。[v0.1.8](review/trial/attack_3/runtime/v002/CHECK.md) 让上挑和待机使用同一套骨架，调整上挑末段的衣发回摆。普通和快速复测共 926 次绘制，双重打击两段、飞剑回旋镖三段均可见。[安装包](../shots/attack_3/v004/runtime/v002/dist/Astra-v0.1.8.zip) · [复验与回退](../shots/attack_3/v004/runtime/v002/README.md)

## 2027-01-01 · v0.1.6 接入施法

[安装包](../shots/cast_1/v001/runtime/s02_v011/dist/Astra-v0.1.6.zip)由 v0.1.5 升级，新增 cast_1 v011。强化动作及战斗专注触发抬手，连续施法维持闭眼握拳。两种挥剑保留原有轮换与连击。见[实机和回归记录](review/trial/cast_1/runtime/v011/CHECK.md)。

## 2026-12-30 · 阶段 C 已接入，准备阶段 D

- 用户已认可常规待机与单手斜劈的实机效果。[待机 v003](../shots/idle/v001/review/s01_body_v003/CHECK.md)和[组版 v014](../shots/attack_3/v001/review/s01_s04_v014/CHECK.md)经[起手 v002](../shots/idle_attack_3/v002/review/CHECK.md)、[回剑 v003](../shots/idle_attack_3/v003/review/CHECK.md)统一造型。[Godot 试片](review/trial/godot/v001/CHECK.md)使用 207 张透明原画。
- [v0.1.0 实机](review/trial/runtime/v001/CHECK.md)两场 14 次攻击请求，主斩在 154–287 ms 内触发。多击只起手一次。v0.1.1 新增[战斗缩放与保存](review/trial/runtime/v002/CHECK.md)，动作用图和战斗结算未改。
- 下一批按[线程任务表](ACTION_THREADS.md)准备 `attack_1`、`attack_2`、`heavy_1`、`block_1`、`cast_1`、`hurt_1`、`die`。其余 9 招另排。下列分段进度为历史快照，不再执行旧的待收片步骤。

## 2026-12-29 · 第四阶段，单手斜劈分段交接

**S1 K00～K04 已通过。本线程进入 S2 起斩至切入，等待用户提供新视频。** 2026-12-29 用户验收 S1 最新组版 v009。保留原始图稿与旧审片的来源记录。S2 本次只准备 Flow 输入，未提交生成。S3、S4 由其他线程分接。见[分工与验收](HANDOFF.md)。

[首帧 K04 v013](../shots/attack_3/v001/keys/flow/S2/v002/S2_01_start_K04_v013.png) · [尾帧 K07 v012](../shots/attack_3/v001/keys/flow/S2/v002/S2_02_end_K07_v012.png) · [英文提示词](../shots/attack_3/v001/keys/flow/S2/v002/prompt-en.txt) · [打包下载](../shots/attack_3/v001/keys/flow/S2/Astra_S2_K04-K07_v002.zip)

首轮目标是用 `idle` 与 `attack_3` 验证 Astra 替换铁甲战士的战斗外观。目前有分段试片，尚无全招高帧连播、可用的 Godot 试片工程或可安装 Mod。

| 范围 | 实际完成 | 余项与接手入口 |
|---|---|---|
| 待机、首尾 | [A v004 画布 v001](review/v004/canvas/v001/CHECK.md) 已验收。待机 K00、斜劈 K00 和 K13 共用同一张 2048 母稿 | [待机 K05 v002](review/trial/v002/CHECK.md) 仍是候选，呼吸循环未完成。不要与斜劈 K05 混用 |
| S1 · K00 → K04 | [原片](../shots/attack_3/v001/takes/s01_t01.mp4)已拆。0000～0071 已通过[双档透明组版 v009](../shots/attack_3/v001/paint/S1/v009/canvas/)和[原速预览](../shots/attack_3/v001/review/s01_wrist_v001/original.mp4) | [审片 v012](review/trial/s1/v012/index.html) 保留袖口修订，0045 尾尖仍留约 2 px 台阶。未定游戏 001～003 的取帧，尚未接 S2 |
| S2 · K04 → K07 | [姿势试播 v003](review/trial/s2/v003/index.html) 已有 005、006 选稿。[s02_t02 原片](review/trial/s2/v001/CHECK.md) 已拆 72 帧，仅供诊断 | **本线程**已备好[输入 v002](../shots/attack_3/v001/keys/flow/S2/v002/)。收到新片后先查越顶留白、翻腕、006 前送与 007 切入，检查与 S1 已通过末帧的衔接 |
| S3 · K07 → K09 | [姿势试播 v001](review/trial/s3/v001/index.html) 已有 008 选稿 | **其他线程**接 008～009，查沉肩、剑根、尾帽与吊坠。未见本段源片及拆帧 |
| S4 · K09 → K13 | [姿势试播 v002](review/trial/s4/v002/index.html) 已有自然起身方案，013 复用 A | **其他线程**接 010～013，从 010 起身回转，中途不屈肘。重点查 011→012 换向和 012→013 接待机。未见本段源片及拆帧 |

**三份表各管一件事**

- [斜劈选帧 v011](../shots/attack_3/v001/pick/attack_3_v011_key_selection.csv) 的 10 行中，K04 v013、K05 v001、K06 v002、K08 v001、K13 v004 为 `selected`。K07 v012、K09 v007、K10～K12 v002 为 `review`。K00 单独取 A。S4 动作方向获认可，三张 v002 仍待选。
- [S1 组版来源](review/trial/s1/v012/selection.csv) 按四位源帧号记录。用户选过 v007 的 0030～0045，v008 原样继承这 16 帧。v009 由 14 帧 v007、56 帧 v008 和 2 帧 v009 袖口修订组成。表内状态保留送审时快照，现整段已通过。
- [试片拍表](review/trial/v008/timing.csv) 取图号、分段、起拍与停拍，旧动作词和候选状态见后续决策。24 拍/秒，待机 24 图 96 拍，斜劈 14 图 20 拍。[004～013 连播](../shots/attack_3/v001/review/s04_pose_v002/run.mp4)只覆盖第 7～19 拍。高帧源序列与游戏图位如何对应仍待确定。

### 2026-12-29 交接时的只读复核（S1 通过前）

- 两条原片各 24 fps、3 秒。FFprobe 逐帧时间戳与拆帧记录一致。FFmpeg 按 RGB24 解码，原片与各自 72 张原始 PNG 逐帧散列均匹配。
- S1 v009 的 [144 条 SHA-256](review/trial/s1/v012/checks.csv) 全匹配。140 个文件与 v008 逐字节相同，只有 0037、0038 的双档颜色变化，Alpha 不变。整段包和两帧包 CRC 通过，内含序列 PNG 分别 144、4 张，与画布文件一致。
- 关键帧 20 个引用均为对应尺寸的 sRGB RGBA8，5 个已选正式位与母稿一致。S2 v003、S3 v001、S4 v002 三份清单共 140 条散列全匹配。S2 v002 旧清单的两条工具记录与现文件不同，现文件匹配 v003。各预览解码帧数、旧测试出处和未测范围见[交接](HANDOFF.md)。
- 本次未重新渲染、做浏览器美术复验或运行游戏。`lab/`、`mod/`、`src/`、`build/`、`dist/` 均未见文件。手册示例与历史测试不能证明本项目已通过实机验收。

---

## 2026-12-28 及此前的制作记录

以下按各次交付时的状态留存。旧记录中的“当前”“待验收”“下一步”仅适用于当时，接手以页首、[交接](HANDOFF.md)及对应最新表格为准。

**2026-12-28 · S1 袖口金边 v009 已修，待验收。** [审片页](review/trial/s1/v012/index.html) · [两帧对照](../shots/attack_3/v001/review/s01_wrist_v001/cuff.png) · [修正记录](review/trial/s1/v012/CHECK.md)

按用户指明的异常金色，只修 0037 和 0038 剑尾后方的袖口。其余 70 帧两档均逐字节沿用 v008。两档共 144 张透明图和五种视图已复核。

**2026-12-28 · S1 全身补绘已完成，整段 v008 待验收。** [逐帧审片](review/trial/s1/v011/index.html) · [完整预览](../shots/attack_3/v001/review/s01_body_v002/review.mp4) · [衔接图](../shots/attack_3/v001/review/s01_body_v002/joins.png) · [复核记录](review/trial/s1/v011/CHECK.md)

用户选用 0030～0045 的 v007，双档 32 张文件原样保留。已补 0000～0029、0046～0071 共 56 帧。合并后 72 帧、24 fps、3 秒。两处接缝和五个视图均已检查，未进入下一动作。

**2026-12-28 · S1 0030～0045 全身补绘 v007 已完成，待美术验收。** [逐帧审片](review/trial/s1/v010/index.html) · [原片对照](../shots/attack_3/v001/review/s01_body_v001/reference.mp4) · [复核记录](review/trial/s1/v010/CHECK.md)

按原片 16 个连续时刻补绘头肩、发卷、衣裙、翼膜与龙尾，保留 v006 持剑动作、眨眼与配色。两档透明图共 32 张，原速 24 fps。未改其余 56 帧、选帧表和游戏拍表。

**2026-12-28 · S1 右臂配色预览 v003 已渲染，待验收。** [审片页](review/trial/s1/v009/index.html) · [同步对照](../shots/attack_3/v001/review/s01_motion_v003/arm-compare.mp4) · [全身原速](../shots/attack_3/v001/review/s01_motion_v003/original.mp4) · [战斗节奏](../shots/attack_3/v001/review/s01_motion_v003/battle.mp4) · [复核记录](review/trial/s1/v009/CHECK.md)

处理肘外侧阴影中断和翻掌时手套、手指与袖口的色差。透明组版 v006 沿用 v005 的上臂轨迹，整段 72 帧共用同一套右臂配色。

**2026-12-28 · S1 右上臂修正 v002 已渲染，待验收。** [审片页](review/trial/s1/v008/index.html) · [同步对照](../shots/attack_3/v001/review/s01_motion_v002/arm-compare.mp4) · [全身原速](../shots/attack_3/v001/review/s01_motion_v002/original.mp4) · [战斗节奏](../shots/attack_3/v001/review/s01_motion_v002/battle.mp4) · [复核记录](review/trial/s1/v008/CHECK.md)

按 0036～0041 右上臂抖动反馈，将 0034～0040 的上臂与肘部运动接回前后帧。0033～0041 母稿上臂中心最大相邻横移由 9.5 降至 1 px，肘底最大相邻起伏由 10 降至 2 px。全组 v005 保留翻掌与剑的轨迹，未改拍表。

**2026-12-28 · S1 提剑动态预览 v001 已完成，待验收。** [双版本审片](review/trial/s1/v007/index.html) · [原速](../shots/attack_3/v001/review/s01_motion_v001/original.mp4) · [战斗节奏](../shots/attack_3/v001/review/s01_motion_v001/battle.mp4) · [离线包](review/trial/s1/v007/Astra_S1_motion_v001.zip) · [检查记录](review/trial/s1/v007/CHECK.md)

使用静稿组 v004。原速 72 帧共 3 秒，战斗版约 0.292 秒到高位、停 1 拍，带观察停留重复三轮。两版均已实际播放和逐帧解码。用户此次无需慢速。先验收翻掌与眨眼节奏，正式拍表、选帧及游戏资源保持原状。

**2026-12-28 · S1 提剑 0000～0071 静稿组 v004 已齐，待验收。** [72 帧逐帧审查](review/trial/s1/v006/index.html) · [全组透明 PNG](../shots/attack_3/v001/paint/S1/v004/canvas/) · [静态总览](../shots/attack_3/v001/review/s01_repair_v004/overview.png) · [离线包](review/trial/s1/v006/Astra_S1_0000-0071_v004.zip) · [复核记录](review/trial/s1/v006/CHECK.md)

按用户要求完成全部剩余 65 帧。0034～0040 两档十四个文件与 v003 字节相同。72 张 2048 × 1536 和 72 张 1024 × 768 全部透明，脚点对齐 A，呆毛与小角已分开。原片两次眨眼保留。只交付逐帧图和静态检查，不合成动画，不改拍表、正式选帧或游戏资源。

**2026-12-28 · S1 提剑 0034～0040 七帧静稿。** [手动逐帧查看](review/trial/s1/v005/index.html) · [十四张透明 PNG](../shots/attack_3/v001/paint/S1/v003/canvas/) · [离线包](review/trial/s1/v005/Astra_S1_0034-0040_v003.zip) · [复核记录](review/trial/s1/v005/CHECK.md)

用户认可 0035～0039，组版 v003 保留原五帧，补 0034 半睁眼和 0040 掌心向上提剑。七帧的剑尖、护手和蓝坠逐帧上移，双脚与 A 一致。新两帧待验收。继续只做透明静帧，未合成动画或改变正式选帧。

**2026-12-28 · S1 翻掌 0035～0039 五张静稿。** [逐帧对照](review/trial/s1/v004/index.html) · [全部透明 PNG](../shots/attack_3/v001/paint/S1/v002/canvas/) · [离线包](review/trial/s1/v004/Astra_S1_0035-0039_v002.zip) · [复核记录](review/trial/s1/v004/CHECK.md)

用户认可 0035、0037、0039，原文件不变。组版 v002 新补 0036、0038，均为绘画 v001，待验收。保留手腕从柄上转至柄下的连续动作、独立的呆毛与双角。维持原拍表和选帧表 v011，未合成动画。

**2026-12-28 · S1 翻掌试修 v001 已认可。** [静态对照](review/trial/s1/v003/index.html) · [六张透明 PNG](../shots/attack_3/v001/paint/S1/v001/canvas/v002/) · [离线包](review/trial/s1/v003/Astra_S1_0035_0037_0039_v001.zip) · [复核记录](review/trial/s1/v003/CHECK.md)

只处理原片 0035、0037、0039。允许自然眨眼，这三张原片均睁眼。对照 A v004 和 K04 v013 分开呆毛与小角，重画翻掌、护手、袖口与肘部。为保留剑尖、固定脚点和剑长，将右肘及握点收近身体。只交付静态候选，未合成动画、改选帧表或向外部平台提交。

**2026-12-28 · S1 提剑原片已拆为 72 张 PNG，暂停在静态检查。** [手动逐帧查看](review/trial/s1/v002/index.html) · [检查记录](review/trial/s1/v002/CHECK.md) · [离线包](review/trial/s1/v002/Astra_S1_72frames_v001.zip) · [逐帧表](review/trial/s1/v002/frames.csv)

用户提供的 [s01_t01](../shots/attack_3/v001/takes/s01_t01.mp4) 为 1920 × 1080、24 fps、3 秒，已核对 72 张原帧及时间戳。0012～0059 是主要提剑段。0031～0043 的剑尖越过 4∶3 左裁切线，0037 最远约 23 原像素。原图保持宽幅，后续先复核翻掌、护手、吊坠和两次眨眼。本轮未修图、合成动画或提交外部任务。高帧方案和正式选帧未定，保留 v011。

此前已备好 [S1 首尾帧和提示词](../shots/attack_3/v001/keys/flow/S1/v001/)，实际使用的生成设置未核实。

**2026-12-28 · 第四阶段，单手斜劈 S4 v002 起身回待机，方案获认可，候选状态见选帧表。** [逐帧审片](review/trial/s4/v002/index.html) · [综合预览](../shots/attack_3/v001/review/s04_pose_v002/review.mp4) · [两版同步对比](../shots/attack_3/v001/review/s04_pose_v002/compare.mp4) · [复核记录](review/trial/s4/v002/CHECK.md)

按用户最新指示，010 起身转肩，011 垂臂回转，012 自然归位。持剑臂放松伸展，随身体转回待机，中途不屈肘。此处按[手册 §5 单手斜劈 011、§6.3 S4 的例外](DECISIONS.md)执行，原节拍不变。

[最新选帧表 v011](../shots/attack_3/v001/pick/attack_3_v011_key_selection.csv)只更新 K10～K12，三张均为 v002 候选，取 `canvas/v001/`，状态为 `review`。K07 v012、K09 v007 仍待审，K13 继续沿用待机 A v004。三张底稿由内置 ImageGen 生成，见[配准脚本](../shots/attack_3/v001/paint/S4/v002/register.mjs)。本轮未使用 Flow。

S4 的 009～013 共七拍。可看[常速](../shots/attack_3/v001/review/s04_pose_v002/normal.mp4)、[半速](../shots/attack_3/v001/review/s04_pose_v002/half.mp4)、[004～013 连播](../shots/attack_3/v001/review/s04_pose_v002/run.mp4)，再用[新旧对比图](../shots/attack_3/v001/review/s04_pose_v002/compare.png)及[持剑臂量点](review/trial/s4/v002/arm.csv)检查起身时机与右臂的放松程度。连播只涵盖第 7～19 拍，S1 的 001～003 尚未制作。

用户选定 008 v001。已将画布 v001 的 2048 原画写入 [K08.png](../shots/attack_3/v001/keys/K08.png)，并在[选帧表 v009](../shots/attack_3/v001/pick/attack_3_v009_key_selection.csv)将 K08 改为 `selected`。K07 v012、K09 v007 仍为 `review`。

## 第四阶段 · S4 v001 屈肘版留档

[初版审片](review/trial/s4/v001/index.html) · [综合预览](../shots/attack_3/v001/review/s04_pose_v001/review.mp4) · [复核记录](review/trial/s4/v001/CHECK.md)

[选帧表 v010](../shots/attack_3/v001/pick/attack_3_v010_key_selection.csv)新增 010 屈肘回收、011 低位收腕和 012 肩背归位，当时均为 v001 待审，后按用户指示改为起身垂臂。三张用内置 ImageGen 补画并[配准](../shots/attack_3/v001/paint/S4/v001/register.mjs)，未再提交 Flow。013 直接沿用待机 A v004。

S4 从第 13 拍的 009 接到第 19 拍，五张各占 1、1、1、2、2 拍。可看 [009～013 常速](../shots/attack_3/v001/review/s04_pose_v001/normal.mp4)、[半速](../shots/attack_3/v001/review/s04_pose_v001/half.mp4)和 [004～013 连播](../shots/attack_3/v001/review/s04_pose_v001/run.mp4)。连播共 13 拍，尚缺 S1 的 001～003。

## 第四阶段 · S3 随挥留档

[逐帧审片](review/trial/s3/v001/index.html) · [综合预览](../shots/attack_3/v001/review/s03_pose_v001/review.mp4) · [复核记录](review/trial/s3/v001/CHECK.md)

用户选定 005 v001（画布 v002）和 006 v002（画布 v001），已写入 [K05.png](../shots/attack_3/v001/keys/K05.png) 和 [K06.png](../shots/attack_3/v001/keys/K06.png)。[选帧表 v007](../shots/attack_3/v001/pick/attack_3_v007_key_selection.csv)登记两张为 `selected`，K04 v013 保持不变。

[选帧表 v008](../shots/attack_3/v001/pick/attack_3_v008_key_selection.csv)新增第 12 拍 K08 v001。用内置 ImageGen 补画并校准右手和剑线，未再使用 Flow。K07 v012、K08 v001、K09 v007 当时均为 `review`。[本段](../shots/attack_3/v001/pick/s03_pose_v001/selection.csv)为 2、1、1 拍，另有 [004～009 连播](../shots/attack_3/v001/review/s03_pose_v001/run.mp4)。用户随后选定 008。

## 第四阶段 · S2 伸臂版留档

[新旧对照](../shots/attack_3/v001/review/s02_pose_v003/compare.png) · [逐帧审片](review/trial/s2/v003/index.html) · [综合预览](../shots/attack_3/v001/review/s02_pose_v003/review.mp4) · [复核记录](review/trial/s2/v003/CHECK.md)

当时只改 K06。重画右肩与肘部，让手套和整把剑一同向右前送 25 px（2048 母稿为 50 px），保持手背朝外、剑角和脚点不变。未再使用 Flow。

[选帧表 v006](../shots/attack_3/v001/pick/attack_3_v006_key_selection.csv)将第 9 拍更新为 K06 v002，取 `canvas/v001/`，当时为 `review`。K04 v013 仍为 `selected`，K05 v001、K07 v012 和 K09 v007 均为 `review`。[本段试播](../shots/attack_3/v001/pick/s02_pose_v003/selection.csv)只用 004～007。用户随后选定 005 和 006，见 v007 表。

## 第四阶段 · 前版补画 005、006

[前版审片](review/trial/s2/v002/index.html) · [综合预览](../shots/attack_3/v001/review/s02_pose_v002/review.mp4) · [握剑对照](../shots/attack_3/v001/review/s02_pose_v002/grip.png) · [前版复核](review/trial/s2/v002/CHECK.md)

按用户要求，用内置 ImageGen 分别绘制肩肘前送和前臂内旋两个姿势，修正发束和持剑手，沿用已校准的脸部、下身与原画刃身。两档透明候选见[素材清单](ASSET_LIST.md)。

[选帧表 v005](../shots/attack_3/v001/pick/attack_3_v005_key_selection.csv)首次加入 K05 v001、K06 v001，两张均取 `canvas/v002/`。保留[前版试播映射](../shots/attack_3/v001/pick/s02_pose_v002/selection.csv)。

## 第四阶段 · 前次 Flow 试片记录

**S2_t02 原片未通过。** 用户自行发起 S2_t02，已从同一 Flow 项目下载 [Character performing sword cut](../shots/attack_3/v001/takes/s02_t02.mp4)，保留 [72 张原帧](../shots/attack_3/v001/raw/s02_t02/)及[时间戳](../shots/attack_3/v001/raw/s02_t02/timestamps.csv)。生成模型、参数及扣点未核实。

原片 0009～0018 剑尖触顶或截断，0023～0047 出现白色剑光和反向回环。[0007、0048](../shots/attack_3/v001/pick/s02_t02_v001/selection.csv)仅作[节奏试播](../shots/attack_3/v001/review/s02_t02_v001/review.mp4)，两帧之间缺少越顶转腕，未入选。[原片审看](review/trial/s2/v001/index.html) · [诊断记录](review/trial/s2/v001/CHECK.md)

用户选定 K04 v013，已更新[正式位](../shots/attack_3/v001/keys/K04.png)，[旧位 v010](../shots/attack_3/v001/keys/history/K04_v010.png)已备份。[选帧表 v004](../shots/attack_3/v001/pick/attack_3_v004_key_selection.csv)登记 K04 v013 为 `selected`，K07 v012 与 K09 v007 仍为 `review`。

**S2_t01 单次授权已执行。** 用户仅授权上传[首尾帧](ASSET_LIST.md)至 Google Flow，按[英文提示词](../shots/attack_3/v001/keys/flow/S2/v001/prompt-en.txt)用 Omni Flash 1.2 生成 1 条 3 秒、720p 横屏 S2，最多 9 点。设置不符即停，不自动重试。

[Flow 项目](https://flow.google.com/project/5fb71108-55e8-4027-90ef-f11ca0f8e87b)已收到两张端点。平台报告异常活动，S2_t01 未返回视频，提示退费，提交前后可见余额相同。已登记[操作记录](../shots/attack_3/v001/flow-log.csv)，未重试。不得复用该授权。

## 第三阶段历史快照

**2026-12-28 · K04 v013 持剑手精修。** 按用户要求从 v011 调整右手，掌心向上，四指从下向上包握，清除柄下孤立肤色。[局部对照](review/trial/k04/v004/compare.png) · [全身预览](review/trial/k04/v004/full.png) · [两档复核](review/trial/k04/v004/CHECK.md)。当时待验收，选帧表 v003 仍用 K04 v011，未改正式帧位。以下为第三阶段交接时的记录，当前状态见页首。

**2026-12-28 · 第三阶段的试片前静稿工作已收尾，暂停制作，准备切换线程。** [新线程交接](HANDOFF.md) · [技术与美术决策](DECISIONS.md) · [三帧验收页](review/trial/k09/v003/index.html) · [握剑对照](review/trial/k09/v003/close.png)

本项目为《杀戮尖塔 2》铁甲战士制作 Astra 二维战斗外观替换。当前完成环境与参考整理、待机 A 母稿和画布验收，以及单手斜劈三张关键静稿。首轮目标仍为 `idle` 与 `attack_3` 两段试片。**尚无可播放的项目动画、Godot 场景或正式 Mod。**

| 项目 | 本次交接采用的依据 | 实际状态 |
|---|---|---|
| 待机 A | [v004 当前母稿](../refs/masters/A/v004/astra_idle_A_v004.png) · [画布 v001](review/v004/canvas/v001/CHECK.md) | 已验收。待机 K00、斜劈 K00 和 K13 与其 2048 版逐字节一致。A v007 只作发顶候选 |
| 呼吸与低血 | [K05 v002 和 B v005](review/trial/v002/CHECK.md) · [B 剑长](review/trial/v003/sword.png) | K05 已减幅，未写正式位。B 按已选 v004 姿势、v001 剑长保留 v005，仍需清边 |
| 单手斜劈 | [选帧表 v003](../shots/attack_3/v001/pick/attack_3_v003_key_selection.csv) · [画布实测](review/trial/k09/v003/points.csv) | K04 v011、K07 v012、K09 v007。用户认可本轮结果并结束阶段。表内仍依次为 `selected / review / review`，此次未改表或正式帧位 |
| 试片与接入 | [时间表](review/trial/v008/timing.csv) · [技术审查](TECHNICAL_REVIEW.md) | 38 个计划图位。18 份 Flow 日志只有表头，未见原片、拆帧或引擎产物。未授权消耗 Flow 额度 |

**第三阶段交接时**，K04 正式位为 [v010](../shots/attack_3/v001/keys/history/K04_v010.png)，K07.png、K09.png 尚未落位。不要按最高版本号自动取图。旧记录中的待审标记、构图角度和推荐版本按记录当时理解，当前版本见[交接清单](HANDOFF.md)。

[待机校准预览](review/v004/canvas/v001/index.html) · [坐标表](review/v004/canvas/v001/points.csv) · [2048 母稿](../refs/masters/A/v004/canvas/v001/astra_idle_A_v004_2048x1536.png) · [1024 静稿](../refs/masters/A/v004/canvas/v001/astra_idle_A_v004_1024x768.png)

### 历史版本

[v005 与 v006 握距对照](review/v006/compare.html)　·　[v006 透明原稿](../refs/masters/A/v006/astra_idle_A_v006_imagegen.png)　·　[v006 提示词](../refs/masters/A/v006/imagegen-prompt.txt)

[v004 与 v005 对照](review/v005/compare.html)　·　[v005 透明原稿](../refs/masters/A/v005/astra_idle_A_v005_imagegen.png)　·　[量点和验收记录](review/v005/IDLE_A.md)　·　[提示词](../refs/masters/A/v005/imagegen-prompt.txt)

[v004 重绘稿](../refs/masters/A/v004/astra_idle_A_v004_imagegen.png)　·　[原稿、画风参考与重绘对照](review/v004/compare.html)

[v003 与指定参考对照](review/v003/compare.html)　·　[v003 透明 PNG](../refs/masters/A/v003/astra_idle_A_v003_imagegen.png)　·　[v002 与 v001 对照](review/v002/compare.html)　·　[v001 脚点页](IDLE_REVIEW.html)　·　[v001 静态核查](review/v001/IDLE_A.md)

## 第三阶段交付状态（历史）

| 交付项 | 结果 |
|---|---|
| [本机环境](ENVIRONMENT.md) / [版本记录](../versions.txt) | 可做静态分析。未发现独立 Godot .NET 与导出模板。已查本机 public-beta v0.115.0 |
| [角色规范](CHARACTER_SPEC.md) / [正面色板](../refs/palette/v001/front.csv) | 已量点并确定姿态来源、肩甲、服装、龙翼、尾和武器结构 |
| [画布规范](IMAGE_SPEC.md) | 母稿 P=(896,1344)，导出 P=(448,672)。实测左右脚各偏 1.80、1.58 导出像素，通过 2 px 静态检查 |
| [Flow 中英文提示词与上传清单](FLOW_IDLE_A.md) | 两种语言、同一组五张参考。留作待机 A 初稿记录，本阶段未使用 Flow |
| [技术复查](TECHNICAL_REVIEW.md) | 原项目按提交核实，游戏接口与拍表已静态检查。未运行 Godot 和游戏 |
| [素材与下一阶段清单](ASSET_LIST.md) / [问题记录](ISSUES.md) | 记录全部参考、候选、短柄与脚点复核、环境和接入风险 |

## 第三阶段目录状态（历史）

根目录沿用现有 Astra。按[手册 §2.3](Astra-Flow-v1.1.md)创建如下结构，保留既有目录及源素材。尖括号表示按动作 ID 展开。

```text
refs/
  cel/v001/     cel/weapon/v004/     pose/{v001,v002}/     palette/v001/
  masters/A/v001…v007/    masters/B/v001…v007/
shots/<动作 ID>/v001/
  flow-log.csv
  keys/   takes/   raw/   pick/   paint/   review/
lab/mods/Astra/frames/<动作 ID>/
mod/
dist/
docs/review/    v001…v006/    trial/{v001…v008,k04,k07,k09}/
versions.txt
```

18 个 ID 为 idle、low_health、intro、attack_1～3、heavy_1～2、block_1～2、cast_1～3、hurt_1～3、die、victory。idle 与 attack_3 已放入 A 参照，K05 保存在候选目录。其余动作保留预置结构。lab 未写入 PNG、脚本、场景或资源。项目与场景属于后续预览工作。mod、dist 保持空目录。

## 版本记录（按制作先后，保留当时的判断）

| 版本 | 本次变更 | 验证 |
|---|---|---|
| 基线 v1.1 | 工作区原始文档名为 Astra-Flow-v1.1.md。未找到起始指定文件与 refs，补建手册导航与参考分区 | 完整读过根规范、1071 行手册和新版生成记录。原手册散列见 versions.txt |
| 准备 v001 | 建 18 套目录、角色与画布规范、取色记录、中英提示词、环境和兼容性报告 | 版本、原图尺寸、散列及时间表核对 |
| 待机 A v001 | 用户指定 exec-3e75012e… 的姿态并授权内置 ImageGen 生成一张。按指定姿态、正面、剑、侧面、背面顺序输入 | 保留原始输出与提示词。浏览器检查深浅底、姿态切换、参考线、275 px 显示及窄屏布局。标为待修候选 |
| 待机 A v002 | 以内置 ImageGen 基于 v001 放松眼神与嘴角，简化阴影，减弱白衣与银发的紫色倾向 | 透明 PNG 与提示词独立归档。两版同尺寸对照，角仍偏紫，笑意偏暖 |
| 待机 A v003 | 以内置 ImageGen 编辑 v002，按指定 exec-3e75012e… 的神态收起笑意、降低上眼睑，双角改冷银灰 | 已在浏览器检查头部、眼神、全身和背景切换，并复核前掌与剑轴。等待用户验收 |
| 待机 A v004 | 内置 ImageGen 使用新上传的两张图，图 1 仅参考画法，图 2 决定全身姿态、表情与装备。减淡轮廓和局部锐利反光 | 保留 1254×1254 透明原尺寸，检查色块、边缘与脚点。待审稿 |
| 待机 A v005 | 用内置 ImageGen 以 v004 和 04 武器图精修，保留两张中间稿，选取第三次输出供验收 | 已比较剑轴、双手、吊坠、脚点和透明边缘。离线检查九个视图、四种底色、剑轴标记和窄屏布局 |
| 待机 A v006 | 内置 ImageGen 基于 v005 缩短右手后方的握柄，尾帽和吊坠一同移向握拳 | 右手握持段约 56 px，余下约 58 px。已复核同坐标放大、握距标记、剑尖与脚点 |
| 待机 A 初次选稿 | 用户指定 v004。初次另存时为 v004 原始重绘版，保留所有候选 | 当时校验值前缀 32498aa8，仅作版本记录 |
| 待机 A 当前选稿 | 用户确认以路径下当前内容为准。散列前缀 2f1bece5，与 v005/takes/02.png 相同 | 已修正校验清单，所有排版、脚点与预览均使用此文件 |
| 静态画布 v001 | 原图分别一次等比排入 2048×1536 及 1024×768，输出直通 Alpha 的 sRGB PNG | 已核对落点、安全边距和透明度，离线检查局部、不同底色及 250/275/320 px 站高 |
| 静态验收 | 用户通过第②项，采用画布 v001 的两脚实测坐标和地面锚点 | 已复核母稿源图、标准画布及游戏尺寸静稿三份散列，均与清单一致 |
| 试片静稿 v001 | K05 v001、B v001～v004、两张候选的双尺寸排版、4 张极限轮廓与 3 张斜劈构图 | 校验 5 张原始生成图、两组排版和 A 参照，核对 38 个预定位置。B 后跟和剑长待修，龙威竖剑有出框风险 |
| 试片静稿 v002 | 用户确认低血 B v004 姿势。K05 缩小吸气幅度，B v005～v007 精修比较。重排胸前双手竖剑、单膝双手拄剑及右下斜劈，增加方向箭头 | 推荐 K05 v002、B v005。复核双尺寸脚点、蓝石、剑尖、透明度和构图。龙威扩边仅供试算 |
| 试片构图 v003 | 右手从自身右肩跨身斜劈至自身左下。K07 剑尖向画面右上，K09 向画面右下斜停。跪伏双手在前脚前方拄剑，另附正面视角 | [新旧对照](review/trial/v003/compare.png) · [跪伏](review/trial/v003/kneel.png) · [低血剑长](review/trial/v003/sword.png)。B v005 与首稿 v001 投影相差约 0.09 px，保留现状。原拍数不变 |
| 试片构图 v004 | 用户认可上版斜劈方向、跪伏朝向及其他修订。K23 略低头，侧面夹角约 79.6°。斜劈以剑轴为中心转刃，补横斩、上挑和两种重击的握法说明 | [跪伏](review/trial/v004/kneel.png) · [单手斜劈](review/trial/v004/attack.png) · [其余劈砍](review/trial/v004/cuts.png)。握点、剑尖、支撑关系与拍数不变 |
| 武器设定 v001～v003 | ImageGen 无鞘三视图留档，按用户要求改为正面、窄侧面、剑尖端和剑柄端四视图。v003 收薄剑尖端面 | [预览](review/trial/v004/weapon.png) · [三版清单](review/trial/v004/images.csv)。原设定与母稿保留 |
| 试片构图 v005 | K07 刃口向内略扣，随挥砍轨迹切入。绕剑轴转角由 +14° 试调至 +32° | [局部对照](review/trial/v005/k07.png) · [三姿势](review/trial/v005/attack.png)。只修改 K07 转刃，握点和剑尖坐标、其他姿势及节拍沿用 v004 |
| 试片构图 v006 | K09 按第二张标注重排。右肩朝镜头，侧身沉肩下压，剑尖仍朝右上，转刃从 K07 的 +32° 增至 +40° | [落点对照](review/trial/v006/k09.png) · [构图](review/trial/v006/attack.png)。K04、K07、跪伏与拍数不变。K08～K10 的动作说明已同步 |
| 试片构图 v007 | 第三张 K09 继续向内转刃，试排 +84°。护手两翼重叠，蓝石露出侧面，握柄保持厚度 | [转刃对比](review/trial/v007/k09.png) · [三张连看](review/trial/v007/attack.png)。人物姿态、剑尖方向、握点和拍数沿用 v006 |
| 试片构图 v008 | K09 绕轴角调整为 +50°，比 K07 再向内转 18°。画面剑线仍为右上 25° | [转刃对比](review/trial/v008/k09.png) · [三张连看](review/trial/v008/attack.png)。姿势、握点、落点和节拍不变 |
| K04 原画 v001～v005 | 沿用构图 v008。内置 ImageGen 只制作右肩单手蓄力，保留五版与提示词。v005 从待机 A 直接改姿，推荐验收 | [头身](review/trial/k04/v001/face.png)约 7.4，[脚点](review/trial/k04/v001/feet.png)最大偏差 1 px。护手投影接近半宽，[剑尖](review/trial/k04/v001/axes.png)比构图低 39.1 px |
| K04 原画 v006 | 基于 v005 用 ImageGen 精修手剑局部。画布 v003 的主稿复用待机 A 的脸及 7.44 头身，另存保留 v005 原脸版 | [剑长](review/trial/k04/v002/blade.png)从 243.50 恢复到 274.11 px，剑尖上移 16 px。补齐短链、蓝星和晶坠。[脚位](review/trial/k04/v002/feet.png)与 v005 一致 |
| 无鞘剑 v004 | 在原四视图基础上补充 30°、45° 斜视和 60° 侧转，等高排版 | [设定图](../refs/cel/weapon/v004/astra_sword_v004_sheet.png)含 K04 外翻局部，端视图单独放大 |
| K04 原画 v007～v010 | 大幅转刃试画保留作[对照](review/trial/k04/v003/options.png)。按用户箭头回到 v006 略向外翻，保留双月牙、蓝菱石与柄尾晶坠 | v010 与 v006 的[剑长](review/trial/k04/v003/blade.png)相差约 0.1 px，1024 版剑尖重合。[脸](review/trial/k04/v003/face.png)与 A 相同，[脚位](review/trial/k04/v003/feet.png)未动 |
| K04 选稿 | 用户指定 [v010](../shots/attack_3/v001/keys/history/K04_v010.png)，当时原样归入 K04.png，与选稿散列一致 | [拇指位置](review/trial/k04/v003/grip.png)容易让握向产生歧义，后续复核跨身时的手腕衔接 |
| K07 斜上切入 v004（历史） | 内置 ImageGen 出全身及两处手部，画布 v002 采用待机 A 的脸，剑尖朝右上 30.8°。[剑长](review/trial/k07/v001/layout.png)约 274.28 px | [右手正握](review/trial/k07/v001/grip.png)，左手后伸。两种尺寸的[脚点](review/trial/k07/v001/feet.png)与 A 最大相差 1 px。仅完成静稿 |
| K07 收臂与翻刃 v007 | 内置 ImageGen 补回发束与翼膜，收回左手。按新标注把刃口转向角色左下、画面右下。[整剑对照](review/trial/k07/v002/close.png) | [护手蓝石](review/trial/k07/v002/grip.png)转至下侧。1024 画布剑尖仍在 (824.5, 199.5)，脚位与 v004 一致 |
| K04 v011 与 K07 v009 | 两帧共用[独立发卷与远角](review/trial/k07/v003/face.png)。K04 武器不动，K07 [剑身和护手](review/trial/k07/v003/swords.png)按上一帧校准 | 两帧中段宽均约 10.2 px，护手相差约 0.6 px。K07 剑尖和脚点保留，当时待机 A 尚未同步 |
| 待机 A v007 与双帧回退 | [发卷修正版](review/trial/k07/v004/face.png)单独保留。K04 v012 手向反了，两张手部精修稿均偏离原画风，已撤回 | 恢复 K04 v011 和 K07 v009，[两档文件](review/trial/k07/v004/images.csv)与上一轮一致 |
| K09 向对侧砍落 | 依照[构图](review/trial/k09/v001/direction.png)侧身下压，剑尖仍指右上，拇指扣住剑柄背面。[握剑对照](review/trial/k09/v001/grip.png) | v005 画布 v002 已校色，双靴落点与 K07 相同。旧版对照 |
| K07 拇指与 K09 转拳 | [K07 v011](review/trial/k09/v002/close.png) 保留 v009 原有的手背和袖口。K09 v006 下沉剑尖，v007 沿柄转拳 | [两档静稿](review/trial/k09/v002/images.csv)已核，K07 与 K09 脚点相同，剑尖朝右上 30.2° 与 19.8° |
| K07 右拳内旋 | [v012 与 v011、K09 同倍率对照](review/trial/k09/v003/close.png)。四指收向柄底，保留背侧扣握 | 1024 版改动限于 34 × 27 px。两档透明度、剑线和脚点未变，K04、K09 未改 |

v001 基线核对了 28 条图片、15 个色板采样、89 个本地链接、18 组目录和日志表头。v002 与 v003 分别保存，未改写 v001。截图仅供静态评审。

## 第三阶段交接复核与当时计划（历史）

本轮只读核对 8 份图片清单共 100 条记录（74 条不同路径），SHA-256 全部匹配。三张选用静稿的两档尺寸、透明通道和脚点复查结果见 [HANDOFF.md](HANDOFF.md)。仅更新交接文档，未修改图像、选帧表、脚本、日志或正式帧位。

第三阶段当时计划先验证 S2（K04 → K07）的握向和转刃。后续试片与本次分工见[交接](HANDOFF.md)，旧 Flow 授权已执行。
