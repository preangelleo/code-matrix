export default function bridge({m,tag,label,serif,hash,T,step}) {
  function ripple(y, t) {
    const wave = Math.sin(y / 9 - t * 3);
    return wave * y * 0.24;
  }
  function draw(t) {
    const water=713, moon=410-134*step(T.form,T.read,t)-44*step(T.resume,T.duration,t);
    const wind=step(T.act,T.act+1,t);
    const box=(x,y,w,h,k,v=1)=>{
      m.fillStyle=tag(k,v);m.fillRect(x,y,w,h);
    };
    const line=(x,y,u,v,w,k,light=1)=>{
      m.beginPath();m.moveTo(x,y);m.lineTo(u,v);
      m.lineWidth=w;m.strokeStyle=tag(k,light);m.stroke();
    };
    // Moon and its broken reflection share the same horizontal centre.
    m.beginPath();m.arc(1395,moon,194,0,Math.PI*2);m.fillStyle=tag(4);m.fill();
    for(let i=0;i<7;i++){
      const x=(i*361+t*26)%2450-300;
      if(x<555 && i<4) continue;
      box(x,166+i*49,130+i*15,12,7,.65);
    }
    for(let i=0;i<59;i++){
      const x=i*34, h=48+hash(i)*134+120*Math.pow(Math.cos(i*.16),8);
      box(x,water-h,32,h,1,.39);
      if(i%5===0) box(x+12,water-h-44,6,44,2);
      for(let j=1;j<h/24;j++) if(hash(i*34+j)>.4)
        box(x+5,water-h+j*23,16,10,j%4?5:4,.86);
    }
    const road=584;
    // Paired pylons and catenary-like quadratic spans.
    for(const x of [685,1615]) {
      for(const sign of [-1,1]) {
        const u=x+sign*28;
        line(u,191,u+sign*9,water,38,1);
        line(u+12,191,u+sign*9+12,water,13,3);
        box(u-5,166,16,20,4);
      }
      for(let j=0;j<4;j++) box(x-30,216+100*j,60,28,2);
      box(x-80,674,160,39,5);
    }
    const cable=x=>x<685 ? 200+355*(1-Math.pow(x/685,2))
      : x<1615 ? 200+268*(1-((x-1150)/465)**2)
      : 200+340*(1-((2250-x)/635)**2);
    for(let x=0;x<1920;x+=8) {
      const y=cable(x);
      if(x%48===0) line(x,y,x,road,12,2);
      line(x,y,x+8,cable(x+8),22,3);
      line(x,y+36,x+8,cable(x+8)+36,10,5);
    }
    box(0,road,1920,58,1);
    box(0,road,1920,13,4);
    box(0,road+40,1920,12,2);
    for(let i=0;i<14;i++){
      const x=(i*329+t*(i%2?144:-180)+4000)%2130-120;
      box(x,road-19,46,17,5);
      box(x+(i%2?36:0),road-19,14,17,3);
    }
    for(let y=0;y<207;y+=12) {
      const d=wind*ripple(y,t);
      for(let i=0;i<24;i++) {
        const x=i*84+hash(y+i)*60;
        const spec=Math.abs(x-1395-d)<(175-.38*y);
        box(x+d,water+y,16+hash(i+y)*70,10,spec?4:i%2?5:1,
            (.98-y/440)*(.7+.3*Math.sin(t*3+i+y)));
      }
      box(1360+d,water+y,90,11,4,1-y/480);
    }
    return wind;
  }
  function overlay(t,wind,title) {
    label(title,116,201,94,3,serif);
    label('x += ripple(y, t)',123,269,32,5);
  }
  return {rule:ripple,draw,overlay};
}
