export default function tree({m,tag,label,serif,T,step,mix,hash}) {
  function tips(depth) {
    if (depth === 0) return 1;
    return 2 * tips(depth - 1);
  }
  function draw(t) {
    const pause=Math.min(.6,(T.read-T.act)/4);
    const settle=Math.min(1,(T.duration-T.resume)/4);
    const stage=3+4*step(T.act,T.read-pause,t)+2*step(T.resume+settle,T.duration-settle,t);
    const depth=Math.floor(stage+1e-6);
    function branch(x,y,angle,len,level,id) {
      const growth=level===0?1:step(level-1,level,stage);
      const a=angle+.032*Math.sin(t*2.4+level*.46+id*.24);
      const X=x+len*growth*Math.sin(a),Y=y-len*growth*Math.cos(a);
      m.beginPath();m.moveTo(x,y);m.lineTo(X,Y);
      m.lineWidth=Math.max(14,78*.76**level)*growth;
      m.strokeStyle=tag(level<2?5:level<6?2:3,.95);m.stroke();
      if(level<stage && level<9) {
        for(const sign of [-1,1]) {
          const child=id*2+(sign>0?1:0);
          const split=.45+.32*hash(child*9);
          branch(X,Y,a*.83+sign*split,len*(.71+hash(child)*.11),level+1,child);
        }
      }
      if(level===depth || level>depth) {
        const scale=level===depth ? 1-step(0,.8,stage-depth) : growth;
        const r=mix(41,14,Math.min(1,level/8))*scale;
        m.beginPath();m.ellipse(X,Y,r*.72,r*1.42,a,0,Math.PI*2);
        m.fillStyle=tag(id%4?4:7);m.fill();
      }
    }
    branch(1190,897,0,207,0,1);
    for(let i=0;i<34;i++){
      const span=28+hash(i)*256;
      m.beginPath();m.moveTo(1190,857);
      m.quadraticCurveTo(1160+Math.sin(i)*span*.45,905,1180+Math.sin(i)*span,928);
      m.strokeStyle=tag(i%2?5:1,.75);m.lineWidth=8;m.stroke();
    }
    return depth;
  }
  function overlay(t,depth,title) {
    label(title,126,300,94,3,serif);
    label('depth = '+depth,136,427,42,5);
    label('tips('+depth+')',136,510,42,2);
    label(String(tips(depth)),122,701,182,4);
  }
  return {rule:tips,draw,overlay};
}
