// Three original landscape diagrams. The silhouettes, crater locations,
// lighting and the observation instrument are illustrative, not terrain data.
export function paintSite(canvas,id){
  const ridge=id==='ridge',pit=id==='shadow';
  const c=canvas.getContext('2d');
  if(!c)return;
  // One canvas per open task, with a bounded backing store on high DPR.
  canvas.width=940;canvas.height=370;
  let seed=pit?187:ridge?43:6;
  const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const ramp=(...colors)=>{
    const g=c.createLinearGradient(0,0,0,370);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    return g;
  };
  function oval(x,y,w,h,color){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill();
  }
  function face(color,...p){
    c.fillStyle=color;c.beginPath();c.moveTo(...p[0]);
    for(const [x,y] of p.slice(1))c.lineTo(x,y);
    c.closePath();c.fill();
  }
  function line(color,width,...p){
    c.lineWidth=width;c.strokeStyle=color;c.beginPath();c.moveTo(...p[0]);
    for(const [x,y] of p.slice(1))c.lineTo(x,y);
    c.stroke();
  }
  const sx=ridge?236:pit?664:183,sy=pit?75:ridge?101:60;
  c.fillStyle=ramp('#050b18','#142339','#344157');c.fillRect(0,0,940,370);
  if(!pit){
    const glow=c.createRadialGradient(sx,sy,13,sx,sy,ridge?166:129);
    glow.addColorStop(0,'#ffe3a986');glow.addColorStop(.24,'#ffc58032');glow.addColorStop(1,'#f7a53800');
    c.fillStyle=glow;c.fillRect(0,0,940,370);
    oval(sx,sy,17,17,'#fff7df');
    line('#fff7df58',1,[sx-78,sy],[sx+78,sy]);
  }

  // Subdivided ridgelines with a sun-facing rim and sharply cast shadow.
  function crags(outline,amp,base,tone,shade){
    const points=[];
    function segment(a,b,k){
      if(b[0]-a[0]<5){points.push(a);return;}
      const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2+(roll()-.5)*k];
      segment(a,mid,k*.66);segment(mid,b,k*.66);
    }
    for(let i=1;i<outline.length;i++)segment(outline[i-1],outline[i],amp);
    points.push(outline.at(-1));
    face(base,...points,[945,375],[-5,375]);
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i];
      const facing=(a[1]-b[1])*(pit?-1:1);
      face(facing>0?tone:shade,a,b,[a[0]+(pit?1:-1)*(10+roll()*47),a[1]+4+roll()*amp*2.9]);
    }
  }
  crags([[0,118],[103,143],[260,130],[355,150],[610,94],[744,138],[940,103]],
    15,'#918f90','#fff5da73','#30394b80');
  if(pit){
    crags([[0,15],[140,53],[270,123],[450,119],[615,85],[700,110],[859,23],[940,8]],
      22,'#847f83','#fff4d1d9','#292f42c9');
    crags([[0,68],[88,88],[250,167],[465,186],[634,141],[720,152],[940,60]],
      29,'#3b485f','#7b819a66','#111b31cc');
    crags([[0,97],[134,161],[192,220],[403,252],[718,218],[940,96]],
      22,'#24334b','#46546d77','#0b1427ac');
  }else if(ridge){
    crags([[0,76],[128,144],[207,159],[319,116],[399,155],[555,61],[603,99],[761,149],[940,52]],
      24,'#98949a','#ffe5b4b5','#141d35e3');
    crags([[0,114],[115,169],[230,197],[387,160],[472,213],[595,145],[678,195],[850,122],[940,130]],
      21,'#33405a','#fbd29fd4','#171e30b8');
  }else{
    crags([[0,115],[150,144],[300,132],[434,164],[650,142],[714,161],[847,108],[940,123]],
      12,'#b3a99d','#fff5d3bb','#30394dbd');
  }
  const ground=pit?'#374861':ridge?'#c4ad92':'#c1b9ac';
  const dark=pit?'#111d32':'#263042',rim=pit?'#7487a4':'#fff0cf';
  const y=pit?244:ridge?202:169;
  face(ramp('#f6e6cc',ground,pit?'#202d43':ridge?'#827361':'#817e7e'),
    [0,y+8],[185,y-7],[348,y+4],[501,y],[742,y-13],[940,y+9],[940,375],[0,375]);
  if(ridge)face(dark,[0,181],[175,204],[399,229],[211,222],[520,252],[146,237],[0,208]);
  if(pit)face('#142134',[940,149],[807,217],[492,268],[725,252],[646,275],[940,232]);
  for(let i=0;i<180;i++){
    const f=roll(),x=roll()*940,r=1+roll()*f*(i%14?10:40),a=y+12+f*f*(368-y);
    oval(x,a,r*1.1,r*.23,rim+'85');oval(x+1,a-1,r,r*.22,dark+'98');oval(x+r*.38,a,r*.53,r*.14,ground);
  }
  // Regolith grain. The same viewpoint always has the same surface.
  for(let i=0;i<14000;i++){
    const f=roll();
    c.fillStyle=roll()>.45?'#06102540':'#fffbec38';
    c.fillRect(940*roll(),y+13+f*(374-y),roll()*(2+5*f),.45+f*.85);
  }
  for(let i=0;i<115;i++){
    const f=roll(),x=roll()*940,z=y+16+f*(370-y),r=1+roll()*f*13;
    if(x>440&&x<665&&z>242&&z<309)continue;
    face(dark,[x-r,z],[x+r*(ridge?6:2.7),z+2],[x+r,z-3],[x+.4*r,z-r],[x-.5*r,z-.8*r]);
    face(rim+'a8',[x-r,z],[x-.5*r,z-.8*r],[x+.4*r,z-r],[x-.1*r,z-.1*r]);
  }

  // A small reference instrument casts a short, long or diffuse shadow.
  c.save();c.translate(548,289);
  face(pit?'#111a2a99':'#111724de',[-67,0],[66,0],[pit?82:ridge?400:218,17],[pit?27:ridge?300:133,21]);
  const metal=pit?'#a5bdd9':'#f7f1df',gold=pit?'#bc8a51':'#f4af44';
  for(const k of [-1,1]){
    line('#131c2b',9,[k*28,-52],[k*56,-1]);
    line(metal,4,[k*27-2,-52],[k*56-2,-1]);
    line(metal,2,[k*29,-16],[k*55,-1]);
    oval(k*56,-1,12,3,'#0d1624');
    line(gold,3,[k*48,-3],[k*64,-3]);
  }
  line('#151e2a',7,[-93,-48],[92,-48]);
  for(const x of [-129,42]){
    c.save();c.translate(x,-68);c.transform(1,0,-.28,1,0,0);
    c.fillStyle=metal;c.fillRect(-2,-2,84,35);
    c.fillStyle='#214573';c.fillRect(0,0,80,31);
    for(let j=1;j<8;j++)line('#83aadd',.9,[j*10,0],[j*10,31]);
    line('#afcddb',1,[0,15],[80,15]);c.restore();
  }
  line(metal,4,[0,-66],[0,-119]);
  line(metal,2,[0,-99],[-24,-125]);
  c.save();c.translate(-2,-103);c.rotate(.75);
  c.beginPath();c.arc(0,-10,22,0,Math.PI);c.fillStyle=metal;c.fill();c.restore();
  oval(-24,-125,3,3,gold);
  c.fillStyle='#141d2b';c.fillRect(-34,-71,68,51);
  c.fillStyle=metal;c.fillRect(-33,-71,41,49);c.fillStyle=gold;c.fillRect(-33,-43,41,16);
  for(let j=0;j<6;j++)line('#141f31',2,[14,-61+j*5],[28,-61+j*5]);
  oval(-15,-57,9,9,dark);oval(-17,-59,3,3,'#87e2ff');
  c.restore();
}
