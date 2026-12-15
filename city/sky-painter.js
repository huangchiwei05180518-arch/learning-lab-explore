// The eyepiece, horizon, constellation guides and the bronze sight line
// are a single optical projection. No sky texture or background star dots.
import {skyProjection,moonSunwardAngle,regionAt,rowAt,namedStars} from './taiwan-sky.js';
import {figures,regionLabel,patternLabel} from './sky-figures.js';
import {RAD,skyVector,direction,turn} from './sky-frame.js';

const tau=2*Math.PI;
const fit=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
const brass='#f9ce85',ice='#c1e6ff';
const middle='#87e3e6';
const warm=new Set(['Betelgeuse','Antares','Arcturus','Aldebaran','Pollux']);
export function brightness(sun,body,chart){
  if(!chart&&sun.altitude>=0)return 0;
  const glare=chart?0:Math.max(0,sun.altitude+12)*.55;
  return fit((6.58-body.mag-glare)/2.4,0,1);
}

export function paintSky(ctx,width,height,sky,screen,view,phaseDisk){
  const {sun,moon,planets,skyStars}=sky;
  const {latitude,chart,lines,target}=screen;
  const lens=skyProjection(view.azimuth,view.altitude,view.fov,width,height);
  const {cx,cy,project,f}=lens,short=Math.min(width,height),narrow=short<380;
  const point=(az,alt)=>project(skyVector(az,alt));
  const on=(p,r=0)=>p&&p.x>=-r&&p.x<width+r&&p.y>=-r&&p.y<height+r;
  const line=(a,b,color,w=1)=>{
    if(!a||!b)return;
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);
    ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();
  };
  function circle(p,r,fill,stroke,w=1){
    ctx.beginPath();ctx.arc(p.x,p.y,r,0,tau);
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke();}
  }
  function halo(p,r,color){
    const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
    g.addColorStop(0,color);g.addColorStop(1,'transparent');
    circle(p,r,g);
  }
  const reserved=[
    [0,0,narrow?83:126,95],[width-98,0,width,53],
    [0,height-46,width,height],[cx-13,cy-13,cx+13,cy+13]
  ];
  const size=narrow?12:13;
  function write(text,p,color,offsets,weight=550,fs=size){
    if(!on(p))return;
    ctx.font=weight+' '+fs+'px system-ui, sans-serif';
    const w=ctx.measureText(text).width;
    for(const [dx,dy] of offsets){
      const x=p.x+dx-(dx===0?w/2:dx<0?w:0),y=p.y+dy;
      if(x<6||x+w>width-5||y<fs*.65||y+fs*.65>height)continue;
      if(reserved.some(([l,t,r,b])=>x<r+4&&x+w>l-4&&y<b+fs*.75&&y>t-fs*.75))continue;
      reserved.push([x,y-fs*.57,x+w,y+fs*.57]);
      ctx.lineWidth=3;ctx.strokeStyle='#051427aa';ctx.strokeText(text,x,y);
      ctx.fillStyle=color;ctx.fillText(text,x,y);
      return true;
    }
    return false;
  }
  ctx.save();
  ctx.lineJoin='round';ctx.textAlign='left';ctx.textBaseline='middle';
  const glow=chart?0:fit((sun.altitude+15)/24,0,1);
  const day=glow>.65;
  const gradient=ctx.createLinearGradient(0,0,0,height);
  const rgb=(r,g,b)=>'rgb('+[r,g,b].map(Math.round).join(',')+')';
  gradient.addColorStop(0,rgb(4+27*glow,12+94*glow,30+141*glow));
  gradient.addColorStop(.65,rgb(10+77*glow,33+124*glow,61+131*glow));
  gradient.addColorStop(1,rgb(25+183*glow,73+137*glow,92+123*glow));
  ctx.fillStyle=gradient;ctx.fillRect(0,0,width,height);
  const sunPoint=project(sun.vector);
  if(sun.altitude> -12&&on(sunPoint,width/2)&&!chart){
    halo(sunPoint,Math.max(width,height)*.85,day?'#fff3c2a8':'#f6a56966');
  }
  // Project the geometric horizon. With an elevated view the ground is
  // outside the circle. Looking down the sign reverses.
  const alt=view.altitude*RAD;
  function horizon(){
    ctx.beginPath();
    if(Math.abs(alt)<.00001){
      ctx.moveTo(0,cy);ctx.lineTo(width,cy);ctx.lineTo(width,height);ctx.lineTo(0,height);
    }else{
      const r=f/Math.sin(alt);
      ctx.arc(cx,cy-r*Math.cos(alt),Math.abs(r),0,tau);
      if(r>0)ctx.rect(0,0,width,height);
    }
  }
  const sign=view.azimuth>90&&view.azimuth<270?180:0;
  const skyPole=point(latitude>=0?0:180,Math.abs(latitude));
  const center={x:cx,y:cy};
  const labels=[],patterns=[];
  const scope=target?.vector?project(target.vector):null;

  // Parallels of altitude are deliberately subtle. The solid meridian
  // continues through the zenith, without an azimuth flip at either pole.
  function greatLine(first,last,at,color,weight){
    let prev=null;
    for(let i=first;i<=last;i+=2){
      const p=at(i);
      if(prev&&p&&(on(prev,16)||on(p,16))&&Math.hypot(p.x-prev.x,p.y-prev.y)<width*.86)line(prev,p,color,weight);
      prev=p;
    }
  }
  if(lines&&view.fov>34){
    ctx.setLineDash([2,5]);
    for(const degree of [30,60])greatLine(0,360,az=>point(az,degree),'#8fcad726',1);
    for(const az of [45,90,135,225,270,315])greatLine(0,90,h=>point(az,h),'#8fcad722',1);
    ctx.setLineDash([]);
  }
  greatLine(0,180,i=>point(0,i),day?'#ffe293ad':'#eab6659c',1.5);

  if(lines){
    for(const [code,...paths] of figures){
      const highlights=target?.code===code;
      let x=0,y=0,count=0;
      for(const path of paths){
        let prior=null;
        for(const i of path){
          const star=rowAt(skyStars,i);
          if(!star||star.vector[2]<0||!brightness(sun,star,chart)){
            prior=null;continue;
          }
          const p=project(star.vector);
          if(on(p)){x+=p.x;y+=p.y;count++;}
          if(p&&prior&&(on(p,30)||on(prior,30))&&Math.hypot(prior.x-p.x,prior.y-p.y)<width*.94)
            line(prior,p,highlights?'#92ecff':'#83c7e66b',highlights?1.7:1);
          prior=p;
        }
      }
      if(count>=3||count>=2&&code==='Cru')patterns.push([{x:x/count,y:y/count},code]);
    }
  }
  // Draw only above-horizon points from HYG or the calculated planets.
  function shine(star){
    if(star.vector[2]<0)return;
    const p=project(star.vector);
    if(!on(p,6))return;
    const opacity=brightness(sun,star,chart);
    if(opacity<=0)return;
    const r=fit((1.93-star.mag*.246)*(narrow?.82:1),.53,3.2);
    const color=star.planet?'#ffdaa2':warm.has(star.id)?'#ffd3ae':'#e5f4ff';
    ctx.globalAlpha=opacity;
    if(star.mag<1.5||star.planet){
      halo(p,r*5,color+'60');
      if(star.mag<.4){
        line({x:p.x-r*2,y:p.y},{x:p.x+r*2,y:p.y},color+'85');
        line({x:p.x,y:p.y-r*2},{x:p.x,y:p.y+r*2},color+'85');
      }
    }
    circle(p,r,color);
    ctx.globalAlpha=1;
    if(star.label&&star.id!=='Polaris'&&(star.mag<1.6||star.planet||view.fov<60))labels.push([star,p]);
  }
  for(const star of skyStars)shine(star);
  for(const body of planets)shine(body);
  if(sun.altitude>=0&&on(sunPoint,12)){
    const radius=Math.max(3.8,lens.radius(.2666/sun.distance,sunPoint.depth));
    halo(sunPoint,4*radius,'#ffbc5485');circle(sunPoint,radius,'#fff2a5');
  }
  const moonPoint=moon.altitude>=0&&!sky.nearSun&&project(moon.vector);
  let radius=0;
  if(on(moonPoint,120)){
    radius=Math.max(2.7,lens.radius(sky.angularRadius,moonPoint.depth));
    ctx.save();ctx.translate(moonPoint.x,moonPoint.y);
    ctx.rotate(moonSunwardAngle(moon.vector,sun.vector,lens,moonPoint)+(sky.phase>180?Math.PI:0));
    const diameter=radius*180/78;
    ctx.drawImage(phaseDisk,-diameter/2,-diameter/2,diameter,diameter);ctx.restore();
    circle(moonPoint,radius,null,'#faf2daa6',.7);
  }
  // Match the tone and direction of the ground strip on the 3D deck.
  horizon();
  const floor=ctx.createLinearGradient(0,cy,0,height);
  floor.addColorStop(0,day?'#336167':'#12303d');
  floor.addColorStop(1,day?'#25424b':'#061822');
  ctx.fillStyle=floor;ctx.fill('evenodd');
  ctx.save();
  ctx.clip('evenodd');
  greatLine(-90,0,h=>point(sign,h),'#e8b255cc',2.5);
  for(const deg of [5,15,30,50])greatLine(0,360,az=>point(az,-deg),'#72bace30',1);
  ctx.restore();
  greatLine(0,360,az=>point(az,0),'#90c9d6cb',1.4);
  for(let az=0;az<360;az+=5){
    const main=az%90===0;
    const p=point(az,0);
    if(!on(p))continue;
    const q=point(az,-.05);
    if(!q)continue;
    const dist=Math.hypot(q.x-p.x,q.y-p.y),len=(main?9:az%15===0?5:2.4)/dist;
    line(p,{x:p.x+len*(q.x-p.x),y:p.y+len*(q.y-p.y)},az%180===0?brass:'#b3dee0a8',main?2:1);
  }

  for(const az of [0,180,90,270,45,135,225,315]){
    const cardinal=az%90===0;
    write(direction(az)+(cardinal?' '+['N','E','S','W'][az/90]:''),
      point(az,0),az%180===0?brass:ice,[[0,18],[0,-17],[12,8]],cardinal?750:500,cardinal?size+1:size-1);
  }
  const stellar=[[9,-9],[-9,-9],[9,11],[-9,11]];
  if(target&&target.altitude>=0&&on(scope)&&(!target.mag||brightness(sun,target,chart))&&
     !(target.id==='Moon'&&sky.nearSun)){
    const keyRadius=target.id==='Moon'?radius+6:8;
    circle(scope,keyRadius,null,middle,1.45);
    write(target.label,scope,middle,[[keyRadius+4,-9],[-keyRadius-4,-9],[0,keyRadius+10]],750);
  }
  const polaris=rowAt(skyStars,namedStars.Polaris[0]);
  if(polaris&&polaris.vector[2]>=0&&brightness(sun,polaris,chart)){
    const p=project(polaris.vector);
    if(on(p)){
      circle(p,5,null,'#ffdaa2',1.4);
      if(target?.id!=='Polaris')write('北極星',p,brass,stellar,700);
    }
  }
  if(on(skyPole)){
    const {x,y}=skyPole;
    line({x:x-5,y},{x:x+5,y},brass,1);
    line({x,y:y-5},{x,y:y+5},brass,1);
    const name=latitude>=0?'北天極':'南天極';
    write(name,skyPole,brass,[[-12,-12],[12,13],[-13,17],[0,24]],600,size-1);
  }
  if(on(moonPoint)&&target?.id!=='Moon')
    write('月亮',moonPoint,'#ffe6bf',[[radius+6,-7],[-radius-6,-7],[0,-radius-10]],650);
  if(sun.altitude>=0)write('太陽',sunPoint,brass,stellar);
  for(const [where,id] of patterns){
    if(target?.code!==id)write(patternLabel(id),where,'#8ccfe3',[[0,15],[0,-15],[16,2],[-16,0]],550,size-1);
  }
  labels.sort(([a],[b])=>a.mag-b.mag);
  for(const [star,p] of labels)if(star.id!==target?.id)write(star.label,p,star.planet?brass:'#ebf4ff',stellar);
  if(view.fov>38){
    const high=point(sign,view.altitude>36?63:33);
    write('子午線',high,brass,[[7,0],[-7,-4],[8,18]],600,size-1);
  }
  // Keep the reticle outside the limb when looking at the Moon.
  const tick=target?.id==='Moon'&&on(moonPoint)&&Math.hypot(moonPoint.x-cx,moonPoint.y-cy)<1?radius+9:8;
  // Empty centre avoids covering a selected star or a narrow lunar crescent.
  for(let i=0;i<4;i++){
    const x=Math.sin(i*Math.PI/2),y=Math.cos(i*Math.PI/2);
    line({x:cx+x*tick,y:cy+y*tick},{x:cx+x*(tick+8),y:cy+y*(tick+8)},'#eaf9ffbd',1);
  }
  ctx.restore();
  return {direction:direction(view.azimuth),azimuth:turn(Math.round(view.azimuth)),
    altitude:Math.round(view.altitude),region:view.altitude>=0?regionLabel(regionAt(sky.rotation,lens.forward)):''};
}
