# 单手斜劈 · K07 v011 与 K09 v007

[三帧验收页](index.html) · [手部前后](close.png) · [全身](compare.png) · [三帧握向](grip.png) · [剑尖轨迹](direction.png) · [对齐剑身](swords.png) · [面容](face.png) · [脚底](feet.png)

本轮为静态候选。K04 v011 沿用，K07 v011、K09 v007 待验收。[选帧表](../../../../../shots/attack_3/v001/pick/attack_3_v002_key_selection.csv)直接指向版本文件。未改写母稿、原始图片或正式帧位，未做插帧或视频，未使用 Flow。

## 先看手，再看剑

- **K09 v006 → v007**　按红箭头让右拳绕剑柄轻轻向下转，手背朝向镜头，四个指腹从柄下缘露出，拇指扣在背侧。保留 v006 的剑线和吊坠。1024 画布只有 (535,447) 起的 40 × 34 px 区域内有变化，共 899 个像素。剑尖、蓝石、尾帽、吊坠与这一区域外的像素逐点一致。
- **K07 v009 → v011**　原图拇指盖在缠柄上。仅在虎口与金线交界处替换露出的拇指和补齐缠线。1024 画布的差异限于 (560,342) 起的 15 × 15 px，共 126 个像素。两档画布的透明度通道均与 v009 完全一致。手背中央取样中位数 RGB 为 (92,85,106)，K09 为 (92,86,102)。
- **K09 v005 → v007**　以握拳处为支点，剑格蓝石向下约 4.2 px，剑尖向右 11 px、向下 31 px。以本次下沉标注为准，旧构图红圈只作历史参考。画面上的剑线仰角与绕剑轴转刃分开判断。内转约 50° 为造型目标，单幅二维原画无法精测转角或验证动态惯性。

## 固定镜头实测

坐标和投影长度使用 1024 × 768 画布，原点在左上。剑长从蓝石中心量到剑尖，仰角拟合刃身中线。护手宽度为金边沿刃身法线方向的投影。

| 版本 | 剑尖坐标 | 剑线朝向 | 剑长 px | 中段宽 px | 护手宽 px |
|---|---|---|---:|---:|---:|
| K04 v011 | (52.5,115.5) | 左上 29.5° | 274.21 | 10.16 | 40.92 |
| K07 v011 | (824.5,199.5) | 右上 30.2° | 274.09 | 10.15 | 40.31 |
| K09 v005（原稿） | (830.5,330.5) | 右上 25.8° | 273.45 | 9.45 | 33.22 |
| K09 v007 | (841.5,361.5) | 右上 19.8° | 273.84 | 9.27 | 32.75 |

K07 与 K09 右前掌 (380,673.5)、左前掌 (515,669.5)、靴跟 (485,666.5) 一致。地面参考线 y = 672。两张新稿均未调整头部、发卷、双角或身材。7.44 头身沿用站立母稿的设定，屈膝帧不按外接框整体缩放。

[黑底](black.png) · [白底](white.png) · [小尺寸](test.png) · [两档测量](points.csv) · [文件与 SHA-256](images.csv)

两档 K07、K09 在 Alpha ≥ 128 时均为一个连通主体，主体外扩 3 px 后无 Alpha ≥ 8 的孤立像素。K04 维持旧稿，1024 档边缘外有 2 个低透明度像素，握向仍有歧义。K09 指腹露得较少，缩小时优先判断握拳剪影，放大后再检查指节。

## 版本文件与来源

| 帧号 | 原画 | 小图 | 本轮用途 |
|---|---|---|---|
| K04 v011 | [2048](../../../../../shots/attack_3/v001/keys/candidates/K04/v011/canvas/v001/astra_attack_3_K04_v011_2048x1536.png) | [1024](../../../../../shots/attack_3/v001/keys/candidates/K04/v011/canvas/v001/astra_attack_3_K04_v011_1024x768.png) | 沿用 |
| K07 v011 | [2048](../../../../../shots/attack_3/v001/keys/candidates/K07/v011/canvas/v001/astra_attack_3_K07_v011_2048x1536.png) | [1024](../../../../../shots/attack_3/v001/keys/candidates/K07/v011/canvas/v001/astra_attack_3_K07_v011_1024x768.png) | 拇指背扣 |
| K09 v006 | [2048](../../../../../shots/attack_3/v001/keys/candidates/K09/v006/canvas/v001/astra_attack_3_K09_v006_2048x1536.png) | [1024](../../../../../shots/attack_3/v001/keys/candidates/K09/v006/canvas/v001/astra_attack_3_K09_v006_1024x768.png) | 下沉后、转拳前的对照 |
| K09 v007 | [2048](../../../../../shots/attack_3/v001/keys/candidates/K09/v007/canvas/v001/astra_attack_3_K09_v007_2048x1536.png) | [1024](../../../../../shots/attack_3/v001/keys/candidates/K09/v007/canvas/v001/astra_attack_3_K09_v007_1024x768.png) | 转拳候选 |

本轮使用内置 ImageGen 生成三个局部。保留全部原图，并用 [Node 与 FFmpeg 配准脚本](../../../../../shots/attack_3/v001/paint/K09/v004/register.mjs)按固定坐标合成。K07 使用 v009 原画作底，K09 使用 v005 画布 v002 作底，沿用 [v001 的直刃](../../../../../shots/attack_3/v001/keys/candidates/K09/v001/astra_attack_3_K09_v001_imagegen.png)。v007 将新手套与 v006 的指腹对齐，确保指尖在小图中仍可辨。脚本校验来源哈希，输出已存在且不同则停止。

- K07 v011　[生成局部](../../../../../shots/attack_3/v001/keys/candidates/K07/v011/astra_attack_3_K07_v011_imagegen.png) · [参考图与提示词](../../../../../shots/attack_3/v001/keys/candidates/K07/v011/astra_attack_3_K07_v011_imagegen-prompt.txt)
- K09 v006　[生成局部](../../../../../shots/attack_3/v001/keys/candidates/K09/v006/astra_attack_3_K09_v006_imagegen.png) · [参考图与提示词](../../../../../shots/attack_3/v001/keys/candidates/K09/v006/astra_attack_3_K09_v006_imagegen-prompt.txt)
- K09 v007　[生成局部](../../../../../shots/attack_3/v001/keys/candidates/K09/v007/astra_attack_3_K09_v007_imagegen.png) · [参考图与提示词](../../../../../shots/attack_3/v001/keys/candidates/K09/v007/astra_attack_3_K09_v007_imagegen-prompt.txt)
- [上一轮画布与记录](../v001/CHECK.md)
