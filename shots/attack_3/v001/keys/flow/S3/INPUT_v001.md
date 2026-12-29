# 单手斜劈 S3 随挥 · Flow 输入 v001

已交付两张灰底 PNG 与英文动作词，等待用户提供视频。未提交生成。此记录仅供 S3 交接，未改共享文档、全局选帧、正式位或其他段。

## 版本及检查

按 attack_3 选帧 v011 只读引用 K07 v012 和 K09 v007，均为待审工作端点。K08 v001 已选，仅用于核对中间动作。上传顺序为 v001/ 下的 01、02。压缩包只含这两张 PNG 和 prompt-en.txt，已解包比对三份散列。

- 起点与 S2 v002 的 K07 尾帧逐字节相同。两图按各自 2048 × 1536 母稿重新计算后和上传图逐像素相同。K09 首次导出的未标记副本单独留在 history/，补齐 sRGB 后像素未变。
- 1920 × 1080，RGB8 sRGB，P=(870,945)。中间 1440 × 1080 保留完整 4∶3，左右各 240 px 均为 RGB(128,128,128)。按相对灰底最大通道差大于 23 估读，两端右前掌 (774.5,947.5)、左前掌 (963.5,942.5)、左跟 (923,938.5)，差均为 0 px。
- 按相对灰底最大通道差大于 8 估读，两端剑尖约 (1400,280) 至 (1426,507)。随挥向下略右，尖端始终高于护手，刃轴相对水平向右上约 30°、26°、20°。只在尾帧停稳。
- 收片后核对原始规格和时间戳，再看 K08 姿势、发束与翼膜遮挡、剑根下沿、尾帽偏轴及膝前晶坠。保留原片，合段不重复 K07、K09。动态衔接尚未验收。

## FFmpeg 导出滤镜

[0:v]format=gbrap16le,premultiply=inplace=1,scale=1440:1080:flags=area,unpremultiply=inplace=1,format=rgba[fg];color=c=0x808080:s=1920x1080,format=rgb24[bg];[bg][fg]overlay=240:0:format=rgb:alpha=straight,format=rgb24,setsar=1,setparams=range=full:color_primaries=bt709:color_trc=iec61966-2-1:colorspace=gbr

## SHA-256（从项目根目录解析）

    ae09fa16e7c37ba26ebe07668949e69e8f7b036bb7535525e955207e3a707ba3  shots/attack_3/v001/pick/attack_3_v011_key_selection.csv
    8409f491ab334eea35047424c41a9f6b29a0aeb1a673452b3e22fbb1aa4e0834  shots/attack_3/v001/keys/candidates/K07/v012/canvas/v001/astra_attack_3_K07_v012_2048x1536.png
    109741bd43c8144a8d4350417b67cbc07d06d4fc00c4fb5a5feaf9c60cfe3d15  shots/attack_3/v001/keys/candidates/K08/v001/canvas/v001/astra_attack_3_K08_v001_2048x1536.png
    a92a9cbcba6795e90ceee1b1b5c41abe8a7e94ae326404200123ed144ef27c3c  shots/attack_3/v001/keys/candidates/K09/v007/canvas/v001/astra_attack_3_K09_v007_2048x1536.png
    ccca62a7a3c5872c722f688f57b4a3500613d450db368825407d0da6319296e9  shots/attack_3/v001/keys/flow/S2/v002/S2_02_end_K07_v012.png
    ccca62a7a3c5872c722f688f57b4a3500613d450db368825407d0da6319296e9  shots/attack_3/v001/keys/flow/S3/v001/S3_01_start_K07_v012.png
    2fd1f6fea8c26eb0c38feae9170b87494154c10848d03d53fd4f03a5a73af61d  shots/attack_3/v001/keys/flow/S3/v001/S3_02_end_K09_v007.png
    18a62f250a9c4af1afe6a1a63c1518bf6eb71b46e8fcec725df682711e042867  shots/attack_3/v001/keys/flow/S3/v001/prompt-en.txt
    366c33e4f58f4b903c45688acf0e12c4fbcfb829c0abaecb03b116809224f297  shots/attack_3/v001/keys/flow/S3/Astra_S3_K07-K09_v001.zip
