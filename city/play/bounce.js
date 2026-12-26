// All distances in metres from the centre of the table. The ball travels
// towards the visitor along +z, y=0 at the playing surface. A slow clock
// changes reaction time, never the shape of a flight or the bounce order.
export const court={end:1.37,side:.7625,net:.1525,surface:.76,radius:.02};
const {end,side,net,radius}=court;
const g=9.81,rebound=.88,step=1/180;
const limit=(x,m)=>Math.max(-m,Math.min(m,x));
export const reach=.169;
export const batLimit=.75;
export const readyZ=1.43;
export function rally(event=()=>{}){
  const ball={x:0,y:0,z:0,vx:0,vy:0,vz:0};
  const s={ball,phase:'ready',age:0,returns:0,chain:0,best:0,
    time:0,swung:0,x:0,bot:0,opponent:0,fast:false,hitX:0,hitZ:0,hitY:0,
    aiming:false,hit:'',note:'',cause:'',zone:'',bounce:null};
  let carry=0,serveNumber=0,inbound=0;
  function phase(name,note=''){
    s.phase=name;s.age=0;s.note=note;
  }
  function move(x){s.x=limit(x,batLimit);}
  function land(){
    s.bounce={x:ball.x,z:ball.z,at:s.time};
    ball.y=radius+(radius-ball.y)*rebound;
    ball.vy=-ball.vy*rebound;
    event('bounce');
  }
  function launch(){
    if(!['ready','miss','award'].includes(s.phase))return;
    s.cause='';s.bounce=null;s.swung=0;s.hit='';s.zone='';s.aiming=false;
    if(s.phase==='award')s.fast=true;
    // The first three feeds explore centre, right, left. A retry repeats
    // the missed side, even when it is the first ball of a new rally.
    inbound=s.returns<3?[0,.38,-.4][s.returns]:.48*Math.sin(++serveNumber*2.34);
    s.bot=inbound*.45;
    Object.assign(ball,{x:s.bot,y:.435,z:-1.55,vx:0,vy:0,vz:0});
    phase('toss');
  }
  function miss(note){
    s.chain=0;s.cause=note;
    phase('miss',note);event('miss');
  }
  function over(z,x,speed){
    const duration=Math.abs(z-ball.z)/speed;
    ball.vx=(x-ball.x)/duration;
    ball.vy=(radius-ball.y)/duration+g*duration/2;
    ball.vz=(z-ball.z)/duration;
  }
  function swing(){
    if(['ready','miss','award'].includes(s.phase)){launch();return;}
    if(!['receive','feed','incoming'].includes(s.phase)||s.swung>0)return;
    s.swung=.32;
    s.hitX=s.x;s.hitY=Math.max(.14,ball.y);s.hitZ=limit(ball.z-1.4,.29)+1.4;
    if(s.phase!=='receive'||ball.z<1.04){
      s.hit='early';s.note='先等球在你這邊彈起';event('air');return;
    }
    if(ball.z>1.82){
      s.hit='late';s.note='晚了一點，下次提早揮';event('air');return;
    }
    const offset=ball.x-s.x;
    if(Math.abs(offset)>reach){
      s.hit='wide';s.note=offset>0?'拍子再往右':'拍子再往左';event('air');return;
    }
    // A centred block plays crosscourt. Clipping the outside edge
    // deflects the ball further and can send it past the sideline.
    const target=-ball.x*.46+offset*4.1;
    over(-.83,target,4.15);
    s.bot=limit(target+(target-ball.x)*.67/(ball.z+.83),.79);
    s.hit='hit';phase('out',Math.abs(offset)<.064?'拍心接球':'擦到拍邊');
    event('bat');
  }
  function tick(dt){
    s.time+=dt;s.age+=dt;s.swung=Math.max(0,s.swung-dt);
    s.opponent+=(s.bot-s.opponent)*Math.min(1,dt*9);
    if(['ready','miss','award'].includes(s.phase))return;
    if(s.phase==='toss'){
      const u=Math.min(1,s.age/(s.fast ? .37 : .64));
      ball.y=.435+u*(1-u)*.73;
      if(u>=1){
        over(-.83,ball.x+(inbound-ball.x)*.72/2.98,3.35);
        phase('serve');event('bot');
      }
      return;
    }
    // Slow down approaching the receiving end. Keep the clock running
    // through an off-centre swing; there can still be time to recover.
    const receive=s.phase==='receive'||(s.phase==='feed'||s.phase==='incoming')&&ball.z>.32;
    // Releasing is the stroke. Give a beginner time to line up a drag.
    // Never arrest the ball: holding still must not earn a return.
    const pace=s.fast ? .76 : .53;
    const reaction=s.fast ? .51 : s.aiming ? .142 : .267;
    const t=dt*(receive?reaction:pace);
    const z=ball.z;
    ball.x+=t*ball.vx;ball.z+=t*ball.vz;
    ball.y+=t*(ball.vy-g*t/2);ball.vy-=g*t;
    if(z*ball.z<=0&&ball.y-radius<net)return miss('沒過網，讓球先彈高一點');
    if(ball.y<=radius&&ball.vy<0){
      if(Math.abs(ball.x)>side||Math.abs(ball.z)>end)return miss(
        s.phase==='receive'?'球過了，彈起後早點揮':'出了邊線，用拍心接球');
      land();
      if(s.phase==='serve'){phase('feed');return;}
      if(s.phase==='feed'||s.phase==='incoming'){phase('receive');return;}
      if(s.phase==='out'){
        s.zone=ball.x<-.09?'左半桌':ball.x>.09?'右半桌':'正中央';
        s.returns++;s.chain++;s.best=Math.max(s.best,s.chain);
        event('point');
        if(s.returns===3){phase('award');return;}
        phase('reply','落在'+s.zone);return;
      }
      return miss('彈了兩下，下次早點揮');
    }
    if(s.phase==='reply'&&ball.z< -1.5){
      inbound=s.returns===1?.38:s.returns===2?-.4:.49*Math.sin(s.returns*2.36);
      // Target the player's hitting plane, not the first bounce.
      const u=(.77-ball.z)/(readyZ-ball.z);
      over(.77,ball.x+(inbound-ball.x)*u,4.19);
      phase('incoming');event('bot');
    }
    if(s.phase==='receive'&&ball.z>1.84){
      miss(s.hit==='wide'||s.hit==='early'||s.hit==='late'?s.note||'揮早了，等球彈起再揮':'球過了，彈起後對準再揮');
    }
  }
  function advance(seconds){
    carry+=Math.max(0,Math.min(.1,seconds));
    while(carry>=step){
      tick(step);carry-=step;
    }
  }
  return {s,move,launch,swing,advance};
}
