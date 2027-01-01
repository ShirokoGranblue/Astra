# 双攻击共用骨架的蒙皮检查

最终包 `06288e78649b674caddf39ecf6389455f9cdca318fc759d42108a2b5e36f9542` 的 11 张网格在 1,122 个采样点均无翻折。对照包取自 0.1.7 发布压缩包，PCK 为 `3470a3fad726ed320f2820906eaf4cc689c66d914e96de78679c0a36d44fd83f`。

## 接缝和动作

- [端点与运动量](joins.json)中，上挑第 0、72 拍，斜劈第 93 拍，待机循环末端与待机 001 的 96 根骨骼变换完全相同。相同网格、绑定和权重下所有顶点重合。
- 上挑 73 个整拍与旧包同名骨骼的根、末端世界坐标最大偏差为 0.000205 像素。计入四分拍后为 0.02104 像素。双靴偏差为零。本文的位移均以 1024 × 768 计算。
- 斜劈起手已经开始运动。待机 001、032、056、079 到各起手第 0 拍的最大网格位移分别为 1.465、1.401、1.478、1.407 像素，排除全程隐藏的腋下补片。四组起手在第 6 拍重合。[斜劈对照](slash.json)中其余 10 张网格和骨骼运动与旧斜劈一致。

## 上挑细查

表中数值为有向三角形面积与绑定时面积的最小比值。负值表示某个三角形翻折，含透明区域。采样数按同一时刻该网格至少有一个翻折三角形计一次。

| 网格 | [旧上挑](baseline.json) | 旧翻折采样数 | [共用骨架](merged.json) | [最终包](single.json) |
| --- | ---: | ---: | ---: | ---: |
| 右腿 | 0.5953 | 0 | 0.8251 | 0.8251 |
| 左腿 | 0.8276 | 0 | 0.9259 | 0.9259 |
| 外裙 | −1.5476 | 165 | 0.3984 | 0.3984 |
| 后褶 | −0.1908 | 78 | 0.7386 | 0.7386 |
| 腋下 | −0.1340 | 38 | −0.1340 | 0.0478 |

共用骨架沿用斜劈的腿、外裙和后褶绑定。后褶相对旧上挑变化最大，原翻折最重的第 20 拍有不透明顶点移动 33.67 像素。该值衡量同拍新旧稿差异，不能用作相邻帧位移。旧外裙翻折三角形的纹理中心透明度均低于 128/255，未推断它们在成片中可见。

最终包将 `Skeleton2D/Underarm_Skin` 的纵向权重过渡区间从 520–572 改为 515–577，仅上挑零起第 12–39 拍显示。待机和斜劈全程隐藏。此处旧稿最严重的翻折位于第 38 拍。

## 复验方法

使用本地 Godot 4.5.1 分进程挂载两个 PCK。读取实际骨骼世界变换、逆绑定、顶点、纹理 UV、权重和三角形。按 `v004/godot/build/integrity.gd` 的方式计算蒙皮有向面积。每次读取 17,920 个三角形，核对每个顶点最多四个影响骨和权重和。共 20,106,240 次三角形检查。上挑 60 fps 计 289 点，待机 24 fps 计 385 点，主斜劈 96 fps 计 373 点，三组其他起手各 25 点。此项仅验证骨骼与网格，不评估贴图遮挡、游戏控制器切入时机或实机显示。

从项目根目录用 PowerShell 7 执行以下命令。每次生成独立缓存和报告，不覆盖既有记录。

复现以下对照需要本地的首轮候选包或采样缓存。最终包的量点与结果已随报告入库。

```powershell
$m = 'shots/attack_3/v004/runtime/v002/meshcheck'
$old = 'shots/attack_3/v004/runtime/v001/.local/pack/Astra.pck'
$new = 'shots/attack_3/v004/runtime/v002/.local/pack/Astra.pck'
$python = '.venv/Scripts/python.exe'
$id = [guid]::NewGuid().ToString('N')
& "$m/run.ps1" -Name "a$id" -Pack $old -Original
& "$m/run.ps1" -Name "b$id" -Pack $new
& "$m/run.ps1" -Name "c$id" -Pack $old -Slash
& "$m/run.ps1" -Name "d$id" -Pack $new -Slash
$out = "$m/.cache/b$id"
& $python -B "$m/analyze.py" "a$id" "$out/baseline.json"
& $python -B "$m/analyze.py" "b$id" "$out/single.json" --baseline "a$id" --require-positive
& $python -B "$m/analyze.py" "d$id" "$out/slash.json" --baseline "c$id" --require-positive
& $python -B "$m/joins.py" "a$id" "b$id" "c$id" "d$id" --out "$out/joins.json"
```
