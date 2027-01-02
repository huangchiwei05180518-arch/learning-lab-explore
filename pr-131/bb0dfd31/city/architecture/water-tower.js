// North park, branch W. The exercise, gauge faces and sight glass are
// district assets. Only the footprint and the distant drum load up front.
import {tower,bollards,rise,waterWalk} from './z01-ground.js';
import {studio} from './studio.js';

const {x,z,axis,entrance,service,desk,outlet}=tower;
const sea=0x46cddc,teal=0x126575,ink=0x17394a,bronze=0xd89955,
  dark=0x102c39,ivory=0xffefd4,red=0xe54b29,steel=0xa0b6b5;
const levels=[3.8,4.8,5.8];
// A vented tank, fresh water at 1000 kg/m³, closed outlet at +0.88 m.
// Static gauge pressure in kPa, relative to the same island datum.
export const readings=levels.map(height=>({height,head:height-outlet,kPa:9.81*(height-outlet)}));
const kPa=i=>readings[i].kPa.toFixed(2);
const onWalk=p=>!p.flying&&!p.room&&!p.elevation&&Math.abs(p.x-axis)<1.65&&
  p.z>=desk+.49&&p.z<entrance+3.05;
const byMeter=p=>onWalk(p)&&Math.abs(p.x-axis)<.86&&p.z<service+.89;
function reading(p){
  if(!byMeter(p)||p.pitch>.38)return false;
  const dx=p.x-axis,dz=p.z-desk;
  return dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw)>.72*Math.hypot(dx,dz);
}
export const fixtureAt=p=>reading(p)?['startRound','試調水位']:null;

// Reuse the scoreboard's two answers and the ordinary equipment button.
// F can lead to, or away from, the gauge. It never operates the valve.
function beginRound(){
  let step=0,level=0,guess,again=false;
  function prompt(p){
    if(p.pitch>.42&&Math.cos(p.yaw-1.063)>.85)
      return {note:'塔上水面 '+levels[level].toFixed(2)+' m，出水口 '+outlet.toFixed(2)+' m。',quit:false};
    if(!reading(p))return {note:'轉回指針表，繼續比水壓。',quit:false};
    const [note,action,alt]=[
      ['水面升高 1 m，表壓會怎樣？','會升高','不變'],
      ['猜'+(guess?'會升高':'不變')+'。先記下 '+kPa(0)+' kPa。','升高 1 m','改猜'],
      [(guess?'猜對了。':'指針上升了。')+kPa(0)+' → '+kPa(1)+' kPa。','再升 1 m'],
      ['又加了 9.81 kPa。現在 '+kPa(2)+' kPa。','想想原因'],
      [again?'出水管沒換，什麼變了？':'同一出水口，表壓為什麼升高？','落差變大','管子變寬'],
      ['水柱越高，底部承受的水重越大。','降回原位'],
      ['水位復原，表壓回到 '+kPa(0)+' kPa。',null,'再試一次']
    ][step];
    return {note,action,alt,done:step===6,quit:false};
  }
  return {
    get waterLevel(){return level;},contains:byMeter,route:()=>null,
    fixture(p){const {action}=prompt(p);return action?['roundUse',action]:null;},
    prompt,
    use(p,other){
      if(!reading(p))return;
      if(step===6){if(other){step=0;again=false;}return;}
      if(step===0)guess=!other;
      if(step===1&&other){step=0;return;}
      if(step===1||step===2)level++;
      if(step===4&&other){again=true;return;}
      if(step===5)level=0;
      step++;
    },
    leave(){level=0;}
  };
}
export const walks=[{
  id:tower.id,start:waterWalk.at(-3),near:onWalk,beginRound,via:waterWalk.slice(-4),clearance:.02,
  freeStep:p=>byMeter(p)?1:0,
  stops:[['到水壓表',axis,service,0,-.431],['走回水塔南口',axis,entrance+1.64,Math.PI,-.11]],
  observations:new Map([
    ['到水壓表','留意指針和藍色水位，試著調高水面。'],
    ['走回水塔南口','沿藍邊走，接綠邊回公園西口。']
  ])
}];

function reservoir(s){
  const drum=(color,y,r,h,top=r)=>s.tube(color,[x,y-h/2,z],[x,y+h/2,z],r,top,20);
  // A high folded rim and a narrow column leave both supply lines legible.
  drum(ink,.241,1.25,.418);drum(0xdac7a5,.49,1.18,.13);
  drum(ivory,1.79,.624,2.5);drum(teal,1.76,.665,.62);
  drum(ink,1.48,.685,.068);drum(bronze,2.08,.684,.055);
  drum(ink,2.92,.86,.25,.93);drum(ivory,3.097,.934,.184,1.15);
  drum(teal,3.27,1.15,.184,1.36);
  drum(ink,3.4,tower.r,.098);drum(bronze,3.47,1.396,.067);
  drum(ivory,4.793,1.316,2.58);drum(teal,4.988,1.337,1.24);drum(sea,4.448,1.359,.155);
  for(const y of [3.64,5.998])drum(teal,y,1.341,.068);
  drum(ink,6.123,tower.r,.112);drum(teal,6.356,1.399,.382,.21);
  drum(ink,6.561,.24,.147);drum(ivory,tower.top-.036,.301,.072);
  const face=(c,a,y,d,w,h,v)=>s.box(c,x+Math.sin(a)*d,y,z+Math.cos(a)*d,w,h,v,0,a);
  for(let i=0;i<10;i++)face(ink,i*Math.PI/5,4.798,1.33,.047,2.569,.039);
  // Sight glass is visible from both the south gate and the control desk.
  const glass=(c,...args)=>face(c,.96,...args);
  glass(ink,4.8,1.324,.496,2.554,.148);
  glass(dark,4.8,1.406,.407,2.411,.03);
  for(let k=0;k<11;k++)glass(k%5?ivory:bronze,3.8+k*.2,1.459,k%5?.117:.405,k%5?.023:.042,.015);
  for(const [dx,dz,c] of [[.61,.713,sea],[.848,.162,teal]]){
    const pipe=(color,y,r,h)=>s.tube(color,[x+dx,y-h/2,z+dz],[x+dx,y+h/2,z+dz],r);
    pipe(c,1.855,.102,3.16);
    for(const y of [.65,1.5,2.628])pipe(ink,y,.14,.101);
  }
  for(const u of bollards){
    const base=rise(u,entrance);
    const post=(c,r,from,to)=>s.tube(c,[u,base+from,entrance],[u,base+to,entrance],r);
    post(ink,.116,0,.94);post(bronze,.123,.78,.88);post(ivory,.113,.93,.98);
  }
  for(const [i,{height}] of readings.entries())s.part({water:i},()=>{
    glass(sea,(height+3.55)/2,1.432,.304,height-3.55,.021);
    glass(0xffdc78,height,1.482,.32,.052,.017);
    s.sign(height.toFixed(2)+' m',x+Math.sin(.96)*1.5,height+.111,
      z+Math.cos(.96)*1.5,.498,.159,.96,'#143644');
  });
}
function instrument(s){
  const box=(c,u,y,d,w,h,t,a=0)=>s.box(c,axis+u,y,desk+d,w,h,t,0,0,a);
  const dial=(c,u,y,d,r,t)=>s.tube(c,[axis+u,y,desk+d-t/2],[axis+u,y,desk+d+t/2],r,r,32);
  for(const u of [-.5,.5]){
    box(ink,u,.711,0,.115,.952,.307);box(steel,u,.36,0,.187,.165,.352);
  }
  s.soft(teal,axis,1.253,desk,1.175,.951,.405,.087);
  s.soft(ink,axis,1.253,desk+.214,1.09,.855,.048,.055);
  box(bronze,0,1.738,0,1.262,.071,.474);
  const y=1.402;
  dial(bronze,0,y,.25,.286,.054);dial(dark,0,y,.28,.261,.027);
  dial(ivory,0,y,.3,.244,.022);
  const turn=p=>(p-30)*.072;
  for(let k=0;k<=12;k++){
    const a=turn(k*5),r=.197;
    box(k>=9?teal:ink,r*Math.sin(a),y+r*Math.cos(a),.316,.014,k%2?.034:.062,.01,-a);
  }
  dial(red,0,y,.348,.032,.022);
  // Match the three marks on the tower, placed next to the pointer so a
  // narrow first-person view can still compare the sight glass and dial.
  for(const side of [-1,1]){
    const u=side*.368;
    box(dark,u,y,.245,.104,.451,.023);
    for(let i=-1;i<=1;i++)box(ivory,u+side*.044,y+i*.149,.272,.038,.01,.022);
  }
  // The closed customer outlet sits below, not behind the instrument.
  for(const side of [-1,1]){
    const u=axis+side*.525;
    s.tube(teal,[u,outlet,desk+.134],[u,outlet,desk+.796],.054);
  }
  box(ink,0,1.749,.22,.778,.121,.082);
  s.sign('出水口  +'+outlet.toFixed(2)+' m',axis,1.749,desk+.263,.752,.109,0,'#143644');
  s.sign('靜水壓 · 縮尺示意',axis,1.217,desk-.206,.951,.168,Math.PI,'#193d46');
  for(const [i,{kPa,head}]of readings.entries())s.part({water:i},()=>{
    const a=turn(kPa);
    box(red,.083*Math.sin(a),y+.083*Math.cos(a),.334,.022,.188,.017,-a);
    for(const u of [-.368,.368])box(sea,u,y-.21+.074*i+.03,.273,.065,.062+i*.148,.015);
    s.art('read'+i,axis,.98,desk+.254,.775,.245,0,310,98,(c,w,h)=>{
      c.fillStyle='#092b38';c.fillRect(-3,-3,w+6,h+6);
      c.textBaseline='middle';c.textAlign='center';
      c.fillStyle='#ffe5a8';c.font='bold 42px sans-serif';c.fillText(kPa.toFixed(2)+' kPa',w/2,29);
      c.fillStyle='#99ebe8';c.font='bold 24px sans-serif';
      c.fillText('落差 '+head.toFixed(2)+' m',w/2,74);
    });
  });
}
export function* build(list){
  const s=studio(list,0,0,0,38);
  reservoir(s);instrument(s);s.finish();yield;
}
export function present(group,level){
  for(const mesh of group.children){
    const {water}=mesh.userData;
    if(water!==undefined)mesh.visible=water===level;
  }
}
