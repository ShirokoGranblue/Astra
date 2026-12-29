# 单手斜劈 S4 · K09 → K13 起身回待机 · Flow 输入 v001

2026-12-29 已准备好两张上传图与英文提示词，等待用户提供原片。只在 S4 目录留档，未提交生成，未改共享选帧、正式位、日志或其他段。

[下载三件套](Astra_S4_K09-K13_v001.zip) · [01 首帧](v001/S4_01_start_K09_v007.png) · [02 尾帧](v001/S4_02_end_K13_A_v004.png) · [英文提示词](v001/prompt-en.txt)

## 输入顺序与版本

建议用 Flow 首尾帧模式，横屏 16∶9，首轮 3 秒、1 条。按 01 → 02 放入图片，粘贴整份提示词。时长仅用于采集过渡姿势，保留原拍表。

- K09 v007 沿用 [S3 末帧](../S3/v001/S3_02_end_K09_v007.png)，仍为待审。K13 取待机 A v004，沿用 [S1 首帧](../S1/v001/S1_01_start_K00_A_v004.png)。两处共享输入均已比对，文件字节相同。若 S3 换稿，需复查接缝。
- 依据[选帧 v011](../../../pick/attack_3_v011_key_selection.csv)和 [S4 v002 试播](../../../review/s04_pose_v002/contact.png)，K10～K12 v002 只作动作参考，仍待审。K09～K13 分别停 1、1、1、2、2 拍。合段时 K09 只算一次。
- 采用[决策中的 S4 例外](../../../../../../docs/DECISIONS.md)。起身转肩从 K10 开始，持剑臂自然伸展，拳心随肩回到大腿外侧，中途不屈肘提腕。剑尖从右上经过右下，在双腿前方低位转向左下，末段略抬，剑穗最后停稳。

## 复核与待查

- 两张均为 1920 × 1080 RGB8 PNG，P=(870,945)。左右各 240 px 的背景逐像素为 RGB(128,128,128)。按 [S3 记录](../S3/INPUT_v001.md)的 FFmpeg 滤镜从两张 2048 母稿独立复算，与上传图解码结果逐像素一致。压缩包内三份文件均已读回核对。
- [1024 透明稿量点](../../../../../../docs/review/trial/s4/v002/points.csv)中，K09 → K13 右前掌从 (380,673.5) 到 (380.5,673.5)，左前掌从 (515,669.5) 到 (515,670.5)。已目视检查两端构图，剑尖、翼尖、靴底完整。
- 收片后先核对原片规格、时间戳和全部拆帧。重点慢看 K11 → K12，候选剑尖横移约 477 px，两端距地面基准仅约 10 px。提示词中建议用自然透视保持离地，实际路径待查。复核右手握指、护手和蓝石同步转动，再看 K12 → K13 发顶、肩甲和柄尾晶坠归位。动态接缝尚未验收。

## SHA-256（路径相对项目根目录）

    ae09fa16e7c37ba26ebe07668949e69e8f7b036bb7535525e955207e3a707ba3  shots/attack_3/v001/pick/attack_3_v011_key_selection.csv
    a92a9cbcba6795e90ceee1b1b5c41abe8a7e94ae326404200123ed144ef27c3c  shots/attack_3/v001/keys/candidates/K09/v007/canvas/v001/astra_attack_3_K09_v007_2048x1536.png
    40a221b29030f0790beada500350f7943fead6294a1d54e8267ca97f8849a2e9  shots/attack_3/v001/keys/candidates/K10/v002/canvas/v001/astra_attack_3_K10_v002_2048x1536.png
    3c5c5c2d1851b27d6a297d01f6cb0ac3c37a4a5e000c9f8f714a9186023931ee  shots/attack_3/v001/keys/candidates/K11/v002/canvas/v001/astra_attack_3_K11_v002_2048x1536.png
    f81d1dd83a0424e2eaadc59dc290b24479f8a3c8bd112f1a1058b78879e91133  shots/attack_3/v001/keys/candidates/K12/v002/canvas/v001/astra_attack_3_K12_v002_2048x1536.png
    a309f48892902f5d94a8b0b2288623b36756dc054c6e31a140475b5d28c43267  refs/masters/A/v004/canvas/v001/astra_idle_A_v004_2048x1536.png
    2fd1f6fea8c26eb0c38feae9170b87494154c10848d03d53fd4f03a5a73af61d  shots/attack_3/v001/keys/flow/S3/v001/S3_02_end_K09_v007.png
    f4a41648b3fa3ba1616d38673f2900a0196f394f542d80d71a178444f2c7ae5c  shots/attack_3/v001/keys/flow/S1/v001/S1_01_start_K00_A_v004.png
    2fd1f6fea8c26eb0c38feae9170b87494154c10848d03d53fd4f03a5a73af61d  shots/attack_3/v001/keys/flow/S4/v001/S4_01_start_K09_v007.png
    f4a41648b3fa3ba1616d38673f2900a0196f394f542d80d71a178444f2c7ae5c  shots/attack_3/v001/keys/flow/S4/v001/S4_02_end_K13_A_v004.png
    21c6ad81a52f458c32233d9e05bed7208caecf03caf21bd6222050b4a297f7e0  shots/attack_3/v001/keys/flow/S4/v001/prompt-en.txt
    19ff43783a0e2a8ae4caf7afbc41fa5248ba2c8adf14fac18733d7e4364aa2ee  shots/attack_3/v001/keys/flow/S4/Astra_S4_K09-K13_v001.zip
