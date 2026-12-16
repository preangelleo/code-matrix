// God's Eye View inspired orbital telemetry template (MIT-inspired visual language).
// Draws a rotating wireframe globe with latitude/longitude graticule, tilted orbital track,
// and tracked satellite lock-on driven by Keplerian circular orbital speed.
export default function orbital({m,tag,label,serif,T,step,mix}) {
  const R = 6371, V0 = 7910;
  function speed(alt) {
    const k = R / (R + alt);
    return Math.round(V0 * Math.sqrt(k));
  }
  function draw(t) {
    const pause = Math.min(.6, (T.read - T.act) / 4);
    const settle = Math.min(1, (T.duration - T.resume) / 4);
    const u = step(T.act, T.read - pause, t) * .65 + step(T.resume + settle, T.duration - settle, t) * .35;
    const alt = Math.round(mix(420, 35786, u)); // LEO (ISS) -> GEO
    const cx = 1160, cy = 530, rad = 310;
    // Globe body shading (dark side -> lit rim)
    m.beginPath(); m.arc(cx, cy, rad, 0, Math.PI * 2);
    m.fillStyle = tag(1, .55); m.fill();
    m.beginPath(); m.arc(cx - 48, cy - 42, rad * .82, 0, Math.PI * 2);
    m.fillStyle = tag(2, .72); m.fill();
    m.beginPath(); m.arc(cx - 105, cy - 95, rad * .46, 0, Math.PI * 2);
    m.fillStyle = tag(3, .92); m.fill();
    // Latitude & longitude graticule
    m.lineWidth = 10; m.strokeStyle = tag(5, .82);
    for (const lat of [-.55, -.25, .05, .35, .62]) {
      const ry = rad * Math.cos(lat * Math.PI * .5), y = cy + rad * Math.sin(lat * Math.PI * .5);
      m.beginPath(); m.ellipse(cx, y, ry, ry * .16, 0, 0, Math.PI * 2); m.stroke();
    }
    const spin = t * .28;
    for (let i = 0; i < 6; i++) {
      const a = spin + (i / 6) * Math.PI;
      const rx = Math.max(12, Math.abs(Math.cos(a)) * rad);
      m.beginPath(); m.ellipse(cx, cy, rx, rad, 0, 0, Math.PI * 2); m.stroke();
    }
    // Outer orbital ring expanding with altitude
    const orbR = mix(370, 480, u);
    m.lineWidth = 16; m.strokeStyle = tag(5, .95);
    m.beginPath(); m.ellipse(cx, cy, orbR, orbR * .34, -.22, 0, Math.PI * 2); m.stroke();
    // Tracked satellite beacon
    const satA = t * mix(1.4, .45, u);
    const sx = cx + Math.cos(satA) * orbR * Math.cos(-.22) - Math.sin(satA) * orbR * .34 * Math.sin(-.22);
    const sy = cy + Math.cos(satA) * orbR * Math.sin(-.22) + Math.sin(satA) * orbR * .34 * Math.cos(-.22);
    m.beginPath(); m.arc(sx, sy, 28, 0, Math.PI * 2);
    m.fillStyle = tag(4, 1); m.fill();
    return {alt, v: speed(alt)};
  }
  function overlay(t, st, title) {
    label(title, 118, 290, 90, 3, serif);
    label('ALT   ' + String(st.alt).padStart(5, ' ') + ' KM', 124, 412, 36, 5);
    label('SPEED ' + st.v + ' M/S', 124, 488, 36, 2);
    label((st.v / 1000).toFixed(2) + ' km/s', 118, 665, 118, 4);
  }
  return {rule: speed, draw, overlay};
}
