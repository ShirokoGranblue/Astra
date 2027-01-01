# Astra

《杀戮尖塔 2》本机铁甲战士的战斗外观替换 Mod，结合逐帧原画和 Godot 二维骨骼动画。

**v0.1.6 新增施法。** 铁甲战士触发强化动作或打出「战斗专注」时，Astra 会抬手、闭眼握拳。连续施法时保持握拳，最后一次触发约 0.86 秒后落臂。保留上挑与斜劈轮换、连击、受击、败倒、复活和战斗缩放。

[下载 Astra v0.1.6](shots/cast_1/v001/runtime/s02_v011/dist/Astra-v0.1.6.zip) · [SHA-256](shots/cast_1/v001/runtime/s02_v011/dist/SHA256SUMS.txt) · [实机验证与回退](docs/review/trial/cast_1/runtime/v011/CHECK.md) · [本版源码](shots/cast_1/v001/runtime/s02_v011/src) · [动作预览](docs/review/trial/cast_1/runtime/v011/cast_1_normal.mp4)

退出游戏，在游戏的 `mods` 下解压出一层 `Astra`，其中只有 `Astra.dll`、`Astra.pck` 和 `Astra.json`。升级前把旧目录备份到 `mods` 以外。战斗中按 **Ctrl + =** 放大、**Ctrl + −** 缩小、**Ctrl + 0** 复位。每次变化 5%，可调 70%～150%，自动保存。没有额外的 Mod 运行依赖。

## 动画制作资料

[动作分工表](docs/ACTION_THREADS.md)列出了各招式的制作要求与工作目录。每个线程只写自己的一招，先交关键姿势、首尾帧和视频提示词。

- [制作与精修标准](docs/ACTION_PRODUCTION.md)涵盖逐帧全身补绘、手剑结构、删帧与随动、接入与验收。
- [视频处理指南](docs/VIDEO_FRAME_WORKFLOW.md)提供 FFmpeg 命令、帧号映射和交接模板。

- [制作进度](docs/PROGRESS.md)和[分段交接](docs/HANDOFF.md)列出了各段的审片入口与验收状态。
- [制作手册](docs/Astra-Combat-Animation-Guide.md)、[角色规范](docs/CHARACTER_SPEC.md)和[画布规范](docs/IMAGE_SPEC.md)说明制作要求。
- [素材清单](docs/ASSET_LIST.md)记录原图、视频、选帧及修订版本。[问题记录](docs/ISSUES.md)列出了待解决事项。

## 查看素材与参与制作

仓库包含大量逐帧图片。只查阅进度时，可以直接在 GitHub 浏览文档。
本地查看审片时，请保留 `docs/` 和 `shots/` 的相对路径。审片页中的批量下载 ZIP 保留在本地，仓库中可按素材清单查看对应文件。
