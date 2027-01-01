# Astra 0.1.7 单手斜劈资源包

[build.py](build.py) 读取 [Astra 0.1.6](../../../../../cast_1/v001/runtime/s02_v011/dist/Astra-v0.1.6.zip) 以及 本地斜劈 v004 角色工程。沿用 0.1.6 的 417 项资源和路径。新增 `res://mods/Astra/attack_3/Astra.tscn`、61 份角色分层纹理。待机、上挑、施法、受击、死亡和原始斜劈序列均保留。

上挑已有的同名纹理与 v004 导入后的贴图在部分可见像素上存在色差。构建脚本将 v004 导入贴图中的无损 WebP 字节直接放进 Godot PortableCompressedTexture2D 资源，仅替换角色场景的资源路径，不重新编码。骨骼、轨道、蒙皮和脚点保持原场景数据。项目缓存、动作评审页、录像、测试脚本和引擎不会进入资源包。

## 构建与复验

在当前目录执行，使用 Python 3.10 以上版本、PowerShell 7 和项目内的 Godot 4.5.1 .NET。需要斜劈工程已导入的 `.godot/imported/*.ctex`。可在独立副本导入并用 `--rig` 指向副本根目录。`--base` 接受 0.1.6 的 ZIP 或 PCK。已有目标文件时使用 `--verify` 检查，或用 `--output` 另存到新位置。

```powershell
python -B -X utf8 build.py
python -B -X utf8 build.py --verify
./render.ps1
```

输出位于 `../.local/pack/Astra.pck`。[冷加载检查](merge.gd)逐项核对资源，重载全部动作，检查斜劈 96 根骨骼、各 489 条轨道、四种起手和 034 至末端键的胸甲局部肩点。[渲染检查](check_render.gd)在独立项目中挂载 PCK。首次不添加额外材质，逐像素对比 93 张评审图。第二次按运行时对空材质图层添加原有采样着色器，检查四种起手各七拍，确认进入主体后的五个共用姿势像素相同。实际 C# 播放时序由外层运行时验证。

| 项目 | 结果 |
| --- | --- |
| 0.1.6 PCK 摘要 | `ef94318bbaf3b7a3affcf4a7f748548fed6d18f7ce0c7a9f191f23e9df76caba` |
| v004 角色场景摘要 | `844e34131adfd2ffbd3e3e8f8fe113972f2a73628ebb8db7e480a9c626489df2` |
| 0.1.7 PCK 摘要 | `3470a3fad726ed320f2820906eaf4cc689c66d914e96de78679c0a36d44fd83f` |
| 资源数和总字节 | 479 项，74,263,056 字节 |
| 冷加载 | 479 项全量核对通过 |
| Vulkan 渲染 | 93 / 93 张评审图 RGBA 一致。附加运行时着色器后 28 / 28 张有效，四种切入的共用姿势一致 |
