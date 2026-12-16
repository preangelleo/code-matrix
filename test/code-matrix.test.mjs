import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, readFileSync, writeFileSync, existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {clock} from '../lib/clock.mjs';
import {timing, build} from '../bin/code-matrix.mjs';
import tree from '../templates/tree.mjs';
import portrait from '../templates/portrait.mjs';
import bridge from '../templates/bridge.mjs';
import orbital from '../templates/orbital.mjs';
import {
  hudCss, hudHtml, hudTimecode, hudRollNumber, svgAzimuthRing,
  svgDetectionBox, svgRadarScan,
} from '../lib/hud.mjs';
import {PALETTE, BLUEPRINT_ACCENTS} from '../lib/palette.mjs';

const board = {fps: 25, scenes: [{id: 's02', start_frame: 500, frames: 450}]};
const words = ['branch', 'es', 'grow', 'up', 'split', 'split', 'read', 'reset', 'read'].map((text, i) => ({
  text, start: [16, 20, 21, 22, 23, 24, 28, 34, 38][i], end: [18, 21, 22, 23, 24, 25, 29, 35, 39][i]
}));
const cues = {form: 'growup', act: {word: 'split', occurrence: 2}, read: 'read', resume: 'reset'};
const from = (input, spec = cues) => clock(board, 's02', input, spec);

test('word clock slices by scene frames, joins split words and resolves repeats', () => {
  // The scene spans 20s–38s of the narration; words outside it are ignored.
  const expected = {id: 's02', fps: 25, duration: 18, form: 1, act: 4, read: 8, resume: 14};
  assert.deepEqual(from(words), expected);
  assert.deepEqual(from({characters: words.map(({text, ...row}) => ({character: text, ...row}))}), expected);
});

test('missing, ambiguous or reversed cues fail instead of inventing timing', () => {
  for (const act of ['split', 'missing', 'reset', {word: 'split', occurrence: 3}])
    assert.throws(() => from(words, {...cues, act}), /cue/i);
  assert.throws(() => from(words.toReversed()), /unordered/);
  assert.throws(() => clock(board, 's03', words, cues), /frame clock/);
});

test('the displayed functions implement the demonstrated rules', () => {
  const {rule: tips} = tree({}), {rule: eyelid} = portrait({}), {rule: ripple} = bridge({});
  assert.deepEqual([3, 6, 9].map(tips), [8, 64, 512]);
  assert.equal(eyelid(4, 4), 0);
  assert.ok(eyelid(5, 4) > .99);
  assert.notEqual(ripple(60, 1), ripple(60, 2));
  assert.ok(Math.abs(ripple(160, 3)) <= 160 * .24);
});

test('numeric cues must be ordered inside the scene', () => {
  const scene = {duration: 18, cues: {form: 0, act: 3, read: 8, resume: 13}};
  assert.equal(timing(scene, '.').resume, 13);
  assert.throws(() => timing({...scene, cues: {...scene.cues, read: 2}}, '.'), /ordered/);
  assert.throws(() => timing({...scene, duration: 18.01}, '.'), /whole number of frames/);
});

test('word-synced example resolves cues from the timestamp file', () => {
  const T = timing(JSON.parse(readFileSync('examples/tree-words.json', 'utf8')), 'examples');
  assert.deepEqual([T.form, T.act, T.read, T.resume], [0, 3.2, 8.6, 13.4]);
});

test('build writes a self-contained composition, including a custom template', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'code-matrix-'));
  const own = join(dir, 'wave.mjs');
  writeFileSync(own, `export default function wave({m, tag, label}) {
  function height(x, t) { return Math.sin(x / 120 - t) * 160; }
  function draw(t) {
    for (let x = 0; x < 1920; x += 16) { m.fillStyle = tag(2); m.fillRect(x, 540 + height(x, t), 14, 300); }
    return height(960, t);
  }
  function overlay(t, h, title) { label(title, 120, 200, 90, 3); label('h = ' + h.toFixed(0), 120, 300, 48, 4); }
  return {rule: height, draw, overlay};
}\n`);
  const scene = join(dir, 'wave.json');
  writeFileSync(scene, JSON.stringify({id: 'wave', template: './wave.mjs', title: 'Wave', duration: 6,
    cues: {form: 0, act: 1, read: 2, resume: 4}, palette: {background: '#101010'}}));
  const T = await build(scene, join(dir, 'out'));
  assert.equal(T.id, 'wave');
  const html = readFileSync(join(dir, 'out/index.html'), 'utf8');
  assert.match(html, /function height\(x, t\)/);
  assert.match(html, /#101010/);
  assert.ok(existsSync(join(dir, 'out/vendor/gsap.min.js')));
});

test('orbital template and v2.2 HUD primitives lock Noir #2c2b26 and support 16:9 + 9:16', () => {
  assert.equal(PALETTE.background, '#2c2b26');
  assert.equal(BLUEPRINT_ACCENTS.background, '#2c2b26');
  const {rule: speed} = orbital({});
  assert.ok(speed(400) > 7500 && speed(400) < 7800);
  const css169 = hudCss();
  const css916 = hudCss({portrait: true});
  assert.doesNotMatch(css169, /#060b12|#0b1522/i);
  assert.match(css916, /bottom:\s*270px/);
  assert.equal(hudTimecode(12.5), 'T+00:00:12.50');
  const html = hudHtml({channel: 'TEST', heroNumber: hudRollNumber(100, 1)});
  assert.match(html, /id="gev-tc"/);
  assert.match(svgAzimuthRing(960, 540, 260), /090/);
  assert.match(svgDetectionBox(100, 100, 200, 120, 'TGT-01'), /TGT-01/);
  assert.match(svgRadarScan(960, 540, 240, {targets: [{angle: 45, dist: 0.5, label: 'NODE'}]}), /gev-radar/);
});
