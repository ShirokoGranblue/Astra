# K04 v013 · 掌心向上握剑

[同倍率对照](compare.png) · [全身预览](full.png) · [2048 × 1536 透明稿](../../../../../shots/attack_3/v001/keys/candidates/K04/v013/canvas/v001/astra_attack_3_K04_v013_2048x1536.png) · [1024 × 768 透明稿](../../../../../shots/attack_3/v001/keys/candidates/K04/v013/canvas/v001/astra_attack_3_K04_v013_1024x768.png) · [文件校验](images.csv)

以 K04 v011 的[右手局部](../../../../../shots/attack_3/v001/keys/candidates/K04/reference/v011-right-hand.png)为输入，用内置 ImageGen 精修持剑右手。掌心向上，手从下方托住柄，四指从近侧向上弯扣，食指靠护手，小指靠尾帽。拇指在护手端背侧，受柄遮挡。去除小指下方孤立肤色，保留露指手套、原袖口、细色线和低反差明暗。

[原始输出](../../../../../shots/attack_3/v001/keys/candidates/K04/v013/astra_attack_3_K04_v013_imagegen.png)是局部。按[配准脚本](../../../../../shots/attack_3/v001/paint/K04/v013/register.mjs)将修订区分别合回 v011 的两档原画，局部匹配手套与肤色，保留原 Alpha。[生成提示词](../../../../../shots/attack_3/v001/keys/candidates/K04/v013/astra_attack_3_K04_v013_imagegen-prompt.txt)已留存。

| 画布 | 相对 v011 的改动范围（左上为零起点） | RGB 有变化的像素 | Alpha 有变化的像素 |
|---|---|---:|---:|
| 2048 × 1536 | (603,502) 起，64 × 62 | 2444 | 0 |
| 1024 × 768 | (301,251) 起，32 × 31 | 629 | 0 |

两档均为 8 位 sRGB RGBA PNG。手套中部取 1024 画布 x∈[312,320)、y∈[270,275)，2048 版同区坐标乘二。两档修改前后 RGB 中位数均为 (92,84,101)。逐像素对照确认改动范围以外完全一致，包括护手蓝石、剑尖、柄尾晶坠、袖口、发顶和脚点。

仅作静稿候选，待确认掌心方向和指节。已撤回的 v012 未使用。[选帧表 v003](../../../../../shots/attack_3/v001/pick/attack_3_v003_key_selection.csv)仍采用 v011，正式 K04.png 保留 v010。未进入 S2，转腕连续性待动态复核。
