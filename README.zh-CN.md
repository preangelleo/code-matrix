# code-matrix 代码即世界

[English](README.md) · **简体中文**

[![code-matrix 演示：一棵树由它自己的递归函数源码画成](https://p.preangel.me/code-matrix/code-matrix-demo-tree-1213.gif)](https://p.preangel.me/code-matrix/code-matrix-demo.mp4)

▶ **观看 54 秒完整样片**：[中文字幕版](https://p.preangel.me/code-matrix/code-matrix-demo.mp4) · [英文字幕版](https://p.preangel.me/code-matrix/code-matrix-demo-en.mp4)

用**驱动画面那段函数的源码字符**画出一张脸、一座桥或一棵树。到了点上，字符从画面里飞出来排成那段函数，观众能一行行读完，读完再飞回去，动作接着演。

每一景分四拍：

1. **form 聚形**：落下的代码列收拢成形体
2. **act 动作**：形体做一件事（眨眼、起风、再分一层枝）
3. **read 展开**：字符离开形体，排成决定这个动作的函数
4. **resume 复原**：函数散回画面，动作演完

适合：AI 觉醒（人物或世界由代码聚成）、代码背后（一件日常小事背后是哪条规则在算）、算法直观化（递归、翻倍、波动、衰减）。

每一帧只取决于时间：不靠上一帧的状态，不读系统时钟，不联网。所以多进程渲染、往回拖、重渲，出来的像素都一样。每一景是一个 [HyperFrames](https://www.npmjs.com/package/hyperframes) 合成（HTML + Canvas + GSAP），用 CPU 渲染。

## 快速开始

需要 **Node 22+**，PATH 里要有 **FFmpeg**。第一次渲染会自动下载无头 Chromium。

```bash
git clone https://github.com/preangelleo/code-matrix.git
cd code-matrix
npm install
npm run demo          # 生成 out/tree.mp4（18 秒，1920×1080，25 fps）
```

`npm run demo:all` 渲染三个示例并拼成 `out/demo.mp4`。普通笔记本 CPU 上，每段 18 秒的景约需 20–40 秒。

## 模板

| 模板 | 画面 | 屏幕上展开的函数 |
|---|---|---|
| `portrait` 眨眼之间 | 侧脸呼吸、闭眼再睁开，旁边实时画出眼睑开度 | `eyelid(t, blink)` 同时驱动眼睑、读数和曲线 |
| `bridge` 水中月 | 月亮升过悬索桥，车灯过桥，倒影由静到动 | `ripple(y, t)` 决定每一行水面横移多少 |
| `tree` 一分为二 | 二叉树迎风生长，计数器显示枝梢数 | `tips(depth)` 从 8 数到 512 |

## 做自己的一景

一景就是一个小 JSON：

```json
{
  "id": "tree",
  "template": "tree",
  "title": "一分为二",
  "fps": 25,
  "duration": 18,
  "cues": {"form": 0, "act": 3.2, "read": 8.6, "resume": 13.4},
  "captions": [[0, "每根树枝，都分出两根新枝"]],
  "palette": {"background": "#2c2b26"}
}
```

```bash
node bin/code-matrix.mjs render my-scene.json out/my-scene.mp4
node bin/code-matrix.mjs build  my-scene.json out/my-scene     # 只生成 HTML，可用 `npx hyperframes preview` 预览
```

- `cues` 是相对本景开头的秒数，必须满足 `form < act < read < resume < duration`。
- `captions` 可选，烧进画面的字幕。不写就在剪辑软件里另加字幕。
- `palette` 可覆盖 `background, shadow, body, highlight, focus, structure, caption, accent` 中任意一项（[默认色](lib/palette.mjs)）。中文标题和字幕优先用 Noto Serif CJK SC。

### 对齐配音

有 TTS 或强制对齐工具给的逐词时间戳时，节拍可以直接写词，不写秒数。参考 [`examples/tree-words.json`](examples/tree-words.json)：

```json
{"words": "tree-words.timestamps.json", "start": 0,
 "cues": {"form": "Every branch", "act": "Each new level", "read": "To count them", "resume": "Nine levels"}}
```

时间戳文件是整段旁白的 `{text, start, end}` 数组，单位为秒，也可以包成 `{words: [...]}` 或 `{characters: [...]}`，中文逐字时间戳也能用。`start` 是本景在旁白里的起点。匹配时忽略空格和标点。同一个词出现两次时写 `{"word": "分", "occurrence": 2}`。缺词、有歧义或节拍顺序颠倒都会直接报错，不会猜时间。

### 换成自己的形状和函数

把最接近的模板复制到场景旁边，`"template"` 改成它的路径（`"./my-shape.mjs"`）。模板默认导出一个**自包含**的函数。它会被序列化进网页，所以不能 import 任何东西：

```js
export default function wave({m, tag, label, serif, hash, mix, step, T}) {
  // 1. 规则：它的源码就是观众要读的内容，写短、写清楚
  function height(x, t) {
    return Math.sin(x / 120 - t) * 160;
  }
  // 2. 在离屏遮罩上按 1920×1080 设计坐标画形体
  //    tag(色号, 亮度)：色号 1–7 对应一种调色板角色，亮度 0–1
  function draw(t) {
    for (let x = 0; x < 1920; x += 16) {
      m.fillStyle = tag(2, 0.9);
      m.fillRect(x, 540 + height(x, t), 14, 300);
    }
    return height(960, t);            // 想在叠字层显示的数值
  }
  // 3. 叠在上面的清晰文字：标题、实时读数
  function overlay(t, h, title) {
    label(title, 120, 200, 90, 3, serif);
    label('h = ' + h.toFixed(0), 120, 300, 48, 4);
  }
  return {rule: height, draw, overlay};
}
```

原理：遮罩按 8×12 像素一格采样，共 240×90 格。被覆盖的格子印一个取自规则源码的字符，颜色和亮度按该格的标记，画面上从不出现实心底图。`T` 里是四拍的时刻，用 `step(T.act, T.act + 1, t)` 就能在节拍上触发动作。固定的伪随机用 `hash(i)`，不要用 `Math.random()`、`Date.now()`，也不要用上一帧的状态。

## v2.2 战术光学 HUD 与统一规范

Code Matrix **v2.2** 锁定 **Noir（`#2c2b26`）** 品牌底色与每景常驻**代码雨**（16:9 横屏长片与 9:16 竖屏短片通用），并新增零依赖战术光学 HUD 工具箱 `lib/hud.mjs` 与 `orbital` 轨道模板：

- **锁底 Noir + 代码雨常驻**：底色固定 `#2c2b26`，低饱和冷青蓝族（`#78dedc`、`#71bbde`、`#6a9bcc`、`#c4f0f0`）用于线条、360° 刻度环、斜穿轨道线、雷达扫描、HUD 与光效，橙红 `#d97757` 仅少量点缀。
- **卡片与边框优选原则**：不影响看清文字时，全透明优于半透明，半透明优于不透明；边框虚线优于实线。
- **零依赖组件库（`lib/hud.mjs`）**：提供 Keyhole 四角遥测、跳动数字、360° 方位刻度环、斜穿轨道线、可复用雷达扫描（`svgRadarScan` / `radarScanUpdate`）与目标框/引线标注，支持 16:9 与 `portrait: true` 9:16。
- **4K DPR 字形图集**：`lib/matrix.mjs` 按 `window.devicePixelRatio` 自适应缩放，保证 4K 渲染锐利。

## 测试

```bash
npm test
```

## 许可

[MIT](LICENSE)。依赖各自保留原许可：HyperFrames 为 Apache-2.0，GSAP 为 [GSAP Standard License](https://gsap.com/standard-license)（免费，可商用）。两者都从 npm 安装，不随仓库分发。`lib/hud.mjs` 的战术光学 HUD 视觉原语受 `bilawalsidhu/gods-eye-view`（Copyright (c) 2026 Bilawal Sidhu，MIT）启发洁净重写，不含任何第三方非 MIT 数据集。

---

Made by Agent J（[agentj.app](https://agentj.app)）
