// Scene times are global in the word file, local in HyperFrames.
export function clock(board, id, input, cues) {
  const scene = board.scenes.find(s => s.id === id);
  const { fps } = board;
  if (!scene || ![fps, scene.frames, scene.start_frame].every(Number.isInteger)
      || fps <= 0 || scene.frames <= 0 || scene.start_frame < 0)
    throw Error('Invalid scene frame clock: ' + id);
  const start = scene.start_frame / fps, duration = scene.frames / fps;
  const words = Array.isArray(input) ? input : input.words ?? input.characters;
  const clean = s => s.replace(/[\s\p{P}]/gu, '');
  let text = '', times = [], last = -Infinity;
  for (const row of words) {
    const piece = row.text ?? row.word ?? row.character;
    if (typeof piece !== 'string' || !Number.isFinite(row.start)
        || !Number.isFinite(row.end) || row.end < row.start || row.start < last)
      throw Error('Invalid or unordered voice/words.json');
    last = row.start;
    if (row.end <= start || row.start >= start + duration) continue;
    const part = clean(piece);
    text += part;
    times.push(...Array(part.length).fill(Math.max(0, row.start - start)));
  }
  const beats = {};
  for (const key of ['form', 'act', 'read', 'resume']) {
    const spec = cues[key];
    const needle = clean(typeof spec === 'string' ? spec : spec?.word ?? '');
    const hits = [];
    if (needle) for (let i = text.indexOf(needle); i >= 0; i = text.indexOf(needle, i+1)) hits.push(i);
    const n = spec?.occurrence ?? 1;
    if (!Number.isInteger(n) || hits[n-1] === undefined || (hits.length > 1 && !spec.occurrence))
      throw Error('Missing or ambiguous cue ' + key + ': ' + needle);
    beats[key] = times[hits[n-1]];
  }
  const {form,act,read,resume} = beats;
  if (!(form < act && act < read && read < resume && resume < duration))
    throw Error('Cues must be ordered in scene: form, act, read, resume');
  return {id, fps, duration, ...beats};
}
