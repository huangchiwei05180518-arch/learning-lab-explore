import {controlLabel} from './guide-notes.js';
import {inSight,reception,radioDesk,bookDesk,till,cafe,sewingBench} from './fixtures.js';
import {fire,mall} from './sites.js';
import {doorAt,rollDoors,units,doorwayOccupied,wheelFrame} from './fire-plan.js';
// Equipment state lives only in this visit. Nothing here writes to the shared
// catalogue, experiment sessions, learning progress or the URL.
import {inLift,inTheatre,inBooth,contains} from './mall-plan.js';
import {cinemaStair,belt,ridingBelt,mallWalkElevation} from '../mall-stairs.js';
const {level}=cinemaStair;

export function fixtureAt(place){
  const {x,z,elevation:y}=mall.locate(place);
  if(inLift(x,z))return ['lift',y>0?'搭電梯下樓':'搭電梯上樓'];
  if(inBooth(x,z,y))return ['projector','打開放映機','關閉放映機'];
  if(inTheatre(x,z,y))return ['music','試聽配樂','停止配樂'];
  if(y===level){
    if(till.reach('ticket',x,z))return ['ticket','印電影票','取走票券'];
    if(till.reach('corn',x,z))return ['corn','裝爆米花','取走爆米花'];
  }
  const visitor=fire.locate(place),{x:u,z:v}=visitor;
  const gallery=fire.gallery;
  if(gallery&&y===gallery.height){
    const {x,z,width,base}=gallery.lesson;
    if(u<-base[1]&&u>=-gallery.x-.8&&Math.abs(v+z)<width/2&&inSight(visitor,[-x,-z],.72))
      return ['streetExit','亮起出口標記','收起出口標記'];
  }
  if(y!==0)return null;
  if(radioDesk.reach('dockRadio',u,v)&&inSight(visitor,radioDesk.position,.71))
    return ['dockRadio','放回無線電','取下無線電'];
  // The driver's seat and reception share this aisle, facing opposite ways.
  if(reception.reach('studyIntake',u,v)&&inSight(visitor,reception.position))
    return ['studyIntake','體驗消防接報'];
  if(contains(u,v,[-25.328,-24.33,32.575,34.74]))return ['water','看供水路線','收起供水路線'];
  const truck=units.find(t=>t.id==='water'),seat=truck.z+wheelFrame.front*truck.scale;
  if(u>truck.x&&u<truck.x+2.27&&Math.abs(v-seat)<.95&&inSight(visitor,[truck.x,seat]))
    return ['studyDrive','開水箱車'];
  const gate=units.find(truck=>Math.abs(truck.x-u)<1.596&&Math.abs(v-37.58)<2.681);
  if(gate&&!doorAt(u,v,.33)){
    const open=rollDoors.get(gate.id)>.5;
    return ['shutter',open?'關車庫門':'開車庫門',gate.id];
  }
  if(bookDesk.reach('book',x,z))return ['book','掃描書籍','換下一本'];
  if(cafe.reach('brew',x,z))return ['brew','沖咖啡','取走咖啡'];
  if(sewingBench.reach('stitch',x,z))return ['stitch','車縫布料','換一塊布'];
  if(contains(x,z,mall.shopLanding))return ['marketWalk','沿街去市場'];
  return null;
}

export function createEquipment(place,button,refresh,local){
  const values=new Map([['projector',true]]);
  const parts=new Set(),slides=new Map();
  function beginSlide(key){
    // One short, reversible movement per piece of equipment. Hold just
    // numbers, never a reference to a released interior mesh.
    for(const part of parts){
      const info=part.userData;
      if(info.motion!=='slide'||info.input!==key)continue;
      const to=Number(!!values.get(key)),from=slides.get(key)?.at??1-to;
      // A hidden, one-way demonstration resets immediately. Keep
      // reversible doors and belts interpolating in either direction.
      if(!to&&info.oneWay){slides.delete(key);continue;}
      slides.set(key,{from,to,at:from,duration:info.duration,elapsed:0});
      break;
    }
  }
  let ride=null,sound=null,fixture=null,shutter=null;
  // Request frames only while a rider is actually on the belt. Automatic
  // guides take the parallel fixed stair, so never run both movers at once.
  let beltDir=0,beltPhase=0;
  function senseBelt(enabled){
    if(!enabled||place.room||!mall.within(place.x,place.z)){beltDir=0;return;}
    const [x,z]=mall.local(place.x,place.z);
    if(!ridingBelt(x,z)){beltDir=0;return;}
    if(!beltDir)beltDir=place.elevation<level/2?1:-1;
  }
  function carry(dt){
    const [x,z]=mall.local(place.x,place.z);
    // Bound the last step too, so even a delayed frame cannot skip a riser.
    const dz=Math.min(dt*belt.speed,belt.tread*.89)*beltDir;
    const y=mallWalkElevation(x,z,place.elevation,x,z+dz);
    if(y===null||!ridingBelt(x,z)){beltDir=0;return;}
    [place.x,place.z]=mall.world(x,z+dz);
    place.elevation=y;
    beltPhase=(1+beltPhase+dz/belt.tread)%1;
    if(!ridingBelt(x,z+dz))beltDir=0;
  }

  function quiet(){
    if(sound){sound.close().catch(()=>{});sound=null;}
    values.set('music',false);
  }
  function music(){
    const Sound=globalThis.AudioContext||globalThis.webkitAudioContext;
    if(!Sound)return;
    sound=new Sound();
    sound.resume().catch(quiet);
    const line=sound.createBuffer(1,sound.sampleRate*8,sound.sampleRate),samples=line.getChannelData(0);
    const notes=[293.66,440,493.88,369.99,329.63,440,293.66,246.94];
    for(let i=0;i<samples.length;i++){
      const t=i/sound.sampleRate,f=t%1,wave=t*Math.PI*2*notes[Math.floor(t)];
      samples[i]=.049*Math.sin(f*Math.PI)**2*(Math.sin(wave)+.22*Math.sin(wave*2.002));
    }
    const source=sound.createBufferSource();
    source.buffer=line;source.loop=true;source.connect(sound.destination);source.start();
    values.set('music',true);
  }
  function sync(enabled,moving=false,switched=false){
    senseBelt(enabled&&!moving&&!ride);
    fixture=enabled&&!ride&&!moving&&!shutter?(local?.(place,values,slides)||(!place.room&&fixtureAt(place))):null;
    if(!enabled||!inTheatre(...mall.local(place.x,place.z),place.elevation)||!values.get('projector'))quiet();
    if(fixture?.[0]==='music'&&(!values.get('projector')||!(globalThis.AudioContext||globalThis.webkitAudioContext)))fixture=null;
    if(!button)return;
    button.hidden=!fixture;
    const busy=!!fixture&&slides.has(fixture[0]);
    if(button.hasAttribute('aria-busy')!==busy){
      if(busy)button.setAttribute('aria-busy','true');
      else button.removeAttribute('aria-busy');
    }
    if(!fixture)return;
    const [key,off,on]=fixture;
    const text=key==='marketWalk'?(switched?'改回店內':'改往市場'):
      key==='toShuttle'?(switched?'改回站內':'改往接駁站'):values.get(key)&&on?on:off;
    controlLabel(button,text,'互動','E');
    button.dataset.equipment=key;
  }
  function use(){
    if(ride||!fixture)return;
    const [key]=fixture;
    if(key==='shutter'){
      const id=fixture[2],from=rollDoors.get(id);
      const unit=units.find(u=>u.id===id);
      if(doorAt(...fire.local(place.x,place.z),.33)||from&&doorwayOccupied(unit))return;
      shutter={id,from,to:1-from,elapsed:0};
    }else if(key==='lift'){
      ride={from:place.elevation,to:place.elevation?0:level,elapsed:0};
    }else if(key==='music'){
      if(sound)quiet();else music();
    }else if(key==='bookReturn'){
      values.set('scanLoan',false);
      values.set('bookReturn',true);
    }else if(key==='scanLoan'){
      values.set('scanLoan',true);
      values.set('bookReturn',false);
    }else{
      values.set(key,!values.get(key));
      beginSlide(key);
    }
    sync(true);refresh();
  }
  function update(dt){
    if(beltDir)carry(dt);
    for(const [key,item] of slides){
      const t=Math.min(1,(item.elapsed+=dt)/item.duration);
      item.at=item.from+(item.to-item.from)*t*t*(3-2*t);
      if(t===1)slides.delete(key);
    }
    if(shutter){
      const {id,from,to}=shutter;
      const t=Math.min(1,(shutter.elapsed+=dt)/1.166);
      if(!to&&(doorAt(...fire.local(place.x,place.z),.38)?.id===id||doorwayOccupied(units.find(u=>u.id===id)))){
        rollDoors.set(id,1);shutter=null;
      }else{
        rollDoors.set(id,from+(to-from)*t);
        if(t===1)shutter=null;
      }
    }
    if(!ride)return;
    const t=Math.min(1,(ride.elapsed+=dt)/1.84);
    place.elevation=ride.from+(ride.to-ride.from)*t*t*(3-2*t);
    if(t===1){place.elevation=ride.to;ride=null;}
  }
  function apply(){
    values.set('upperLift',place.elevation>level*.5);
    for(const part of parts){
      const {channel,active,motion}=part.userData;
      // A walk-through fixture reacts only while the visitor is on its
      // floor. Guides and manual footsteps use the same position.
      if(motion==='proximity'){
        const {area,lock,exit}=part.userData;
        const near=([l,r,n,f])=>!place.room&&!place.flying&&Math.abs(place.elevation-area[4])<.08&&
          place.x>=l&&place.x<=r&&place.z>=n&&place.z<=f;
        // A turnstile flap is the opposite case: shut until a swiped card
        // is there, or someone on the way out.
        part.visible=lock?!(near(exit)||values.get(lock)&&near(area)):near(area);
        continue;
      }
      if(channel)part.visible=!!values.get(channel)===active;
      if(motion==='slide'){
        const {input,path,pivot}=part.userData;
        const fraction=slides.get(input)?.at??Number(!!values.get(input));
        if(pivot){
          // A pin is fixed in the same local frame as the baked vertices.
          // T(pin) R T(-pin) avoids a swinging or detached socket.
          const [x,y,travel]=pivot,a=travel*fraction,s=Math.sin(a),d=1-Math.cos(a);
          part.rotation.z=a;
          part.position.set(x*d+y*s,y*d-x*s,0);
          continue;
        }
        const t=fraction*(path.length-1);
        const i=Math.min(path.length-2,Math.floor(t)),a=path[i],b=path[i+1],p=t-i;
        part.position.set(a[0]+p*(b[0]-a[0]),a[1]+p*(b[1]-a[1]),a[2]+p*(b[2]-a[2]));
      }
      if(motion==='escalator'){
        part.position.set(0,(beltPhase-1)*belt.riser,(beltPhase-1)*belt.tread);
      }
      if(motion==='cab')part.position.y=Math.max(0,Math.min(level,place.elevation));
      if(motion==='shutter'){
        // Roll the lower edge into the header instead of sending a slab through the roof.
        const amount=rollDoors.get(part.userData.bay);
        part.visible=amount<.999;
        part.scale.y=Math.max(.001,1-amount);
        part.position.y=amount*(part.userData.bay==='water'?2.469:2.91);
      }
    }
  }
  function reset(){
    ride=null;slides.clear();quiet();sync(false);
    if(shutter){rollDoors.set(shutter.id,shutter.to);shutter=null;}
  }
  return {sync,reset,use,apply,update,quiet,
    // A new paper ticket starts with an empty slot and an unlit gate.
    clearSwitches(...keys){for(const k of keys)values.delete(k);},
    active(key){return !!values.get(key);},
    pending:key=>slides.has(key),
    setSwitch(key,on=true){values.set(key,on);},
    clearMotion(...keys){for(const key of keys){values.delete(key);slides.delete(key);}},
    // Repeat a complete mechanical stroke even if this tool was used on
    // the previous workpiece. The stored slide holds numbers only.
    pulse(key){
      slides.delete(key);
      values.set(key,true);
      beginSlide(key);refresh();
    },
    register(mesh){if(mesh.userData.channel||mesh.userData.motion)parts.add(mesh);},
    unregister(mesh){parts.delete(mesh);},
    get moving(){return !!beltDir||!!ride||!!shutter||slides.size>0;},get riding(){return !!ride;},get departure(){return ride?.from;}
  };
}
