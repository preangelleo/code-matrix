// Serialized into the composition. All motion is a pure function of the word clock.
// Supports 4K DPR scaling and optional God's Eye View tactical HUD overlay (hud param).
export function play(factory, {T, colors, title, captions, sampleCaptions, hud}) {
  const activeCaptions = captions ?? sampleCaptions ?? null;
  const canvas = document.getElementById('world');
  const S = Math.max(1, Math.round((typeof window !== 'undefined' && window.devicePixelRatio) || 1));
  if (S > 1) {
    canvas.style.width = '1920px'; canvas.style.height = '1080px';
    canvas.width = 1920 * S; canvas.height = 1080 * S;
  }
  const ctx = canvas.getContext('2d', {alpha:false});
  ctx.setTransform(S, 0, 0, S, 0, 0);
  const mono = '"DejaVu Sans Mono",monospace', serif = '"Noto Serif CJK SC",serif';
  const step = (a,b,x) => {
    const v = Math.max(0, Math.min(1, (x-a)/(b-a)));
    return v*v*(3-2*v);
  };
  const mix = (a,b,u) => a+(b-a)*u;
  const hash = i => {const v = Math.sin(i*17.27+3.5)*43758.5453; return v-Math.floor(v)};
  function paper(w,h) {
    const c = document.createElement('canvas');
    c.width=w; c.height=h;
    return c;
  }
  function label(str,x,y,size,ink=3,font=mono,align='left',weight=700) {
    ctx.textAlign=align;
    ctx.font=weight+' '+size+'px '+font;
    ctx.fillStyle=colors[ink];
    ctx.fillText(str,x,y);
  }
  const dx=8, dy=12, cols=1920/dx, rows=1080/dy;
  const mask=paper(cols,rows).getContext('2d',{willReadFrequently:true});
  mask.scale(1/dx,1/dy);
  mask.lineJoin=mask.lineCap='round';
  const tag=(ink,light=1)=>'rgb('+ink*32+', '+Math.round(light*255)+', 0)';
  const scene=factory({m:mask,tag,label,serif,hash,mix,step,T});
  const source=scene.rule.toString();
  const stream=source.replace(/\s+/g,' ')+' ';
  const alphabet=[...new Set(stream)];
  const glyph=Object.fromEntries(alphabet.map((c,i)=>[c,i]));
  const atlas=paper(alphabet.length*12*S,colors.length*16*S);
  const a=atlas.getContext('2d');
  a.scale(S,S);
  a.font='bold 13px '+mono;
  colors.forEach((color,k)=>{
    a.fillStyle=color;
    alphabet.forEach((c,i)=>a.fillText(c,i*12+2,k*16+12));
  });
  function stamp(c,x,y,k,light) {
    ctx.globalAlpha=Math.min(1,light);
    ctx.drawImage(atlas,glyph[c]*12*S,k*16*S,12*S,16*S,Math.round(x)-6,Math.round(y)-8,12,16);
  }
  const columns=Array.from({length:cols},(_,i)=>({
    speed:40+hash(i)*108, phase:hash(i+405)*1400, length:6+Math.floor(hash(i+75)*24)
  }));
  function rain(t,intensity) {
    columns.forEach(({speed,phase,length},i)=>{
      if (i%3===0) return;
      const y=(t*speed+phase)%1400-55;
      for (let j=0;j<length;j++) {
        const py=y-j*dy;
        if (py<0 || py>930) continue;
        stamp(stream[(i*41+j)%stream.length],i*dx+4,py,j?1:2,
              intensity*(1-j/length)*(j?0.38:0.65)*step(940,800,py));
      }
    });
  }
  function sample(t) {
    mask.clearRect(0,0,1920,1080);
    mask.save();
    const state=scene.draw(t);
    mask.restore();
    const pixels=mask.getImageData(0,0,cols,rows).data;
    return {pixels,state};
  }
  const charAt=(i)=>stream[(i%cols + Math.floor(i/cols)*37)%stream.length];
  const anchors=sample(T.read).pixels, pools={};
  for (let i=0;i<cols*rows;i++) {
    if (anchors[i*4+3]>80) (pools[charAt(i)]??=[]).push(i);
  }
  const lines=source.replace(/\n  /g,'\n').split('\n');
  const size=Math.min(50,Math.floor(1620/Math.max(...lines.map(l=>l.length))/.603),Math.floor(680/lines.length/1.45));
  const x0=960-Math.max(...lines.map(l=>l.length))*size*.3015;
  const letters=[];
  lines.forEach((line,r)=>[...line].forEach((c,j)=>{
    if (c===' ') return;
    const pool=pools[c] || pools[stream[0]];
    const i=pool?.[Math.floor(hash(letters.length)*pool.length)] ?? 0;
    letters.push({c,x:(i%cols+.5)*dx,y:(Math.floor(i/cols)+.5)*dy,
      X:x0+(j+.5)*size*.602,Y:490+(r-(lines.length-1)/2)*size*1.45,
      color:/\d/.test(c)?4:/[a-zA-Z]/.test(c)?3:5,delay:hash(i)*.24});
  }));
  const rise=Math.min(1.4,(T.act-T.form)*.8);
  const enter=Math.min(1.25,(T.resume-T.read)*.36), exit=Math.min(1.2,(T.duration-T.resume)*.55);
  const hudCfg = hud === true ? {} : (hud || null);
  function drawHud(t) {
    if (!hudCfg) return;
    // Subtle optical radial vignette
    if (hudCfg.vignette !== false) {
      const g = ctx.createRadialGradient(960, 520, 420, 960, 520, 1180);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(8,8,7,0.46)');
      ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080);
    }
    // Subtle 4px CRT scanline trough
    if (hudCfg.scanlines !== false) {
      ctx.globalAlpha = 0.065; ctx.fillStyle = '#000000';
      for (let y = 0; y < 1080; y += 4) ctx.fillRect(0, y + 3, 1920, 1);
    }
    // 4-corner L-brackets & tabular-nums telemetry (clears center & 140px subtitle band)
    if (hudCfg.brackets !== false) {
      const bx = 36, bt = 30, bb = 1038, arm = 22;
      ctx.globalAlpha = 0.72; ctx.strokeStyle = colors[5]; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(bx, bt + arm); ctx.lineTo(bx, bt); ctx.lineTo(bx + arm, bt);
      ctx.moveTo(1920 - bx - arm, bt); ctx.lineTo(1920 - bx, bt); ctx.lineTo(1920 - bx, bt + arm);
      ctx.moveTo(bx, bb - arm); ctx.lineTo(bx, bb); ctx.lineTo(bx + arm, bb);
      ctx.moveTo(1920 - bx - arm, bb); ctx.lineTo(1920 - bx, bb); ctx.lineTo(1920 - bx, bb - arm);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.84;
    const ch = hudCfg.channel || 'AGENT-J // CODE-MATRIX';
    const st = hudCfg.state || 'TRACKING';
    const mm = String(Math.floor(t / 60)).padStart(2, '0');
    const ss = String(Math.floor(t % 60)).padStart(2, '0');
    const cc = String(Math.floor((t % 1) * 100)).padStart(2, '0');
    label(ch, 50, 52, 13, 3, mono, 'left', 600);
    label('● STATE · ' + st, 50, 72, 12, 4, mono, 'left', 600);
    label('T+00:' + mm + ':' + ss + '.' + cc, 1870, 52, 13, 3, mono, 'right', 600);
    label(hudCfg.code || ('SCENE // ' + T.id.toUpperCase()), 1870, 72, 12, 5, mono, 'right', 500);
    ctx.globalAlpha = 1;
  }
  let previous;
  function renderAt(time) {
    const t=Math.max(0,Math.min(T.duration,time));
    if (t===previous) return;
    previous=t;
    const focus=step(T.read,T.read+enter,t)-step(T.resume,T.resume+exit,t);
    const form=.24+.76*step(T.form,T.form+rise,t);
    ctx.globalAlpha=1;
    ctx.fillStyle=colors[0]; ctx.fillRect(0,0,1920,1080);
    rain(t,.49+.44*(1-form)+.22*focus);
    const {pixels,state}=sample(t);
    const wave=95+((t*152)%960);
    for(let i=0;i<cols*rows;i++) {
      const p=i*4, alpha=pixels[p+3];
      if (!alpha) continue;
      const x=(i%cols+.5)*dx, y=(Math.floor(i/cols)+.5)*dy;
      const k=Math.round(pixels[p]/32);
      if (!k || k>=colors.length) continue;
      const d=columns[i%cols];
      const phase=(d.phase+y)%550/550;
      const loose=1-step(phase*.55,.6+phase*.4,form);
      const lift=loose*(140+d.speed*2+phase*270);
      const glint=Math.max(0,1-Math.abs(y-wave+x*.065)/65);
      const edge=!pixels[p+7] || !pixels[p-1] || !pixels[p-4*cols+3];
      const light=(pixels[p+1]/255+.22*glint+(edge ? .16 : 0))*alpha/255;
      stamp(charAt(i),x,y-lift+focus*(1-focus)*phase*410,(glint>.78 && k===2) || (edge && k===1) ? 3 : k,
            light*(1-.66*loose)*(1-.91*focus));
    }
    ctx.globalAlpha=1-step(0,.5,focus);
    scene.overlay(t,state,title);
    if (focus>0) {
      for (const {c,x,y,X,Y,color,delay} of letters) {
        const f=step(delay,1,focus);
        if (f===0) continue;
        ctx.globalAlpha=Math.min(1,f*4);
        const s=Math.round(mix(13,size,f));
        label(c,mix(x,X,f),mix(y,Y,f)+s*.33-105*Math.sin(Math.PI*f),s,color,mono,'center');
      }
    }
    drawHud(t);
    ctx.globalAlpha=1;
    if (activeCaptions) {
      const cue=activeCaptions.findLast(([at])=>t>=at);
      if (cue) label(cue[1],960,1010,44,6,serif,'center');
    }
  }
  renderAt(0);
  const clock={t:0}, tl=window.gsap.timeline({paused:true});
  tl.to(clock,{t:T.duration,duration:T.duration,ease:'none',onUpdate:()=>renderAt(clock.t)},0);
  window.addEventListener('hf-seek',e=>renderAt(e.detail.time));
  window.__timelines=window.__timelines||{};
  window.__timelines[T.id]=tl;
}
