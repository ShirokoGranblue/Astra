# Astra

《杀戮尖塔 2》本机铁甲战士的战斗外观替换 Mod，结合逐帧原画和 Godot 二维骨骼动画。

**[下载 Astra v0.1.9](shots/attack_3/v004/runtime/v004/dist/Astra-v0.1.9.zip)** · [SHA-256](shots/attack_3/v004/runtime/v004/dist/SHA256SUMS.txt) · [源码与回退](shots/attack_3/v004/runtime/v004/README.md) · [实机验证](docs/review/trial/attack_3/runtime/v004/CHECK.md)

开启游戏快速模式后，Astra 仍按普通模式的速度播放动作。逆势上挑保留完整起手，单手斜劈的出剑与收势保持原速。双重打击和飞剑回旋镖仍按原版攻击次数挥剑。游戏照常结算伤害，因此快速模式下可能先看到扣血，再看到剑落下。

沿用 v0.1.8 的共用骨架和原画，保留待机、施法、受击、败倒和复活。已在 Windows 上的游戏 v0.115.0 单人副本实测。

[新旧版本及模式对照](docs/review/trial/attack_3/runtime/v004/Astra_slash.mp4) · [普通模式](docs/review/trial/attack_3/runtime/v004/normal.mp4) · [快速模式](docs/review/trial/attack_3/runtime/v004/fast.mp4) · [施法、受击与败倒](docs/review/trial/attack_3/runtime/v004/mixed.mp4)

退出游戏，在游戏的 `mods` 下解压出一层 `Astra`，其中只有 `Astra.dll`、`Astra.pck` 和 `Astra.json`。升级前把旧目录备份到 `mods` 以外。战斗中按 **Ctrl + =** 放大、**Ctrl + −** 缩小、**Ctrl + 0** 复位。每次变化 5%，可调 70%～150%，自动保存。没有额外的 Mod 运行依赖。

## 动画制作资料

[动作分工表](docs/ACTION_THREADS.md)列出了各招式的制作要求与工作目录。每个线程只写自己的一招，先交关键姿势、首尾帧和视频提示词。

- [制作与精修标准](docs/ACTION_PRODUCTION.md)涵盖逐帧全身补绘、手剑结构、删帧与随动、接入与验收。
- [视频处理指南](docs/VIDEO_FRAME_WORKFLOW.md)提供 FFmpeg 命令、帧号映射和交接模板。

- [制作进度](docs/PROGRESS.md)和[分段交接](docs/HANDOFF.md)列出了各段的审片入口与验收状态。
- [制作手册](docs/Astra-Combat-Animation-Guide.md)、[角色规范](docs/CHARACTER_SPEC.md)和[画布规范](docs/IMAGE_SPEC.md)说明制作要求。
- [素材清单](docs/ASSET_LIST.md)记录原图、视频、选帧及修订版本。[问题记录](docs/ISSUES.md)列出了待解决事项。

## 查看素材与参与制作

仓库提供分版安装包、源码、实战录像与验收记录。逐帧原画、编辑器缓存和本机备份保存在制作机。
本地查看审片时，请保留 `docs/` 和 `shots/` 的相对路径。审片页中的批量下载 ZIP 保留在本地，仓库中可按素材清单查看对应文件。
