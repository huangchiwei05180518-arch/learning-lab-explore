import '../knowledge-island/counties.js';
import {railSegments,railStations} from '../knowledge-island/world/central-rail-geodata.js?v=landmark-catalog-2';
import {tripDuration} from '../knowledge-island/world/rail-geography-route.js';
import {atlasPlaces,bearing,districtStops,explorationPlaces,networks,restoreJourney,stationCourt,stationToCity,stationToLocal,taichungMapArea,taichungStationStage,trainAt,transferPoint} from './geography-route.js?v=landmark-catalog-2';
import {geographyView} from './geography-scene.js?v=landmark-catalog-2';
import {sceneryCue,scenicRideSpeed} from './train-scenery.js';

const id=name=>document.getElementById('geo-'+name);
const key='city-geography-v1';
const compass=['北','東北','東','東南','南','西南','西','西北'];
const direction=degrees=>compass[Math.round(degrees/45)%8]+'（'+Math.round(degrees)%360+'°）';
const facing=yaw=>(360-yaw*180/Math.PI%360)%360;
const heading=(from,to)=>Math.atan2(from[0]-to[0],from[1]-to[1]);
const gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const endpoints={taichung:'3300',changhua:'3360'};
const counterpart=area=>area==='taichung'?'changhua':'taichung';
const input={ArrowUp:'forward',w:'forward',ArrowDown:'back',s:'back',ArrowLeft:'left',ArrowRight:'right',a:'side-left',d:'side-right'};
function read(){try{return restoreJourney(JSON.parse(sessionStorage.getItem(key)));}catch{return null;}}
function save(state){try{sessionStorage.setItem(key,JSON.stringify(state));}catch{}}
function setText(node,text){if(node.textContent!==text)node.textContent=text;}

function drawMap(canvas,{paths,points,position,yaw,route}){
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const w=canvas.width,h=canvas.height;
  const all=[...paths.flat(),...points.map(p=>p.at),position];
  const xs=all.map(p=>p[0]),zs=all.map(p=>p[1]);
  const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...zs),bottom=Math.max(...zs);
  const scale=Math.min((w-78)/Math.max(1,right-left),(h-64)/Math.max(1,bottom-top));
  const morph=([x,z])=>[w/2+(x-(left+right)/2)*scale,h/2+(z-(top+bottom)/2)*scale];
  function line(positions,color,width){
    if(positions.length<2)return;
    ctx.beginPath();
    positions.forEach((point,i)=>ctx[i?'lineTo':'moveTo'](...morph(point)));
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();
  }
  ctx.fillStyle='#e1eadb';ctx.fillRect(0,0,w,h);
  ctx.strokeStyle='#cedac9';ctx.lineWidth=1;
  for(let y=20;y<h;y+=20){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
  for(let x=20;x<w;x+=20){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}
  paths.forEach(path=>line(path,'#537970',8));
  paths.forEach(path=>line(path,'#f6f1db',4));
  line(route,'#bd6507',4);
  ctx.font='bold 15px system-ui';
  ctx.fillStyle='#103c34';ctx.fillText('↑ 北',12,22);
  ctx.font='bold 13px system-ui';
  for(const {at,name,selected} of points){
    const [x,z]=morph(at),labelWidth=ctx.measureText(name).width;
    ctx.beginPath();ctx.arc(x,z,selected?6:4.7,0,Math.PI*2);
    ctx.fillStyle=selected?'#a94b05':'#245e50';ctx.fill();ctx.strokeStyle='#fff8e8';ctx.lineWidth=1.6;ctx.stroke();
    const dx=Math.max(5,Math.min(w-labelWidth-6,x+7));
    const dy=z>18?z-7:z+18;
    ctx.strokeStyle='#f8f6e9';ctx.lineWidth=4;ctx.strokeText(name,dx,dy);
    ctx.fillStyle='#1d4038';ctx.fillText(name,dx,dy);
  }
  const [x,z]=morph(position);
  ctx.save();ctx.translate(x,z);ctx.rotate(-yaw);
  ctx.beginPath();ctx.moveTo(0,-13);ctx.lineTo(8,8);ctx.lineTo(0,5);ctx.lineTo(-8,8);ctx.closePath();
  ctx.strokeStyle='#fffdf4';ctx.lineWidth=2.5;ctx.stroke();
  ctx.fillStyle='#155796';ctx.fill();ctx.restore();
}

export function bindGeography({enterCity,leaveCity}){
  const world=id('world'),canvas=id('view'),action=id('action'),turn=id('turn'),lesson=id('lesson'),pad=id('pad');
  const stationLabel=id('station-label'),board=id('city-board');
  const windows=id('ride-windows'),pause=id('ride-pause');
  const windowButtons=[...windows.querySelectorAll('[data-ride-view]')];
  const toggle=id('map-toggle'),map=id('map'),close=id('map-close'),select=id('destination'),routeButton=id('route');
  const mini=id('map-canvas'), sources=id('sources');
  const names={taichung:'臺中中區',changhua:'彰化市'};
  const previous=read();
  let state=previous,city,parkedCity,view,active=false,open=!!previous?.mapOpen,frame=0,last=0,pointer;
  let destination=previous?.destination||'',showRoute=!!previous?.showRoute,turnMessage=false;
  let rideAngle='right',glance=0,paused=false,restoreMapAfterRide=false;
  const held=new Map(),keys=new Set();
  const resize=new ResizeObserver(()=>{if(active)render();});resize.observe(canvas);
  const moving=()=>held.size>0||keys.size>0;
  const canMove=()=>active&&state.mode==='walk';
  const canLook=()=>active&&(state.mode==='walk'||rideAngle!=='overview');
  const clear=()=>{held.clear();keys.clear();pointer=null;};
  const finalWaypoint=(area,key)=>networks[area].nodes[key];
  const cityPoint=()=>stationToLocal(city.x,city.z);
  const arrivedAt=(point,radius=1.85)=>gap([state.x,state.z],point)<=radius;
  function focusView(){
    const target=active?canvas:document.getElementById('world');
    const rect=target.getBoundingClientRect();
    if(rect.top < -3 || rect.top>innerHeight*.55 || (active&&innerHeight<=435&&rect.bottom>innerHeight)){
      target.scrollIntoView({block:'start',behavior:'instant'});
    }
    target.focus({preventScroll:true});
    requestAnimationFrame(()=>{
      if(document.activeElement===document.body&&!target.hidden)target.focus({preventScroll:true});
    });
  }
  function address(enabled){
    const url=new URL(location.href);
    url.searchParams.delete('point');
    url.searchParams.delete('resume');
    if(enabled)url.searchParams.set('world','central');
    else url.searchParams.delete('world');
    if(url.href!==location.href)history.replaceState(history.state,'',url);
  }
  function storePose(){
    const [x,z]=city?cityPoint():[];
    const location=active?state:city&&{area:'taichung',mode:'walk',x,z,yaw:city.yaw+Math.PI,seconds:0};
    if(location)save({...location,destination,showRoute,mapOpen:open});
  }
  function showMap(value,focus=true){
    open=value;
    toggle.setAttribute('aria-expanded',String(value));
    map.hidden=!value||(!active&&!city);
    if(value){
      renderMap();
      if(focus&&!map.hidden)close.focus({preventScroll:true});
    }else if(focus)focusView();
    storePose();
  }
  function setupSelect(){
    const options=new Option('選擇目的地','');
    select.replaceChildren(options);
    const counties=[['B','臺中市'],['N','彰化縣']];
    for(const [code,name] of counties){
      const group=document.createElement('optgroup');group.label=name;
      for(const {id:key,name,district,access} of atlasPlaces.filter(place=>place.county===code)){
        const option=new Option(district+'・'+name+(access?'':'（路線規劃中）'),key);
        option.disabled=!access;
        group.append(option);
      }
      select.append(group);
    }
    select.value=destination;
  }
  setupSelect();
  function renderMap(){
    if(!open||(!active&&!city))return;
    const area=active?state.area:'taichung';
    const target=transferPoint(area,destination);
    let yaw,position,paths,points,route=[];
    if(active&&state.mode!=='walk'){
      const ride=trainAt(state.seconds,area);
      position=ride.global;
      yaw=ride.yaw;
      paths=railSegments;
      points=railStations.map(p=>({at:p.point,name:p.name,selected:p.id===ride.station.id}));
      if(showRoute&&destination)route=railSegments.flat();
    }else{
      const network=networks[area];
      position=active?[state.x,state.z]:cityPoint();
      yaw=active?state.yaw:city.yaw+Math.PI;
      paths=network.paths.map(ids=>ids.map(key=>network.nodes[key]));
      points=Object.entries(explorationPlaces).filter(([,p])=>p.area===area).map(([key,p])=>({at:network.nodes[p.node],name:p.name,selected:destination===key||target===p.node&&!!destination}));
      if(showRoute&&target)route=network.route(position,target);
    }
    drawMap(mini,{paths,points,position,yaw,route});
    const directions='朝 '+direction(facing(yaw));
    const targetBearing=target&&(!active||state.mode==='walk')&&gap(position,finalWaypoint(area,target))>.5
      ?' · 目的地方向 '+direction(bearing(position,finalWaypoint(area,target))):'';
    setText(id('map-direction'),directions+targetBearing);
    const across=destination&&explorationPlaces[destination].area!==area;
    const note=active&&state.mode!=='walk'?'藍色箭頭是列車，沿山線依序停靠。':across?'先到'+explorationPlaces[endpoints[area]].name+'，搭台鐵前往目的地。'
      :city&&!active?'藍色箭頭是你。往東走出舊站廣場，接上現役臺中車站步道。'
      :'藍色箭頭是你。站前與扇步道採教學縮尺。';
    setText(id('map-note'),note);
    const county=area==='taichung'?'B':'N';
    id('atlas').href='/learning-lab-explore/knowledge-island/world.html?'+new URLSearchParams({county,journey:'resume'});
  }
  function render(){
    if(!active){renderMap();return;}
    const area=state.area,network=networks[area];
    const ride=state.mode==='walk'?null:trainAt(state.seconds,area);
    const local=[state.x,state.z];
    const side=counterpart(area);
    const station=explorationPlaces[endpoints[area]].name;
    const other=explorationPlaces[endpoints[side]].name;
    const nearPoint=districtStops[area].find(([node])=>gap(local,network.nodes[node])<2.1)?.[1];
    const atPlatform=!ride&&arrivedAt(network.nodes.platform);
    const atRoundhouse=area==='changhua'&&!ride&&arrivedAt(network.nodes.roundhouse,1.65);
    const location=state.mode==='arrived'?other+'・月台':ride?'台鐵山線・區間車':atPlatform?station+'・月台':
      atRoundhouse?'彰化扇形車庫':nearPoint||names[area]+(area==='taichung'?'・車站步道':'・扇步道');
    setText(id('location'),location);
    const note=state.mode==='arrived'?'列車已停妥。':ride?(ride.stopped?'停靠 ':'下一站 ')+(ride.stopped?ride.station.name:ride.next.name)+' · '+sceneryCue(ride):
      turnMessage?'車臺已轉動。觀察中央軌道改接哪一條庫道。':
      atPlatform?'月台可搭台鐵山線區間車。':atRoundhouse?'可轉動中央車臺。':
      '方向鍵或畫面按鈕步行，拖曳可轉向。';
    setText(id('status'),note);
    const actionLabel=state.mode==='arrived'?'在'+other+'下車':atPlatform?'搭區間車往'+(area==='taichung'?'彰化':'臺中'):'';
    setText(action,actionLabel);
    action.hidden=!actionLabel;
    turn.hidden=!atRoundhouse;lesson.hidden=!atRoundhouse;pad.hidden=!!ride;
    windows.hidden=!ride;
    windows.classList.toggle('ride-at-platform',state.mode==='arrived');
    pause.hidden=state.mode!=='ride';
    for(const button of windowButtons)button.setAttribute('aria-pressed',String(button.dataset.rideView===rideAngle));
    pause.setAttribute('aria-pressed',String(paused));
    setText(pause,paused?'繼續行車':'暫停看風景');
    view?.draw(state,ride,rideAngle,glance);
    renderMap();
  }

  function setDestination(value){
    destination=value;
    select.value=value;
  }
  function resetRideView(){
    rideAngle='right';glance=0;paused=false;last=0;
    restoreMapAfterRide=open;
    showMap(false,false);
  }
  for(const button of windowButtons)button.onclick=()=>{
    rideAngle=button.dataset.rideView;glance=0;
    render();focusView();
  };
  pause.onclick=()=>{
    if(!active||state.mode!=='ride')return;
    paused=!paused;last=0;
    render();storePose();
    if(!paused)schedule();
  };

  function activate(point,options={}){
    if(active)return;
    const start=explorationPlaces[Object.hasOwn(explorationPlaces,point)?point:'old-taichung-station'];
    const network=networks[start.area];
    const position=network.nodes[start.node];
    const path=network.paths[0];
    const next=network.nodes[start.node==='platform'?path[start.area==='taichung'?path.length-2:1]:
      start.area==='taichung'?'city':'3121763991'];
    const snapshot=options.resume?read():null;
    state=snapshot??{area:start.area,x:position[0],z:position[1],yaw:heading(position,next),seconds:0,mode:'walk'};
    if(snapshot){
      setDestination(snapshot.destination);
      showRoute=snapshot.showRoute;open=snapshot.mapOpen;
    }
    if(options.board){
      state.mode='ride';
      if(!destination||explorationPlaces[destination]?.area==='taichung')setDestination('changhua-roundhouse');
    }
    if(!destination)setDestination(state.area==='taichung'?'3300':'changhua-roundhouse');
    routeButton.setAttribute('aria-pressed',String(showRoute));
    setText(routeButton,showRoute?'關閉建議路線':'開啟建議路線');
    if(state.area==='taichung'&&state.mode==='walk'){
      leaveCity(stationToCity(state.x,state.z,state.yaw));
      address(true);focusView();
      return true;
    }

    try{view??=geographyView(canvas,window.ISLAND_COUNTIES);}
    catch{return false;}
    if(city)parkedCity=city;
    active=true;city=null;turnMessage=false;
    enterCity();
    world.hidden=false;sources.hidden=false;board.hidden=true;stationLabel.hidden=true;toggle.hidden=false;
    address(true);
    if(options.board)resetRideView();
    else showMap(open,false);
    render();storePose();
    if(state.mode==='ride')schedule();
    if(options.resume&&!lesson.hidden)lesson.focus({preventScroll:true});
    else focusView();
    return true;
  }
  function exit(pose){
    storePose();active=false;world.hidden=true;clear();turnMessage=false;
    leaveCity(pose??parkedCity??stationCourt);
    parkedCity=null;
    if(!pose)address(false);
    focusView();
  }
  function updateCity(pose,projected,available){
    if(active)return;
    const onSite=available&&pose.mode==='walk'&&!pose.flying&&!pose.legacyRail&&taichungMapArea(pose.x,pose.z);
    city=onSite?pose:null;
    const stage=onSite?taichungStationStage(pose.x,pose.z):'';
    toggle.hidden=!city;
    board.hidden=stage!=='platform';
    sources.hidden=!city;
    stationLabel.hidden=!projected||!available;
    if(projected){
      stationLabel.style.left=projected.x+'%';
      stationLabel.style.top=projected.y+'%';
    }
    map.hidden=!city||!open;
    if(stage&&new URLSearchParams(location.search).has('point'))address(true);
    renderMap();
  }
  board.onclick=()=>{
    if(city&&taichungStationStage(city.x,city.z)==='platform')activate('3300',{board:true});
  };
  toggle.onclick=()=>showMap(!open);
  close.onclick=()=>showMap(false);
  select.onchange=()=>{destination=select.value;renderMap();storePose();};
  routeButton.onclick=()=>{
    if(!destination){select.focus();return;}
    showRoute=!showRoute;
    routeButton.setAttribute('aria-pressed',String(showRoute));
    setText(routeButton,showRoute?'關閉建議路線':'開啟建議路線');
    renderMap();storePose();
  };
  document.getElementById('city-scene').addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!map.hidden){showMap(false);event.preventDefault();}
  });
  action.onclick=()=>{
    if(!active)return;
    if(state.mode==='arrived'){
      const area=counterpart(state.area),network=networks[area];
      const [x,z]=network.nodes.platform;
      const next=network.nodes[network.paths[0][area==='changhua'?1:network.paths[0].length-2]];
      Object.assign(state,{area,x,z,yaw:heading([x,z],next),mode:'walk',seconds:0});
      if(!destination||['3300','3360'].includes(destination))setDestination(area==='changhua'?'changhua-roundhouse':'old-taichung-station');
      showMap(restoreMapAfterRide||open,false);
      if(area==='taichung'){
        exit(stationToCity(x,z,state.yaw));
        return;
      }
    }else if(arrivedAt(networks[state.area].nodes.platform)){
      state.mode='ride';state.seconds=0;
      resetRideView();
      const target=explorationPlaces[destination];
      if(!target||target.area===state.area){
        setDestination('old-taichung-station');
      }
    }
    clear();render();storePose();focusView();schedule();
  };
  turn.onclick=()=>{if(active&&state.area==='changhua'&&view?.turn()){turnMessage=true;render();}};
  lesson.onclick=storePose;
  window.addEventListener('pagehide',storePose);
  window.addEventListener('blur',clear);
  canvas.addEventListener('blur',()=>keys.clear());
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){clear();last=0;storePose();}
    else if(active){render();schedule();}
  });
  function walk(dt,tap){
    if(!canMove())return;
    const values=tap?new Set([tap]):new Set([...held.values(),...keys]);
    const axis=(a,b)=>Number(values.has(a))-Number(values.has(b));
    state.yaw+=axis('left','right')*dt*1.95;
    const forward=axis('forward','back'),strafe=axis('side-right','side-left');
    const speed=values.has('sprint')?8.6:5.8;
    const sin=Math.sin(state.yaw),cos=Math.cos(state.yaw);
    const length=Math.max(1,Math.hypot(forward,strafe));
    const dx=(cos*strafe-sin*forward)*dt*speed/length;
    const dz=(-sin*strafe-cos*forward)*dt*speed/length;
    const {canWalk}=networks[state.area];
    if(canWalk([state.x+dx,state.z]))state.x+=dx;
    if(canWalk([state.x,state.z+dz]))state.z+=dz;
    turnMessage=false;
  }
  function animate(time){
    frame=0;
    if(!active||document.hidden){last=0;return;}
    const dt=Math.min(.18,last?(time-last)/1000:1/60);
    last=time;
    if(state.mode==='ride'&&!paused){
      const pace=scenicRideSpeed(trainAt(state.seconds,state.area));
      state.seconds=Math.min(tripDuration,state.seconds+dt*pace);
      if(state.seconds>=tripDuration){state.mode='arrived';storePose();}
    }else if(state.mode==='walk'){
      for(let t=dt;t>0;t-=.024)walk(Math.min(t,.024));
    }
    render();
    if(moving()||(state.mode==='ride'&&!paused))schedule();
    else{last=0;storePose();}
  }
  function schedule(){
    if(!frame&&active&&!document.hidden)frame=requestAnimationFrame(animate);
  }
  document.addEventListener('keydown',e=>{
    if(!canMove()||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey)return;
    const withinMap=map.contains(e.target)&&!e.target.closest('select');
    if(e.target!==canvas&&e.target!==document.body&&!withinMap)return;
    const k=input[e.key]||input[e.key.toLowerCase()]||(e.key==='Shift'?'sprint':null);
    if(!k)return;
    e.preventDefault();
    if(!keys.has(k)&&k!=='sprint')walk(.036,k);
    keys.add(k);schedule();
  });
  window.addEventListener('keyup',e=>{
    const k=input[e.key]||input[e.key.toLowerCase()]||(e.key==='Shift'?'sprint':null);
    keys.delete(k);
  });
  for(const button of pad.querySelectorAll('[data-geo-key]')){
    const k=button.dataset.geoKey;
    button.addEventListener('pointerdown',e=>{
      if(e.button!==0||!canMove())return;
      button.setPointerCapture(e.pointerId);
      held.set(e.pointerId,k);walk(.047,k);render();schedule();
    });
    const release=e=>{held.delete(e.pointerId);storePose();};
    for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,release);
    button.addEventListener('click',e=>{if(e.detail===0&&canMove()){walk(.125,k);render();storePose();}});
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!canLook()||e.button!==0)return;
    pointer={id:e.pointerId,x:e.clientX};canvas.setPointerCapture(e.pointerId);
    canvas.focus({preventScroll:true});
  });
  canvas.addEventListener('pointermove',e=>{
    if(pointer?.id!==e.pointerId||!canLook())return;
    const change=(e.clientX-pointer.x)*.0065;
    if(state.mode==='walk')state.yaw-=change;
    else glance=Math.min(.72,Math.max(-.72,glance-change));
    pointer.x=e.clientX;render();
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>{pointer=null;storePose();});
  return {activate,updateCity,exit,get active(){return active;}};
}
