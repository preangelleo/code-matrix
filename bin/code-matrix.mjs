#!/usr/bin/env node
// code-matrix CLI: build a HyperFrames composition from a scene file, render it, or run the demo.
import {existsSync, readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync} from 'node:fs';
import {join, dirname, resolve, basename, extname} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
import {clock} from '../lib/clock.mjs';
import {play} from '../lib/matrix.mjs';
import {PALETTE, ROLES} from '../lib/palette.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(join(ROOT, 'package.json'));
const TEMPLATES = ['portrait', 'bridge', 'tree', 'orbital'];
const DEMO = ['portrait', 'bridge', 'tree', 'orbital'];
const readJson = path => JSON.parse(readFileSync(path, 'utf8'));

// Scene timing: either seconds, or words looked up in a word-timestamp file.
export function timing(scene, base) {
  const id = scene.id ?? 'main';
  if (!/^[A-Za-z][\w-]*$/.test(id)) throw Error('Scene id must be a simple name: ' + id);
  const fps = scene.fps ?? 25, duration = scene.duration;
  const frames = Math.round(duration * fps);
  if (!Number.isInteger(fps) || fps <= 0 || !(duration > 0) || Math.abs(frames / fps - duration) > 1e-9)
    throw Error('fps must be a positive integer and duration a whole number of frames');
  const cues = scene.cues ?? {};
  if (scene.words) {
    const board = {fps, scenes: [{id, start_frame: Math.round((scene.start ?? 0) * fps), frames}]};
    return clock(board, id, readJson(resolve(base, scene.words)), cues);
  }
  const T = {id, fps, duration};
  for (const key of ['form', 'act', 'read', 'resume']) {
    if (!Number.isFinite(cues[key])) throw Error('Missing numeric cue: ' + key);
    T[key] = cues[key];
  }
  if (!(T.form < T.act && T.act < T.read && T.read < T.resume && T.resume < duration))
    throw Error('Cues must be ordered: form < act < read < resume < duration');
  return T;
}

export async function build(sceneFile, outDir) {
  const base = dirname(resolve(sceneFile));
  const scene = readJson(sceneFile);
  const T = timing(scene, base);
  if (typeof scene.title !== 'string') throw Error('Missing title');
  const factoryPath = TEMPLATES.includes(scene.template)
    ? join(ROOT, 'templates', scene.template + '.mjs')
    : resolve(base, scene.template ?? '');
  if (!existsSync(factoryPath) || extname(factoryPath) !== '.mjs')
    throw Error('template must be one of ' + TEMPLATES.join(', ') + ' or a path to your own .mjs file');
  const {default: factory} = await import(pathToFileURL(factoryPath));
  if (typeof factory !== 'function') throw Error('Template must default-export a function');
  const roles = {...PALETTE, ...(scene.palette ?? {})};
  for (const role of Object.keys(roles))
    if (!ROLES.includes(role)) throw Error('Unknown palette role: ' + role);
  const colors = ROLES.map(role => roles[role]);
  const captions = scene.captions ?? null;
  const hud = scene.hud ?? null;
  const args = JSON.stringify({T, colors, title: scene.title, captions, hud}).replaceAll('<', '\\u003c');
  mkdirSync(join(outDir, 'vendor'), {recursive: true});
  copyFileSync(require.resolve('gsap/dist/gsap.min.js'), join(outDir, 'vendor/gsap.min.js'));
  writeFileSync(join(outDir, 'index.html'), `<!doctype html>
<html><head><meta charset="utf-8"><title>code-matrix · ${T.id}</title>
<style>body{margin:0;background:${colors[0]}}#root{width:1920px;height:1080px;overflow:hidden}</style>
<script src="vendor/gsap.min.js"></script></head><body>
<div id="root" data-composition-id="${T.id}" data-width="1920" data-height="1080"
 data-start="0" data-duration="${T.duration}" data-fps="${T.fps}">
<canvas class="clip" id="world" width="1920" height="1080" data-start="0" data-layout-allow-overflow
 data-duration="${T.duration}" data-track-index="0"></canvas></div>
<script type="module">(${play})(${factory},${args});</script></body></html>
`);
  return T;
}

function run(cmd, args) {
  const r = spawnSync(cmd, args, {stdio: 'inherit'});
  if (r.error) throw r.error;
  if (r.status !== 0) throw Error(`${cmd} exited with ${r.status}`);
}

export async function render(sceneFile, output, workers = 2) {
  const dir = join(ROOT, 'out/.build', basename(sceneFile, '.json'));
  rmSync(dir, {recursive: true, force: true});
  const T = await build(sceneFile, dir);
  mkdirSync(dirname(resolve(output)), {recursive: true});
  const cli = join(dirname(require.resolve('hyperframes/package.json')), 'bin/hyperframes.mjs');
  const start = Date.now();
  // CPU rendering (SwiftShader) keeps output identical across machines.
  run(process.execPath, [cli, 'render', dir, '-c', 'index.html', '--fps', String(T.fps),
    '--quality', 'high', '--workers', String(workers), '--no-browser-gpu', '--quiet', '-o', resolve(output)]);
  console.log(`${output}  ${T.duration}s video  rendered in ${((Date.now() - start) / 1000).toFixed(1)}s`);
  return output;
}

async function demo(all) {
  const names = all ? DEMO : ['tree'];
  const files = [];
  for (const name of names) files.push(await render(join(ROOT, 'examples', name + '.json'), join('out', name + '.mp4')));
  if (all) {
    const list = join(ROOT, 'out/.build/concat.txt');
    writeFileSync(list, files.map(f => `file '${resolve(f)}'\n`).join(''));
    run('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy',
      '-movflags', '+faststart', 'out/demo.mp4']);
    console.log('out/demo.mp4');
  }
}

const USAGE = `Usage:
  code-matrix build  <scene.json> [out-dir]     write index.html for HyperFrames (default out/<name>)
  code-matrix render <scene.json> [out.mp4]     build and render an MP4 (default out/<name>.mp4)
  code-matrix demo   [--all]                    render the tree example (or all three + out/demo.mp4)`;

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [command, file, target] = process.argv.slice(2);
  try {
    if (command === 'build' && file) {
      const out = target ?? join('out', basename(file, '.json'));
      console.log(await build(file, out), '->', join(out, 'index.html'));
    } else if (command === 'render' && file) {
      await render(file, target ?? join('out', basename(file, '.json') + '.mp4'));
    } else if (command === 'demo') {
      await demo(process.argv.includes('--all'));
    } else {
      console.log(USAGE);
      process.exitCode = command ? 1 : 0;
    }
  } catch (error) {
    console.error('code-matrix:', error.message);
    process.exitCode = 1;
  }
}
