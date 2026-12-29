# S2 素材记录

路径以 Astra 根目录为起点，制作目录为 `shots/attack_3/v001/`。便携包的 canvas 与 media 分别对应本次透明组版与审片媒体。

| 用途 | 相对制作目录的路径 | 说明 |
|---|---|---|
| 用户源片 | takes/s02_t04.mp4 | Animating_slow_motion_sword_strike_6fb5594c_1080p.mp4，SHA-256 前缀 1f34501bebb2 |
| 原片拆帧 | raw/s02_t04/ | src_0000.png 至 src_0071.png 与 timestamps.csv |
| 只读参考 | pick/attack_3_v011_key_selection.csv | ae09fa16e7c3。K04 v013 cb0f9c0dc7a3，K07 v012 8409f491ab33 |
| 起点 | paint/S1/v009/canvas/ | S1 0071 母稿 59a511129eef |
| 全身初版 | paint/S2/v002/ | track.py、pose.mjs、actor.mjs、gown.mjs、hair.mjs、rear.mjs、arm.mjs、weapon.mjs、canvas/ |
| 起手精修 | paint/S2/v003/ | arm.mjs、weapon.mjs、render.mjs、check.py、torso/horn_gap.mjs、preview.mjs、detail.mjs、size.mjs |
| 交付候选 | paint/S2/v003/canvas/ | 两档透明 PNG 共 144 张，末帧母稿 c292e5b45e2c |
| 预览 | review/s02_body_v002/ | 全身、翻腕、对照、接缝、半速和接触表 |

审片入口为 `docs/review/trial/s2/v005/index.html`。本版使用 [selection.csv](selection.csv) 追溯原帧与成品散列，文件名中的 v001 是单帧命名，整组版本以目录 v003 为准。
