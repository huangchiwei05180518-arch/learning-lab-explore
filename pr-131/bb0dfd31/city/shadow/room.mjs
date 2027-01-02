import {Box3,Vector3} from '../../vendor/three.module.js';
import {model} from './model.mjs';
import {focusWork} from '../gallery-focus.js?v=original-1';

const skin=`
#exhibit.in-room.city-shadow-dialog[open]{width:100dvw;height:100dvh;max-height:none}
#exhibit.in-room .puppet-stage{
  touch-action:none;cursor:grab;user-select:none;overflow:hidden;
  box-shadow:inset 0 0 45px #310f1b40
}
#exhibit.in-room .puppet-stage:active{cursor:grabbing}
.puppet-stage>span{position:absolute;pointer-events:none}
.puppet-stage:not([data-ready])>span{opacity:0}
.puppet-stage .point-source{
  background:radial-gradient(circle,#fffcde 0 6%,#ffd38aef 15%,#ffba593b 32%,#ffda6900 70%);
  width:var(--beam);height:var(--beam);transform:translate(-50%,-50%);mix-blend-mode:screen
}
.puppet-stage .pull-tab{
  font:700 14px/1.4 system-ui;background:#45202af0;color:#ffe5ac;white-space:nowrap;
  border:1px solid #ffdb8c;border-radius:8px;box-shadow:0 2px 4px #32111755;
  transform:translateX(-50%);padding:4px 9px;letter-spacing:.06em
}
.puppet-stage .pull-tab::before{
  position:absolute;content:"";width:2px;height:10px;left:50%;bottom:100%;background:#ffdb8c
}
.puppet-stage .height-mark{
  color:#722838;border:solid currentColor;border-width:2px 2px 2px 0;width:7px;
  filter:drop-shadow(0 0 1px #fff9dc)
}
#exhibit.in-room .work-tools.kc-shadow{
  grid-template-columns:minmax(0,1fr);grid-auto-rows:auto;align-items:center;
  padding:10px clamp(12px,4vw,30px);border:0;border-radius:0;background:#fffaf0;color:#3e2330;
  gap:5px;line-height:1.4;min-width:0
}
#exhibit.in-room .kc-shadow-prompt{margin:0;font-size:16px}
#exhibit.in-room .kc-shadow .slider-zone{padding:0}
#exhibit.in-room .kc-shadow .slider-header{font-size:15px}
#exhibit.in-room .kc-shadow .slider-header span{color:#8b2636}
#exhibit.in-room .kc-shadow input[type=range]{accent-color:#862b3c}
#exhibit.in-room .kc-shadow input:focus-visible{outline-color:#9a3425;outline-offset:-2px}
#exhibit.in-room .kc-shadow .tick-labels{font-size:13px;color:#775240;margin-top:0}
#exhibit.in-room #city-shadow-live-result{
  color:#fff2da;background:#50202b;border:none;font-size:15px;line-height:1.4;
  margin-top:8px;padding:7px 10px;border-radius:8px
}
#exhibit.in-room #city-shadow-live-result strong{color:#ffdb8c;font-size:16px}
#exhibit.in-room #city-shadow-interactive p{
  text-wrap:pretty;min-height:3lh;margin:6px 0 0;color:#492633;font:500 14px/1.45 system-ui
}
#exhibit.in-room .shadow-diagram{display:block;max-width:460px;margin:0 auto;padding:8px;background:#1a292a}
#exhibit.in-room .shadow-diagram svg{max-height:min(34dvh,235px)}
#exhibit.in-room .shadow-diagram .scale-line{font-size:14px}
@media(max-width:365px),(max-height:540px){
  #exhibit.in-room .work-tools.kc-shadow{padding:6px 10px;gap:3px}
  #exhibit.in-room .kc-shadow-prompt{font-size:14px;line-height:1.32}
  #exhibit.in-room .kc-shadow .slider-header{font-size:14px}
  #exhibit.in-room #city-shadow-live-result{margin-top:5px;font-size:14px;padding:4px 7px}
  #exhibit.in-room #city-shadow-interactive p{margin-top:4px;font-size:13px;line-height:1.35}
  .puppet-stage .pull-tab{font-size:12px;padding:3px 6px}
}
@media(max-height:335px){
  #exhibit.in-room .work-tools.kc-shadow{padding-block:2px}
}
@media(min-aspect-ratio:6/5) and (min-height:541px){
  #exhibit.in-room .work-tools.kc-shadow{padding:24px;gap:24px}
  #exhibit.in-room .kc-shadow-prompt{font-size:20px;line-height:1.55}
  #exhibit.in-room #city-shadow-live-result{margin-top:20px}
  #exhibit.in-room #city-shadow-interactive p{min-height:4lh;margin-top:15px;font-size:16px}
}
`;

// Both rooms use the same light rail. Read the installed actors, including
// their room transforms. A change of address must not move our marks off it.
export function lightRail(group){
  const find=role=>group.children.find(m=>m.userData.silhouette===role);
  const bird=find('puppet'),image=find('image');
  if(!bird||!image)return null;
  const screen=image.getWorldPosition(new Vector3());
  const toward=bird.getWorldPosition(new Vector3()).sub(screen);
  const unit=bird.getWorldScale(new Vector3()).y;
  if(!(unit>0)||toward.length()<unit)return null;
  const lamp=toward.setLength(model.screenDistance*unit).add(screen);
  const marks=model.positions.map(n=>lamp.clone().lerp(screen,n/model.screenDistance));
  const label=group.children.find(m=>m.userData.workLabel==='puppet');
  const marquee=label?new Box3().setFromObject(label):null;
  return {lamp,marks,screen,unit,bird,image,marquee};
}

// Sample by travelled distance. Keep the exact tested bend at each doorway
// instead of rounding through a jamb or a curtain on a diagonal.
export function followRailAccess(points){
  if(points.length<3)return null;
  let total=0;
  const legs=points.slice(1).map(([x,z],i)=>{
    const [u,v]=points[i],dx=x-u,dz=z-v,start=total;
    const length=Math.hypot(dx,dz);
    total+=length;
    return {u,v,dx,dz,start,length};
  });
  return (position,t)=>{
    const at=t*total;
    const leg=legs.find(l=>l.start+l.length>=at)??legs.at(-1);
    const part=(at-leg.start)/(leg.length||1);
    position.x=leg.u+leg.dx*part;
    position.z=leg.v+leg.dz*part;
  };
}
const shadowEye=({lamp,screen,unit})=>
  lamp.clone().lerp(screen,.5).addScaledVector(new Vector3(3,-.26,7),unit);

// Look obliquely across the actual stage. Include the tallest shadow and
// both ends of the control rod even when the slider is at the other stop.
export function shadowLens(rail,stage){
  const {lamp,screen,unit}=rail;
  const eye=shadowEye(rail);
  const point=(p,x,y)=>p.clone().addScaledVector(new Vector3(x,y,0),unit);
  const bounds=[point(lamp,-.58,.4),point(lamp,-.58,-2.1),
    point(screen,1.86,2.42),point(screen,1.86,-2.42)];
  const bearing=p=>Math.atan2(eye.x-p.x,eye.z-p.z);
  const angle=(bearing(bounds[0])+bearing(bounds[2]))*.5;
  const forward=new Vector3(-Math.sin(angle),0,-Math.cos(angle));
  if(rail.marquee){
    // Frame the installed plaque on short screens too. Aim halfway between
    // its highest corner and the lowest point on the stage.
    const {min,max}=rail.marquee;
    for(const x of [min.x,max.x])for(const y of [min.y,max.y])
      bounds.push(new Vector3(x,y,max.z));
    const tilts=bounds.map(p=>Math.atan2(p.y-eye.y,p.clone().sub(eye).dot(forward)));
    forward.y=Math.tan((Math.min(...tilts)+Math.max(...tilts))*.5);
  }else forward.y=.013;
  const look=eye.clone().addScaledVector(forward,5);
  const local=new Vector3();
  return camera=>{
    camera.position.copy(eye);camera.lookAt(look);camera.updateMatrixWorld();
    const factor=1-20/Math.max(stage.clientWidth,66);
    let extent=0;
    for(const v of bounds){
      local.copy(v).applyMatrix4(camera.matrixWorldInverse);
      extent=Math.max(extent,Math.abs(local.y/local.z)/(rail.marquee ? .90 : .95),
        Math.abs(local.x/local.z)/camera.aspect/factor);
    }
    camera.fov=360/Math.PI*Math.atan(extent);
  };
}

export function play({dialog,host,slider,view}){
  const rail=view&&lightRail(view.model);
  if(!rail||!view.approach(shadowEye(rail),followRailAccess))return null;
  const {lamp,marks,screen,unit,bird,image}=rail;
  const body=host.parentElement,stage=document.createElement('div');
  stage.className='puppet-stage';
  stage.setAttribute('role','img');
  stage.setAttribute('aria-describedby','city-shadow-apparatus-desc');
  const mark=(kind,text='')=>{
    const e=document.createElement('span');e.className=kind;
    e.setAttribute('aria-hidden','true');e.textContent=text;stage.append(e);return e;
  };
  const glow=mark('point-source'),pull=mark('pull-tab','↔ 拉動影偶'),rule=mark('height-mark');
  const notes=host.querySelector('details');
  const diagram=document.createElement('div');
  diagram.className='kc-shadow shadow-diagram';
  diagram.append(host.querySelector('.scale-line'),host.querySelector('svg'));
  notes.insertBefore(diagram,notes.querySelector('p'));
  notes.className='shadow-notes';
  host.classList.add('work-tools');
  body.prepend(stage);body.append(notes);

  const aim=shadowLens(rail,stage);
  const local=new Vector3(),actual=new Vector3();
  let stops=[];
  function project(camera){
    const w=stage.clientWidth,h=stage.clientHeight;
    const xy=(p,x=0,y=0)=>{
      local.copy(p);
      local.x+=x;local.y+=y;local.project(camera);
      return [(local.x+1)*w*.5,(1-local.y)*h*.5];
    };
    const move=(n,x,y)=>{n.style.left=x+'px';n.style.top=y+'px';};
    const [lx,ly]=xy(lamp);
    const height=image.getWorldScale(actual).y;
    const span=Math.abs(xy(lamp,0,unit)[1]-ly);
    glow.style.setProperty('--beam',span*1.65+'px');
    move(glow,lx,ly);
    const [x,y]=xy(bird.getWorldPosition(actual),0,-unit*.53);
    move(pull,x,y+10);
    // Leave a gap between the tip of the longest beak and the bracket.
    const [sx,sy]=xy(screen,unit*1.69,height*.5);
    const [,end]=xy(screen,unit*1.69,-height*.5);
    move(rule,sx,sy);rule.style.height=Math.max(0,end-sy)+'px';
    stops=marks.map(p=>xy(p)[0]);
    stage.setAttribute('aria-label','舞台上的鳥偶離燈 '+slider.value+' 格。可左右拖動，或以離燈距離滑桿移動。');
  }
  const close=focusWork({dialog,stage,view,aim,project,css:skin});
  const repaint=()=>{view.paint(aim);project(view.camera);};
  slider.addEventListener('input',repaint);
  function choose(e){
    const x=e.clientX-stage.getBoundingClientRect().left;
    const nearest=stops.reduce((pick,s,i)=>Math.abs(x-s)<Math.abs(x-stops[pick])?i:pick,0);
    if(slider.valueAsNumber===model.positions[nearest])return;
    slider.valueAsNumber=model.positions[nearest];
    slider.dispatchEvent(new Event('input',{bubbles:true}));
  }
  // Claim a stage drag before a mobile browser treats its end as a fling
  // and consumes the next tap on a real control (including Close).
  stage.addEventListener('touchmove',e=>{
    if(e.cancelable&&e.touches.length===1)e.preventDefault();
  },{passive:false});
  stage.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary||!stage.hasAttribute('data-ready'))return;
    e.preventDefault();stage.setPointerCapture(e.pointerId);choose(e);
  };
  stage.onpointermove=e=>{if(stage.hasPointerCapture(e.pointerId))choose(e);};
  return ()=>{slider.removeEventListener('input',repaint);close();};
}
