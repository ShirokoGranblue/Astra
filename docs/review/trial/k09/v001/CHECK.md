# 单手斜劈 · K09 v005 向对侧砍落

[三帧验收页](index.html) · [全身](compare.png) · [右手](grip.png) · [背侧扣柄](close.png) · [面容](face.png) · [转刃](swords.png) · [运动方向](direction.png) · [脚点](feet.png)

用户先用 K04 v011、K07 v009。K09 v005 画布 v002 为待验收原画。[选帧表](../../../../../shots/attack_3/v001/pick/attack_3_v001_key_selection.csv)直接引用版本文件，保留旧 K04.png 与历史检查对应。K09 尚未批准入正式帧位。仅制作静稿，未使用 Flow。

[2048×1536 透明原画](../../../../../shots/attack_3/v001/keys/candidates/K09/v005/canvas/v002/astra_attack_3_K09_v005_2048x1536.png) · [1024×768 导出](../../../../../shots/attack_3/v001/keys/candidates/K09/v005/canvas/v002/astra_attack_3_K09_v005_1024x768.png) · [同倍率小图](test.png) · [黑底](black.png) · [白底](white.png)

## 右手和画风

右手正握，虎口靠剑格，拇指扣在剑柄背面，被柄和食指遮住。近侧只看到露指手套的手背和四指。小指靠尾帽，保留短链、蓝星和晶坠。左手随转身收在躯干后。K04 仍按选稿，握向歧义留待衔接时复查。

K09 的头部随转体前倾，保留分开的两角、发卷、玫瑰和耳坠。沿用前两帧的头部尺度，主发顶至下巴投影约 67 px。7.44 头身是站立母稿的比例，屈膝后可见高度会下降。发卷和远角之间留约 8.9 px。手背中部取样以 1024 坐标 (555,462) 为中心，在 2048 原画中取 20×8 像素，校色前 RGB 中位数 (105,96,115)，校色后为 (92,85,106)，对应 K07 的 (551,355) 样本。

## 同一画布实测

以下均为 1024×768 实测。剑长从剑格蓝石中心量至剑尖，剑线仰角拟合刃身中线，护手宽度为金边沿法线的投影。绕轴内转约 50° 是美术目标，单幅二维图只能检查其可见特征。

| 帧号 | 剑尖 | 剑线 | 剑长 px | 中段宽 px | 护手宽 px |
|---|---|---:|---:|---:|---:|
| K04 v011 | (52.5,115.5) | 左上 29.5° | 274.21 | 10.16 | 40.92 |
| K07 v009 | (824.5,199.5) | 右上 30.2° | 274.09 | 10.15 | 40.31 |
| K09 v005 | (830.5,330.5) | 右上 25.8° | 273.45 | 9.45 | 33.22 |

从 K07 到 K09，剑尖下移 131 px，蓝石下移约 111 px。护手收窄约 18%，蓝石向下侧偏出约 6.6 px，刃面延续前一帧的朝向。按[标注范围](../../v006/target.csv)在蓝石至剑尖线段上均匀采样 101 点，全部落在范围内。与[构图](../../v008/layout-points.csv)相比，剑尖靠左 3.8 px、低 7.0 px。保留自然握腕与剑长。

K09 用 K07 靴底对位，右前掌 (380,673.5)、左前掌 (515,669.5)、左后跟 (485,666.5)。两种画布均与 K07 落点相同。两档 K09 均为 sRGB RGBA 单一主体。按 Alpha ≥128 取轮廓，外扩 3 px 后残余 Alpha 峰值分别为 7 和 5。缩小预览、深浅底和透明边缘均已复查。尚未验证中间帧转腕和连续播放。

## 内置 ImageGen 原图与提示词

| 稿次 | 局部用途 | 提示词 |
|---|---|---|
| [v001](../../../../../shots/attack_3/v001/keys/candidates/K09/v001/astra_attack_3_K09_v001_imagegen.png) | 全身与剑线 | [原文](../../../../../shots/attack_3/v001/keys/candidates/K09/v001/astra_attack_3_K09_v001_imagegen-prompt.txt) |
| [v002](../../../../../shots/attack_3/v001/keys/candidates/K09/v002/astra_attack_3_K09_v002_imagegen.png) | 补回远角，分离发卷，清除腰后多余指形 | [原文](../../../../../shots/attack_3/v001/keys/candidates/K09/v002/astra_attack_3_K09_v002_imagegen-prompt.txt) |
| [v003](../../../../../shots/attack_3/v001/keys/candidates/K09/v003/astra_attack_3_K09_v003_imagegen.png) | 握剑与尾坠局部研究 | [原文](../../../../../shots/attack_3/v001/keys/candidates/K09/v003/astra_attack_3_K09_v003_imagegen-prompt.txt) |
| [v004](../../../../../shots/attack_3/v001/keys/candidates/K09/v004/astra_attack_3_K09_v004_imagegen.png) | 拇指扣到近侧，方向错误，撤下 | [原文](../../../../../shots/attack_3/v001/keys/candidates/K09/v004/astra_attack_3_K09_v004_imagegen-prompt.txt) |
| [v005](../../../../../shots/attack_3/v001/keys/candidates/K09/v005/astra_attack_3_K09_v005_imagegen.png) | 背侧扣柄，手套改用简洁平涂 | [原文](../../../../../shots/attack_3/v001/keys/candidates/K09/v005/astra_attack_3_K09_v005_imagegen-prompt.txt) |

[构图参考](../../../../../shots/attack_3/v001/keys/candidates/K09/reference/K09-stance.png)沿用 v008 侧身姿势，左臂按用户要求收回。[本地对位与校色](../../../../../shots/attack_3/v001/paint/K09/v003/register.mjs)沿用 FFmpeg 处理流程，分别输出两个尺寸。所有生成原图和前版均保留。[坐标表](points.csv) · [文件散列](images.csv)
