# 制作手册技术审查 · v001

2026-12-28　适用[制作手册 v1.1](Astra-Flow-v1.1.md)与[本机环境](ENVIRONMENT.md)。这里列出建议与证据，未修改原手册，也未建立正式 Mod。

**保留整身逐帧、固定脚点、独立特效、SpriteFrames 控时与每个角色独立 C# 播放状态的路线。** 优先修正胜利判定、终态优先级、武器比例和脚点定义。本机验证依据为 public-beta v0.115.0，更新游戏后重新查接口。

## 两个参考项目怎样用

| 原项目证据 | Astra 采用方式 |
|---|---|
| GPT-Regent [角色设计](https://github.com/1742/STS2-Regent-GPT-Skin/blob/b03d55661ae9fff954ef94205efe8d51ab9fad90/docs/character/design.md)、[动作与回待机](https://github.com/1742/STS2-Regent-GPT-Skin/blob/b03d55661ae9fff954ef94205efe8d51ab9fad90/docs/character/motion.md) | 用造型稿与姿态稿各管一件事。先定眼神、肩、腕、脚与武器剪影，再安排重心、发梢、衣摆、尾尖的滞后。其待机有长周期叠加，本项目先沿用自己的 4 秒静呼吸。多段命中不重复起手 |
| [锚点与补画](https://github.com/1742/STS2-Regent-GPT-Skin/blob/b03d55661ae9fff954ef94205efe8d51ab9fad90/docs/character/rig.md)、[版本与目录](https://github.com/1742/STS2-Regent-GPT-Skin/blob/b03d55661ae9fff954ef94205efe8d51ab9fad90/docs/character/README.md)、[实机验收](https://github.com/1742/STS2-Regent-GPT-Skin/blob/b03d55661ae9fff954ef94205efe8d51ab9fad90/docs/development/game.md) | 仅借用分版留档、局部遮挡补画、原帧映射、脚底和挂点复核、缩小与快速出牌回归。常规/死亡锚点属于各自画布，不能抄其数字。本站姿用双前掌与 P。保留透明源、选择表、修复前后及导出摘要，不导入其角色、骨架或生成工具 |
| 天子 [场景](https://github.com/hcxmmx/STS2-Tenshi-Visual-Mod/blob/3b2805401fcb9e96e5de698e20cdd0daad3a597f/mods/TenshiHinanawi/visuals/TenshiVisuals.tscn) 与 [动作池](https://github.com/hcxmmx/STS2-Tenshi-Visual-Mod/blob/3b2805401fcb9e96e5de698e20cdd0daad3a597f/TenshiGlobals.cs) | 解析到 13 个动作，Idle 为 5 张、8 FPS 循环。Attack_1/2/3 分别 12、10、9 张，均 15 FPS、非循环。保留一个 AnimatedSprite2D 载入 SpriteFrames 的方式。随机三选一是原项目行为，排除相邻重复和 4/3/3 票数是 Astra 的扩展，首轮单变体允许重复 |
| 天子 [战斗接入](https://github.com/hcxmmx/STS2-Tenshi-Visual-Mod/blob/3b2805401fcb9e96e5de698e20cdd0daad3a597f/Scripts/Patch_Combat.cs) 与 [工程文件](https://github.com/hcxmmx/STS2-Tenshi-Visual-Mod/blob/3b2805401fcb9e96e5de698e20cdd0daad3a597f/sts2%20%E5%A4%A9%E5%AD%90.csproj) | 参考角色筛选、挂载、AnimationFinished 和一次动作结束后回待机。不要复制全局死亡标志、全局胜利广播、固定的 3 倍缩放和 -160 偏移、轮询翻转与构建后自动拷贝。先验证新场景可见再隐藏原绘制层。天子使用 Godot.NET.Sdk/4.5.1 和 net9.0 |

上述文件已按[固定提交](../versions.txt)核对。只读技术资料与场景文本，没有下载或移植其角色画帧和声音。

## 本机接口核对与建议

只读 `sts2.dll` 元数据和 `sts2.xml`，没有启动游戏、调用游戏方法或打补丁。以下是存在性检查，尚不能证明调用顺序、节点路径或事件内容。

| 位置 | 实际核到 | 处理建议 |
|---|---|---|
| §12.1 挂载 | NCreature 有公开的 `_Ready()`、`_ExitTree()`、Entity、Visuals、Body。NCreatureVisuals 也有公开 Body | 铁甲战士且实体有效时，优先验证公开引用的实际指向与可见性。不要依赖硬编码 %Visuals。每个玩家实例只挂一次，保留原逻辑、碰撞、特效和目标框，退出时解绑和恢复 |
| §12.1 触发 | `public void SetAnimationTrigger(string trigger)` | 记录实际触发名、出牌实例、自动牌、多段与命中时刻。天子使用的 AttackSingle/AttackTriple 不能当作本机铁甲战士的完整映射。未知触发只记录，不能无条件拉回 idle |
| 死亡 / 复活 | `private Task AnimDie(bool shouldRemove, CancellationToken cancelToken)`，`public void StartReviveAnim()` | 保留原任务和取消语义。死亡进入一次即锁末帧，重复死亡忽略，复活确认后解锁。销毁时清队列，不阻塞战斗 |
| **胜利 / 退出** | `EndCombatInternal()` 和 `EndCombatInternal(CombatTurnState)` 两个非公开重载。另有公开 `CombatWon`、`CombatEnded`，签名均为 `Action<CombatRoom>` | **不要照搬只写方法名的补丁。** 有重载歧义且战斗结束不等同胜利。优先用 CombatWon 对当前房间存活的目标触发一次胜利，CombatEnded 处理战斗结束，释放与节点寿命协调。实机记录先后顺序，避免刚播就删 |
| §13 清单 | ModManifest 的 JSON 映射含 id、name、author、description、version、has_pck、has_dll、affects_gameplay、dependencies、min_game_version、extra_dlls、extra_pcks | 仅视觉替换才声明 affects_gameplay=false。最低版本以真正测试过的版本为准。普通单 DLL/PCK 不必声明额外文件。ID 使用普通标识符，避免路径形式。[官方 v0.115.0 更新说明](https://store.steampowered.com/news/app/2868840/view/737064457493021249?l=english) |

## 手册逐项复核

1. **§3、§6、§8　静图。** 两个 16∶9 扩边示例的 P 均正确。区分站姿投影高差与漂移，双脚各记前掌和细跟。新武器图只有剑与鞘正向展示，缺独立薄侧视。图内两件不可当成剑的两面。参考图和剑图没有共同物理比例尺，剑长先按指定姿态的投影估计，待 A 冻结。候选留白问题见[静态核查](review/v001/IDLE_A.md)。
2. **§2、§6、§8　Flow。** [官方静图编辑说明](https://support.google.com/flow/answer/16729550)区分静图生成、局部编辑、提取及去底。后两项可能立即执行并计入图片额度。不要把它们当成免费预览。视频端的[首尾帧入口](https://support.google.com/flow/answer/16353334)和[模型支持](https://support.google.com/flow/answer/16352836)另查当日账号。本次静图提示不依赖视频功能，也未用 Flow。
3. **§7　拆帧。** 保留 `-map 0:v:0 -fps_mode passthrough -start_number 0`。逐条检查 FFprobe、拆帧和接触表的退出码，时间戳按实际有效记录数与 PNG 数核对。可变帧率不能按 24 FPS 推源时间。首轮只测静图解码，未以视频验证完整命令。
4. **§4、§5、§9　时间表。** 已按每条持续拍数字符串重算。18 个动作、294 个图位、578 拍，全部时长按三位小数吻合。动作卡和主点、可收尾共 159 处起拍标记逐项比前缀和，零冲突。试片 24+14=38 个位置。idle 96 拍为 4 秒，attack_3 第 007 图始于 10/24 秒，011 始于 15/24 秒。主点不等于游戏伤害事件。[历史本机研究](development/motion-study.md)记录的原版普攻起斩特效约 0.100 秒，不能据此把 0.417 秒当实机命中时间。
5. **§10　导入。** [SpriteFrames 4.5](https://docs.godotengine.org/en/4.5/classes/class_spriteframes.html)每图秒数为相对时长除以动画 FPS 和实际播放速率绝对值的乘积。24 拍不要求每秒 24 张不同图。构建器当前只检查动作数，建议额外比较动作 ID 集合、循环位、每段帧数和总拍数，拒绝缺图、跳号、旧帧、尺寸错误及无 Alpha 文件。采用 4.5.1 验证导入后再生成 .tres。
6. **§11、§12.3　终态与低血。** [AnimatedSprite2D 4.5](https://docs.godotengine.org/en/4.5/classes/class_animatedsprite2d.html) 的 animation_finished 不由循环动作发出。手册的单个 locked 会令已经胜利的角色拒绝死亡，和 §12.4 的优先级冲突。改为常规、胜利、死亡三态，死亡可覆盖胜利，死亡仅在复活时解除。SetLow 相同值直接返回，出招中仅记返回目标，避免每次更新重播首帧。异步回调先核实例与播放序号。预览键盘脚本可保留强制打断用于测试。
7. **§12.3　静态类型检查。** 将手册原 C# 片段交给 Roslyn，仅在内存中以本机 net9.0 引用包 9.0.6 和游戏 GodotSharp.dll 做语义诊断，0 错误、22 条 CS1701。均涉及 GodotSharp 引用 System.Runtime 8.0 与目标 9.0 的版本统一。未生成程序集。后续在匹配模板中复核解析结果与游戏加载日志，不要为消除警告打包另一份运行库。
8. **§13　发布与显存。** 每张 RGBA8 约 3 MiB，试片 38 张上界约 114 MiB。294 张独立常驻约 882 MiB，不含 Mipmaps。先量实际内存再选图集或分组。动态加载的场景必须显式入包。先禁用模板构建后的自动部署，核对 DLL、PCK、清单及依赖，再在隔离档测试。以上均为后续计划。

正式验收仍需常速、半速、接触表、双脚误差、人物比例、剑与手、首尾接缝、问题与复测记录。第一阶段未执行这些动画验收，也未选定正式模板。
