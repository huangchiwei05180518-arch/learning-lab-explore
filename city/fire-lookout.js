import {fire,civic,frontage,street} from './architecture/sites.js';
// Street-side teaching sign. Aligned with the new bay edge. Section coordinates are diagram
// units only, not a reconstruction of a place or an actual fire service.
const {x:cx,z:cz,width}=fire.lookout;
const s=fire.lookout;
const body=[cx-width/2-s.margin,cx+width/2+s.margin,cz-.08,cz+.08];
// The viewer can strafe from the police landing (5.38 m out), then
// walk right up to the panel. Keep half a panel of slack on either
// side for a sidestep, stopping short of the police arch and far curb.
const reading=[cx-width,cx+width,body[3],cz+5.5];
const [arch]=fire.local(...civic.world(...civic.entrances['police-station']));
const returnPath=[arch-width/2,reading[0],reading[2],reading[3]];
// A sideways walk can point the camera at the other building. Only on
// this short connection does the inset follow the ground in both directions.
export function lookoutSide(x,z){
  if(fire.within(x,z,reading))return 'fire-station';
  if(fire.within(x,z,returnPath)&&civic.within(x,z,civic.approach))return 'police-station';
}
const [x,z]=fire.world(cx,cz);
export const fireLookout=Object.freeze({
  ...s,x,z,width:width*fire.scale,view:Object.freeze(fire.world(cx,cz+1.51)),bounds:Object.freeze(fire.bounds(body))
});
const between=(x,a,b)=>x>=a&&x<=b;
export const fireLookoutBlocked=(x,z)=>fire.within(x,z,body);
export function fireLookoutAt(x,z){
  if(fire.within(x,z,reading))return 'observe';
  if(frontage.within(x,z,street.passages.watch)||frontage.within(x,z,street.passages.turn))return 'turn';
  const [a,b]=fire.local(x,z);
  if(Math.abs(a-arch)<=.48&&between(b,39.91,40.94))return 'start';
  if(between(a,arch-.48,body[0]-.02)&&between(b,38.39,39.18))return 'approach';
  return '';
}
const notes=Object.freeze({
  turn:'沿雙線轉彎就能到番茄田，回程沿線走回警察局和消防局之間。',
  start:'望火樓示意牌：先朝警察局走到人行道，再沿同側向東。紫箭頭仍往捷運。',
  approach:'沿這側人行道，找消防局外的小牌。看完沿原人行道回警察局。',
  observe:'同一個遠方記號，哪一條視線被屋頂擋住？高處有機會看見被近屋遮住的目標。望火樓是街邊示意。旁邊的車庫可以走進去，後方樓梯通往訓練塔。'
});
export const fireLookoutNote=stage=>notes[stage]??'';
export const fireLookoutFallback='望火樓圖文（不提供步行）：街面低線先撞上近屋，較高的實線越過同一屋頂，到同一個遠方記號。較高有機會看得見，不代表所有遮擋都會消失。這是虛構站房外的示意，不提供登塔。';
export const fireLookoutAlt='同一屋頂和同一目標。標「低」的眼睛走向近牆，後段轉虛線；標「高」的眼睛用實線越過屋頂。';

export const lookoutSection=Object.freeze({
  streetEye:Object.freeze([0,1.1]), towerEye:Object.freeze([0,3.3]),
  roof:Object.freeze([1.7,2.6,2.2]), target:Object.freeze([4.5,2.0])
});
const {streetEye,towerEye,roof,target}=lookoutSection;
const [near,far,roofHeight]=roof;
const yAt=(p,x)=>p[1]+(target[1]-p[1])*(x-p[0])/(target[0]-p[0]);
const lowerAt=(x)=>[x,yAt(streetEye,x)];
export const fireLookoutColors=Object.freeze({
  frame:0x2f4951, paper:0xfff4df, house:0xb7ab96, roof:0x594b47,
  high:0x166076, low:0x964622, blocked:0x956c52, mark:0x3e3938
});
const c=fireLookoutColors;

// Shared drawing primitives, consumed both by the real 3D geometry and
// the no-canvas SVG generator. Letter shapes and eye symbols distinguish
// the lines without depending on color.
export function lookoutDrawing(){
  const shape=[];
  function poly(color,...p){shape.push({color,p});}
  function stroke(color,w,...p){
    p.slice(1).forEach(([bx,by],i)=>{
      const [ax,ay]=p[i],dx=bx-ax,dy=by-ay,half=w/(2*Math.hypot(dx,dy)),u=-dy*half,v=dx*half;
      poly(color,[ax+u,ay+v],[ax-u,ay-v],[bx-u,by-v],[bx+u,by+v]);
    });
  }
  function circle(color,x,y,rad){
    poly(color,...Array.from({length:16},(_,i)=>[x+rad*Math.cos(i*Math.PI/8),y+rad*Math.sin(i*Math.PI/8)]));
  }
  const floor=.27;
  stroke(c.house,.07,[-.62,floor],[4.78,floor]);
  poly(c.house,[near,floor],[far,floor],[far,roofHeight],[near,roofHeight]);
  stroke(c.roof,.11,[near-.075,roofHeight],[far+.075,roofHeight]);
  stroke(c.roof,.066,[near,roofHeight],[near,floor]);
  stroke(c.high,.095,towerEye,target);
  stroke(c.low,.10,streetEye,lowerAt(near));
  for(let x=near+.23;x<target[0]-.10;x+=.36)
    stroke(c.blocked,.07,lowerAt(x),lowerAt(Math.min(x+.17,target[0]-.09)));
  const crossY=yAt(streetEye,near);
  stroke(c.paper,.29,[near-.085,crossY-.082],[near+.085,crossY+.082]);
  stroke(c.paper,.29,[near-.085,crossY+.082],[near+.085,crossY-.082]);
  stroke(c.low,.078,[near-.089,crossY-.083],[near+.089,crossY+.083]);
  stroke(c.low,.078,[near-.089,crossY+.083],[near+.089,crossY-.083]);
  circle(c.high,...towerEye,.108);circle(c.low,...streetEye,.108);
  function eye(p,color){
    const x=p[0]-.335,y=p[1];
    stroke(color,.062,[x-.225,y],[x-.115,y+.119],[x,y+.148],[x+.115,y+.119],[x+.225,y],
      [x+.115,y-.119],[x,y-.148],[x-.115,y-.119],[x-.225,y]);
    circle(color,x,y,.068);
  }
  eye(towerEye,c.high);eye(streetEye,c.low);
  circle(c.mark,...target,.172);circle(c.paper,...target,.09);
  // A short, legible fixed vector word at each eye (高 and 低).
  const glyphs=[
    [c.high,3.52,[
      [[.12,.83],[.88,.83]],[[.47,.99],[.54,.89]],[[.27,.68],[.72,.68],[.72,.52],[.27,.52],[.27,.68]],
      [[.12,.09],[.12,.38],[.88,.38],[.88,.08],[.75,.06]],[[.32,.11],[.32,.28],[.67,.28],[.67,.11],[.32,.11]]
    ]],
    [c.low,1.34,[
      [[.30,.98],[.19,.67],[.04,.48]],[[.19,.66],[.19,.05]],[[.44,.15],[.44,.78],[.85,.94]],
      [[.44,.55],[.91,.55]],[[.68,.87],[.68,.60],[.76,.28],[.89,.10],[.97,.11],[.99,.23]],
      [[.44,.18],[.62,.28]],[[.50,.04],[.68,.04]]
    ]]
  ];
  for(const [color,yy,segments] of glyphs)
    for(const p of segments)stroke(color,.057,...p.map(([x,y])=>[x*.47-.60,y*.44+yy]));
  return shape;
}
const fit=Object.freeze({x0:-.76,x1:4.93,y0:.01,y1:4.09,margin:.047});
function boardUV(x,y){
  return [fit.margin+(x-fit.x0)/(fit.x1-fit.x0)*(s.width-2*fit.margin),
    fit.margin+(y-fit.y0)/(fit.y1-fit.y0)*(s.height-2*fit.margin)];
}
export function buildFireLookout(builder,surface){
  const b={box(c,u,y,v,w,h,d){
    const [x,z]=fire.world(u,v);
    builder.box(c,x,y,z,w*fire.scale,h,d*fire.scale,0,fire.heading);
  }};
  b.box(c.frame,s.x,s.y,s.z,s.width,s.height,.083);
  b.box(c.frame,s.x,.58,s.z-.026,.075,1.16,.075);
  // The plate sits at the edge, not on the active walking strip.
  b.box(c.frame,s.x,.045,s.z-.026,.29,.075,.094);
  b.box(c.paper,s.x,s.y,s.z+.044,s.width-.046,s.height-.046,.012);
  const front=s.z+.050;
  for(const [i,{color,p}] of lookoutDrawing().entries()){
    const v=p.map(q=>{
      const [u,h]=boardUV(...q);
      const [x,z]=fire.world(s.x-s.width/2+u,front+.00030*(1+i));
      return [x,s.y-s.height/2+h,z];
    }),tri=[];
    for(let j=1;j<v.length-1;j++)tri.push(...v[0],...v[j],...v[j+1]);
    surface(tri,color);
  }
}

export function lookoutSvg(){
  const span=320,h=+(span*s.height/s.width).toFixed(2);
  const px=p=>{const [u,v]=boardUV(...p);return [u/s.width*span,h-v/s.height*h].map(n=>n.toFixed(2)).join(',');};
  const ink=color=>'#'+color.toString(16).padStart(6,'0');
  const polygons=lookoutDrawing().map(({color,p})=>'<polygon fill="'+ink(color)+'" points="'+p.map(px).join(' ')+'"/>').join('\n');
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+span+' '+h+'" role="img">\n'
    +'<title>同一屋頂和目標：低線遇牆為虛線，高線為實線並越過屋頂</title>\n'
    +'<rect x="1" y="1" width="318" height="'+(h-2)+'" rx="9" fill="'+ink(c.paper)+'" stroke="'+ink(c.frame)+'" stroke-width="3"/>\n'
    +polygons+'\n</svg>\n';
}
