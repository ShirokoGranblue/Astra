# Astra · 逆势上挑合包

用 Python 3.10 以上和 Godot 4.5.1 构建。仅依赖 Python 标准库。两个输入都是已核验的 Godot 资源包，显式指定路径时无需本地游戏或制作工程。请保留两个同名输入所在的不同目录。

| 输入 | SHA-256 |
| --- | --- |
| Astra 0.1.4 的 Astra.pck | `8bbe60fbea90eed3860130ff1bd6705bd836fddf0cf9e6b76dbb41f32781f2c5` |
| attack_2 v004 b02 的 Astra.pck | `3759e38df868f84026cc48ab65d18661f842b849af63240342ec0b19dc3b4b8b` |

可从本目录运行以下命令。将示例输入路径换成对应的本地文件。默认输出为本目录下的 `out/Astra.pck`，如文件已存在则拒绝覆盖。

```powershell
python -B -X utf8 build.py --godot 'C:\Godot\Godot_console.exe' --base 'C:\Astra\0.1.4\Astra.pck' --attack 'C:\Astra\b02\Astra.pck'
python -B -X utf8 build.py --godot 'C:\Godot\Godot_console.exe' --base 'C:\Astra\0.1.4\Astra.pck' --attack 'C:\Astra\b02\Astra.pck' --verify --output 'out/Astra.pck'
```

原有 326 个资源路径及文件内容全部保留。两个输入均含有 `res://mods/Astra/AstraVisuals.tscn`，新增场景及其 61 张纹理、着色器各自迁入 `res://mods/Astra/uppercut/`，只重写新增场景内的纹理引用。构建会逐项比对 389 份资源，在新的 Godot 进程里加载原角色、受击场景和上挑场景，检查 327 个逐帧拍位、28 个受击图层、96 根骨骼及待机和上挑各 489 轨。

本轮实测包为 62,865,320 字节，SHA-256 为 `1a7860a8af815b30bf90b5cba74b10bc0e5b0cabcb6b04a527d03882b48b098b`。
