# Astra

《杀戮尖塔 2》铁甲战士的战斗外观替换项目，采用赛璐璐风格的二维逐帧动画。
**v0.1.1 可在本机铁甲战士的战斗中使用。** 包含 4 秒待机、单手斜劈和连续出牌衔接。已在 v0.115.0 单人隔离副本测试。当前普通攻击与重击共用斜劈，其他动作尚在制作准备中。

[下载外观包](dist/runtime_v002/Astra-v0.1.1.zip) · [缩放对比](docs/review/trial/runtime/v002/sizes.png) · [实机录像](docs/review/trial/runtime/v002/scale.mp4) · [验证及回退](docs/review/trial/runtime/v002/CHECK.md)

退出游戏，在游戏的 `mods` 下解压出一层 `Astra`，其中只有 `Astra.dll`、`Astra.pck` 和 `Astra.json`。升级前把旧目录备份到 `mods` 以外。战斗中按 **Ctrl + =** 放大、**Ctrl + −** 缩小、**Ctrl + 0** 复位。每次变化 5%，可调 70%～150%，自动保存。没有额外的 Mod 运行依赖。

## 并行制作剩余动作

从[16 个动作的分工表](docs/ACTION_THREADS.md)复制开工提示，填入一个动作 ID。第一批为横斩、上挑、星陨下劈、横剑格挡、星辉、轻微受击和败倒。每个线程只写自己的一招，先交关键姿势、首尾帧和视频提示词。

- [制作与精修标准](docs/ACTION_PRODUCTION.md)涵盖逐帧全身补绘、手剑结构、删帧与随动、接入与验收。
- [视频处理指南](docs/VIDEO_FRAME_WORKFLOW.md)提供 FFmpeg 命令、帧号映射和交接模板。

- [制作进度](docs/PROGRESS.md)和[分段交接](docs/HANDOFF.md)列出了各段的审片入口与验收状态。
- [制作手册](docs/Astra-Combat-Animation-Guide.md)、[角色规范](docs/CHARACTER_SPEC.md)和[画布规范](docs/IMAGE_SPEC.md)说明制作要求。
- [素材清单](docs/ASSET_LIST.md)记录原图、视频、选帧及修订版本。[问题记录](docs/ISSUES.md)列出了待解决事项。

## 查看素材与参与制作

仓库包含大量逐帧图片。只查阅进度时，可以直接在 GitHub 浏览文档。
本地查看审片时，请保留 `docs/` 和 `shots/` 的相对路径。审片页中的批量下载 ZIP 保留在本地，仓库中可按素材清单查看对应文件。

欢迎向 `main` 提交 Pull Request。修改动画时请保留原始素材，注明动作、版本、改动范围和验证结果。
