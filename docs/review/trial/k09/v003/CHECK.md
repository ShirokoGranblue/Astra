# 单手斜劈 · K07 v012 右拳内旋

[同倍率握剑对照](close.png) · [三帧全身](compare.png) · [交互验收](index.html) · [旧版记录](../v002/CHECK.md)

只调整第二帧的右手。以 K07 v011 为底，按 K09 v007 的握法将指节绕向柄底，拇指继续扣在背侧。手背朝镜头，食指靠近护手，小指靠近尾帽。两帧剑线角度不同，指腹露出量以视觉接近为准。K04 v011 和 K09 v007 沿用原文件。

## 透明原画

[2048 × 1536](../../../../../shots/attack_3/v001/keys/candidates/K07/v012/canvas/v001/astra_attack_3_K07_v012_2048x1536.png) · [1024 × 768](../../../../../shots/attack_3/v001/keys/candidates/K07/v012/canvas/v001/astra_attack_3_K07_v012_1024x768.png) · [选帧表](../../../../../shots/attack_3/v001/pick/attack_3_v003_key_selection.csv) · [原稿 v011](../../../../../shots/attack_3/v001/keys/candidates/K07/v011/canvas/v001/astra_attack_3_K07_v011_2048x1536.png)

## 局部检查

- 1024 画布只有 570 个像素发生变化，位于 (536,343) 起的 34 × 27 px 范围内。2048 版有 2189 个像素变化，位于 (1072,686) 起的 67 × 54 px 范围内。两版的 Alpha 通道分别与 v011 逐像素相同。
- K07 手套中部 RGB 中位数 (92,85,106)，与上版保持一致。K09 同部位为 (92,86,102)。两档原稿的袖口与缠柄金线采样均未发生变化。
- 在 960 × 720 的同倍率局部图上，指腹亮肤色像素计数从 12122 降到 3328，K09 为 3370。此项只用于比较露指量，不能据此反推手腕转角。取样区 x = 412～663、y = 325～521，Alpha ≥ 128，R ≥ 205，R−G ≥ 24，2 ≤ G−B ≤ 18，R−G ≥ 2.4 × (G−B)。护手端和柄尾端的金线对照区均无命中。
- K07 的剑线仍为右上 30.2°，蓝石到剑尖 274.09 px，剑尖 (824.5,199.5)。右前掌 (380,673.5)、左前掌 (515,669.5) 与 K09 一致。位置按 1024 画布计。
- K04 保留此前选稿的握向。K09 沿用上一轮下沉后的剑线，向右上 19.8°。仅做静稿对比，未做动画或使用 Flow。下一步等待验收。

[三帧握向](grip.png) · [剑身](swords.png) · [脚点](feet.png) · [小图](test.png) · [暗底](black.png) · [亮底](white.png) · [实测](points.csv) · [文件与校验值](images.csv)

## 来源

内置 ImageGen 生成一张局部。用原画的指腹轮廓配合新手套的指节，保留原稿袖口、武器和翼膜。脚本仅配准手部并匹配局部色调，不缩放人物。只登记候选，不覆盖正式帧位。

[编辑目标 K07](../../../../../shots/attack_3/v001/paint/K07/v012/K07-v011-grip.png) · [参考 K09](../../../../../shots/attack_3/v001/paint/K07/v012/K09-v007-grip.png) · [生成局部](../../../../../shots/attack_3/v001/keys/candidates/K07/v012/astra_attack_3_K07_v012_imagegen.png) · [提示词](../../../../../shots/attack_3/v001/keys/candidates/K07/v012/astra_attack_3_K07_v012_imagegen-prompt.txt) · [配准脚本](../../../../../shots/attack_3/v001/paint/K07/v012/register.mjs)
