# VEIL FREQUENCY / ヴェイル・フリークエンシー

**3 分钟（180 秒）沉浸式赛博动画音乐影像 · 单文件 HTML · 124 BPM · 无播放器、无字幕歌词**

> 雨落伦敦，城市被折叠在信号里。她站在雨与频率之间。
> 点击雨滴环，电影自动开始，结束之后才出现回环。

- 成片（双击即可播放，离线可用）：[`index.html`](index.html) — 约 6.18 MiB，全部脚本、字体、封面、音轨内嵌
- 分镜预览（24 格剧照 + 时间码）：[`preview.jpg`](preview.jpg)
- 源码与重新打包：[`src/`](src) · [`build.py`](build.py) · [`shell.html`](shell.html)
- 上一版 v1 位于 `E:\biscuit\veil-frequency-mv`，完全未改动；这是独立的新项目、新入口、新画面

---

## 1. 打开与操作

1. 用 **Chrome / Edge 桌面版**（支持 WebGL2 + Web Audio 的现代浏览器）双击打开 `index.html`。
2. 开场是电影海报 / 雨滴环。**点击雨滴环**后，180 秒正片自动运行，无暂停、无进度条、无播放列表、无拖动条、无歌词字幕。
3. 正片只由世界里的文字驱动：霓虹灯牌、公交线路牌、电话亭灯箱、地铁圆标声呐、路面广告、玻璃倒影、CRT 故障、点阵字、水滴折射字、翅膀光丝、全息贴纸……**没有任何歌词行或对白字幕**。
4. 结尾画面会先泛白、再沉入黑场，只剩一颗将熄的青色像素和一行 `STATIC BREATHE MY NAME`，随后才浮出回环雨滴。
5. 回环：点击回环雨滴，或按 `R`（仅结束时有效）；按 `Enter` / `Space` 在回环按钮聚焦时也可重播。

| 键 | 作用 |
|---|---|
| `F` | 全屏。优先浏览器原生 Fullscreen API；若被环境拒绝，自动进入「沉浸模式」（隐藏界面边框的无边框呈现），再按 `F` 退出 |
| `M` | 静音 / 恢复（右下角短提示 1.5 秒，非持久 HUD） |
| `R` | 只在结尾出现回环后重播；播放中按 `R` 无反应 |
| `Esc` | 退出浏览器原生全屏 |

> 开场雨滴环本身是原生 `<button>`，Tab 聚焦后 `Enter/Space` 也能开始；Tab 焦点在任何时候都不显示进度类控件。

### 音频说明

- 内嵌音轨为提供的原曲 `veil-frequency-original.mp3`（180.000 秒，124 BPM），base64 放在 `#embeddedAudio` 中；首次加载时用 Web Audio `decodeAudioData` 解码。
- 信号链：`BufferSource → Gain → Analyser → DynamicsCompressor → Master → Destination`。解析出的 bass / mid / high / energy 与 128 点示波数据直接驱动波形、频谱球、EQ、闪电、烟雾与光翼。
- 如果原曲无法解码，仍会自动改用 **124 BPM 亚低频脉冲 + 雨声底噪** 的生产安全兜底时钟，保证 180 秒画面与结尾照常走完（此时没有原曲旋律，仅保持节拍与能量方向）。
- 没有用户可见的音量条、时间码或文件上传入口。

---

## 2. 视觉方向

- **参考气质**：岩仓玲音式 CRT / 城市数据流、攻壳/银翼的雨夜霓虹、边缘行者的荧光与故障能量、新海诚式的潮湿反光与镜头光晕。
- **主角**：暗色封面女声侧脸居中偏右，湿黑发丝、雨珠、紫青边缘光；她的双眼是贯穿全片的「信号入口」。封面经 WebGL 蒙版、色散、扫描线、冷调、镜像与瞳孔传送门处理。
- **点阵之眼**：贯穿全片的一线紫青点阵波从她的眼角 / 瞳孔位置射出，横贯整个画面；结尾由睫毛滴落的一滴水击中波形中心，水面点阵同心扩散，吞没全屏的白光再沉入黑。
- **调色**：深空蓝黑 `#03050f` 为底，紫罗兰 / 洋红 / 冰青三色霓虹；唱段暖紫与粉色光晕，预副歌偏冷冰青，桥段灰白静电。
- **字体混排**：拉丁标题使用内嵌的 **Outfit**（细体大标题）与 **Space Grotesk**（等宽感数据字）；日文 / 中文使用系统 CJK 字体（Yu Gothic UI / Meiryo / Microsoft YaHei 回退）。所有字体均随文件离线工作，无外链。
- **响应式**：DPR 上限 2，并按约 3.4 MP 像素预算继续限幅；竖向手机会缩放并隐藏部分过密标牌（保留主视觉、点阵波、主要标牌与水滴），不产生横向滚动。

### 片中实际出现的环境文字（均为画面世界中的招牌 / 涂装 / 投射，不是字幕）

- **英文**：`VEIL FREQUENCY` `UNSEEN` `IN-BETWEEN` `ECHO` `STATIC` `LONDON UNDER` `GHOST IN THE MAZE` `NEON BLEED` `RAIN` `BPM 124` `SPARK` `AIR` `SHADOW → SOUND` `SILENCE` `HAZE` `HOLD THE LINE` `MAZE` `STATIC BREATHE MY NAME` `LONDON 03:00` `V-124`
- **片假名**：`ヴェイル` `フリークエンシー` `エコー` `サイレント` `アンダーグラウンド` `ネオン` `ゴースト` `スタティック` `ロンドン` `レイン` `スパーク`
- **中文**：`点阵` `电子频率` `未视之光` `电光之间` `雨回声` `静电极` `迷雾之下` `影化为声` `迷城幽灵` `处处皆无`
- **分镜专用字**：`ロンドン / LONDON 03:00`、公交线路牌 `V-124 ヴェイル行`、电话亭灯箱 `エコー / ECHO 雨通 · 雨回声`、`冷 / COLD`、`注意`、`闪光`、`刹那`、`UNSEEN / 未视`、`間 / IN-BETWEEN`、`SILENCE / 静寂`、`ゴースト / GHOST 迷城`、`HAZE / 霧`、`名もなき色 / 无名之色`、`MIST TIDE / 霧の潮`、`光と空間の端 / 光界`、`MAZE / 迷宮`、`空気 / AIR`、`何処でもなく / EVERYWHERE & NOWHERE / 处处皆无`、`異 / STRANGE`、`静電気注意 / 静电注意`、`深渊副本`、`RAIN / レイン / 禁入`、`午夜应答 / MIDNIGHT CALL`。

---

## 3. 时间线（180.000 秒）

| 时间 | 段落 | 画面与声音事件 |
|---|---|---|
| 0:00–0:05 | **void** | 黑场；一条青色激光线在 1.4 秒内拉长、爆开，碎裂为方形点阵雨，掉进「点阵之眼」。CRT 故障掉出 `ロンドン / LONDON 03:00`、`V-124` 小字。 |
| 0:05–0:11 | **puddle** | 一眼水洼微距：尖塔钟楼、红色电话亭、倒置街景与灯箱倒影。水滴在 6.12 秒击中水面，紫青同心点阵涟漪一圈圈散开；灯箱写着 `エコー / ECHO 雨通 · 雨回声`，右侧竖着 `ヴェイル` 霓虹管；10 秒后镜头推进并溶入城市。 |
| 0:11–0:18 | **intro** | 封面从雨中显形；点阵标题 `VEIL FREQUENCY` 逐行点亮，眼角点阵波被拉出；出现竖排 `电子频率 / 点阵`、`BPM 124` 与几颗悬停水滴。 |
| 0:18–0:42 | **verse1** | 伦敦街景、湿砖、霓虹数据。红色双层巴士（线路牌 `V-124 ヴェイル行`）与黑色出租车驶过，车灯拉出光轨并溶解成紫色数据烟；左墙半调网点逐块剥落露出 `NEON / ネオン`；玻璃店面 `サイレント`；空气透镜把雨滴弯成绕身弧线；柏油路椭圆传送门倒映伦敦地下，`LONDON UNDER / アンダーグラウンド / 深渊副本` 与地铁圆标声呐；悬停雨珠里写着 `RAIN / レイン · 禁入`。 |
| 0:42–0:58 | **pre1** | 镜像世界：折线从下压至 0.535H，楼群与灯光上下颠倒，叠出 `SPARK / スパーク / 闪光 / 刹那` 与 `IN-BETWEEN / 注意 · 电光之间`。两小节后冷色降临：青色线稿灯光、倒飞的冷光针雨、暖白紫火花与每拍重新分叉的赛璐璐式闪电；背景每拍闪 `冷 / COLD`。 |
| 0:58–1:28 | **chorus1** | 巨大眼部特写：瞳孔开出万花筒 / 星云传送门，斜向滚动的墙面巨字 `VEIL FREQUENCY` 与 `ヴェイル・フリークエンシー` 把画面拉成隧道；点阵标题行交替切换。66.6 秒 `影化为声 / SHADOW → SOUND` + 底部全宽点阵 EQ；70.8 秒 `SILENCE / 静寂` + 倒雨；75 秒 `HAZE / 霧 / 迷雾之下` + 冷火；79 秒 `ゴースト / GHOST IN THE MAZE / 迷城幽灵` + 鬼影迷宫；83.2 秒起紫色烟雾环缓缓围住她，`UNSEEN / 未视之光` 与 `間 / IN-BETWEEN` 浮在环上。 |
| 1:28–1:52 | **verse2** | `NEON BLEED / ネオン`：左侧墙面电路苔藓随节拍发光生长，地铁圆标旋转成声呐环，蓝条从 `UNDERGROUND` 翻为 `午夜应答`，下方 `MIDNIGHT CALL / 午夜应答`。接着 96 秒起 `名もなき色 / 无名之色`：满屏紫粉波光里，一条发光点阵锦鲤从水洼跃出（两次），数据蝴蝶侧飞，棱光雨滴悬停。104 秒起 `MIST TIDE / 霧の潮`、`光と空間の端 / 光界`：发光潮汐退去，左上城市天空睁开一只巨大的 CRT 巨眼（同心虹膜、像素星、扫描线、故障横条、一次眨眼），跟着她移动。 |
| 1:52–2:08 | **pre2** | 三只机械齿轮与节拍咬合（`SPARK` 灯牌正好压在最大齿轮上），点阵光丝沿齿轮牵到波形；她背后两侧各 11 根光羽依次展开：光膜、光羽主轴与成排像素点阵，翼根被她的头与肩遮住；`HOLD THE LINE`、竖排 `电子频率`；青色滤波横扫全屏，点阵针雨倒飞，充能蓝光越叠越亮，末端闪白。 |
| 2:08–2:38 | **chorus2** | 3D 球面频谱开始围着她的身体转动：9 条纬线 × 32 个经度采样点，长度由音频 wave / bass / kick 驱动，头部椭圆区域自动剔除，不糊脸；`ヴェイル` 竖牌满高、`MAZE / 迷宮`、`HAZE`、`ゴースト / 迷城幽灵`、`迷城幽灵` 点阵字轮番上阵。四个小节一次「换面 / 转向」左右翻面（`flipX`）+ 瞳孔星云；每拍把雨切成方形像素雨并向外崩裂；EQ 再次出现；153.2 秒起万粒万花筒粒子向心坍缩，157.28 秒炸开一圈紫烟，随即被桥段吞掉。 |
| 2:38–2:52 | **bridge** | 城市褪成黑白灰；她的身体自下而上溶解为流动的静电像素，只剩轮廓与肋骨 X 光；嘴唇飘出像素烟与两只小蝴蝶；故障字 `STATIC / スタティック / 静电注意 / 静电极` 与 `異 / STRANGE`；`空気 / AIR`、`何処でもなく / EVERYWHERE & NOWHERE / 处处皆无`。随后 12 颗上浮水滴每一颗都封着一小块她的脸 / 眼 / 唇 / 发丝的不同裁切倒影。 |
| 2:52–3:00 | **outro** | 雨夜街景与点阵波回归，她的侧脸在 176 秒后重新显形；`ヴェイル` 与 `NEON` 残牌将熄。177.55 秒睫毛上的一滴泪击中波形中心，点阵涟漪一环环扩散成满屏白光；随后白光下潜、黑场浮起，只剩一颗青色像素与 `STATIC BREATHE MY NAME`。3:00 整自动结束，回环雨滴淡入。 |

**2 帧赛璐璐闪切**：全片有 83 个触发点（`CEL_TRIGGERS`）。当时钟跨过触发点时，WebGL 着色器切到「限色赛璐璐 / 蓝青线稿」模式恰好 **2 帧**，随后立刻回到全彩。预览图第 12 格是它的定格。

---

## 4. 工程结构

```
veil-frequency-immersive/
├─ index.html              最终单文件成片（约 6.18 MiB，无外链）
├─ preview.jpg             2040×2134 的 24 格分镜预览
├─ README.md
├─ build.py                打包脚本（Python 3 标准库即可）
├─ shell.html              HTML 外壳，{{CSS}} {{MARKUP}} {{JS}} 占位
├─ assets/
│  ├─ track.mp3            原始 124 BPM / 180s 音轨
│  ├─ cover.webp           1200px 封面图
│  ├─ Outfit.woff2         SIL OFL
│  └─ SpaceGrotesk.woff2    SIL OFL
└─ src/
   ├─ markup.html          3 张叠放的 Canvas + 开场雨滴环 + 结束回环（无播放器）
   ├─ style.css            海报 / 雨滴环 / 回环 / Toast / 响应式
   └─ js/                  按文件名排序后顺序串接
      ├─ 00_utils.js        clamp / smooth / lerp / base64 / dom / hash 等
      ├─ 10_timeline.js     TimelineDirector：11 段分镜 + 全部状态缓动 + CEL_TRIGGERS
      ├─ 20_audio.js        AudioEngine：内嵌音轨、分析器、124 BPM 兜底时钟
      ├─ 30_background.js   BackgroundBuilder：程序化伦敦街景、点阵标题图集、水洼微距板
      ├─ 40_glscene.js      WebGL2 着色器：封面、城市、折叠镜像、镜像世界、鱼眼、色散、
      │                     CRT、限色赛璐璐、点阵标题行、雾、闪光
      ├─ 50_fx.js           FxRenderer（Canvas2D）：雨、点阵涟漪、冷火、EQ、紫烟、
      │                     像素雨、针雨、呼吸弯雨、瞳孔传送门、结尾滴落、白场与黑场
      ├─ 55_typo.js         TypoWorld（Canvas2D）：环境排印层 + 所有非 FX 的布景
      │                     （巴士 / 出租车 / 水洼 / 传送门 / 锦鲤 / 巨眼 / 齿轮 / 光翼 /
      │                     球面频谱 / X 光 / 浮滴 / 羽化剪影裁切 / 全息和霓虹招牌）
      └─ 70_app.js          VeilFilm：总时钟、两帧赛璐璐触发、开场 / 回环、键位、全屏、
                           自适应质量、调试钩子
```

### 渲染层

1. **glCanvas (WebGL2)**：全片城市底片 + 封面主角。镜像折叠、空气透镜、鱼眼、倒带雨针、CRT 扫描线 / 故障、限色赛璐璐、幽灵、雾、闪光、点阵标题行等都在这一层 GPU 合成。
2. **envCanvas (Canvas2D)**：世界文字与所有环境布景。该层在 WebGL 之上、FX 之下；光翼的方法末尾会用 `destination-out` 把主角头肩区域挖空，让 WebGL 的真人封面透出来，所以光翼真正「长在她背后」。
3. **fxCanvas (Canvas2D)**：雨线、雨滴、粒子池、点阵涟漪、火焰、烟环、EQ、瞳孔传送门与结尾的粒子 / 白场 / 黑场，图层最高。
4. **`.stage`** 只由 `transform: translate3d(...) scale(...)` 承担全画面 zoom 与打击震动；`.stage-frame` / `.stage-grade` 是 CSS 电影遮幅与暗角（不显示任何控制）。
5. **DOM** 只有开场雨滴环海报（`#gate`）、结束回环（`#endScreen`）和一次性 Toast（`#toast`），均不包含任何进度、时间码、上传、曲目切换或歌词控件。

### 性能

- 三张 Canvas 全部按 DPR 设分辨率，DPR 上限 2，并受 `sqrt(3.4e6 / (W×H))` 像素预算约束。
- 雨、火花、火焰、尘埃、雾等全部使用固定上限粒子池（FX 层固定种子，无逐帧创建对象）；新增像素雨 / 针雨 / 球面频谱 / 光翼等均在采样数上按 quality 缩放。
- 自适应质量：默认开启。连续 2.2 秒平均帧间隔 > 1/42 秒时把 `qualityScale` 降为 80%（最低 55%），并重新分配 Canvas 尺寸；`?quality=high` 或 `?adaptive=0` 可锁定最高质量用于验收 / 录屏。
- 页面空闲时只跑海报（带轻微呼吸与闪烁），不消耗解码器。
- 单次 rAF 主循环，无外部库、无网络请求。

### 重新打包

```powershell
# 在 E:\biscuit\veil-frequency-immersive
& 'C:\Users\admin\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\python\python.exe' .\build.py
# 输出：.\index.html
```

`build.py` 只依赖 Python 标准库，读取 `src/style.css`、`src/markup.html`、排序后的 `src/js/*.js`，把 `assets/cover.webp`、`assets/track.mp3`、两个 woff2 以 base64 注入。

### 调试 / 验收钩子（不在画面里显示任何 HUD）

- `window.__veil.readyPromise`：初始化完成（封面解码、字体加载、程序化背景与图集构建）。
- `window.__veil.app.debugSeek(t, { sketch: true })`：把成片停在任意秒；`sketch` 强制定格赛璐璐限色模式，用于审图。
- 常见字段：`__veil.audio.getPosition()`、`__veil.audio.getFeatures(dt)`、`__veil.audio.playing`、`__veil.app.ended`、`__veil.app.celFrames`、`__veil.app.qualityScale`、`__veil.sections`、`__veil.celTriggers`。
- 音频引擎便于测试的 `pauseForDebug(t)` 会停掉当前源与计时器；正常观影不会调用。

---

## 5. 实际验收记录

验收环境：Windows 11 · Microsoft Edge Headless（Chromium）· ANGLE D3D11 · NVIDIA RTX 5070 Ti · Node 24 CDP 驱动 · 1440×900 为基准，另测 1920×1080、1024×768@2x、390×844@3x。

| 项 | 结果 |
|---|---|
| 单文件可离线打开 | `file:///…/index.html` 正常启动；`window.__veil.ready === true`；WebGL2 程序链接成功；渲染器 ANGLE NVIDIA RTX 5070 Ti；无 Console error / exception |
| 内嵌音轨 | 解码时长 **180.000 s**；初始 `audio.mode == "embedded"`；`AudioContext.state == "running"` |
| 真实点击雨滴环 | CDP 鼠标点击后 0.4 s：`started=true, playing=true, pos≈0.37`；2.0 s：`pos≈2.09`，`live=true, energy≈0.48`，开场遮罩已隐藏（`hidden=true`）；播放中 `document.body.innerText === ""`（无字幕、无 UI 文案） |
| 播放中 DOM 检查 | `input / textarea / select / video / audio / progress / [role=slider] / lyric / player / progress` 匹配数均为 0；无任何进度条、时间码、播放列表、上传按钮 |
| 2 帧赛璐璐触发 | 从 19.9 s 播到 20.95 s；跨过 `CEL_TRIGGERS` 第一个触发点 **20.15 s** 时，仅连续 2 个渲染帧启用 `s.sketch=1`（逐帧采样 `celFrames` 从 2→1→0）；其余帧为 0；全片触发点共 **83** 个 |
| 赛璐璐着色器实际生效 | 定格 68.5 s 开 / 关 `sketch` 对比：全画面平均绝对差 22.6 / 27.6 / 31.7（RGB），限色蓝青线稿 / 色块可明显看见（见预览第 12 格） |
| 帧率 | 1440×900、`quality=high&adaptive=0`、Chorus II（131 s 起）真实音轨播放 4 s：**59.7 FPS**（238 帧 / 3.99 s）；DPR=1；`live=true`；无 NaN |
| 自适应质量 | 默认自适应模式，Chorus II 播放时 CDP CPU 降速 6×：约 3 s 后 `qualityScale` 1 → **0.8**，DPR 1 → 0.8，继续播放无错误；1× CPU 时保持 1 |
| 自然结束 | 从 178.7 s 开始自然播放：`audio.tick()` 到 180.000 s 时 `ended=true`、`playing=false`、`body.className = "started is-ended"`、`#endScreen` visibility visible；屏幕只剩黑场、结尾字与回环雨滴 |
| 回环 | 结束时点击回环雨滴：`ended=false, playing=true`，0.5 s 后 pos≈0.45、1.25 s 后 pos≈1.21；原来的雨滴环不再出现；`celFrames` 与触发索引重置。结束时按 `R` 同样有效；播放中按 `R` 位置继续前进（0.55 → 0.85 s），无效果。 |
| 静音 `M` | `master.gain` 在 0 与 ≈0.9 之间切换；`audio.muted` true/false；1.5 s Toast 「静音 · 按 M 恢复声音」后消失 |
| 全屏 `F` | Headless 环境拒绝原生全屏 → 自动进入 `.pseudo-fullscreen` 并提示；再按 `F` 退出。真实浏览器桌面会优先走 `requestFullscreen()`，无需改动 |
| 响应式 · 390×844 | 无横向溢出（`scrollWidth = innerWidth = 390`）；DPR 上限 2 → Canvas **780×1688**；标题宽 343px，雨滴环 120.9px 且完整落在 844px 高度内；Tab / 点击 / 开始都正常；竖排字有 8px 安全边距 |
| 响应式 · 1024×768（设备像素比 2） | `app.dpr=2`，Canvas **2048×1536**；无溢出；`#rainGate` 点击热区 126×126，全部可见；游戏/视频画面仍 60fps 级别（以实机为准） |
| 响应式 · 1920×1080 | DPR=1（测试机 ×1），画布 1920×1080；主标题不截断，右侧竖排与印章不重叠；无溢出 |
| 音轨解码失败兜底 | 强行使 `loadEmbedded()` 失败后点击：`fallback=true, mode="fallback", _fallbackTimer` 存在且 `getPosition` 1.2 s→2.6 s 正常推进（1.67→3.07）；跳到 179.15 s 后 `ended=true, playing=false, pos=180`，timer 被正确清除；无错误抛出 |
| 静态检查 | HTML：15 个 id 无重复；必需 id 均存在；无 `<input>` / `<progress>` / `role="slider"`；单文件内 `http(s)://` 外链数 **0**；唯一资源引用为内嵌 `data:` |
| 体积 | `index.html` ≈ **6.18 MiB**；`preview.jpg` ≈ 0.82 MiB；源文件与资源另存于项目目录 |

### 2026-12-17 01:15 独立复验

- **24 / 24 项通过**：Edge Headless（Chromium）· ANGLE D3D11 · RTX 5070 Ti · 1440×900 · `?quality=high&adaptive=0`。
- 原曲完整解码：**180.000 s / 2 声道 / 48 kHz**；页面资源请求 0 个；`input / textarea / select / progress / video / audio / [role=slider]` 数量 0；播放中 `document.body.innerText === ""`、可见按钮 0 个。
- CDP 真实鼠标点击 `#rainGate` 后 0.7 s：`started=true, playing=true, pos≈0.67 s, ctx.state=running`；1.7 s 时分析器实时波形 RMS≈0.097，Chorus II 时能量≈0.65、低/中/高频段均非零。
- 第一处赛璐璐触发点 **20.15 s**：逐帧记录到恰好 2 个连续渲染帧 `s.sketch=1`，全片触发点 83 个。
- `M` 静音 → 主增益 0 → 再按恢复 0.9；本次环境中 `F` 原生全屏可进入、可退出（伪全屏兜底仍保留）。
- 播放至 180 s 自动结束（`ended=true, pos=180`），结束屏可见；真实点击 `#replayGate` 后从 0 重新起步且继续前进。
- 将内存音轨置空后的兜底测试：124 BPM 脉冲正常启动，650 ms 内位置 0.100 → 0.711 s。
- 390×844@3x（DPR 实际 2、画布 780×1688）、1024×768@2x（DPR 2、画布 2048×1536）、1920×1080（DPR 1）：均无溢出，雨滴环完全不透明并位于视口内。
- Chorus II 真实音轨播放 240 帧 / 3.97 s：**59.95 FPS**（p95 帧间隔 16.8 ms），`quality=1`。
- 对音轨做低频起音分析：596 个起音在 **124 BPM** 网格上的加权峰值相位为 0.076（约 37 ms），说明全局 `BEAT=60/124` 拍点网格与曲目鼓点对齐。
- 由 `src/` 重新执行 `build.py`，输出与复验文件 SHA-256 完全一致（`18574A8C…B73FA7`）。

**已知边界 / 诚实说明**

- Headless 验收无法实际听声（浏览器以 `--mute-audio` 启动），但 `AudioContext.state === "running"`、`analyser` 特征 `live=true`、能量与波形非零、时钟按真实音频时钟推进；音质与真实扬声器输出请在桌面浏览器人工听一次。
- Headless Edge 不允许无用户手势的原生全屏，因此 `F` 实测的是伪全屏兜底路径；真实 Chrome / Edge 中会先尝试原生 `requestFullscreen()`，被拒时才降级。
- 竖屏手机版不是把 16:9 场景重新构图，而是等比缩放世界、自动隐藏过密的次要标牌并保留主视觉；个别极小招牌在 390px 屏上主要作为纹理存在。
- 60 FPS 是 RTX 5070 Ti 的测试结果；集成显卡或高 DPI 屏上请依赖默认自适应质量（或加 `?adaptive=0` 观察是否掉帧）。首帧需要先解码 4.3 MiB 音轨与构建离屏图集，点击雨滴环后才会进入正式计时。
- 解码兜底只模拟 124 BPM 节拍，不可能替代原始 180 秒音轨；原曲正常时不会进入该模式。
- 所有画面文字都是世界内标牌 / 全息 / 反射等「场景文字」，刻意不跟随歌词逐句对齐；没有卡拉 OK 高亮、没有 LRC、没有时间码。

---

## 6. 素材与许可

- 原始音轨：用户提供的 `veil-frequency-original.mp3`（本目录 `assets/track.mp3` 副本）。
- 封面：用户提供的 1200px WebP 副本（`assets/cover.webp`）。
- 字体：**Outfit** 与 **Space Grotesk**，SIL Open Font License 1.1，保留原字体文件于 `assets/`。
- 其余程序化城市、巴士、出租车、地铁圆标风格图形、点阵词、齿轮、翅膀光丝、3D 球面频谱、粒子与赛璐璐着色器均为本项目为此次任务新写。

*— VEIL FREQUENCY / ヴェイル・フリークエンシー · 03:00 · V-124 · 180.000 s · 124 BPM —*
