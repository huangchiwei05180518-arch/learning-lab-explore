export function streetMap({onGuide,focusScene}){
  const $=id=>document.getElementById('world-street-'+id);
  const panel=$('map'),toggle=$('toggle'),select=$('target'),guide=$('guide'),canvas=$('plan');
  const ctx=canvas.getContext('2d');
  let scene,pose,lastRoute=[],lastPoint,selection='';
  function show(open,focus=false){
    panel.hidden=!open;
    toggle.setAttribute('aria-expanded',String(open));
    if(open){
      draw();
      if(focus)$('close').focus();
    }else if(focus)focusScene();
  }
  toggle.onclick=()=>show(panel.hidden,true);
  $('close').onclick=()=>show(false,true);
  panel.addEventListener('keydown',event=>{
    if(event.key==='Escape'){event.preventDefault();show(false,true);}
  });
  select.onchange=()=>{
    selection=select.value;lastPoint=null;draw();
  };
  guide.onclick=()=>{
    if(!pose)return;
    const path=scene.route([pose.x,pose.z],selection);
    const stop=scene.stops.find(site=>site.id===selection);
    if(path.length){onGuide(path,stop?.open||stop?.feature?null:stop?.gate);show(false,true);}
  };

  function draw(){
    if(!ctx||!scene||!pose||panel.hidden)return;
    const {pathNodes,stops,pathEdges,townBoundary}=scene;
    const {width,height}=canvas;
    const visible=[...pathNodes,[pose.x,pose.z],...stops.map(site=>site.gate)];
    const xs=visible.map(p=>p[0]),zs=visible.map(p=>p[1]);
    const low=[Math.min(...xs),Math.min(...zs)],high=[Math.max(...xs),Math.max(...zs)];
    const scale=Math.min((width-62)/(high[0]-low[0]),(height-50)/(high[1]-low[1]));
    const point=([x,z])=>[width/2+(x-(high[0]+low[0])/2)*scale,height/2+(z-(high[1]+low[1])/2)*scale];
    function line(path,color,size){
      if(path.length<2)return;
      ctx.beginPath();
      path.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](...point(p)));
      ctx.lineWidth=size;ctx.strokeStyle=color;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();
    }
    ctx.fillStyle='#e8eadc';ctx.fillRect(0,0,width,height);
    for(const [width,shade] of [[16,'#c2a77916'],[9,'#c2a77924'],[5,'#c2a77929']]){
      townBoundary.forEach(path=>line(path,shade,width));
    }
    for(const {a,b} of pathEdges)line([pathNodes[a],pathNodes[b]],'#8ca891',3.3);
    if(!lastPoint||Math.hypot(pose.x-lastPoint[0],pose.z-lastPoint[1])>1){
      lastPoint=[pose.x,pose.z];lastRoute=scene.route(lastPoint,selection);
    }
    line(lastRoute,'#a45616',3.8);
    ctx.font='bold 15px system-ui';ctx.fillStyle='#1b4a42';ctx.fillText('↑ 北',13,23);
    ctx.font='bold 12px system-ui';
    const labels=[...stops].sort((a,b)=>Number(b.id===selection)-Number(a.id===selection));
    const occupied=[];
    for(const site of labels){
      const [x,z]=point(site.gate),active=site.id===selection;
      ctx.beginPath();ctx.arc(x,z,active?5:3.7,0,Math.PI*2);
      ctx.fillStyle=active?'#a45616':site.feature?'#3f7389':'#286b55';ctx.fill();
      if(site.feature&&!active)continue;
      const text=site.name.replace(/^鹿港/,'');
      const w=ctx.measureText(text).width;
      const left=Math.min(width-w-5,x+6),top=z-5;
      if(!active&&occupied.some(p=>left<p.left+p.w+3&&left+w>p.left-3&&Math.abs(top-p.top)<16))continue;
      occupied.push({left,top,w});ctx.fillStyle='#21473d';
      ctx.strokeStyle='#f6f6ee';ctx.lineWidth=3;ctx.strokeText(text,left,top);ctx.fillText(text,left,top);
    }
    const arrow=point([pose.x,pose.z]);
    ctx.save();ctx.translate(...arrow);ctx.rotate(pose.heading*Math.PI/180);
    ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(5,6);ctx.lineTo(0,3);ctx.lineTo(-5,6);ctx.closePath();
    ctx.fillStyle='#1463a0';ctx.strokeStyle='#fff9e8';ctx.lineWidth=2.4;ctx.stroke();ctx.fill();ctx.restore();
  }

  function frame(next){
    pose=next;
    guide.disabled=next.indoors;
    guide.textContent=next.indoors?'先走出館門':'沿步道前往';
    draw();
  }
  function enter(model,destination){
    scene=model;selection=destination;pose=null;lastPoint=null;lastRoute=[];
    select.replaceChildren(...scene.stops.map(site=>new Option(site.name+(site.feature?'・公車站':''),site.id)));
    select.value=destination;
    toggle.hidden=false;
    show(innerWidth>820&&innerHeight>420);
  }
  function leave(){
    scene=null;toggle.hidden=true;show(false);
  }
  return {frame,enter,leave};
}
