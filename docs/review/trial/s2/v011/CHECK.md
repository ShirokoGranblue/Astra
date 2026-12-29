# Astra · S2 起手修订 v009
[审片页](index.html) · [首帧对照](../../../../../shots/attack_3/v001/review/s02_body_v008/first.png) · [接缝连播](../../../../../shots/attack_3/v001/review/s02_body_v008/seam.mp4) · [S1 接 S2](../../../../../shots/attack_3/v001/review/s02_body_v008/join.mp4) · [原速](../../../../../shots/attack_3/v001/review/s02_body_v008/original.mp4) · [新旧同屏](../../../../../shots/attack_3/v001/review/s02_body_v008/previous.mp4)

首帧对照图左侧是 0000，右侧是 0001。接缝连播视频左侧是 v007，右侧是 v009。每轮 24 帧，从 S1 的 0064 经 0071 到 S2 的 0016，重复六轮。S2 的 0000 和 S1 末帧相同，跨段播放只显示一次。审片页可分别定位 0000、0001、0002。

## 为什么起手会跳
原版从 0001 开始更换了部分服饰的轮廓和饰件，尤其是双膝、流苏和左侧裙边。新版沿用上一段末帧的形状和配色，让各处分开跟随身体转动。重新对齐手套阴影、护手、袖口和肩甲边缘，并修补发梢旁的缝隙。

## 复核记录
- [首段帧差](seam.csv) 对比 0000 至 0017 两档尺寸。2048 母稿首对帧的身体窗口内，前后 alpha 均大于 200 且 RGB 三通道绝对差均值大于 30 的像素由 22,344 降至 9,756。两膝窗口分别由 1,116 和 981 降至 108 和 33。该数值也包含动作本身带来的变化，只用作定位线索。
- [来源与校验](selection.csv) 确认原片 72 帧及时间戳，0000 两档均与 S1 v009 的 0071 文件一致。[脚底和武器](checks.csv) · [脚跟](heel.csv) · [翻腕轨迹](timing.csv)。0031 到 0032，剑尖 y 从 65.5 增到 71.5，握点 y 从 417.36 增到 455.75。
- [手下空洞](gap.csv) 在 0024 至 0028 原问题取样区，两档 alpha 小于 128 的像素均为 0。[翅膀](wings.csv) · [发角](horn_gap_canvas.csv) · [肩颈遮挡](occlusion.csv) · [媒体检查](movies.csv)。
- [全身接触表](../../../../../shots/attack_3/v001/review/s02_body_v008/contact.png) · [服饰对照](../../../../../shots/attack_3/v001/review/s02_body_v008/revision.png) · [小尺寸](../../../../../shots/attack_3/v001/review/s02_body_v008/scale.png) · [翻腕](../../../../../shots/attack_3/v001/review/s02_body_v008/grip.png)。离线 Chrome 已核对播放、定位、模式切换和六轮连播。放大时手套边线和金属反光仍有轻微差异，请结合原速判断。
