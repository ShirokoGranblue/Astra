# Astra 0.1.6 施法资源构建

需要 Python 3.10 以上和 Godot 4.5.1。默认读取仓库内的 [Astra 0.1.5](../../../../../attack_2/v001/runtime/s01_v005/dist/Astra-v0.1.5.zip) 和本机 cast_1 v011 的 `AstraTrialDriver.pck`。缺少制作包时，从[本版发布包](../dist/Astra-v0.1.6.zip)提取 `mods/Astra/cast_1/` 下的 28 份资源。两条路径都保留旧包 389 份资源的原路径和字节。

在本目录运行以下命令，按本机位置设置 Godot 路径。输出为 `../.local/pack/Astra.pck`。已有输出时可用 `--verify` 只读复核，或用 `--output` 指定新文件。

```powershell
$godot = 'C:\Godot\Godot_console.exe'
python -B -X utf8 build.py --godot $godot
python -B -X utf8 build.py --godot $godot --verify
```

`--base` 接受 0.1.5 的 ZIP 或 PCK。`--cast` 接受 v011 制作包或 0.1.6 的 ZIP、PCK。脚本用 SHA-256 核验输入，制作包只迁移 27 张纹理与 `Starlight.tscn`，重写场景中的纹理路径，保持骨骼、轨道和贴图不变。独立 Godot 进程逐项核验合包内容，加载待机、斜劈、受击、死亡、上挑和施法，检查施法的 46 根骨骼、107 条轨道、脚底锚点以及定势区间正反方向共 193 次闭眼握拳采样。

| 资源包 | SHA-256 |
| --- | --- |
| 0.1.5 Astra.pck | `1a7860a8af815b30bf90b5cba74b10bc0e5b0cabcb6b04a527d03882b48b098b` |
| v011 AstraTrialDriver.pck | `6c154fa8924044fcda343ae40d845fc61417a49ab78fdbf11bafe2e04b792786` |
| 0.1.6 Astra.pck，417 项，67,222,480 字节 | `ef94318bbaf3b7a3affcf4a7f748548fed6d18f7ce0c7a9f191f23e9df76caba` |
