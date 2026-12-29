# 环境检查报告 · 2026-12-28

**可以做静态设定、量点和本地素材分析。独立 Godot 预览与打包尚未就绪。** 本次仅检查环境，没有安装程序、初始化 Git、运行游戏或改写游戏文件。[版本快照及校验值](../versions.txt) · [技术审查](TECHNICAL_REVIEW.md)

| 检查项 | 结果 | 检查证据与限制 |
|---|---|---|
| PowerShell | 7.7.0 | 本机 Windows，系统 build 26300，使用项目当前路径 |
| FFmpeg | 8.1.1 essentials，可用 | 正面 PNG 解码、缩放、转 RGBA 并输出内存帧散列成功，512×768、1572864 字节。未拆动画 |
| FFprobe | 8.1.1 essentials，可用 | 能识别正面 1024×1536 rgb24、姿态 1254×1254 rgba、候选 1448×1086 rgba |
| Python | CPython 3.13.11 x64，可用 | 默认 python 能运行。沙箱提示无法定位真实路径，py -0p 未列安装。不要依赖 py 或默认 python3 |
| OpenCV | 5.0.0，可用 | 同一 Python 下 NumPy 2.5.3、Pillow 12.0.0。已读取原图、复核副本、量 Alpha 和 15 个取色点 |
| Godot .NET | 未发现独立编辑器与导出模板 | PATH、C 盘可读目录、用户 Godot 模板目录及本机 NuGet 缓存未找到对应工具。游戏随附 GodotSharp.dll 4.5.1 仅作运行和接口证据 |
| .NET SDK | 9.0.205，可用 | 本机 Microsoft.NETCore.App 9.0.6。游戏自带 9.0.7、目标 net9.0。暂不改游戏运行库 |
| Git | 2.54.0.windows.1，可用 | 两库 HEAD 可读，项目根及上级未识别为 Git 工作树。只用目录版本、变更表和散列留档 |
| 本地修图 | 检出 Photoshop 2026，27.8 | 仅核对程序文件。未启动、未测试授权及导出 |
| Flow | 未使用 | 只对照官方公开帮助。未访问用户项目、模型权限或余额，无上传与生成 |

### 可复核路径

- FFmpeg 与 FFprobe 位于 `C:\Program Files\ffmpeg-8.1.1-essentials_build\bin\`。
- CPython 位于 `$env:LOCALAPPDATA\Programs\Python\Python313\python.exe`。另有 MSYS2、Anaconda 的同名程序。执行项目工具时固定这一份解释器。
- .NET SDK 位于 `C:\Program Files\dotnet\sdk\9.0.205`，Git 位于 `C:\Program Files\Git\cmd\git.exe`。
- 游戏位于 `C:\Program Files (x86)\Steam\steamapps\common\Slay the Spire 2`。Steam 的 `appmanifest_2868840.acf` 显示 **public-beta / Build 27301894**。游戏 `release_info.json` 显示 **v0.115.0 / 5b7e59a8**，2026-12-27 最近一次 godot.log 也记录 v0.115.0。这里描述的是本机安装版本。
- 游戏子目录 `data_sts2_windows_x86_64` 中已核实 sts2.dll、GodotSharp.dll、0Harmony.dll、sts2.runtimeconfig.json、sts2.deps.json 和 sts2.xml。依赖文件确认 GodotSharp 与 Godot.SourceGenerators 均为 4.5.1，Harmony 为 2.4.2.0。不要用 sts2.dll 的产品版本 0.1.0 判断游戏补丁号。

### 后续准备

在首次 Godot 预览前，建议从 [Godot 4.5.1 官方归档](https://godotengine.org/download/archive/4.5.1-stable/) 选择 Windows x86_64 **.NET** 编辑器。导出时准备同版本 **.NET Export templates**，预览阶段无需先导出。复查控制台程序的 `--version` 和空白项目导入。正式接入前再核本机分支、模板提交、库版本和隔离档加载。手册提到的 4.8 试验记录不能替代本机验证。

项目根目录下可用以下只读命令复查。当前未找到 Godot 的可执行路径，所以没有写死虚构路径。

```powershell
Get-Command ffmpeg, ffprobe, python, dotnet, git -All | Select-Object Name, Source
ffmpeg -version | Select-Object -First 1
ffprobe -version | Select-Object -First 1
ffprobe -v error -show_entries stream=width,height,pix_fmt -of json refs/cel/v001/02-front.png
& "$env:LOCALAPPDATA\Programs\Python\Python313\python.exe" -X utf8 -c "import sys, cv2, numpy, PIL; print(sys.version, cv2.__version__, numpy.__version__, PIL.__version__)"
dotnet --list-sdks
dotnet --list-runtimes
git --version
Get-Command godot*, *godot*console* -ErrorAction SilentlyContinue
Get-Content -LiteralPath 'C:\Program Files (x86)\Steam\steamapps\common\Slay the Spire 2\release_info.json'
```
