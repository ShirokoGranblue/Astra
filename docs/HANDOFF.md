# Astra 多线程交接

## 当前交接 · 2026-12-30

**已完成待机和斜劈的游戏接入。下一步从[剩余 16 招](ACTION_THREADS.md)选择一个 ID，复制开工提示。** 先并行制作 D 组七招，每个线程先出关键姿势、首尾 PNG 和提示词，待用户回片再拆帧。下文 12 月 29 日的 S2 等待状态留作历史记录。

1. 读[动作标准](ACTION_PRODUCTION.md)、[手册](Astra-Flow-v1.1.md)对应动作和[视频流程](VIDEO_FRAME_WORKFLOW.md)。每招的握法、是否离地及出口单列。手册的图位与起拍是初排。
2. 画风对齐待机 A v004 和新版三视图。常规待机出入点按[引擎帧表](review/trial/godot/v001/sources.csv)中的 `source_png`、`sha256_1024` 锁定。待机 v003 作为运动参考，实装外观来自[衔接 v002](../shots/idle_attack_3/v002/review/CHECK.md)。
3. 只在本动作未占用的版本、条次或分段写文件。在 `docs/review/trial/<动作ID>/<分段>/vNNN/CHECK.md` 记录版本、证据和遗留项。整招用 `full`。不要从其他线程正在变的输出取端点。
4. 汇总线程统一修改全局表、处理跨招衔接、打包及 GitHub。当前[实机包](review/trial/runtime/v002/CHECK.md)只接入两招。其他线程不安装、不提交公共源文件，不把审片速度写进全局控制器。

## 旧交接 · 单手斜劈分段

**2026-12-29 · 用户已通过 S1 K00～K04（组版 v009）。本线程接 S2 K04→K07，等待用户提供新视频。** 已备好 [Flow 输入 v002](../shots/attack_3/v001/keys/flow/S2/v002/)，未代提交。S3、S4 由其他线程分接。

[项目规范](../AGENTS.md) · [制作手册入口](Astra-Combat-Animation-Guide.md)及[正文](Astra-Flow-v1.1.md) · [进度](PROGRESS.md) · [决策与手册例外](DECISIONS.md) · [素材清单](ASSET_LIST.md) · [问题记录](ISSUES.md)

## 1. 目标与接手顺序

为《杀戮尖塔 2》铁甲战士制作 Astra 高精度日式赛璐璐二维战斗外观替换，保留原游戏出牌、伤害和碰撞逻辑。首轮仅验证常规待机 `idle` 和单手斜劈 `attack_3`，对应手册 §14 的 B 试片阶段。已完成待机 A 标准画布、斜劈分段静稿与试播、S1 全身序列补绘。全招高帧衔接、待机循环与引擎验证均未完成。

先读[斜劈选帧表 v011](../shots/attack_3/v001/pick/attack_3_v011_key_selection.csv)，再看各段审片和检查记录。工作目录为 [shots/attack_3/v001/](../shots/attack_3/v001/)。选帧表的 `art_2048`、`art_1024` 从项目根目录解析，分段 `pick/…/selection.csv` 或 `run.csv` 的 `source` 从该动作工作目录解析。

| 段与接手人 | 共同参照 → 段末 | 游戏图位归属 / 零起拍范围 | 打开已有成果 | 下一步 |
|---|---|---|---|---|
| S1 提剑 · 整段已通过 | K00 A → K04 | 000～004 / 0～7 | [组版 v009](../shots/attack_3/v001/paint/S1/v009/canvas/) · [审片 v012](review/trial/s1/v012/index.html) | 保留 0037、0038 修订，游戏 001～003 映射另定。后续段不回写 S1 |
| **S2 起斩至切入 · 本线程** | K04 → K07 | 005～007 / 8～11 | [试播 v003](review/trial/s2/v003/index.html) · [检查](review/trial/s2/v003/CHECK.md) · [映射](../shots/attack_3/v001/pick/s02_pose_v003/selection.csv) | 保留 005、006 选稿，复核 K07，补足越顶翻腕运动，接 S1 和 S3 |
| S3 随挥 · 其他线程 | K07 → K09 | 008～009 / 12～13 | [试播 v001](review/trial/s3/v001/index.html) · [检查](review/trial/s3/v001/CHECK.md) · [映射](../shots/attack_3/v001/pick/s03_pose_v001/selection.csv) | 保留 008，复核 K09，补沉肩减速与衣发跟随，接 S4 |
| S4 起身回待机 · 其他线程 | K09 → K13 A | 010～013 / 14～19 | [试播 v002](review/trial/s4/v002/index.html) · [检查](review/trial/s4/v002/CHECK.md) · [映射](../shots/attack_3/v001/pick/s04_pose_v002/selection.csv) | 精修 010～012 和回转过渡，013 复用 A，查回待机接缝 |

**并行协作建议**　各段分别在 `takes/`、`raw/`、`paint/`、`pick/`、`review/` 下按段名、片号和新版本留存。已有 [S2 局部配准](../shots/attack_3/v001/paint/S2/v001/)、[K06 前送](../shots/attack_3/v001/paint/K06/v002/)、[K08 随挥](../shots/attack_3/v001/paint/K08/v001/)和 [S4 起身](../shots/attack_3/v001/paint/S4/v002/)工程，勿覆盖。共享端点 K04、K07、K09 由下游只读引用。若需改 K07，由 S2 另出候选，K09 由 S3 另出候选。下游记下引用的版本与散列，换稿后两边各看接缝前后至少两帧。交接时汇总变更，待验收后统一另存新版全局表并同步正式位。不要在多个线程并发覆写同一份选帧表、共用脚本或同名稿。

**三种编号分开看**　`0037` 是某条原片中的源帧，`007` 是游戏图号 K07，起拍为 10。[拍表](review/trial/v008/timing.csv)只取分段、图号和时间，旧状态、剑角与 S4 屈肘描述已过时。斜劈按 24 拍/秒，000～013 依次停 `12221112111122` 拍，共 20 拍约 0.833 秒。K07 是视觉主点，停 2 拍，K11 从第 15 拍起可收尾。实机伤害时刻未定。

[004～013 连播](../shots/attack_3/v001/review/s04_pose_v002/run.mp4)及[逐图映射](../shots/attack_3/v001/pick/s04_pose_v002/run.csv)共 13 拍。各段预览都带起点，合段时 K04、K07、K09 只计一次。原片帧率、审片循环与停留不改游戏拍表。高帧序列如何映射到正式播放仍待确认。

## 2. 关键帧基线

v011 只列 K04～K13，SHA-256 前缀为 `ae09fa16e7c3`。5 张 `selected` 已写入[正式位](../shots/attack_3/v001/keys/)，另 5 张 `review` 是工作候选。K00 单独复用 A。**K05 v001 取画布 v002，其余表内图取画布 v001。** 不按目录最大号或 `_imagegen.png` 取整身图。旧审片里的“待验收”只反映当时状态。

| 斜劈图号、起拍 | 2048 原画 | 1024 导出 | 表内状态 | 画面剑线 / 蓝石至剑尖 |
|---|---|---|---|---|
| K04 · 7 | [v013 蓄力](../shots/attack_3/v001/keys/candidates/K04/v013/canvas/v001/astra_attack_3_K04_v013_2048x1536.png) | [小图](../shots/attack_3/v001/keys/candidates/K04/v013/canvas/v001/astra_attack_3_K04_v013_1024x768.png) | selected | 左上 29.5° / 274.21 px |
| K05 · 8 | [v001 前送](../shots/attack_3/v001/keys/candidates/K05/v001/canvas/v002/astra_attack_3_K05_v001_2048x1536.png) | [小图](../shots/attack_3/v001/keys/candidates/K05/v001/canvas/v002/astra_attack_3_K05_v001_1024x768.png) | selected | [补画复核](review/trial/s2/v002/CHECK.md) |
| K06 · 9 | [v002 伸臂](../shots/attack_3/v001/keys/candidates/K06/v002/canvas/v001/astra_attack_3_K06_v002_2048x1536.png) | [小图](../shots/attack_3/v001/keys/candidates/K06/v002/canvas/v001/astra_attack_3_K06_v002_1024x768.png) | selected | [伸臂复核](review/trial/s2/v003/CHECK.md) |
| K07 · 10 | [v012 切入](../shots/attack_3/v001/keys/candidates/K07/v012/canvas/v001/astra_attack_3_K07_v012_2048x1536.png) | [小图](../shots/attack_3/v001/keys/candidates/K07/v012/canvas/v001/astra_attack_3_K07_v012_1024x768.png) | review | 右上 30.2° / 274.09 px |
| K08 · 12 | [v001 下压](../shots/attack_3/v001/keys/candidates/K08/v001/canvas/v001/astra_attack_3_K08_v001_2048x1536.png) | [小图](../shots/attack_3/v001/keys/candidates/K08/v001/canvas/v001/astra_attack_3_K08_v001_1024x768.png) | selected | 右上 26.0° / 274.04 px |
| K09 · 13 | [v007 砍落](../shots/attack_3/v001/keys/candidates/K09/v007/canvas/v001/astra_attack_3_K09_v007_2048x1536.png) | [小图](../shots/attack_3/v001/keys/candidates/K09/v007/canvas/v001/astra_attack_3_K09_v007_1024x768.png) | review | 右上 19.7° / 273.84 px |
| K10 · 14 | [v002 起身转肩](../shots/attack_3/v001/keys/candidates/K10/v002/canvas/v001/astra_attack_3_K10_v002_2048x1536.png) | [小图](../shots/attack_3/v001/keys/candidates/K10/v002/canvas/v001/astra_attack_3_K10_v002_1024x768.png) | review | [起身复核](review/trial/s4/v002/CHECK.md) |
| K11 · 15 | [v002 垂臂回转](../shots/attack_3/v001/keys/candidates/K11/v002/canvas/v001/astra_attack_3_K11_v002_2048x1536.png) | [小图](../shots/attack_3/v001/keys/candidates/K11/v002/canvas/v001/astra_attack_3_K11_v002_1024x768.png) | review | [起身复核](review/trial/s4/v002/CHECK.md) |
| K12 · 16 | [v002 自然归位](../shots/attack_3/v001/keys/candidates/K12/v002/canvas/v001/astra_attack_3_K12_v002_2048x1536.png) | [小图](../shots/attack_3/v001/keys/candidates/K12/v002/canvas/v001/astra_attack_3_K12_v002_1024x768.png) | review | [起身复核](review/trial/s4/v002/CHECK.md) |
| K13 · 18 | [v004 回到待机 A](../refs/masters/A/v004/canvas/v001/astra_idle_A_v004_2048x1536.png) | [小图](../refs/masters/A/v004/canvas/v001/astra_idle_A_v004_1024x768.png) | selected | [待机校准](review/v004/canvas/v001/CHECK.md) |

共享的 2048 PNG 校验前缀为 K04 `cb0f9c0dc7a3`、K07 `8409f491ab33`、K09 `a92a9cbcba67`、A `a309f4889290`。K07 和 K09 可用于对齐，仍需用户选定。010 起身转向方案已认可，K10～K12 的图稿仍为待审。

## 3. 各段素材、缺口和下一步

### S1 · 用 v009 看接缝，保留 v007 与 v008

- [原片 s01_t01](../shots/attack_3/v001/takes/s01_t01.mp4) · [原始拆帧](../shots/attack_3/v001/raw/s01_t01/) · [原片检查](review/trial/s1/v002/CHECK.md) · [组版逐帧来源](review/trial/s1/v012/selection.csv) · [新版全身](../shots/attack_3/v001/review/s01_wrist_v001/original.mp4) · [接触表](../shots/attack_3/v001/review/s01_wrist_v001/contact.png) · [整段离线包](review/trial/s1/v012/Astra_S1_0000-0071_v009.zip)
- [v006](review/trial/s1/v009/CHECK.md) 修上臂运动与材质配色，保留翻掌、眨眼和剑。固定身体缺少自然跟随，故 [v007](review/trial/s1/v010/CHECK.md) 按原片逐部位补画 0030～0045，用户选用这 16 帧。[v008](review/trial/s1/v011/CHECK.md) 继承这 32 个双档文件，补两端 56 帧。[v009](review/trial/s1/v012/CHECK.md) 只改 0037、0038 的白袖、暗面和窄金边。来源为 v007 共 14 帧、v008 共 56 帧、v009 共 2 帧。用户已验收整段，逐帧表仍保留送审时状态。文件尾的 `v001` 不表示组版版本。
- [审片](review/trial/s1/v012/index.html)默认停在 0037，左旧右新。页内循环 0034～0040，另看 [0030～0045 翻腕对照](../shots/attack_3/v001/review/s01_wrist_v001/review.mp4)、[袖口放大](../shots/attack_3/v001/review/s01_wrist_v001/cuff.png)及[两处全身接缝](../shots/attack_3/v001/review/s01_body_v002/joins.png)。保留 0045 已选稿尾尖内缘约 2 px 台阶。被剑遮住的发束与翼脊有推算部分。S1 的 0000、0071 分别参照 K00、K04，两端母稿与正式位均有像素差异，需实际连看待机→S1 和 S1→S2。按 [S1 量点](review/trial/s1/v012/checks.csv)与 [K04 量点](review/trial/s2/v003/points.csv)，1024 档两张剑尖分别为 (53,115.5)、(52.5,115.5)。剑尖接近，仍要查肩袖、握点和衣发是否连贯。
- 复用方法见 [v007 分层绘制](../shots/attack_3/v001/paint/S1/v007/)、[v008 原片轨迹](../shots/attack_3/v001/paint/S1/v008/motion/tracks.json)、[前景校验](../shots/attack_3/v001/paint/S1/v008/lock/validation.csv)、[v009 局部修订](../shots/attack_3/v001/paint/S1/v009/wrist.mjs)。按原片 59 个部位轨迹分别绘制衣发、头肩、翼尾和遮挡，继承已修持剑前景。接手其他段时沿用检查方法，按本段实际姿势重画。

### S2 · 先核对动作来源，再定补绘区间

- **本次待收片**　[首帧 K04 v013](../shots/attack_3/v001/keys/flow/S2/v002/S2_01_start_K04_v013.png) · [尾帧 K07 v012](../shots/attack_3/v001/keys/flow/S2/v002/S2_02_end_K07_v012.png) · [英文提示词](../shots/attack_3/v001/keys/flow/S2/v002/prompt-en.txt) · [打包下载](../shots/attack_3/v001/keys/flow/S2/Astra_S2_K04-K07_v002.zip)。两张上传图沿用上版 1920 × 1080 灰底构图，提示词改为全程单向过渡，末尾才到 K07。收原片后先核实尺寸、帧数和时间戳，再分新片号归档。用 S1 v009 的 0071 复核接缝，保留 K04 正式位与 K07 候选状态。
- [旧版双端点及提示词](../shots/attack_3/v001/keys/flow/S2/v001/) 已留存。S2_t01 的一次授权已执行，平台提示异常活动，未返回视频，未重试。[Flow 日志](../shots/attack_3/v001/flow-log.csv)记录 S2_t02 为 `timing_only`。这条[用户自行发起的原片](../shots/attack_3/v001/takes/s02_t02.mp4)有[72 张拆帧](../shots/attack_3/v001/raw/s02_t02/)和[索引](review/trial/s2/v001/frame_index.csv)，模型、参数及扣点未核实。
- [旧片诊断](review/trial/s2/v001/CHECK.md)中 0009～0018 剑尖触顶或截断，0023～0047 有白色剑光与反向回环。[0007、0048 试播](../shots/attack_3/v001/pick/s02_t02_v001/selection.csv)跳过转腕，不作 005、006 选稿。对照[单独补画](review/trial/s2/v002/CHECK.md)和[006 前送修订](../shots/attack_3/v001/review/s02_pose_v003/compare.png)，先逐段标出能参考的运动、需重画和缺失的时刻。没有可用连续动作时按端点补画或另取合格源片，不照搬旧片，也不预设每段 72 帧。
- 从 S1 末两帧接 K04 掌心朝上、四指从下包握、剑面轻微外翻。髋肩带肘，剑尖滞后再越顶，右拳过中线到 K07 手背朝镜。按[量点](review/trial/s2/v003/points.csv)，005→006 剑尖横跨约 435 px，006 的拳与剑已向右前送 25 px（母稿 50 px）。优先检查加速段的剑尖留白、避眼、肘腕弧线、护手翻面、袖金与晶坠遮挡，再连看 006→007→008。

### S3、S4 · 已有姿势试播，需另核序列输入

[原片目录](../shots/attack_3/v001/takes/)与[拆帧目录](../shots/attack_3/v001/raw/)仅有 s01_t01、s02_t02。[Flow 端点目录](../shots/attack_3/v001/keys/flow/)仅有 S1、S2。S3、S4 先对照关键帧精修，核实各段可用源片或按端点安排补绘。收到新片后保留原件、单独拆帧并登记时间戳。现有 `normal.mp4`、`run.mp4` 是按拍重复关键姿势的预览，不能据此认定高帧序列已齐。

- **S3**　[持剑手](../shots/attack_3/v001/review/s03_pose_v001/grip.png) · [整剑](../shots/attack_3/v001/review/s03_pose_v001/weapon.png) · [刃轴](review/trial/s3/v001/steel.csv)。007→008→009 继续向右下随挥，侧身沉肩，剑尖始终高于护手，剑线仍朝右上。复查发束与翼膜、膝前吊坠、009 剑根下沿和尾帽星距拟合刃轴约 5.33 px 的偏差。画面剑线与绕轴转刃分别判断。
- **S4**　[两版对照](../shots/attack_3/v001/review/s04_pose_v002/compare.mp4) · [肩肘量点](review/trial/s4/v002/arm.csv) · [剑轴](review/trial/s4/v002/steel.csv)。从 010 起身并转向，持剑臂放松伸展，随身体自然垂回，取消 v001 中途屈肘收腕，避免反向再砍。011→012 剑尖向左移约 477 px，握指和剑面同时切换。012 被衣尾遮挡，刃轴缺可靠拟合，头高估读比 A 大约 3.8 px。重点查剑尖离地、转腕路径和 012→013 的发顶、肩甲及剑穗归位。

## 4. 已定方法与不再沿用的方案

| 方案 | 理由与适用范围 |
|---|---|
| 分段首尾帧、FFprobe 查时间戳、FFmpeg 原帧拆分、Python / OpenCV 量点 | 便于查清每帧来源与动作方向。视频只提供运动参考，实际下载规格逐条核实。先看全宽，S1 原片 0031～0043 居中裁 4∶3 会损失剑尖 |
| 整身二维分层逐帧绘制，局部修复后回原画布 | 遮挡、转腕和衣发余动需要独立处理。静稿已有内置 ImageGen 及本地配准记录。不可把固定躯干的早期动作检查稿直接当全身成片，也不可用整图扭曲、缩放掩盖动作和比例问题 |
| 后续 Godot `AnimatedSprite2D` + `SpriteFrames`，C# 按角色实例调度 | 保留每图停拍，使不同角色状态独立。只把通过验收的透明 PNG 放进 `lab/`。不使用 Spine、Live2D、ComfyUI 或三渲二 |
| [已撤回的姿势](DECISIONS.md) | K04 v012 反握且画风偏离，采用 v013。K07 左手后伸和外露拇指已撤回。K09 旧右下剑尖及 84° 近侧刃试排不符修订方向。S4 屈肘版与用户指定的自然垂臂冲突，保留作对照。旧片问题见上文 |

**授权边界**　保留全部原图、视频与旧版本，不以占位图交付。再次代操作外部生成平台、上传或消耗额度前另征用户同意。S2_t01 原授权为一条、最多 9 点，不得重试或跨线程复用。S2_t02 由用户发起，不扩大授权范围。

## 5. 必须保留的设计

- [新版三视图](../refs/cel/v001/)定造型，旧素材仅参考动作。[待机 A v004](review/v004/canvas/v001/CHECK.md)定面容、色彩与比例。约 7.44 头身，主发顶至下巴不计角和呆毛，屈膝转侧按骨段与透视复核。银发、紫瞳、银灰分节角、清冷闭唇、薄局部色线和两级阴影。允许自然眨眼，呆毛与远角分离。A v007 仅为发顶候选，勿自行替换 A v004。
- [角色左右](CHARACTER_SPEC.md)按自身，面朝画右。右肩白金星饰，左侧玫瑰、深色尖肩甲和星图披风，双膜翼、一条银白鳞尾、白金开襟裙片与高跟靴。禁止镜像换侧。头肩先动，头发、衣裙、披风、翼尾与剑穗分时跟随，防止上臂抖动、袖金闪变和色漂。
- [无鞘剑七视图](../refs/cel/weapon/v004/astra_sword_v004_sheet.png)定结构。右手单持一把直剑，左臂收在身侧，左手离柄。K07～K09 手背朝镜，拇指背扣，食指近护手、小指近尾帽。剑刃、双月牙护手、蓝菱石、靛色缠柄与尾帽金星同步转动，短链蓝星晶坠只接柄尾。不可反握、换手、增指、双剑、折刃或用剑光遮错。人物和特效分开。
- [画布 v001](IMAGE_SPEC.md)固定机位和像素比例，左上为原点。2048 × 1536 的 P=(896,1344)，1024 × 768 的 P=(448,672)。导出档以前掌 R=(380.5,673.5)、L=(515,670.5) 为 A 的实测参照，保留透视高差。透明底 sRGB RGBA8、直通 Alpha。禁止逐帧按包围盒居中、吸脚、白色阈值去底或烘焙背景与地面阴影。

## 6. 验证证据与限制

**2026-12-29 只读复核**　直接读取现有文件、解码和对表。未调用会重写报告或渲染输出的制作脚本。

| 项目 | 复核结果 |
|---|---|
| 原片与原帧 | FFprobe 计帧，s01_t01 为 1920 × 1080，s02_t02 为 1280 × 720，均为 24 fps、3 秒、0000～0071。两组时间戳均匹配原片和索引。FFmpeg 解码到 RGB24，逐帧 SHA-256 与原始 PNG 的解码结果各 72/72 相同 |
| S1 文件 | [v009 校验表](review/trial/s1/v012/checks.csv)与 [v008 校验表](review/trial/s1/v011/checks.csv)各 144 条散列匹配。v008 与 v007 选用区间 32/32 一致。v009 沿用 v008 的 140 个文件。全段和[两帧包](review/trial/s1/v012/Astra_S1_0037-0038_v009_PNG.zip)均通过 CRC，序列图分别 144、4 张，与磁盘原图字节一致 |
| S1 局部 | 复算 0037、0038 的母稿变化 1296、1191 像素，导出档 340、319，Alpha 差异均为 0。按[取样窗](review/trial/s1/v012/cuff.csv)统计的母稿多余金色从 547、430 分别到 0，限剑尾靠肘一侧。既有检查表显示袖口外变化均为 0 |
| 选帧与测量 | v011 的 20 张引用尺寸和 sRGB RGBA8 均符合，5 张已选 2048 图与正式位逐字节一致。斜劈 K00、K13、待机 K00 一致。各段试播映射与 v011 路径、拍表时长相符。按 [S2](review/trial/s2/v003/points.csv)、[S3](review/trial/s3/v001/points.csv)、[S4](review/trial/s4/v002/points.csv) 既有量点，1024 档相邻前掌最大位移分别为 1.414、0、1 px。K07、K09 两侧表内落点一致 |
| 分段文件 | [S2 v003](review/trial/s2/v003/images.csv)、[S3 v001](review/trial/s3/v001/images.csv)、[S4 v002](review/trial/s4/v002/images.csv) 分别 29、44、67 条 SHA-256 全匹配。[S2 v002 历史清单](review/trial/s2/v002/images.csv) 41 条中 39 条匹配。两处差异是共用的 [s2-pose-check.py](../tools/trial-v001/s2-pose-check.py) 和 [s2-preview.mjs](../tools/trial-v001/s2-preview.mjs)，现文件均与 v003 相符，保留旧清单 |
| 已有预览 | FFprobe 解码计帧。S1 五个全段视图各 72 帧，翻腕对照含重复和停留，共 128 帧。S2、S3、S4 常速分别 5、4、7 帧，半速 10、8、14 帧，综合 288、288、312 帧。S3、S4 连播分别 7、13 帧。均为 24 fps |

**既有检查记录**　[S1 全身复核](review/trial/s1/v011/CHECK.md)记录浏览器 360 个定位点和两处接缝。[问题记录](ISSUES.md)记载 v009 袖口 0034～0040 实播四轮、0032～0042 帧号连续。v009 量点表中双前掌与 A 相同，母稿护手中心至剑尖 547.42～549.25 px，呆毛与角最小间隔双档为 12.42、5.71 px。S2～S4 的既有逐帧对图结果见各段检查。以上不代表全招接缝已验收。

**未验证**　本次没有重新播放浏览器或做美术验收。`lab/`、`mod/`、`src/`、`build/`、`dist/` 均未见文件。当前 PATH 未找到 `godot` 或 `godot4`，进入引擎阶段再核对[编辑器与模板](ENVIRONMENT.md)。[技术审查](TECHNICAL_REVIEW.md)的 0 错误、22 条 CS1701 仅为手册 C# 片段静态检查。无本项目 Godot 导入、编译、打包、实机或联机通过结论。

## 7. 下次分段交付的通过条件

1. 每段列清采用的关键帧版本、原片、源帧号、时间戳、修法与待审项。单独补画的图注明来源。保留两档透明图及上一可用版本，核对数量、编号、散列、尺寸与透明边缘。
2. 按 1024 档逐脚对照 A、相邻帧与接缝，静立前掌误差试行 ≤ 2 px，另查可见后跟。四边留白目标 ≥ 24 px，低于 16 px 退回。黑、白、灰、浅深战场背景及 250～320 px 站高分别检查轮廓、比例、握姿、剑长与吊坠。
3. 实际渲染并播放单段和相邻接缝。交付完整预览、慢速预览、接触表、脚点、比例、武器结构、动作衔接和遗留问题及改进建议。本次 S1 动态预览按用户要求免交慢速。已通过的局部保持原样，修订范围外做差异核对。
4. 单段完成后停下等用户验收。后续整招合并时检查无重复停拍、脚滑、双剑、反握、硬切或反向再砍。首轮试片还须待机 24 图 96 拍连续 5 圈、斜劈连续 10 次，均通过后再按阶段推进。

## 附录 · 其他支线与旧版追溯

- **首尾一致性。** [A v007 发顶候选](review/trial/k07/v004/CHECK.md)将发卷与远角分开，尚未替换 A v004。需要检查首尾与攻击帧之间是否跳变。A 的晶坠贴裙边，K04 握向和挥剑过程中剑穗遮挡也需动态复核。未经选定不混用两版 A。
- **待机支线。** [K05 v002](../shots/idle/v001/keys/candidates/K05/v002/canvas/v001/astra_idle_K05_v002_2048x1536.png)是减幅候选，胸石相对 A 上移约 2.58 px，双前掌各差 1 px。[验收对比](review/trial/v002/index.html)仍保留待审状态。低血 B 按确认的 v004 姿势与首版剑长保留 [v005](../refs/masters/B/v005/canvas/v001/astra_low_health_B_v005_2048x1536.png)，[柄纹与外圈残点](review/trial/v002/CHECK.md)待处理。低血不占首轮 38 个图位。
- **其余姿势只到构图。** [龙威](review/trial/v002/camera.png)胸前双手竖剑，原画布顶部越界约 37.37 px，1152 × 864 扩边未采用。[跪伏](review/trial/v004/kneel.png)朝画右敌人，右膝跪地、左靴前撑、双手拄剑、略低头，头颈夹角小于 90°。双手握剑细节尚待正式绘制。

<details>
<summary>关键帧对照、配准与历史正式位</summary>

- S4 v002 先看[新旧对比图](../shots/attack_3/v001/review/s04_pose_v002/compare.png)和[持剑臂量点](review/trial/s4/v002/arm.csv)，再看 [009～013 接触表](../shots/attack_3/v001/review/s04_pose_v002/contact.png)、[浅底](../shots/attack_3/v001/review/s04_pose_v002/light.png)、[握剑](../shots/attack_3/v001/review/s04_pose_v002/grip.png)和[整剑](../shots/attack_3/v001/review/s04_pose_v002/weapon.png)。另见[逐帧量点](review/trial/s4/v002/points.csv)和[刃轴](review/trial/s4/v002/steel.csv)。
- S3 采用 [1024 图的拟合刃轴](review/trial/s3/v001/steel.csv)和[蓝石至剑尖距离](review/trial/s3/v001/points.csv)，与旧记录量法略有差异。K09 仍为原 v007。另见[握剑](../shots/attack_3/v001/review/s03_pose_v001/grip.png)、[整剑](../shots/attack_3/v001/review/s03_pose_v001/weapon.png)和[接触表](../shots/attack_3/v001/review/s03_pose_v001/contact.png)。
- 第三阶段[三帧全身](review/trial/k09/v003/compare.png) · [手部前后](review/trial/k09/v003/close.png) · [剑长对齐](review/trial/k09/v003/swords.png) · [运动方向](review/trial/k09/v003/direction.png) · [实测表](review/trial/k09/v003/points.csv) · [校验清单](review/trial/k09/v003/images.csv)。长度和角度取自 1024 版，角度为剑身相对水平线的投影。[K04 v013](review/trial/k04/v004/CHECK.md)仅改右手，剑线和脚点沿用 v011。
- [正式位 K04.png](../shots/attack_3/v001/keys/K04.png) 已切换为 **v013**，SHA-256 前缀 `cb0f9c0dc7a3`。[旧位 v010](../shots/attack_3/v001/keys/history/K04_v010.png) 为 `2b910be6581d`，修过发卷与远角的 v011 为 `1c40b50d883a`。[K05.png](../shots/attack_3/v001/keys/K05.png) 为 `9c9a3db09e13`，[K06.png](../shots/attack_3/v001/keys/K06.png) 为 `17e11bde0192`。[K08.png](../shots/attack_3/v001/keys/K08.png) 已写入 v001。斜劈 K07、K09～K12 和待机 K05 均未写入正式帧位。**斜劈 K05 v001 取 `canvas/v002/`，K06 v002 与本表其余全身图取 `canvas/v001/`。** 候选目录中的 `_imagegen.png` 可能只是局部。
- [待机 A 原图](../refs/masters/A/v004/astra_idle_A_v004.png)已确认，哈希前缀 `2f1bece538b0`，与 [v005/takes/02.png](../refs/masters/A/v005/takes/02.png) 字节相同。[2048 标准画布](../refs/masters/A/v004/canvas/v001/astra_idle_A_v004_2048x1536.png)前缀 `a309f4889290`，与 [idle K00](../shots/idle/v001/keys/K00.png)、[斜劈 K00](../shots/attack_3/v001/keys/K00.png)、[斜劈 K13](../shots/attack_3/v001/keys/K13.png) 一致。[1024 版](../refs/masters/A/v004/canvas/v001/astra_idle_A_v004_1024x768.png)与[校准记录](review/v004/canvas/v001/CHECK.md)已验收。
- 造型看[三视图和剑原设](../refs/cel/v001/)、[无鞘剑七视图](../refs/cel/weapon/v004/astra_sword_v004_sheet.png)、[角色规范](CHARACTER_SPEC.md)和[画布规范](IMAGE_SPEC.md)。近期配准记录在 [K04 发顶](../shots/attack_3/v001/paint/K07/v009/register.mjs)、[K09 转拳](../shots/attack_3/v001/paint/K09/v004/register.mjs)、[K07 内旋](../shots/attack_3/v001/paint/K07/v012/register.mjs)。复核不需要重新运行生成或写图脚本。

</details>

<details>
<summary>第三阶段交接时的核查快照，早于本次原片和全部分段试播</summary>

| 依据 | 结果 |
|---|---|
| 当时只读核对文件 | 核对 `docs/review/` 下 `v004/canvas/v001`、`trial/v002`、`trial/v004`、`trial/k04/v003`、`trial/k07/v004`、`trial/k09/v001～v003` 的 8 份 `images.csv`。共 100 条、74 个不同路径，SHA-256 全匹配。选帧表引用的 6 张 PNG 均为对应尺寸的 sRGB RGBA。 |
| 当时复查原画像素 | K07 v012 相对 v011 的两档 Alpha 完全一致。1024 版仅右手 34 × 27 px 范围内变化 570 像素，2048 版为 67 × 54 px 内 2189 像素。按 Alpha ≥ 128 重测，K07、K09 的右前掌 (380,673.5)、左前掌 (515,669.5)、左后跟 (485,666.5) 相同。静图落点一致仍须在播放中检查脚滑。 |
| 已有静态评审 | [K07 局部记录](review/trial/k09/v003/CHECK.md)及[小尺寸](review/trial/k09/v003/test.png)、[黑底](review/trial/k09/v003/black.png)、[白底](review/trial/k09/v003/white.png)已留档。上一轮离线页面切换测试通过，1500、920、390 px 均无横向溢出。当时未重渲染。 |
| 当时核对进度 | 18 套动作目录及 18 份仅有表头的 `flow-log.csv`。当时各动作 `takes/`、`raw/`、`review/` 无文件，评审在 `docs/review/`。未见项目动作视频。`lab/`、`mod/`、`src/`、`build/`、`dist/` 均无文件。工作区未初始化 Git。 |
| 环境与已知风险 | 本机复查 FFmpeg / FFprobe 8.1.1、Node 24.14.1、Python 3.13.11、OpenCV 5.0.0、.NET SDK 9.0.205、Git 2.54。Python 有路径定位警告，读图成功。PATH 未检出 Godot，前期[环境报告](ENVIRONMENT.md)也未找到独立 .NET 编辑器与模板。首次预览前复查编辑器，导出前再查模板。 |
| 游戏与代码验证 | 本机 Steam public-beta，Build 27301894，v0.115.0，提交 5b7e59a8。三项 DLL 散列与 [versions.txt](../versions.txt) 相符，其中 phase 是初期快照。[技术审查](TECHNICAL_REVIEW.md)记录手册 C# 片段 Roslyn 语义检查 0 错误、22 条 CS1701 警告。没有项目编译、Godot 导入、打包、实机或联机结论。 |

</details>
