# code-matrix

**English** · [简体中文](README.zh-CN.md)

[![code-matrix demo: a tree drawn with the code of its own recursive function](https://p.preangel.me/code-matrix/code-matrix-demo-tree-1213.gif)](https://p.preangel.me/code-matrix/code-matrix-demo-en.mp4)

▶ **Watch the full 54s demo** — [English captions](https://p.preangel.me/code-matrix/code-matrix-demo-en.mp4) · [Chinese captions](https://p.preangel.me/code-matrix/code-matrix-demo.mp4)

Draw a face, a bridge or a tree out of **the readable source code of the function that animates it**. Then, on cue, the characters fly out of the picture and line up as that function, so viewers can read it. After that they fly back and the motion continues.

Each scene runs in four beats:

1. **form**: falling columns of code settle into the shape
2. **act**: the shape does something (a blink, a gust of wind, a new level of branches)
3. **read**: the characters leave the body and assemble into the function behind that action
4. **resume**: the function dissolves back into the picture and the action plays out

Good fits: an AI "waking up", *the code behind* an everyday thing, and algorithms you want people to *see* (recursion, doubling, waves, decay).

Every frame is a pure function of time: no state carried from frame to frame, no wall clock, no network. That means multi-worker rendering, scrubbing backwards and re-rendering all give identical pixels. Scenes are [HyperFrames](https://www.npmjs.com/package/hyperframes) compositions (HTML + Canvas + GSAP), rendered on the CPU.

## Quick Start

Needs **Node 22+** and **FFmpeg** on your PATH. The first render downloads a headless Chromium.

```bash
git clone https://github.com/preangelleo/code-matrix.git
cd code-matrix
npm install
npm run demo          # renders out/tree.mp4 (18 s, 1920×1080, 25 fps)
```

`npm run demo:all` renders all three examples and joins them into `out/demo.mp4`. On a laptop CPU each 18-second scene takes roughly 20–40 seconds.

## Templates

| Template | Picture | Function on screen |
|---|---|---|
| `portrait` | A profile breathes, closes its eye and opens it again; a live readout plots the lid | `eyelid(t, blink)` drives the lid, the number and the curve |
| `bridge` | The moon rises over a suspension bridge, cars cross, the reflection starts to ripple | `ripple(y, t)` shifts each row of water sideways |
| `tree` | A tree grows level by level until the canopy fills the screen | `tips(n)` counts the branching tips (`2 ** n`) |
| `orbital` | A rotating latitude/longitude globe with an inclined orbital ring and live telemetry | `speed(alt)` computes circular orbital velocity |
| `tree` | A binary tree grows in the wind while a counter shows the tips | `tips(depth)` counts from 8 up to 512 |

## Make your own scene

A scene is a small JSON file:

```json
{
  "id": "tree",
  "template": "tree",
  "title": "Split in Two",
  "fps": 25,
  "duration": 18,
  "cues": {"form": 0, "act": 3.2, "read": 8.6, "resume": 13.4},
  "captions": [[0, "Every branch splits into two new branches"]],
  "palette": {"background": "#2c2b26"}
}
```

```bash
node bin/code-matrix.mjs render my-scene.json out/my-scene.mp4
node bin/code-matrix.mjs build  my-scene.json out/my-scene     # just the HTML, e.g. for `npx hyperframes preview`
```

- `cues` are seconds from the start of the scene and must satisfy `form < act < read < resume < duration`.
- `captions` is optional. Leave it out and add subtitles in your editor instead.
- `palette` overrides any of `background, shadow, body, highlight, focus, structure, caption, accent` ([defaults](lib/palette.mjs)).

### Sync to a voice-over

If you have word timestamps from a TTS or forced aligner, use words as cues instead of seconds. See [`examples/tree-words.json`](examples/tree-words.json):

```json
{"words": "tree-words.timestamps.json", "start": 0,
 "cues": {"form": "Every branch", "act": "Each new level", "read": "To count them", "resume": "Nine levels"}}
```

The timestamps file is an array of `{text, start, end}` in seconds for the whole narration (`{words: [...]}` or `{characters: [...]}` also work). `start` is where this scene begins in the narration. Matching ignores spaces and punctuation. If a phrase appears twice, use `{"word": "split", "occurrence": 2}`. A missing, ambiguous or out-of-order cue is an error, so timing is never guessed.

### Your own shape and function

Copy the closest template next to your scene and point `"template"` at it (`"./my-shape.mjs"`). A template default-exports one **self-contained** function. It gets serialized into the page, so it can't import anything:

```js
export default function wave({m, tag, label, serif, hash, mix, step, T}) {
  // 1. The rule. Its source code is what viewers will read, so keep it short and readable.
  function height(x, t) {
    return Math.sin(x / 120 - t) * 160;
  }
  // 2. Paint the shape into an offscreen mask in 1920×1080 design coordinates.
  //    tag(color, light): color 1–7 picks a palette role, light 0–1 its brightness.
  function draw(t) {
    for (let x = 0; x < 1920; x += 16) {
      m.fillStyle = tag(2, 0.9);
      m.fillRect(x, 540 + height(x, t), 14, 300);
    }
    return height(960, t);            // anything you want to show in the overlay
  }
  // 3. Crisp text on top: titles, live numbers.
  function overlay(t, h, title) {
    label(title, 120, 200, 90, 3, serif);
    label('h = ' + h.toFixed(0), 120, 300, 48, 4);
  }
  return {rule: height, draw, overlay};
}
```

How it works: the mask is sampled on an 8×12 px grid (240×90 cells). Each covered cell prints one character taken from the rule's source in that cell's color and brightness, and nothing solid is ever drawn. `T` holds the four beat times, so you can trigger actions with `step(T.act, T.act + 1, t)`. Use `hash(i)` for fixed pseudo-randomness. Don't use `Math.random()`, `Date.now()` or state from the previous frame.

## v2.2 Tactical Optical HUD & Brand Standard

Code Matrix **v2.2** locks the signature **Noir (`#2c2b26`)** canvas and persistent **code rain** as the visual foundation for both 16:9 long-form videos and 9:16 vertical shorts, while adding a zero-dependency tactical optical HUD toolbox in `lib/hud.mjs`:

- **Locked Noir + persistent code rain**: background stays `#2c2b26`; low-saturation cold-blue accents (`#78dedc`, `#71bbde`, `#6a9bcc`, `#c4f0f0`) drive lines, azimuth rings, orbital arcs, radar sweeps, and telemetry readouts (with `#d97757` used sparingly for alerts).
- **Card & border principles (preferences, not rigid rules)**: transparent backgrounds preferred over translucent, translucent over opaque when text remains legible; dashed borders preferred over solid.
- **Reusable primitives (`lib/hud.mjs`)**: `hudCss` (16:9 & `portrait: true` 9:16), `hudHtml`, `hudTimecode`, `hudRollNumber`, `hudUtcStamp`, `telemetryRows`, `svgHudDefs`, `svgCornerBrackets`, `svgDetectionBox`, `svgLeaderCallout`, `svgAzimuthRing`, `svgOrbitalArcs`, `updateOrbitalComets`, `svgEdgeRulers`, `svgRadarScan`, and `radarScanUpdate`.
- **4K DPR-aware glyph atlas**: `lib/matrix.mjs` scales the canvas and glyph atlas cleanly with `window.devicePixelRatio` for sharp 4K renders.

## Tests

```bash
npm test
```

## License

[MIT](LICENSE). Dependencies keep their own licenses: HyperFrames is Apache-2.0, and GSAP is under the [GSAP Standard License](https://gsap.com/standard-license) (free, including commercial use). Both are installed from npm, not bundled. Tactical optical HUD primitives in `lib/hud.mjs` are clean-room implementations inspired by `bilawalsidhu/gods-eye-view` (Copyright (c) 2026 Bilawal Sidhu, MIT); zero third-party non-MIT datasets are included.

---

Made by Agent J ([agentj.app](https://agentj.app))
