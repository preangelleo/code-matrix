// Code Matrix v2.2 — Noir Brand Canvas + Blue Print / Hacker / CIA Style Tactical HUD & Instrumentation Primitives
// Visual grammar inspired by bilawalsidhu/gods-eye-view (Copyright (c) 2026 Bilawal Sidhu, MIT License)
// and owner's 2026-12-16 directives: lock brand background Noir #2c2b26 and keep code rain (code-rain.mjs)
// visible on every scene; apply cold low-saturation cyan-blue accents to lines, ticks, HUD, text & glow,
// sparse orange-red alerts; prefer transparent > translucent > opaque cards and dashed > solid borders.
// Clean-room implementation tailored for Agent J HyperFrames deterministic rendering (pure function of t,
// 4K DPR-safe). No third-party datasets included.
// Style guidance only — no programmatic gate is enforced by this module.

export const HUD_DEFAULTS = {
  alpha: { hot: 0.94, ink: 0.78, dim: 0.54, edge: 0.28, hairline: 0.22 },
  bracket: { arm: 24, width: 1.5, insetX: 34, insetTop: 28, insetBottom: 30 },
  scanline: { pitchPx: 4, alpha: 0.05 },
  vignette: { edgeAlpha: 0.46 },
  plate: { bg: 'rgba(20, 20, 18, 0.34)', borderStyle: 'dashed', borderAlpha: 0.42, radiusPx: 2 },
  subtitleBandPx: 140,
};

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Format deterministic mission timecode T+00:MM:SS.CC from seconds t. */
export function hudTimecode(t) {
  const s = Math.max(0, Number(t) || 0);
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(Math.floor(s % 60)).padStart(2, '0');
  const cc = String(Math.floor((s % 1) * 100)).padStart(2, '0');
  return `T+00:${mm}:${ss}.${cc}`;
}

/** Deterministic UTC stamp advancing from a base ISO second with t. */
export function hudUtcStamp(t, base = '2026-12-16 02:25:39') {
  const s = Math.max(0, Number(t) || 0);
  const parts = base.split(/[: ]/);
  const hh = Number(parts[1] || 0), mm = Number(parts[2] || 0), ss = Number(parts[3] || 0);
  const totalMs = Math.round((hh * 3600 + mm * 60 + ss + s) * 1000);
  const nh = String(Math.floor(totalMs / 3600000) % 24).padStart(2, '0');
  const nm = String(Math.floor(totalMs / 60000) % 60).padStart(2, '0');
  const ns = String(Math.floor(totalMs / 1000) % 60).padStart(2, '0');
  const nms = String(totalMs % 1000).padStart(3, '0');
  return `${parts[0]} ${nh}:${nm}:${ns}.${nms} UTC`;
}

/**
 * Deterministic rolling/jumping telemetry counter (pure function of t).
 * Gives the CIA/Hacker live-ingestion readout feel without nondeterministic randomness.
 */
export function hudRollNumber(t, from, to, { t0 = 0, t1 = 8, jitter = 0, decimals = 0, suffix = '' } = {}) {
  const u = Math.max(0, Math.min(1, (t - t0) / Math.max(0.001, t1 - t0)));
  const ease = 1 - Math.pow(1 - u, 2.2);
  const stepTick = Math.floor(t * 12);
  const hash = Math.sin(stepTick * 12.9898 + from * 0.13) * 43758.5453;
  const noise = jitter ? ((hash - Math.floor(hash)) * 2 - 1) * jitter * (u < 0.96 ? 1 : 0.15) : 0;
  const val = from + (to - from) * ease + noise;
  const formatted = decimals > 0
    ? val.toFixed(decimals)
    : Math.round(val).toLocaleString('en-US');
  return `${formatted}${suffix}`;
}

/**
 * Shared CSS for Code Matrix v2.2 tactical HUD (16:9 long video or 9:16 Shorts).
 * Brand canvas stays locked on Noir #2c2b26 with visible code rain underneath;
 * cold low-saturation cyan-blue (#78dedc / #71bbde / #6a9bcc / #c4f0f0) is used on lines, ticks, HUD,
 * text & glow, with sparse #d97757 warning accents. Cards prefer transparent/translucent + dashed borders.
 */
export function hudCss({ portrait = false, scanlines = true, vignette = true, blueprintGrid = true } = {}) {
  const bx = portrait ? 24 : 34;
  const bt = portrait ? 34 : 26;
  const bb = portrait ? 260 : 34;
  return `
/* Code Matrix v2.2 — Noir Brand Canvas + Blue Print / Hacker / CIA Tactical HUD (MIT-inspired visual language) */
.gev-blueprint-grid{position:absolute;inset:0;pointer-events:none;z-index:2;opacity:${blueprintGrid ? 0.38 : 0};
  background-image:
    linear-gradient(to right, rgba(120,222,220,0.06) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(120,222,220,0.06) 1px, transparent 1px),
    linear-gradient(to right, rgba(113,187,222,0.12) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(113,187,222,0.12) 1px, transparent 1px);
  background-size:40px 40px, 40px 40px, 200px 200px, 200px 200px;
  background-position:0 0, 0 0, 0 0, 0 0}
.gev-vignette{position:absolute;inset:0;pointer-events:none;z-index:10;
  background:${vignette ? 'radial-gradient(ellipse 78% 76% at 50% 48%, transparent 56%, rgba(20,20,18,0.22) 84%, rgba(14,14,12,0.52) 100%)' : 'none'}}
.gev-scanlines{position:absolute;inset:0;pointer-events:none;z-index:11;
  background:${scanlines ? 'repeating-linear-gradient(to bottom, transparent 0px, transparent 3px, rgba(16,16,14,0.08) 3px, rgba(16,16,14,0.08) 4px)' : 'none'}}
.gev-hud{position:absolute;inset:0;pointer-events:none;z-index:12;
  font-family:"DejaVu Sans Mono","JetBrains Mono",monospace;font-variant-numeric:tabular-nums slashed-zero;
  letter-spacing:0.14em;text-transform:uppercase;color:color-mix(in srgb,var(--cm-structure,#78dedc) 82%,transparent)}
.gev-corner{position:absolute;width:24px;height:24px;pointer-events:none}
.gev-corner.tl{left:${bx}px;top:${bt}px;border-top:1.5px solid color-mix(in srgb,var(--cm-structure,#78dedc) 82%,transparent);border-left:1.5px solid color-mix(in srgb,var(--cm-structure,#78dedc) 82%,transparent)}
.gev-corner.tr{right:${bx}px;top:${bt}px;border-top:1.5px solid color-mix(in srgb,var(--cm-structure,#78dedc) 82%,transparent);border-right:1.5px solid color-mix(in srgb,var(--cm-structure,#78dedc) 82%,transparent)}
.gev-corner.bl{left:${bx}px;bottom:${bb}px;border-bottom:1.5px solid color-mix(in srgb,var(--cm-structure,#78dedc) 82%,transparent);border-left:1.5px solid color-mix(in srgb,var(--cm-structure,#78dedc) 82%,transparent)}
.gev-corner.br{right:${bx}px;bottom:${bb}px;border-bottom:1.5px solid color-mix(in srgb,var(--cm-structure,#78dedc) 82%,transparent);border-right:1.5px solid color-mix(in srgb,var(--cm-structure,#78dedc) 82%,transparent)}
.gev-meta{position:absolute;font-size:${portrait ? 12 : 13}px;line-height:1.55;font-weight:600;
  text-shadow:0 1px 4px rgba(0,0,0,0.92)}
.gev-meta.tl{left:${bx + 14}px;top:${bt + 10}px}
.gev-meta.tr{right:${bx + 14}px;top:${bt + 10}px;text-align:right}
.gev-meta.bl{left:${bx + 14}px;bottom:${bb + 10}px}
.gev-meta.br{right:${bx + 14}px;bottom:${bb + 10}px;text-align:right}
.gev-top-banner{position:absolute;top:${bt + 8}px;left:50%;transform:translateX(-50%);
  font-size:12px;font-weight:700;letter-spacing:0.26em;color:color-mix(in srgb,var(--cm-structure,#78dedc) 88%,transparent);
  text-shadow:0 0 10px rgba(120,222,220,0.35)}
.gev-bottom-status{position:absolute;bottom:${portrait ? 270 : 40}px;left:50%;transform:translateX(-50%);
  font-size:12px;font-weight:700;letter-spacing:0.20em;color:var(--cm-warning,#d97757);
  text-shadow:0 0 8px rgba(217,119,87,0.35)}
.gev-counter{position:absolute;left:${bx + 14}px;top:${portrait ? 128 : 132}px;pointer-events:none}
.gev-counter-lbl{font-size:12px;font-weight:700;letter-spacing:0.18em;color:color-mix(in srgb,var(--cm-structure,#78dedc) 85%,transparent);margin-bottom:4px}
.gev-counter-val{font-size:${portrait ? 42 : 52}px;line-height:1.0;font-weight:700;letter-spacing:0.04em;
  color:var(--cm-form-lit,#c4f0f0);text-shadow:0 0 16px rgba(120,222,220,0.38)}
.gev-counter-rule{margin-top:8px;height:1.5px;width:240px;background:linear-gradient(to right, var(--cm-structure,#78dedc), rgba(120,222,220,0.12))}
.gev-telemetry{position:absolute;right:${bx + 16}px;bottom:${portrait ? 310 : 190}px;width:${portrait ? 300 : 340}px;
  font-size:12px;line-height:1.85;letter-spacing:0.12em}
.gev-trow{display:flex;align-items:baseline;justify-content:space-between;gap:8px}
.gev-trow-k{color:color-mix(in srgb,var(--cm-form-lit,#c4f0f0) 72%,transparent);white-space:nowrap}
.gev-trow-dots{flex:1;border-bottom:1px dotted rgba(120,222,220,0.28);transform:translateY(-4px)}
.gev-trow-v{color:var(--cm-structure,#78dedc);font-weight:700;white-space:nowrap}
.gev-trow-v.warn{color:var(--cm-warning,#d97757)}
.gev-hot{color:color-mix(in srgb,var(--cm-form-lit,#c4f0f0) 94%,transparent)}
.gev-dim{color:color-mix(in srgb,var(--cm-structure-deep,#6a9bcc) 72%,transparent)}
.gev-cyan{color:var(--cm-structure,#78dedc)}
.gev-warn{color:var(--cm-warning,#d97757)}
.gev-dot{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:7px;vertical-align:middle;
  background:var(--cm-structure,#78dedc);box-shadow:0 0 8px var(--cm-structure,#78dedc)}
.gev-dot.live{background:var(--cm-structure,#78dedc);box-shadow:0 0 8px var(--cm-structure,#78dedc)}
.gev-dot.warn{background:var(--cm-warning,#d97757);box-shadow:0 0 8px var(--cm-warning,#d97757)}
.gev-badge{display:inline-flex;align-items:center;gap:7px;padding:4px 10px;border-radius:2px;
  background:rgba(20,20,18,0.38);border:1px dashed color-mix(in srgb,var(--cm-structure,#78dedc) 52%,transparent);
  font:600 12px/1.2 "DejaVu Sans Mono",monospace;letter-spacing:0.14em;color:var(--cm-form-lit,#c4f0f0)}
.gev-badge::before{content:"";width:6px;height:6px;background:var(--cm-warning,#d97757);display:inline-block}
.gev-plate{background:rgba(20,20,18,0.34);border:1px dashed color-mix(in srgb,var(--cm-structure,#78dedc) 42%,transparent);
  border-radius:2px;box-shadow:0 4px 18px rgba(0,0,0,0.28)}
.gev-plate.clear{background:transparent;box-shadow:none}
.gev-cjk{letter-spacing:0.02em;text-transform:none}
`;
}

/** Render deterministic 4-corner Keyhole HUD HTML overlay with optional counter & dotted telemetry table. */
export function hudHtml({
  channel = 'AGENT-J // OBSERVER-1',
  state = 'ANALYZING',
  code = 'SYS // 01',
  topCenter = '',
  bottomLeft = '',
  bottomRight = '',
  bottomCenter = '',
  counter = null,       // { label: 'OBSERVATIONS IN VIEW', value: '0', id: 'gev-counter-val' }
  telemetryRows = null, // [{ k: 'SIGNAL INTEGRITY', v: '98.4%', id?: 'tr-1', warn?: false }]
  dotClass = 'warn',
  scanlines = true,
  vignette = true,
  blueprintGrid = true,
} = {}) {
  const counterHtml = counter ? `<div class="gev-counter">
    <div class="gev-counter-lbl">${esc(counter.label)}</div>
    <div class="gev-counter-val" id="${esc(counter.id || 'gev-counter-val')}">${esc(counter.value ?? '0')}</div>
    <div class="gev-counter-rule"></div>
  </div>` : '';
  const rowsHtml = telemetryRows?.length ? `<div class="gev-telemetry">${
    telemetryRows.map((r, i) => `<div class="gev-trow">
      <span class="gev-trow-k">${esc(r.k)}</span>
      <span class="gev-trow-dots"></span>
      <span class="gev-trow-v${r.warn ? ' warn' : ''}"${r.id ? ` id="${esc(r.id)}"` : ` id="gev-tr-${i}"`}>${esc(r.v)}</span>
    </div>`).join('')
  }</div>` : '';
  return `${blueprintGrid ? '<div class="gev-blueprint-grid"></div>' : ''}${vignette ? '<div class="gev-vignette"></div>' : ''}${scanlines ? '<div class="gev-scanlines"></div>' : ''}
<div class="gev-hud" aria-hidden="true">
  <div class="gev-corner tl"></div><div class="gev-corner tr"></div>
  <div class="gev-corner bl"></div><div class="gev-corner br"></div>
  <div class="gev-meta tl"><div class="gev-cyan">${esc(channel)}</div><div class="gev-warn"><span class="gev-dot ${esc(dotClass)}"></span>STATE · ${esc(state)}</div></div>
  <div class="gev-meta tr"><div class="gev-warn" id="gev-utc">2026-12-16 02:25:39.000 UTC</div><div class="gev-dim"><span id="gev-tc">T+00:00:00.00</span> · ${esc(code)}</div></div>
  ${topCenter ? `<div class="gev-top-banner">${esc(topCenter)}</div>` : ''}
  ${counterHtml}
  ${rowsHtml}
  ${bottomLeft ? `<div class="gev-meta bl gev-dim">${esc(bottomLeft)}</div>` : ''}
  ${bottomCenter ? `<div class="gev-bottom-status" id="gev-bottom-status">${esc(bottomCenter)}</div>` : ''}
  ${bottomRight ? `<div class="gev-meta br gev-dim">${esc(bottomRight)}</div>` : ''}
</div>`;
}

/** Reusable SVG <defs> for crisp cyan blueprint glow, laser scan beam & radar sweep gradient. */
export function svgHudDefs() {
  return `<defs>
  <filter id="gev-glow" filterUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080">
    <feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <filter id="gev-glow-soft" filterUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080">
    <feGaussianBlur stdDeviation="5.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <linearGradient id="gev-beam-grad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="var(--cm-structure,#78dedc)" stop-opacity="0"/>
    <stop offset="80%" stop-color="var(--cm-structure,#78dedc)" stop-opacity="0.18"/>
    <stop offset="100%" stop-color="var(--cm-form-lit,#c4f0f0)" stop-opacity="0.88"/>
  </linearGradient>
  <linearGradient id="gev-warn-beam" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="var(--cm-warning,#d97757)" stop-opacity="0"/>
    <stop offset="82%" stop-color="var(--cm-warning,#d97757)" stop-opacity="0.22"/>
    <stop offset="100%" stop-color="var(--cm-warning,#d97757)" stop-opacity="0.85"/>
  </linearGradient>
</defs>`;
}

/** Edge ruler tick marks along all four margins + subtle blueprint crosshairs (CIA / Blueprint frame). */
export function svgEdgeRulers(W = 1920, H = 1080, { step = 48, color = 'var(--cm-structure,#78dedc)' } = {}) {
  const parts = [];
  for (let x = 96; x <= W - 96; x += step) {
    const major = (x - 96) % (step * 4) === 0;
    const len = major ? 9 : 4;
    const op = major ? 0.34 : 0.16;
    parts.push(`<line x1="${x}" y1="16" x2="${x}" y2="${16 + len}" stroke="${color}" stroke-width="1" stroke-opacity="${op}"/>`);
    parts.push(`<line x1="${x}" y1="${H - 16}" x2="${x}" y2="${H - 16 - len}" stroke="${color}" stroke-width="1" stroke-opacity="${op}"/>`);
  }
  for (let y = 96; y <= H - 96; y += step) {
    const major = (y - 96) % (step * 4) === 0;
    const len = major ? 9 : 4;
    const op = major ? 0.34 : 0.16;
    parts.push(`<line x1="18" y1="${y}" x2="${18 + len}" y2="${y}" stroke="${color}" stroke-width="1" stroke-opacity="${op}"/>`);
    parts.push(`<line x1="${W - 18}" y1="${y}" x2="${W - 18 - len}" y2="${y}" stroke="${color}" stroke-width="1" stroke-opacity="${op}"/>`);
  }
  return `<g class="gev-rulers" opacity="0.9">${parts.join('')}</g>`;
}

/** Sweeping blueprint orbital trajectories crossing the 16:9 canvas (like owner-ref-frame.jpg). */
export function svgOrbitalArcs(W = 1920, H = 1080, { color = 'var(--cm-structure-deep,#6a9bcc)', accent = 'var(--cm-structure,#78dedc)' } = {}) {
  return `<g class="gev-orbits">
  <path id="orb-arc-1" d="M -80 ${Math.round(H * 0.25)} Q ${Math.round(W * 0.50)} ${Math.round(H * 0.08)} ${W + 80} ${Math.round(H * 0.29)}" fill="none" stroke="${color}" stroke-width="1.35" stroke-opacity="0.46"/>
  <path id="orb-arc-2" d="M -80 ${Math.round(H * 0.265)} Q ${Math.round(W * 0.50)} ${Math.round(H * 0.095)} ${W + 80} ${Math.round(H * 0.31)}" fill="none" stroke="${accent}" stroke-width="0.85" stroke-opacity="0.28"/>
  <path id="orb-arc-3" d="M ${Math.round(W * 0.24)} -40 L ${Math.round(W * 0.78)} ${H + 40}" fill="none" stroke="${color}" stroke-width="1.0" stroke-opacity="0.34"/>
  <path id="orb-arc-4" d="M ${Math.round(W * 0.28)} -40 L ${Math.round(W * 0.82)} ${H + 40}" fill="none" stroke="${accent}" stroke-width="0.7" stroke-opacity="0.22" stroke-dasharray="5 9"/>
  <ellipse cx="${Math.round(W * 0.50)}" cy="${Math.round(H * 0.50)}" rx="${Math.round(W * 0.46)}" ry="${Math.round(H * 0.62)}" fill="none" stroke="${color}" stroke-width="0.8" stroke-opacity="0.20"/>
  <circle id="orb-comet-1" cx="0" cy="0" r="3.2" fill="var(--cm-form-lit,#c4f0f0)" filter="url(#gev-glow)"/>
  <circle id="orb-comet-2" cx="0" cy="0" r="2.6" fill="var(--cm-warning,#d97757)" filter="url(#gev-glow)"/>
</g>`;
}

/** Update orbital comet markers deterministically along the sweeping arcs. */
export function updateOrbitalComets(root, t, W = 1920, H = 1080) {
  const c1 = root.querySelector('#orb-comet-1');
  if (c1) {
    const u = (t * 0.11 + 0.18) % 1;
    const x0 = -80, y0 = H * 0.25, cx = W * 0.5, cy = H * 0.08, x1 = W + 80, y1 = H * 0.29;
    const omt = 1 - u;
    const x = omt * omt * x0 + 2 * omt * u * cx + u * u * x1;
    const y = omt * omt * y0 + 2 * omt * u * cy + u * u * y1;
    c1.setAttribute('cx', x.toFixed(1));
    c1.setAttribute('cy', y.toFixed(1));
  }
  const c2 = root.querySelector('#orb-comet-2');
  if (c2) {
    const u = (t * 0.14 + 0.62) % 1;
    const x = W * 0.24 + u * (W * 0.54);
    const y = -40 + u * (H + 80);
    c2.setAttribute('cx', x.toFixed(1));
    c2.setAttribute('cy', y.toFixed(1));
  }
}

/** Crisp 4-corner L-brackets (or 2-corner diagonal half-brackets for static anchors). */
export function svgCornerBrackets(x, y, w, h, { arm = 16, color = 'var(--cm-structure,#78dedc)', strokeWidth = 1.6, half = false } = {}) {
  const x2 = x + w, y2 = y + h, a = Math.min(arm, w * 0.35, h * 0.35);
  const tl = `M${x} ${y + a} V${y} H${x + a}`;
  const br = `M${x2 - a} ${y2} H${x2} V${y2 - a}`;
  const tr = `M${x2 - a} ${y} H${x2} V${y + a}`;
  const bl = `M${x} ${y2 - a} V${y2} H${x + a}`;
  const d = half ? `${tl} ${br}` : `${tl} ${tr} ${br} ${bl}`;
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="square"/>`;
}

/** Screen-space detection bounding box + single-line callsign/metric tag. */
export function svgDetectionBox(x, y, w, h, callsign, metric = '', { color = 'var(--cm-structure,#78dedc)', half = false, id = '' } = {}) {
  const brackets = svgCornerBrackets(x, y, w, h, { arm: Math.max(8, Math.min(18, Math.min(w, h) * 0.26)), color, strokeWidth: 1.7, half });
  const tagW = Math.max(96, (callsign.length + metric.length + 2) * 8.6 + 18);
  const ty = y - 24;
  return `<g${id ? ` id="${esc(id)}"` : ''} class="gev-detect">
  <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" fill-opacity="0.04" stroke="${color}" stroke-opacity="0.34" stroke-width="0.9" stroke-dasharray="4 3"/>
  ${brackets}
  <rect x="${x}" y="${ty}" width="${tagW}" height="20" rx="2" fill="rgba(20,20,18,0.48)" stroke="${color}" stroke-opacity="0.56" stroke-width="0.9" stroke-dasharray="4 3"/>
  <text x="${x + 7}" y="${ty + 14}" font-size="11.5" font-weight="600" letter-spacing="1.2" fill="${color}" stroke="none" class="M">${esc(callsign)}${metric ? `<tspan fill="var(--cm-text,#faf9f5)" fill-opacity="0.78" dx="8">${esc(metric)}</tspan>` : ''}</text>
</g>`;
}

/** World/diagram anchored SVG leader callout (anchor dot + outer ring + 1.35px leader + transparent/translucent dashed plate). */
export function svgLeaderCallout(ax, ay, lx, ly, title, sub = '', { color = 'var(--cm-structure,#78dedc)', align = 'left', id = '', clear = false } = {}) {
  const elbowX = align === 'left' ? lx - 14 : lx + 14;
  const textX = align === 'left' ? lx + 12 : lx - 12;
  const anchor = align === 'left' ? 'start' : 'end';
  const pw = Math.max(156, Math.max(title.length * 19, sub.length * 10.5) + 28);
  const ph = sub ? 54 : 34;
  const px = align === 'left' ? lx : lx - pw;
  const py = ly - ph / 2;
  const plateFill = clear ? 'none' : 'rgba(20,20,18,0.42)';
  return `<g${id ? ` id="${esc(id)}"` : ''} class="gev-callout">
  <circle cx="${ax}" cy="${ay}" r="9" fill="none" stroke="${color}" stroke-width="1.2" stroke-opacity="0.78"/>
  <circle cx="${ax}" cy="${ay}" r="3.2" fill="${color}" stroke="var(--cm-background,#2c2b26)" stroke-width="1.5"/>
  <polyline class="gev-leader" points="${ax},${ay} ${elbowX},${ly} ${lx},${ly}" fill="none" stroke="${color}" stroke-width="1.35" stroke-opacity="0.86"/>
  <rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="2" fill="${plateFill}" stroke="${color}" stroke-opacity="0.46" stroke-width="0.9" stroke-dasharray="5 3"/>
  ${svgCornerBrackets(px, py, pw, ph, { arm: 8, color, strokeWidth: 1.4, half: true })}
  <text x="${textX}" y="${py + 22}" font-size="21" fill="var(--cm-text,#faf9f5)" text-anchor="${anchor}" stroke="none" class="T">${esc(title)}</text>
  ${sub ? `<text x="${textX}" y="${py + 43}" font-size="11.5" fill="${color}" fill-opacity="0.88" text-anchor="${anchor}" stroke="none" class="M" letter-spacing="1.2">${esc(sub)}</text>` : ''}
</g>`;
}

/**
 * Multi-layer 360-degree precision azimuth degree ring (matching owner-ref-frame.jpg):
 * Main bright cyan ring + inner fine ring + outer dashed tracking ring + 2.5°/15°/30°/90° ticks + cardinal labels.
 */
export function svgAzimuthRing(cx, cy, r, { color = 'var(--cm-structure,#78dedc)', chevrons = 4, id = '', fineTicks = true } = {}) {
  const step = fineTicks ? 2.5 : 5;
  const parts = [
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="1.5" stroke-opacity="0.72"/>`,
    `<circle cx="${cx}" cy="${cy}" r="${r - 12}" fill="none" stroke="${color}" stroke-width="0.7" stroke-opacity="0.28" stroke-dasharray="2 5"/>`,
    `<circle cx="${cx}" cy="${cy}" r="${r + 14}" fill="none" stroke="${color}" stroke-width="0.9" stroke-opacity="0.30" stroke-dasharray="4 7"/>`,
  ];
  for (let deg = 0; deg < 360; deg += step) {
    const rad = (deg - 90) * Math.PI / 180;
    const card = deg % 90 === 0;
    const major = deg % 30 === 0;
    const mid = deg % 10 === 0;
    const len = card ? 14 : major ? 10 : mid ? 6 : 3.2;
    const x1 = cx + Math.cos(rad) * r, y1 = cy + Math.sin(rad) * r;
    const x2 = cx + Math.cos(rad) * (r + len), y2 = cy + Math.sin(rad) * (r + len);
    parts.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${color}" stroke-width="${card ? 1.8 : major ? 1.2 : 0.8}" stroke-opacity="${card ? 0.92 : major ? 0.62 : mid ? 0.36 : 0.22}"/>`);
    if (card) {
      const tx = cx + Math.cos(rad) * (r + 28), ty = cy + Math.sin(rad) * (r + 28) + 4;
      parts.push(`<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" font-size="11.5" font-weight="700" fill="${color}" fill-opacity="0.86" text-anchor="middle" stroke="none" class="M" letter-spacing="1.4">${String(deg).padStart(3, '0')}</text>`);
    }
  }
  for (let i = 0; i < chevrons; i++) {
    const rad = (i / chevrons) * Math.PI * 2 + Math.PI / 4;
    const x = cx + Math.cos(rad) * (r + 5), y = cy + Math.sin(rad) * (r + 5);
    const rot = (rad * 180 / Math.PI) + 90;
    parts.push(`<path d="M-4,4 L0,-4 L4,4" transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rot.toFixed(1)})" fill="none" stroke="var(--cm-form-lit,#c4f0f0)" stroke-width="1.3" stroke-opacity="0.78"/>`);
  }
  return `<g${id ? ` id="${esc(id)}"` : ''} class="gev-azimuth">${parts.join('')}</g>`;
}

/**
 * Reusable Radar Scan Motion Component (董事长 2026-12-16 指定):
 * - Concentric range rings + crosshairs + graduated 360° perimeter ticks
 * - Rotating fan-shaped sweep wedge (multi-slice alpha trail + crisp leading sweep line)
 * - Target blips that flash bright when swept and exponentially decay until the next rotation
 * Call radarScanUpdate(root, t, opts) inside renderAt(t) for deterministic frame-accurate motion.
 */
export function svgRadarScan(cx, cy, r, {
  id = 'gev-radar',
  color = 'var(--cm-structure,#78dedc)',
  warnColor = 'var(--cm-warning,#d97757)',
  rings = 4,
  slices = 18,
  sweepDeg = 54,
  targets = [], // [{ angleDeg, dist, label, warn? }]
} = {}) {
  const parts = [];
  // Concentric range rings
  for (let i = 1; i <= rings; i++) {
    const rr = (r * i) / rings;
    const outer = i === rings;
    parts.push(`<circle cx="${cx}" cy="${cy}" r="${rr.toFixed(1)}" fill="none" stroke="${color}" stroke-width="${outer ? 1.4 : 0.85}" stroke-opacity="${outer ? 0.65 : 0.24}"${outer ? '' : ' stroke-dasharray="3 5"'}/>`);
  }
  // Crosshairs & diagonal spokes
  for (let deg = 0; deg < 180; deg += 45) {
    const rad = deg * Math.PI / 180;
    const dx = Math.cos(rad) * r, dy = Math.sin(rad) * r;
    parts.push(`<line x1="${(cx - dx).toFixed(1)}" y1="${(cy - dy).toFixed(1)}" x2="${(cx + dx).toFixed(1)}" y2="${(cy + dy).toFixed(1)}" stroke="${color}" stroke-width="0.75" stroke-opacity="${deg % 90 === 0 ? 0.28 : 0.14}"/>`);
  }
  // Perimeter ticks
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg - 90) * Math.PI / 180;
    const major = deg % 30 === 0;
    const len = major ? 8 : 3.5;
    parts.push(`<line x1="${(cx + Math.cos(rad) * r).toFixed(1)}" y1="${(cy + Math.sin(rad) * r).toFixed(1)}" x2="${(cx + Math.cos(rad) * (r + len)).toFixed(1)}" y2="${(cy + Math.sin(rad) * (r + len)).toFixed(1)}" stroke="${color}" stroke-width="${major ? 1.2 : 0.7}" stroke-opacity="${major ? 0.62 : 0.25}"/>`);
  }
  // Rotating fan sweep wedge (constructed in local coords around (cx,cy), rotated via transform)
  const wedge = [];
  const stepDeg = sweepDeg / slices;
  for (let i = 0; i < slices; i++) {
    const a0 = (-90 - (i + 1) * stepDeg) * Math.PI / 180;
    const a1 = (-90 - i * stepDeg) * Math.PI / 180;
    const x0 = cx + Math.cos(a0) * r, y0 = cy + Math.sin(a0) * r;
    const x1 = cx + Math.cos(a1) * r, y1 = cy + Math.sin(a1) * r;
    const op = Math.pow(1 - i / slices, 2.0) * 0.28;
    wedge.push(`<path d="M${cx},${cy} L${x0.toFixed(1)},${y0.toFixed(1)} A${r},${r} 0 0,1 ${x1.toFixed(1)},${y1.toFixed(1)} Z" fill="${color}" fill-opacity="${op.toFixed(3)}"/>`);
  }
  // Bright leading sweep line
  wedge.push(`<line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - r}" stroke="var(--cm-form-lit,#c4f0f0)" stroke-width="1.8" stroke-opacity="0.95" filter="url(#gev-glow)"/>`);
  parts.push(`<g id="${esc(id)}-sweep" transform="rotate(0 ${cx} ${cy})">${wedge.join('')}</g>`);
  parts.push(`<circle cx="${cx}" cy="${cy}" r="3.5" fill="var(--cm-form-lit,#c4f0f0)"/>`);

  // Target blips (brightness & ping ring updated dynamically in radarScanUpdate)
  targets.forEach((tg, i) => {
    const rad = (tg.angleDeg - 90) * Math.PI / 180;
    const tx = cx + Math.cos(rad) * (r * tg.dist);
    const ty = cy + Math.sin(rad) * (r * tg.dist);
    const c = tg.warn ? warnColor : color;
    parts.push(`<g id="${esc(id)}-tg-${i}" opacity="0.22">
      <circle id="${esc(id)}-tg-ring-${i}" cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="10" fill="none" stroke="${c}" stroke-width="1.3" stroke-opacity="0.7"/>
      <circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="4.2" fill="${c}" filter="url(#gev-glow)"/>
      ${tg.label ? `<rect x="${(tx + 9).toFixed(1)}" y="${(ty - 11).toFixed(1)}" width="${Math.max(66, tg.label.length * 7.8 + 14)}" height="18" rx="2" fill="rgba(20,20,18,0.48)" stroke="${c}" stroke-opacity="0.54" stroke-width="0.8" stroke-dasharray="4 3"/>
      <text x="${(tx + 15).toFixed(1)}" y="${(ty + 2).toFixed(1)}" font-size="10.5" font-weight="700" letter-spacing="1.1" fill="${c}" stroke="none" class="M">${esc(tg.label)}</text>` : ''}
    </g>`);
  });

  return `<g id="${esc(id)}" class="gev-radar">${parts.join('')}</g>`;
}

/** Deterministic per-frame updater for svgRadarScan (pure function of t). */
export function radarScanUpdate(root, t, {
  id = 'gev-radar',
  cx = 960,
  cy = 540,
  degPerSec = 72, // 1 full sweep every 5s
  startDeg = 0,
  targets = [],
} = {}) {
  const sweepDeg = ((startDeg + t * degPerSec) % 360 + 360) % 360;
  const sweepEl = root.querySelector(`#${id}-sweep`);
  if (sweepEl) sweepEl.setAttribute('transform', `rotate(${sweepDeg.toFixed(2)} ${cx} ${cy})`);
  targets.forEach((tg, i) => {
    const g = root.querySelector(`#${id}-tg-${i}`);
    const ring = root.querySelector(`#${id}-tg-ring-${i}`);
    if (!g) return;
    // Angular lag behind the leading sweep edge (0 = just swept, 360 = about to be swept again)
    const lag = ((sweepDeg - tg.angleDeg) % 360 + 360) % 360;
    const freshness = Math.exp(-lag / 95); // bright immediately after sweep, smooth exponential decay
    const op = 0.16 + 0.84 * freshness;
    g.setAttribute('opacity', op.toFixed(3));
    if (ring) {
      const pingR = 6 + Math.min(22, lag * 0.24);
      const pingOp = Math.max(0, 0.85 * Math.exp(-lag / 55));
      ring.setAttribute('r', pingR.toFixed(1));
      ring.setAttribute('stroke-opacity', pingOp.toFixed(3));
    }
  });
}
