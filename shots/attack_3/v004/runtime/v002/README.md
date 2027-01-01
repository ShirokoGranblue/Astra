# Astra 0.1.8 · 待机、逆势上挑、单手斜劈共用骨架

[实测与审片记录](../../../../../docs/review/trial/attack_3/runtime/v002/CHECK.md) · [本机安装包](dist/Astra-v0.1.8.zip) · [校验表](dist/SHA256SUMS.txt)

## 资源与运行时

- 基线为 [0.1.7 安装包](../v001/dist/Astra-v0.1.7.zip)。`pack/build.py` 验证 PCK 摘要，调用 Godot 4.5.1 的 `pack/merge.gd` 在独立目录换算上挑的锁骨、大臂与肩甲。只替换 `mods/Astra/attack_3/Astra.tscn`，其余 478 个资源原字节保留。按纹理路径重映射握剑贴图。上挑专用腋下补片放宽纵向权重过渡，上挑收势第 66–71 拍只重排衣发局部位置与角度。保留独立的上挑原场景用于对照。
- `src/Slash.cs` 和 `src/Uppercut.cs` 共用一个 96 骨 Skeleton2D、一个 AnimationPlayer、一个透明视口和同一个采样材质。待机每次曝光只重绘一次。斜劈在原有六拍起手内从当前呼吸位置过渡，上挑使用原有的普通和快速切入时长。两种攻击均在原定时间回到待机。没有额外的等待帧或双层人物叠化。
- `src/AstraMount.cs` 在施法、受击、死亡接管前收起共用层。`src/Hurt.cs` 与 `src/Cast.cs` 交还显示权时由统一入口恢复角色。仍由原版决定伤害和攻击次数。角色缩放、时间表、待机与死亡相位表不变。
- `trial`、`meshcheck` 和 `seam` 仅供隔离试验及离线审片。发布包只含 Astra.dll、Astra.json 和 Astra.pck。原游戏素材、驱动、测试卡牌、用户存档和分析工具均不入包。

## 构建与复验

在项目根使用 PowerShell 7。使用 Python 3.10 以上版本、.NET 9 和 Godot 4.5.1 .NET。项目默认读取本地 Godot 命令行程序，其他安装位置可为 build.py 传入 --godot 参数。以下命令写入新的输出目录。还原已存在的资源包时可用 `pack/build.py --verify` 重新生成预期场景并逐资源比对。

```powershell
$w = 'shots/attack_3/v004/runtime/v002'
$py = '.venv/Scripts/python.exe'
$run = "$w/.local/rebuild-$([guid]::NewGuid().ToString('N'))"
$pack = "$run/Astra.pck"
& "$w/src/build.ps1"
& "$w/tests/build.ps1"
& $py -B -X utf8 "$w/pack/build.py" --output $pack
& $py -B -X utf8 "$w/pack/build.py" --output $pack --verify
& $py -B -X utf8 "$w/release.py" --pack $pack --out "$run/dist"
```

独立渲染附加检查依赖制作机的 v004 项目配置与 93 张透明评审图。制作机可执行 `& "$w/pack/render.ps1" -Pack $pack`。脚本从隔离工程加载资源包，记录源拍画面、96 个呼吸位置的三个切入条件、五个回待机端点，以及斜劈原画比对。上挑 72 和斜劈 93 是闭区间验证用的终点，运行时直接交给待机。实机速度以游戏记录为准。

[蒙皮四分拍复测](../../../../../docs/review/trial/attack_3/runtime/v002/mesh2/CHECK.md)含采样命令。原始录屏、临时采样、第一轮候选包和本机备份没有上传。对照脚本只供保留了这些文件的制作机复验。在本机使用 `seam/verify.py` 时依次传入衣发调整前后两次渲染目录和未占用的 JSON 文件名。脚本使用本条 `meshcheck/.cache/rc2` 和 `rc2_slash` 的实际骨骼数据。

## 安装与回退

`install.ps1` 默认只核对安装前的 0.1.7。安装前检查进程、目录、文件清单和三个旧文件摘要，创建本地备份 `backup/Astra-v0.1.7.zip`，验完再写入。恢复时只接受当前目录仍为本版的情况。关闭游戏后，可从项目根执行以下命令返回 0.1.7。

```powershell
& '.\shots\attack_3\v004\runtime\v002\install.ps1' -Mode Restore
```
