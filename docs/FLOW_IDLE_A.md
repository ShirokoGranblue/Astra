# Google Flow · 战斗待机 A 单张母稿

v001 / 2026-12-28　[设计规范](CHARACTER_SPEC.md) · [构图规范](IMAGE_SPEC.md) · [指定姿态与候选对照](IDLE_REVIEW.html)

此页为预备稿，本阶段没有登录、上传或调用 Flow。已有的[透明候选](../refs/masters/A/v001/astra_idle_A_v001_imagegen.png)来自内置 ImageGen，使用[独立的实际提示词](../refs/masters/A/v001/imagegen-prompt.txt)。以下两段是为 Flow 的单张静图准备的等价版本，选择一种语言即可。

## 上传顺序与职责

| 序号 | 点击打开原图 | 只从这张取什么 |
|---|---|---|
| 1 | [exec-3e75012e-b4ed-4a30-8e63-ecd7cde74437.png](../refs/pose/v001/exec-3e75012e-b4ed-4a30-8e63-ecd7cde74437.png) | 用户指定的站姿、头朝向、双脚高差、手臂、剑尖方向与尾部路径。不复制近边裁切和短剑柄 |
| 2 | [02-front.png](../refs/cel/v001/02-front.png) | 角色身份、脸、身体比例、左右肩、颜色和赛璐璐笔法的主参考 |
| 3 | [04-sword.png](../refs/cel/v001/04-sword.png) | 只取左边的裸剑。锁定柄长、金纹、蓝石、护手、尾帽与短链。右边的鞘不入画 |
| 4 | [03-side.png](../refs/cel/v001/03-side.png) | 右向侧脸、长耳、白金近肩、发量、胸甲厚度和高跟结构 |
| 5 | [01-back.png](../refs/cel/v001/01-back.png) | 后发卷束、左披风归属、翼根与尾根，避免把完整背纹搬到前方 |

有授权后使用标准提示框的 **Image**，加入上述五张参考，核对缩略图序号后选单张、横向 4∶3、可用的较高分辨率。若界面按素材名引用，请把下文的“图 1～5”替换为对应素材引用。若所选模型仅容三张，优先 1、2、3，并删去引用图 4、5 的句子。无需上传旧攻击稿、旧服装拼图、验收截图或本次待修候选。先核对实际模型、张数和额度，再决定是否生成。[Google 图片帮助](https://support.google.com/flow/answer/16729550) · [模型与功能](https://support.google.com/flow/answer/16352836)

## 中文 · 复制框内全文

```text
只画一张 4:3 横向、单人全身的日式二维赛璐璐战斗待机原画。成年龙骑士 Astra 安静戒备，未开始攻击。图 1 只决定站姿、视线和持剑方向。人物造型、服装、比例、颜色和画法严格按图 2，剑严格按图 3 左边的出鞘长剑。图 4 只补充侧脸、右肩和靴跟结构，图 5 只补充背后发束、翼根、尾根和披风归属。

固定平视、近似正交的游戏镜头。身体略向画面右侧转成三分之四视角，脸再转向右方敌人，两只紫眼可见，眼睑略垂，嘴闭合，神情沉静专注。颈肩放松，腰胯居中，双腿自然分开，膝盖微松。近侧右靴在画左，鞋头偏向观众，远侧左靴在画右，鞋头朝右，前掌落点略高。两靴稳稳着地。自身右臂在画面左侧自然下垂，右手紧贴剑格后方单手握剑，刃向画面左下方约 45 度，剑尖悬空，剑与裙边留出空隙。左手垂在画面右侧，手指自然弯曲，远离剑柄。

保持约 7.45 头身，不计龙角和呆毛。浅银淡紫大卷发束轻柔飘向画左，一根卷曲呆毛，双分节龙角、尖耳、蓝金流苏耳坠。自身右肩只有白色金边星纹肩披。自身左侧太阳穴一朵白紫玫瑰，左肩是唯一的深色银边尖甲、蓝金星石、金链和靛蓝星图半披风。银紫分片胸甲、菱形蓝石、深色束腰、金方扣、白金开襟长裙与靛蓝中幅、短裤腿环、深色露指手套、高跟长靴、膝踝星饰。双翼为浅紫蝠形膜翼，位于手臂之后。一条银白鳞尾从后腰穿出裙后，在画面右侧绕出后向内回钩，尾尖离地。

仅一把笔直的银紫双刃长剑，刃根有细金色星纹，双月牙护手，中央蓝菱石。保留图 3 的长握柄，深靛底交叉金线，握拳后仍有足够的握柄长度。剑格到柄尾金星中心约为剑格到剑尖的三分之一，三点共线。只从柄尾星帽垂下一条短链，末端为一颗蓝星和一枚蓝晶坠。不要剑鞘。

用淡紫与深紫局部色细线、大块平涂、干净硬边紫色暗面和极少量二级暗面，固定柔和上方光。纯中性灰平底，不画地线或投影。双脚中点约在画宽 44%、画高 87.5%，主发顶约在画高 22%。角尖、两翼、尾尖、剑尖和靴底完整，四周留白，前方留空。不要镜像换手、跨步、挥击、额外手指、第二把剑、多视图、文字、装饰边框、渐变厚涂、金属强反光、光效、粒子或残影。
```

## English · copy the entire block

```text
Draw one landscape 4:3 full-body Japanese 2D cel-animation key illustration of Astra, an adult dragon knight standing quietly on guard before any attack. Image 1 controls only the stance, gaze and sword direction. Image 2 is definitive for identity, costume, proportions, color and ink. Use only the unsheathed longsword on the left of image 3 for weapon design. Image 4 clarifies the profile, right shoulder and heels. Image 5 clarifies the hair from behind, wing roots, tail root and cape attachment.

Fixed eye-level, nearly orthographic game camera. Her torso turns slightly toward screen right in three-quarter view. Her face turns a little further toward an enemy on the right. Both violet eyes are visible, lids gently lowered, lips closed, calm and attentive. Relax the shoulders, center the pelvis between the feet and keep both knees soft. Her near right boot on screen left points slightly toward us. Her far left boot on screen right points right and its forefoot sits a little higher in the image. Plant both boots firmly. Her right arm hangs slightly away from the hip on screen left. Her right hand alone grips immediately behind the guard. The blade points about 45 degrees down-left, clear of the skirt, with the tip above the floor. Her left hand hangs freely on screen right, fingers gently curved and away from the grip.

Keep her tall, slim build, about 7.45 heads excluding horns and cowlick. Broad silver-lilac curls drift softly left, with one curled cowlick, two segmented horns, pointed ears and blue-gold tassel earrings. Her RIGHT shoulder has only a white cap with gold trim and a gold starburst. One pale lilac rose at her LEFT temple. Only her LEFT shoulder carries the dark silver-edged spiked pauldron, blue and gold star, gold chains and indigo constellation half cape. Preserve the segmented silver-lilac breastplate, blue diamond, fitted dark waist, gold buckle, split white and gold overskirt with indigo center panel, shorts, thigh straps, fingerless gloves and tall dark heeled boots with stars at knees and ankles. Two lavender bat-like membrane wings behind her arms. One silver scaled tail emerges behind the skirt at the lower back, arcs out on screen right and hooks inward above the floor.

One straight, double-edged silver-lilac sword, fine gold star inlay near the blade root, paired crescent quillons and a central blue diamond. Preserve the long indigo grip with gold cross-lacing from image 3. Leave visible grip behind her fist. The distance from guard to pommel star center is about one third of the distance from guard to blade tip. Keep all three points collinear. A single short chain with a blue star and blue crystal drop hangs vertically from the pommel only. Omit the scabbard.

Fine local lilac and deep violet lines, flat fills, clean hard-edged purple cel shadows with sparse secondary accents and soft light from above. Solid neutral gray background without a ground line or cast shadow. Put the midpoint of the feet near 44% of the width and 87.5% of the height, the hair crown near 22% of the height. Include the entire horns, wings, tail, blade tip and boot soles with clear margins and breathing room on the right. No mirroring, hand swap, stride, swing, extra fingers, second sword, multiple views, text, border, painterly gradients, glossy reflections, glow, particles or afterimages.
```

## 下载后先查三处

1. 右手是否靠剑格，左手是否完全离柄。放大看蓝晶坠接在柄尾，测 GM/GT，避免复制姿态图的短柄。
2. 近肩白金、远肩尖甲、玫瑰与披风同在角色左侧。尾巴和靴子分开，双翼与头部都有余量。
3. 按[画布规范](IMAGE_SPEC.md)量双脚与头身。提示词里的百分比只引导构图。纯灰底交给后续蒙版处理，不能当作透明 PNG。记录下载原件、输入版本和实际费用。
