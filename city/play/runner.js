import {figures} from './figure.js';
import {clamp,ease,pads,ledge} from './vault-run.js';

const navy=0x172943,blue=0x205475,skin=0xa9623f,teal=0x07988d,rose=0xe74544,
  yellow=0xffb533,white=0xfff5d4,hair=0x2a1b2b,laces=0x77f4d9;
const {PI,sin,cos,sqrt,hypot}=Math;
const mix=(a,b,t)=>a+(b-a)*t;
const blend=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
const add=([x,y,z],a,b,c)=>[x+a,y+b,z+c];

// A pair of equal-length links, bent towards a pole. Constrain the
// requested ankle/wrist to the reach of the runner before bending it.
function pair(from,goal,length,pole){
  const dir=goal.map((x,i)=>x-from[i]);
  const distance=hypot(...dir),axis=dir.map(c=>c/distance);
  const span=Math.min(length*1.997,distance);
  const end=add(from,...axis.map(c=>c*span));
  const dot=axis.reduce((n,c,i)=>n+c*pole[i],0);
  const side=pole.map((c,i)=>c-dot*axis[i]);
  const height=sqrt(length*length-span*span*.25)/hypot(...side);
  return {end,joint:add(blend(from,end,.5),...side.map(c=>c*height))};
}

// Sole stays fixed on the rubber during the standing part of each stride.
const stride=2.08,plant=.295;
function step(phase){
  if(phase<plant)return [(plant/2-phase)*stride,0,0];
  const f=(phase-plant)/(1-plant),up=sin(f*PI);
  return [(ease(f)-.5)*plant*stride-.108*sin(2*f*PI),
    .322*up**2*(1+.44*cos(PI*f)),-.72*sin(1.33*f*PI)*up];
}
export function bodyPose(s){
  const {at,index,phase,stride:travel,age,air,drop,v}=s;
  const near=pads[index],running=phase==='run',jump=phase==='fly';
  const brake=phase==='settle'?clamp(age/s.settleTime):0;
  const dip=phase==='settle'?sin(PI*clamp(age/(s.settleTime+.15))):0;
  const moving=running?ease(v/2.54):jump?1-ease(air/.24):0;
  const pressure=moving*ease((at-near.line+.9)/.93);
  const hang=jump?ease(air/.21)*ease((1-air)/.21):0;
  const dx=pads[1].at-at;
  const vault=near.vault&&jump?ease((1.08-Math.abs(dx))/.67)*hang:0;
  const tuck=near.vault&&jump?ease((.919-Math.abs(dx))/.345)*ease(air/.114)*ease((1-air)/.103):0;
  const cycle=travel/stride,tilt=.092+.183*moving+.46*dip+1.11*vault+.083*hang;
  const hip=[-.07-.112*dip,.934+.054*moving*(sin(cycle*4*PI-1.57)-1.2)
    +drop-.184*vault-.20*dip-.102*pressure,-.203*vault];
  const shoulder=add(hip,.461*sin(tilt),.461*cos(tilt),.048*vault);
  const neck=add(shoulder,.114*sin(tilt)+.032,.102*cos(tilt),0);
  function limb(side){
    const f=(cycle+(side===1?.5:0))%1,[back,rise,roll]=step(f);
    const thigh=add(hip,0,0,.095*side);
    const flying=add(hip,(near.vault?.138:.29)*side,-.73+.202*hang+.12*side,-.025*side);
    const folded=[-.025+.126*side,Math.max(.997,hip[1]-.27),hip[2]-.43-.176*side];
    const stick=!near.vault&&(jump||s.land!=null);
    const stance=mix(.177*side,.041*side-.043,stick?(jump?ease(air/.64):1):0);
    const floor=[mix(stance,back,moving),.119+rise*moving,.116*side];
    const ankle=blend(blend(floor,flying,hang),folded,tuck);
    ankle[1]=Math.max(.115,ankle[1]);
    const leg=pair(thigh,ankle,.446,[1,.69,-.95*tuck]);
    const arm=add(shoulder,.061*moving*sin(f*2*PI),-.013,side*.187);
    const gaze=-cos(2*PI*f);
    const swing=[.11+.287*moving*gaze-.16*side,.58+.19*moving*gaze-.115*dip,.246*side];
    const flyingHand=blend(swing,add(arm,side<0?.495:-.442,side<0?.16:-.25,side*.211),hang);
    const support=clamp((.94-Math.abs(dx-.1))/.61)*vault;
    const palm=side<0?add(arm,-.395,.09,-.38)
      :[dx+Math.max(-.2,Math.min(.2,.27-dx)),ledge.height+.04,.141];
    const hand=pair(arm,blend(flyingHand,palm,support),.344,[-.87,-.76,side*.61]);
    return {thigh,ankle:leg.end,knee:leg.joint,roll:mix(roll*moving,-.23*side,hang),
      arm,elbow:hand.joint,wrist:hand.end};
  }
  return {tilt,hip,shoulder,neck,limb,hairLift:.085*sin(cycle*4*PI)*moving+.054*(hang+brake)};
}

function draw(s,b){
  const {oval,tube}=s,{hip,shoulder,neck,tilt,hairLift}=b;
  // Dark warm-up shorts, a bright track top, narrow woven hem and bib.
  const point=t=>blend(hip,shoulder,t);
  oval(navy,...hip,.14,.139,.207,0,0,-tilt);
  oval(rose,...point(.41),.151,.244,.206,0,0,-tilt);
  oval(yellow,...point(.63),.16,.216,.226,0,0,-tilt);
  tube(white,point(.75),point(.81),.15);
  tube(skin,shoulder,neck,.068);
  const face=add(neck,.034,.091,0);
  oval(skin,...face,.121,.139,.112,0,0,-.08);
  const crown=add(face,-.034,.047,0);
  oval(hair,...crown,.134,.119,.126);
  oval(teal,...add(crown,.014,.017,0),.144,.046,.132,0,0,-.21);
  oval(hair,...add(crown,-.024,.069,0),.105,.074,.108);
  const bun=add(crown,-.124,.075,0);
  oval(hair,...bun,.074,.076,.079);
  tube(rose,bun,add(bun,-.049,-.004,0),.055);
  oval(hair,...add(bun,-.102,-.027+hairLift,0),.113,.056,.053,0,0,.42-hairLift*5);
  for(const side of [-1,1]){
    const {thigh,knee,ankle,arm,elbow,wrist,roll}=b.limb(side);
    oval(hair,...add(face,.099,.003,side*.063),.013,.017,.012);
    oval(skin,...add(face,-.038,-.025,side*.109),.029,.037,.017);
    tube(navy,thigh,blend(thigh,knee,.6),.113);
    tube(blue,blend(thigh,knee,.57),knee,.077);
    oval(blue,...knee,.081,.083,.082);
    tube(blue,knee,ankle,.062);
    tube(white,blend(knee,ankle,.57),ankle,.065);
    tube(rose,blend(knee,ankle,.64),blend(knee,ankle,.71),.067);
    const local=(x,y)=>add(ankle,cos(roll)*x-sin(roll)*y,sin(roll)*x+cos(roll)*y,0);
    oval(navy,...local(.058,-.066),.162,.047,.071,0,0,roll);
    oval(white,...local(.054,-.016),.152,.068,.072,0,0,roll-.14);
    oval(teal,...local(-.018,-.013),.073,.057,.075,0,0,roll);
    oval(rose,...local(.139,-.025),.07,.044,.074,0,0,roll);
    tube(skin,arm,elbow,.055);
    oval(yellow,...arm,.084,.087,.085);
    tube(yellow,arm,blend(arm,elbow,.46),.083);
    tube(rose,blend(arm,elbow,.41),blend(arm,elbow,.48),.085);
    oval(skin,...elbow,.057,.057,.058);
    tube(skin,elbow,wrist,.048);
    tube(teal,blend(elbow,wrist,.67),blend(elbow,wrist,.89),.055);
    tube(laces,blend(elbow,wrist,.75),blend(elbow,wrist,.79),.057);
    oval(skin,...wrist,.075,.046,.054);
  }
}

export function runner(gpu,s){
  const model=figures(gpu,pen=>draw(pen,bodyPose(s)));
  return model;
}
