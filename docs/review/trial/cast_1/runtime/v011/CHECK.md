# Astra v0.1.6 · 施法与连续定势

[下载 Windows 安装包](../../../../../../shots/cast_1/v001/runtime/s02_v011/dist/Astra-v0.1.6.zip) · [SHA-256](../../../../../../shots/cast_1/v001/runtime/s02_v011/dist/SHA256SUMS.txt) · [源码](../../../../../../shots/cast_1/v001/runtime/s02_v011/src) · [三连发原速](cast_1_normal.mp4) · [半速](cast_1_half.mp4) · [实机验收](live/CHECK.md)

## 触发和衔接

本版基于 `f108e03` 的 v0.1.5。只替换本机铁甲战士的战斗外观。游戏触发 `PowerUp` 或本机打出「战斗专注」时播放 cast_1。战斗专注按出牌实例去重。防御与其他未触发强化的技能沿用原有表现。

单次抬手 300 毫秒、握拳 250 毫秒、闭眼定势 312.5 毫秒，最后用 35 拍落臂。抬手、握拳或定势期间每收到一次施法信号，重新计时 862.5 毫秒。原来的握拳会完成，之后一直闭眼握拳，直到最后一张的计时结束。已开始落臂后才收到信号，会缩短剩余收势再抬手。计时以游戏事件与动画更新为准，出牌排队和绘制间隔都会影响手感。

- 施法期间收到攻击信号，立即让攻击接手。挥剑连击中收到多次施法请求时合并为一次，等连击结束再抬手。施法不消耗下一次上挑或斜劈的轮换。
- 受击动作可让位给施法。施法时受到普通命中保留当前施法，致死时立即清空施法与延后请求并切换到败倒，复活恢复待机。未改卡牌、伤害、格挡、玩家档案和缩放设置。

## 验证结果

- [Godot 资源合包](../../../../../../shots/cast_1/v001/runtime/s02_v011/pack/README.md)保留 v0.1.5 全部 389 个资源的路径与字节。新增 27 张纹理和 1 个骨骼场景，合计 417 项。独立重载检查施法 46 根骨骼、107 条轨道及 193 次正反采样。2048 档锚点 (896,1344) 对应 1024 档 (448,672)。
- 纯动作视频取自合包前的 cast_1 v011，按 96 拍/秒播放，共 328 拍。第 101–245 拍眼睑保持闭合、左手握紧，第 246 拍开始落臂。第 0 拍起算。落臂腕根相对上版同一时刻误差小于 0.1 px，两靴落点无漂移。两档透明原画的剑身均无断点。
- [.NET 回归](../../../../../../shots/cast_1/v001/runtime/s02_v011/tests)覆盖 30、60、96、120、144、192 Hz。施法测试包含 5178 组定势前后续牌、2190 组落臂后出牌、54 组边界、264 组多张连发、120 组卡顿、576 个待机切入和每档 26 条手动出牌信号回放。保留前版两种速度下的攻击轮换、连击、受击、死亡与复活测试。
- 在《杀戮尖塔 2》v0.115.0（5b7e59a8）隔离副本用同一发布包验证。[快速模式](live/fast.mp4)关闭追踪，连续两张燃烧和一张战斗专注只抬手、落臂各一次。[普通模式](live/normal.mp4)两张分开出牌均完整收势，防御正常获得 5 点格挡。两场施法后打击均触发逆势上挑。未测联机、其他游戏版本或其他外观 Mod 组合。
- 快速模式火焰和状态图标会遮住手眼，观察拳形请看纯动作。隔离副本首次加载特效时有绘制间隔增大，日志中出现过系统证书读取、任务 ID 和退出资源清理提示。保留录像采样间隔和实际绘制记录供复查。

## 安装与回退

退出游戏后，将安装包解压至游戏的 `mods` 目录。确认 `mods/Astra` 下只有 `Astra.dll`、`Astra.json`、`Astra.pck` 三个文件，避免多套一层目录。安装前将旧版备份到 `mods` 以外。

已有原版 v0.1.5 可以在[本版目录](../../../../../../shots/cast_1/v001/runtime/s02_v011)使用 PowerShell 7 运行 `./install.ps1 -Mode Install`。脚本先核对游戏进程、安装包和已安装的文件，在本版目录的 `backup/Astra-v0.1.5.zip` 备份旧版，安装后重新核对三个文件。使用 `./install.ps1 -Mode Restore` 从备份恢复。文件不匹配时脚本停止。已在副本验证升级、恢复及文件校验。

## 从源码复核

本版使用 .NET 9、PowerShell 7 和 Python 3.10 以上。运行时引用游戏的 `sts2.dll`、`GodotSharp.dll` 和 `0Harmony.dll`。以下命令从[本版目录](../../../../../../shots/cast_1/v001/runtime/s02_v011)运行。非默认安装位置可向 `dotnet build` 传 `-p:GameData=游戏内的程序集目录`。重新合成纹理与动画包需 Godot 4.5.1，见[合包说明](../../../../../../shots/cast_1/v001/runtime/s02_v011/pack/README.md)。

```powershell
./tests/build.ps1
dotnet build ./src/Astra.csproj -c Release
Expand-Archive -LiteralPath ./dist/Astra-v0.1.6.zip -DestinationPath ./.local/input
python -B -X utf8 release.py --pack ./.local/input/Astra/Astra.pck --out ./.local/rebuilt
Get-FileHash -LiteralPath ./.local/rebuilt/Astra-v0.1.6.zip
```

独立工作树复建的 ZIP 与实测包逐字节一致。测试驱动、游戏副本、审片工具、原始画面和旧版备份均未装入 Mod。

## 复跑隔离战斗

在本版目录运行。测试多用一份独立的游戏副本，需预留录制空间，并安装 Node.js、FFmpeg 和 ffprobe。每条试验使用新的 Take 名称。试验驱动只用于隔离副本，不复制到正式游戏。

```powershell
./trial/prepare.ps1
./trial/build.ps1
Expand-Archive -LiteralPath ./dist/Astra-v0.1.6.zip -DestinationPath ./host/game/mods
./trial/run.ps1 -Mode Fast -Take fast01
./trial/run.ps1 -Mode Normal -Take normal01 -Trace
./trial/run.ps1 -Mode Fast -Take mixed04 -Trace -Mixed -WarmFrom fast01
foreach ($take in 'fast01','normal01','mixed04') {
    python -B -X utf8 trial/audit.py $take .local/validated
}
```

混合测试中，上挑结束后接施法，下一次攻击打断施法并切为斜劈。普通受伤未让拳形松开，致死伤害使角色切换到败倒，逐帧核对了 0–71 全部图位。角色切换到结算界面时，采集器继续跟踪原角色实例。
