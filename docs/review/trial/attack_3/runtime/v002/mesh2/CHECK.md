# 上挑收势的衣发回摆

复验包 `6fae615ccbf2607f88cb9efa3efe6f0869e5bc3a089b8ad83f4eb688262a987c`。对照[调整前共用骨架](../mesh/CHECK.md)的 `06288e78` 和 0.1.7 原上挑 `3470a3fa`。结果为 Godot 4.5.1 实际加载 PCK 的骨骼与蒙皮采样。以下是 1024 × 768 画布像素，拍号从 0 开始。

## 改动边界

上挑 0–65 及 72 拍核对全部 96 根骨骼，66–71 拍允许修改 `pack/merge.gd` 中 `DRAPE` 列出的 18 根次级骨骼。合计 6,900 个受保护的整拍骨骼变换。含每拍四等分时为 27,258 个，65 和 72 这两个端点仍需全量相同。与调整前共用骨架对比，受保护的世界变换矩阵、起点和末端全部精确相同。

| 部位 | 检查骨数 | 有改动 | 相对调整前最大位移 | 受保护整拍相对 0.1.7 最大位移 |
| --- | ---: | ---: | ---: | ---: |
| 剑身、剑柄、吊坠 | 3 | 0 | 0 | 0.000205 |
| 手指、手掌、持剑握点与双臂 | 16 | 0 | 0 | 0.000126 |
| 躯干、头脸、肩甲、腿靴、翼尾等 | 54 | 0 | 0 | 0.000122 |
| 头发 | 7 | 2 | 1.808 | 0 |
| 腰飘带、内外裙、后褶、披肩 | 16 | 16 | 4.233 | 0 |

[分组和每拍结果](recovery.json)记录全部 96 根骨骼及豁免名单。上挑起止、斜劈结束和待机循环末端与待机 001 完全重合。待机及四组斜劈的采样变换与调整前一致。上挑旧包改过父级的骨骼仍有原来的舍入及帧间插值差异，受保护采样相对 0.1.7 的最大位移为 0.02104 像素。

## 末拍位移

同一骨骼每步取根部和末端位移的较大值。右两列同时核对前面六步，防止末拍的大步移到更早一拍。

| 量点 | 调整前 71→72 | 调整后 71→72 | 调整前 65→72 最大单步 | 调整后 65→72 最大单步 |
| --- | ---: | ---: | ---: | ---: |
| 中段发束 | 3.202 | 1.531 | 3.202 | 2.145 |
| 发梢 | 3.896 | 2.093 | 3.896 | 2.511 |
| 腰飘带 | 4.782 | 0.763 | 4.782 | 2.406 |
| 披肩末端 | 2.560 | 1.400 | 2.560 | 1.400 |
| 右裙摆 | 2.236 | 0.634 | 2.236 | 2.058 |
| 左裙摆 | 1.517 | 0.367 | 1.517 | 0.967 |
| 内衬下摆 | 1.700 | 0.430 | 1.700 | 1.245 |
| 内衬根部 | 0.364 | 0.396 | 0.364 | 0.396 |

18 个量点中 17 个的末拍位移和收势最大步幅均减小。内衬根部末拍多约 0.033 像素。发梢最大单步移至 69→70，腰飘带移至 68→69。

[上挑与待机](upper_idle.json)及[斜劈](slash.json)共 1,122 个采样。11 张网格的 17,920 个三角形均保持正向。贴图遮挡和实际播放观感由渲染评审另查。

## 复验

从项目根使用 PowerShell 7。依赖本地保留的原包和两个候选包。

复现以下对照需要本地的首轮候选包或采样缓存。最终包的量点与结果已随报告入库。

```powershell
$w = 'shots/attack_3/v004/runtime/v002'
$m = "$w/meshcheck"
$python = '.venv/Scripts/python.exe'
$id = [guid]::NewGuid().ToString('N')
& "$m/run.ps1" -Name "a$id" -Pack "$w/../v001/.local/pack/Astra.pck" -Original
& "$m/run.ps1" -Name "b$id" -Pack "$w/.local/rc1/Astra.pck"
& "$m/run.ps1" -Name "c$id" -Pack "$w/.local/pack/Astra.pck"
& "$m/run.ps1" -Name "d$id" -Pack "$w/.local/rc1/Astra.pck" -Slash
& "$m/run.ps1" -Name "e$id" -Pack "$w/.local/pack/Astra.pck" -Slash
$out = "$m/.cache/c$id"
$allow = 'HairWave HairTips Lining LiningHem LiningSide SkirtR SkirtL FoldR FoldL HemR HemL ReverseHem ReturnL BeltSilk MantleRoot MantleFold MantleHem TuckL'.Split(' ')
& $python -B "$m/recovery.py" "a$id" "b$id" "c$id" "d$id" "e$id" --allow $allow --out "$out/recovery.json"
& $python -B "$m/analyze.py" "c$id" "$out/upper_idle.json" --baseline "b$id" --require-positive
& $python -B "$m/analyze.py" "e$id" "$out/slash.json" --baseline "d$id" --require-positive
```
