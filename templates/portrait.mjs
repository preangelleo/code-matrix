// Sculpt a profile with light planes. Coordinates are never painted on the output.
export default function portrait({m,tag,label,serif,T,step}) {
  function eyelid(t, blink) {
    const d = (t - blink) / 0.24;
    return 1 - Math.exp(-d * d);
  }
  function draw(t) {
    const breath=Math.sin(t*1.65);
    const open=Math.min(...[T.act,T.act+3.1,T.resume+1.9].map(b=>eyelid(t,b)));
    m.translate(1200,826);
    m.rotate(.022*breath-.034*step(T.act,T.act+1,t));
    m.translate(-1200,-826+5*breath);
    function plane(path,ink,light=1,line=0) {
      const p=new Path2D(path);
      if (!ink) m.globalCompositeOperation='destination-out';
      m.fillStyle=m.strokeStyle=tag(ink,light);
      if(line){m.lineWidth=line;m.stroke(p)} else m.fill(p);
      m.globalCompositeOperation='source-over';
    }
    const bust='M680 917 Q875 838 1002 775 Q1057 740 1040 634 C979 535 872 491 893 319 C909 148 1050 50 1254 54 C1451 57 1534 174 1554 302 Q1564 342 1542 369 Q1530 388 1560 421 L1620 491 Q1634 514 1600 521 L1557 532 Q1547 543 1569 563 Q1582 577 1550 590 Q1576 608 1550 625 Q1536 638 1548 660 Q1563 727 1500 724 L1352 698 Q1315 780 1365 833 L1554 917 Z';
    plane(bust,1,.51);
    m.save(); m.clip(new Path2D(bust));
    plane('M1080 921 Q1204 780 1172 549 L1390 641 L1322 750 L1400 856 L1530 925 Z',2,.7);
    plane('M1180 526 Q1310 684 1530 636 L1440 757 Q1295 705 1180 526',1,.78);
    plane('M960 917 Q1098 867 1147 616 Q1117 841 1245 918Z',5,.67);
    plane('M1125 406 Q1215 351 1206 261 Q1258 286 1344 171 L1426 108 L1555 211 L1666 590 L1546 750 L1347 692 L1193 553Z',2,.97);
    plane('M1484 178 Q1445 271 1333 300 L1558 331 L1572 211Z',3);
    plane('M1313 353 Q1397 293 1512 345 L1545 391 L1450 443 L1308 422 Z',1,.7);
    plane('M1282 342 Q1385 282 1514 326 L1510 352 Q1399 312 1282 342',0);
    plane('M1537 374 L1471 484 L1528 516 L1586 537 L1642 500Z',3);
    plane('M1533 451 L1510 492 L1582 496Z',4);
    plane('M1492 514 Q1508 490 1567 524 L1516 537Z',0);
    plane('M1467 586 Q1540 544 1587 571 L1552 622 Q1498 618 1467 586',5);
    plane('M1467 586 Q1517 588 1571 584',0,1,13);
    plane('M1522 637 Q1543 691 1458 719 L1550 735 L1579 649Z',3);
    plane('M1300 481 L1440 438 L1380 542 L1240 555Z',3,.72);
    plane('M1116 417 Q1027 331 1022 439 Q1017 497 1109 540 L1159 497Z',2);
    plane('M1100 444 Q1040 376 1043 458 L1088 511 Q1071 461 1123 458Z',1);
    for(let i=0;i<12;i++) {
      const v=i*22;
      plane('M'+(900-v/3)+' '+(260+v*1.25)+' Q'+(1130+v)+' '+(278+v*.23)+' '+(1304+v)+' '+(21+v*.25),i%3===0?5:2,.94,13);
    }
    // Eyelashes and pupil share the same lid aperture.
    m.save();m.translate(1421,393);m.scale(1.23,1.24);
    const h=49*open;
    const eye='M-86 2 Q-18 '+(-h*1.55)+' 79 -12 Q10 '+(h*1.5)+' -86 2Z';
    plane(eye,0);
    m.clip(new Path2D(eye));
    plane('M-84 0 Q0 -66 82 -9 Q0 60 -84 0',3);
    const u=24+13*Math.sin(t*1.4);
    for(const [radius,ink] of [[34,1],[26,4],[13,0]]) {
      m.beginPath();m.arc(u,-6,radius,0,Math.PI*2);
      m.globalCompositeOperation=ink?'source-over':'destination-out';
      m.fillStyle=tag(ink);m.fill();
    }
    m.restore();
    plane('M-86 2 Q-18 '+(-h*1.55)+' 90 -15',0,1,15);
    m.restore();
    plane(bust,3,1,15);
    return open;
  }
  function overlay(t,open,title) {
    label('eyelid(t, blink)',146,324,32,5);
    label(title,138,466,104,3,serif);
    label('open = '+open.toFixed(2),147,574,52,4);
    for(let i=0;i<55;i++) {
      const time=t-(54-i)*.066;
      const y=Math.min(...[T.act,T.act+3.1,T.resume+1.9].map(b=>eyelid(time,b)));
      label(i===54?'*':'+',147+i*10,731-y*80,18,i===54?4:2);
    }
  }
  return {rule:eyelid,draw,overlay};
}
