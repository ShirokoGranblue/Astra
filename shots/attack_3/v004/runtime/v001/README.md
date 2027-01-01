# Astra v0.1.7 · 骨骼单手斜劈

[本地安装包](dist/Astra-v0.1.7.zip) · [哈希表](dist/SHA256SUMS.txt) · [实战验收](../../../../../docs/review/trial/attack_3/runtime/v001/CHECK.md) · [骨骼斜劈资源说明](pack/README.md)

以已安装的 v0.1.6 为基线。单手斜劈由 [Slash.cs](src/Slash.cs) 播放 v004 原生场景，与上挑共用透明画布和合成材质，每次只显示当前动作。根节点沿用现有缩放设置。待机、上挑、受击、施法、死亡和出牌逻辑保留。旧斜劈图集在原资源包中保留，正常挥剑走新版骨架。

[AstraDirector](src/AstraDirector.cs) 的 Slash 属性只读现有时间游标。四组起手按呼吸位置选择，直接采样含 6 拍起手的动画。接触拍固定展示 035，普通和快速首次命中分别为 155 和 77.5 ms。后续连击按原版触发排队，缩短前一次收势。斜劈没有额外乘上上挑的 1.15 倍。评审页慢放不影响实机。

## 本机回退

使用本版安装脚本会备份 v0.1.6 到本地 backup 目录，备份不随仓库分发。如需回退，退出游戏，在本目录用 PowerShell 7 执行以下命令。安装脚本会先检查当前版本、目标目录和备份文件。

```powershell
.\install.ps1 -Mode Restore
```

回到原版 v0.1.6 后，可用 `-Mode Check` 核对能否升级，`-Mode Install` 重新安装此版。勿手动把备份或测试驱动复制到 mods 目录。

## 复验

上版保留安装包供 0.1.8 构建时取资源。下列旧版合包复验需要本地美术工程及导入缓存。

```powershell
.\tests\build.ps1
.\src\build.ps1
python -B -X utf8 pack/build.py --verify
```

[合包说明](pack/README.md)列出资源来源和验证方法。重新生成 ZIP 时用 `release.py --out` 指定新目录，检查是否与验收包一致。游戏副本和测试驱动留在本地。
