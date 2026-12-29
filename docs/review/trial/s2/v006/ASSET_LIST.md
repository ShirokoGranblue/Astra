# S2 v004 素材

以 Astra 工程内的 shots/attack_3/v001 为基准。

| 类型 | 路径 | 说明 |
|---|---|---|
| 视频和拆帧 | takes/s02_t04.mp4、raw/s02_t04/ | 沿用原片 6fb5594c，视频散列前缀 1f34501bebb2 |
| 姿态参考 | pick/attack_3_v011_key_selection.csv | 只读，散列前缀 ae09fa16e7c3 |
| 前版 | paint/S2/v003/ | 母稿首帧散列前缀 59a511129eef |
| 本版 | paint/S2/v004/ | wings.mjs、pose.mjs、weapon.mjs、arm.mjs、render.mjs，其他部位沿用 v002 模块 |
| 透明序列 | paint/S2/v004/canvas/ | 0000～0071，母稿尾帧散列前缀 993849bff2a5 |
| 审片媒体 | review/s02_body_v003/ | 原速、半速、旧版对照、原片对照、局部循环、翻腕特写、跨段视频与接触表 |
| 检验 | paint/S2/v004/ | check.py、timing.py、wingtest/verify.mjs、wingtest/clearance.mjs、torso/horn_gap.mjs |

S2 审片页位于 docs/review/trial/s2/v006/index.html。便携包中 canvas 与 media 分别对应透明序列和审片媒体。帧号和散列见 [selection.csv](selection.csv)。
