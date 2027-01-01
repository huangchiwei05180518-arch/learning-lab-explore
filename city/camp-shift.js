import {campEntry,campIndoorAt,campRooms,campTour,post,atPost,onCampWalk} from './camp-exhibition.js?v=city-camp-indoors-1';
import {centre} from './architecture/camp-post.js';

const end=post.tables.length;
const path={
  id:'camp-shift',clearance:.073,
  via:[...post.via,...post.tables.map(t=>t.slice(2,4)),...campTour.via],
  stops:[...post.tables.map(t=>[t[0],...t.slice(2,6)]),['沿中庭回營門',...campEntry]],
  observations:new Map(post.tables.map(([name,task])=>[name,task+'。']))
};
// No scene pointer or mesh goes into the log. Leave a desk to explore,
// re-enter either hall or unload the yard and the same choice remains.
export function createCampShift(){
  const journal={at:-1,turn:0,missing:0,light:0};
  const walk={...path,freeStep:()=>journal.at};
  // F leads to the check-in window. No shift, answers or stamps are created
  // until the visitor actually operates the desk. The public path stays open.
  const checkIn={...path,stops:path.stops.slice(0,1)};
  function atGate(p){
    return journal.at<0&&active(p)&&!inHall(p)&&
      p.z<post.booth.entries.west[1]&&Math.abs(p.x-campEntry[0])<2.62;
  }
  function publicTour(p){
    return campRooms.length&&atGate(p)?campTour:null;
  }
  function active(p){
    return !p.room&&!p.elevation&&!p.flying&&
      (atPost(p.x,p.z)||onCampWalk(p)||Math.abs(p.x-1)<2.56&&p.z>67&&p.z<=post.top);
  }
  function inHall(p){
    const id=campIndoorAt(p.x,p.z);
    return id==='camp-history'||id==='camp-public';
  }
  function start(){
    if(journal.at<0||journal.at===end){
      const turn=journal.turn+1;
      Object.assign(journal,{at:0,turn,light:turn%3,missing:turn%2,cadet:null,heard:false});
    }
    return walk;
  }
  function route(p){
    if(!active(p)||inHall(p))return;
    if(journal.at===end&&Math.hypot(p.x-campEntry[0],p.z-campEntry[1])<.54)journal.at=-1;
    if(journal.at>=0)return walk;
    if(!journal.turn&&atGate(p))return checkIn;
  }
  function workAt(p){
    if(!active(p)||inHall(p))return;
    const index=Math.max(journal.at,0);
    if(index===end)return;
    const [,name,x,z,,,fixture]=post.tables[index],point=centre(fixture);
    // Reach across the work surface, never through an exterior wall.
    if(index===0&&post.inside(p.x,p.z)!==post.booth.id||
       index===1&&post.inside(p.x,p.z)!==post.dorm.id||
       index===5&&post.inside(p.x,p.z)!==post.ops.id)return;
    const distance=Math.hypot(p.x-x,p.z-z);
    const dx=p.x-point[0],dz=p.z-point[1];
    if(distance<(index===0?.78:1.36)&&dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw)>.42*Math.hypot(dx,dz))
      return ['studyCampDuty',index===0&&journal.turn&&journal.at<0?'重新報到':name];
  }
  const receipts=[
    '已報到，沿中庭的金線到營舍領裝備。',
    '反光背心已領取，到操場集合。','防護用品已確認，去訓練場出操。',
    '已跟上節拍，去警戒棚看燈號。','記住剛才的燈號，帶去指揮所交班。',
    '已交班，沿中庭回營門。'
  ];
  // The generic guide remembers the task on arrival. Once a desk is done,
  // acknowledge it at that desk only, including for visitors on foot.
  function feedback(p,note){
    const i=journal.at-1;
    if(i<0||p.flying||p.room||p.elevation)return note;
    const [,,x,z]=post.tables[i];
    return Math.hypot(x-p.x,z-p.z)<.79?receipts[i]:note;
  }
  function fixture(p){
    const hit=workAt(p);
    if(hit)return hit;
    if(!active(p)||inHall(p))return;
    if(journal.at<0&&p.z>post.top-.3)return ['startCamp','從哨所開始值勤'];
    if(journal.at===end&&p.z>post.top-.3)return ['studyField','軍營體驗'];
  }
  function showPass(item){
    const {sentry,passRack}=item.userData;
    if(sentry===undefined&&!passRack)return;
    const state=journal.at===end||journal.at<0&&journal.turn>0?2:journal.at>0?1:0;
    item.visible=passRack?state!==1:sentry===state;
  }
  return {journal,route,workAt,fixture,start,publicTour,showPass,feedback};
}
