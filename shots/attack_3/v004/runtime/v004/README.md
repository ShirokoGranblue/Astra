# Astra 0.1.9 · 固定普通模式时序

[实机录像与验收](../../../../../docs/review/trial/attack_3/runtime/v004/CHECK.md) · [上版源代码](../v002/src) · [安装包校验值](dist/SHA256SUMS.txt)

本版继承 0.1.8 的完整动画资源与普通模式参数。运行时代码不再读取 FastMode，攻击、受击入口和排队信息都不携带速度设置。上挑从第 0 帧开始，单次起手保留 66 毫秒混合。斜劈首斩用 155 毫秒，收势以每秒 96 个时间单位推进。多次触发按旧版普通模式安排连击。原版决定哪些卡触发攻击、何时扣血以及何时进入死亡。待机、施法、受击、死亡、角色尺寸和原画沿用原设定。

## 复验

在项目根目录用 PowerShell 7 执行。构建使用对应游戏 v0.115.0 的本地程序集。测试驱动、隔离游戏副本和报告均不随 Mod 安装。

```powershell
$r = 'shots/attack_3/v004/runtime/v004'
$python = '.venv/Scripts/python.exe'
& "$r/src/build.ps1"
& "$r/tests/build.ps1"
& "$r/parity/run.ps1"
& $python -B -X utf8 "$r/release.py" --pack "$r/host/game/mods/Astra/Astra.pck" --check-stage --out "$r/.local/rebuild"
```

打包要求已校验的 0.1.8 共用 PCK。没有隔离副本时可传入已安装的同一份 PCK 并省略 `--check-stage`。输出目录用新名称。安装器以 `dist/Astra-v0.1.9.zip` 的 SHA-256 为准，限定从精确的 0.1.8 升级并备份，可用 `-Mode Restore` 回到该备份。

`trial/prepare.ps1` 仅在新建隔离环境时执行。将发行 ZIP 的 Astra 目录放到 `host/game/mods/`，用 `trial/build.ps1` 编译独立驱动。每次试录使用新条次名，`trial/run.ps1` 支持 `-Mode Normal|Fast|Instant` 和 `-Trace`，快速、瞬时加 `-Boomerang`，快速混合场另加 `-Mixed` 并省略 `-Boomerang`。本版条次为 normal01、fast01、instant01、mixed01。驱动使用独立用户目录，沿用的 AstraSeamRelease018 仅是测试目录名，实际加载版本按日志及包校验值确认。

在同一个新报告目录里对每条运行 `trial/audit.py <条次> <目录>`，再运行 `trial/check_modes.py <目录>`。本版 `trial/compare.py <目录>` 对齐 v003 的 fast01 与本版 fast01、normal01，依赖本机保留的无损实机采样。测试程序的接触帧检查和命中计时使用实机记录，录像不做动作插帧。
