# hurt_1 · 游戏试装 v004

本目录只处理受击末帧换回待机时的造型与采样差异。游戏时钟沿用 [v003](../v003/skin/Hurt.cs)，动作采用第 0007–0055 张，前后两档都是 36 Hz。最后一张落到待机 i001 的姿态，下一张接 i002。原始 72 张与共享待机均保留。评审入口见 [view.html](../../../../../docs/review/trial/hurt_1/runtime/v004/view.html)。

## 原画

- [render.mjs](art/render.mjs) 读取 [全身 v004](../../paint/full/v004/run01/model.json) 的骨骼与贴图。保留 v004 闭眼和 0034–0039 的开眼修图、颈后补绘、腿部投影。发梢、裙角、腰带与尾尖分别沿原轨迹收至共用落点。
- [torso.mjs](art/torso.mjs) 以 S1 0026 与待机相同的胸腰甲、肩甲、开眼正稿和靴面落笔。胸甲和腰封从同一枚腰扣转动，分界设在甲片下方的深色带内。
- [far.mjs](art/far.mjs) 按空手腕、肘、指节的变化画内衬、袖里、手套及翻开的披风。披风滚边遮袖，星饰位于布面上。[near.mjs](art/near.mjs) 在实测的剑格、剑轴、肘和坠饰锚点绘制持剑侧。
- [wing.mjs](art/wing.mjs) 按翼尖、折点、膜瓣和翼骨的曲线控制点合缝。原中段 0012–0038 保持原生翼形，0055 的翼形与待机开头相同。
- 保持 2048 主稿单位。在 1024 网格为每张、每层单独取样，通过父骨骼逆变换求局部位置和方向。骨骼层级、腰胯和剑的运动仍由 Godot 驱动，连击时可对脊柱、颈和肩分别施加回弹。没有把整张人物作为贴图盖到骨骼上，没有以透明度混合两个人物。

## 可复验材料

[素材表](rig/run01/exposures.csv) · [Godot 场景](rig/run01/AstraHurt/Hurt1.tscn) · [独立包](rig/AstraHurt_game.pck) · [独立重载](rig/run01_host/validation.json) · [显卡逐帧误差](rig/run01/gpu.csv) · [原画与实机对比代码](seam.py)

从项目根运行，使用项目已有的 Node 24、.venv、Godot 4.5.1 和本机同版本游戏。新建独立版本后保留相对路径使用。各生成脚本会拒绝覆盖已存在的原件和记录。重做时先在全新目录运行 `node art/render.mjs run01` 对应的项目根相对路径，随后依次执行 `rig/package.ps1`、`rig/capture.ps1`、`rig/verify.py`。游戏试装由 `prepare.ps1`、`camera/build.ps1` 和 `build.ps1` 准备，`play.ps1` 负责隔离运行。试装需使用新的游戏副本和独立档案名，不向正式安装写入。
