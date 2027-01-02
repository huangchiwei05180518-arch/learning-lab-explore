// The teaching tour keeps its own 22 stops. Choosing a case temporarily
// hands F to a shorter path, on the same navigation mesh and camera.
import {caseTags} from './architecture/civic-landmarks/care-plan.js';
import {clinic as site} from './architecture/sites.js';
import {hospitalPlan as plan} from './architecture/civic-landmarks/hospital-plan.js';
import {clinicDesk,clinicSeats} from './hospital-lobby.js?v=city-hospital-lobby-1';

export function createCareVisit(){
  const care=plan.services;
  if(!care)return {fixture(){},route(){},counter(){},desk(){}};
  const byId=Object.fromEntries(care.rooms.map(r=>[r.id,r]));
  const street=site.entrances.hospital;
  const west=[care.door.axis,street[1]-.733,0,.343];
  const points={
    ticket:['到櫃台掛號',...clinicDesk.views[0]],
    wait:['去候診區對號',...clinicSeats.views[0]],
    street:['回醫院正門',...street],west:['到急診入口',...west],
    exit:['走出急診雙門',...west],
    consult:['進門診看診',...byId.consult.view],
    pharmacy:['到藥局領藥',...byId.pharmacy.view],
    triage:['進急診看檢傷',...byId.triage.view],
    theatre:['到手術教學室',...byId.theatre.view],
    ward:['去病房交班',...byId.ward.view]
  };
  const ids={
    visit:['ticket','wait','consult','pharmacy','street'],
    handoff:['west','triage','theatre','ward','exit','street']
  };
  const actions={entry:'選院內路線',wait:'核對叫號',consult:'跟醫師說明',pharmacy:'核對藥袋',
    triage:'看檢傷順序',theatre:'團隊確認',ward:'完成床邊交班'};
  const shifts={};
  let kind='',at=0,signed=false;
  function within({x,z},[u,v],r){return Math.hypot(x-u,z-v)<r;}
  function proceed(){at++;signed=false;}
  for(const [key,order]of Object.entries(ids)){
    shifts[key]=site.route({id:'clinical',near:()=>false,via:[...plan.via,
      [0,street[1]],[0,3.225],[-5.875,3.277],west.slice(0,2)],
      stops:order.map(id=>points[id]),freeStep:()=>at,
      observations:new Map([
        [points.ticket[0],'櫃台取號後，跟著下一步去候診。'],
        [points.wait[0],'確認候診區的叫號，再前往診間。'],
        [points.west[0],'急診入口有自己的檢傷台，這裡使用另一份案例。'],
        [points.exit[0],'交班完成。沿共用人行道可回醫院正門。']
      ])
    });
  }
  function westRoom(p){
    return plan.space(p.x,p.z)===care.precinct;
  }
  const lobby=site.route({id:'clinical',near:()=>false,via:plan.via,stops:[
    ['回衛教大廳',0,-.515,0,.017]
  ]});
  function route(p){
    if(!kind){
      if(!p.room&&!p.flying&&!p.elevation&&p.mode==='walk'&&
        site.within(p.x,p.z,care.street)&&westRoom(site.locate(p)))return lobby;
      return;
    }
    const q=site.locate(p),[l,,n]=care.street;
    if(p.room||p.flying||p.elevation||p.mode!=='walk'||q.x<l-.3||q.x>site.approach[1]||
        q.z<n||q.z>site.approach[3]||(q.x>plan.hall.bounds[0]&&q.z<plan.hall.bounds[2])){
      kind='';return;
    }
    const id=ids[kind][at];
    if(id==='street'&&within(q,street,.206)){kind='';return;}
    if((id==='west'||id==='exit')&&within(q,west,.25))proceed();
    return shifts[kind];
  }
  function event(p){
    if(p.room||p.flying||p.elevation||p.mode!=='walk'||!site.within(p.x,p.z,site.approach))return;
    const q=site.locate(p);
    const near=id=>{
      const [,x,z,yaw]=points[id];
      return within(q,[x,z],.872)&&Math.cos(q.yaw-yaw)>.54;
    };
    if(kind){
      const id=ids[kind][at];
      if(actions[id]&&near(id))return id;
      // The guide remains available anywhere on the public pavement.
      return;
    }
    if(within(q,street,1.56)&&Math.cos(q.yaw-street[2])>.4)return 'entry';
    if(within(q,west,1.832))return 'urgent';
    if(near('wait'))return 'wait';
    if(near('triage'))return 'triage';
    if(westRoom(q)){
      const [l,r,n,f]=byId.triage.bounds;
      return q.x>=l&&q.x<=r&&q.z>=n&&q.z<=f?'urgent':'choose';
    }
  }
  function fixture(p){
    const id=event(p);
    if(id)return ['studyCare',actions[id]||(id==='urgent'?'體驗急診交班':'門診或急診任務')];
  }
  function desk(p,equipment,follow,paint){
    const id=event(p);
    if(!id)return;
    const hasTicket=equipment.active('checkIn');
    function start(key){
      kind=key;at=0;signed=false;
      for(const name of ids[kind]){
        if(byId[name])equipment.setSwitch(byId[name].channel,false);
      }
      if(key==='visit'&&hasTicket)at=1;
      if(key==='handoff'&&id==='urgent')at=1;
    }
    return {id,tags:caseTags,signed:!!kind&&signed,hasTicket,
      start(key){start(key);follow();},
      confirm(){
        if(!kind){start(id==='triage'?'handoff':'visit');at=1;}
        if(byId[id])equipment.setSwitch(byId[id].channel);
        signed=true;paint();
      },
      next(){
        if(!signed)return;
        if(id==='pharmacy')equipment.setSwitch('checkIn',false);
        proceed();follow();
      },
      leave(){kind='';signed=false;}
    };
  }
  function counter(taken){
    if(kind==='visit'&&at<2){
      at=taken?1:0;signed=false;
    }
  }
  return {fixture,route,counter,desk,entry:p=>event(p)==='entry',get working(){return !!kind;}};
}
