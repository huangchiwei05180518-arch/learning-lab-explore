// Drawing time (seconds) is intentionally compressed. Only the annotated
// altitude and Earth radius are km. This is not a vehicle performance model.
export const EARTH=6371;
export const BOARD=-10,READY=-5,EDGE=28,ORBIT=50,DOCK=57,WINDOW=61;
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const mix=(a,b,t)=>a+(b-a)*t;
export function smooth(a,b,x){
  const f=clamp((x-a)/(b-a));
  return f*f*(3-2*f);
}
export const dip=km=>Math.acos(EARTH/(EARTH+Math.max(0,km)));
export const speeds=[1,2,5];
export const stations=[
  [READY,'登艙'],[0,'升空'],[12,'雲層'],[EDGE,'100 km'],[ORBIT,'400 km'],[DOCK,'停靠'],[WINDOW,'觀景窗']
];
// Shape-preserving interpolation keeps the ground moving throughout the
// ascent. At 100 km the craft is still climbing. Level out at the station.
const knots=[[0,0],[2,.024],[4,.148],[7,.98],[10,3.63],[14,10.8],
  [18,23.4],[23,53],[EDGE,100],[35,199],[42,318],[47,385],[ORBIT,400]];
const slopes=knots.slice(1).map(([t,h],i)=>(h-knots[i][1])/(t-knots[i][0]));
const tangent=knots.map((_,i)=>i===0||i===slopes.length?0:2/(1/slopes[i-1]+1/slopes[i]));
export function heightAt(seconds){
  if(seconds<=0)return 0;
  if(seconds>=ORBIT)return 400;
  const i=knots.findIndex(([t])=>t>seconds)-1;
  const [t,h]=knots[i],[end,b]=knots[i+1],dt=end-t;
  const f=(seconds-t)/dt;
  return mix(h,b,f*f*(3-2*f))+dt*f*(1-f)*((1-f)*tangent[i]-f*tangent[i+1]);
}
// Derivative of the very same Hermite curve. This is the vertical rate
// per second of the 1× illustration, not orbital velocity or playback speed.
export function climbRate(seconds){
  if(seconds<=0||seconds>=ORBIT)return 0;
  const i=knots.findIndex(([t])=>t>seconds)-1;
  const [t,h]=knots[i],[end,b]=knots[i+1];
  const f=(seconds-t)/(end-t);
  return 6*f*(1-f)*(b-h)/(end-t)+(1-f)*(1-3*f)*tangent[i]+f*(3*f-2)*tangent[i+1];
}
export function timeAt(km){
  let a=0,b=ORBIT;
  for(let i=0;i<26;i++){
    const m=(a+b)/2;
    if(heightAt(m)<km)a=m;else b=m;
  }
  return (a+b)/2;
}
export function chapter(t){
  if(t<READY)return ['登艙電梯','沿著橘塔上樓，棧橋的另一端就是返回艙。'];
  if(t===READY)return ['已登艙','從舷窗認出剛才走過的大廳，再開始倒數。'];
  if(t<0)return ['發射倒數','棧橋正在收回。找找火箭下半部收起的支腳。'];
  if(t<6.7)return ['離開發射場','看看腳下，太空中心的屋頂越來越小。'];
  if(t<14.6)return ['穿過雲層','水滴和冰晶把陽光散向各方，雲頂看起來亮白。'];
  if(t<22)return ['天空轉暗','頭頂的空氣變少，散射到眼中的藍光也少了。'];
  if(t<EDGE)return ['第一節分離','下方的第一節離開，將另行回收。乘員艙繼續上升。'];
  if(t<34)return ['越過卡門線','100 公里是常用的太空分界。再往上仍有稀薄的空氣。'];
  if(t<41)return ['地球的弧線','視野越來越遠。貼近地球邊緣的藍色細帶是大氣。'];
  if(t<46.4)return ['接近軌道','飛船也在向前飛，持續落向地球，沿著地球的曲面繞行。'];
  if(t<ORBIT)return ['尋找太空站','觀察藍色太陽能板和中央的加壓艙。'];
  if(t===ORBIT)return ['抵達太空站','這座示意站離地約 400 公里，比卡門線高約 300 公里。'];
  if(t<DOCK)return ['接近對接口','兩邊仍在繞地球飛行，彼此靠近的速度卻很慢。'];
  if(t===DOCK)return ['已停靠','沿著主艙往前，去觀景窗找地平線。'];
  if(t<WINDOW)return ['走向觀景窗','看向地球和黑色天空的交界。'];
  return ['太空站觀景窗','沿著水平參考線看，地球邊緣向左右兩側彎下去。'];
}
export function createJourney(){
  let t=BOARD,start=BOARD,goal=READY,speed=1,paused=false,skip=0,back=null,elapsed=0;
  function read(){
    const progress=back?back.age/back.duration:0;
    const h=back?back.height*(1-smooth(0,1,progress))**2:heightAt(t);
    const done=!!back&&progress>=1;
    const held=back?done:t>=goal;
    const returning=back&&back.height>0;
    const [label,note]=done?['回到島上','乘員已回到太空中心。走回發射場，或再搭一次。']:
      back?(returning?['返回島上',h>7?'乘員留在返回艙裡。這段返航縮短了繞行和下降的時間。':'傘面張開後，空氣阻力讓返回艙慢下來。']:
      ['返回塔下','電梯會帶你回到島上的登艙口。']):chapter(t);
    const climb=back?-12*back.height*(1-smooth(0,1,progress))*progress*(1-progress)/back.duration:climbRate(t);
    const altitude=h.toFixed(h>0&&h<1?3:h>0&&h<10?2:h>0&&h<400?1:0);
    return {t,goal,start,speed,paused,skip,elapsed,h,altitude,climb,progress,done,back:!!back,held,
      moving:!held&&!paused,label,note,departure:back?.start,from:back?.height,
      remaining:back?back.duration-back.age:goal-t};
  }
  function advance(dt){
    if(paused)return;
    dt=clamp(dt,0,.25);
    if(back){
      const delta=Math.min(back.duration-back.age,dt*(skip||speed));
      back.age+=delta;elapsed+=delta;
      return;
    }
    if(t>=goal)return;
    const delta=Math.min(goal-t,dt*(skip||speed));
    t=Math.min(goal,t+delta);elapsed+=delta;
    if(t>=goal)skip=0;
  }
  function go(target,fast=false){
    if(back||target<=t||target>WINDOW)return;
    start=t;goal=target;paused=false;
    skip=fast?clamp((target-t)/2.6,2,16):0;
  }
  function next(){
    if(back)return;
    if(t<READY)go(READY,true);
    else if(t===READY)go(ORBIT);
    else if(t<ORBIT)go(ORBIT);
    else if(t<DOCK)go(DOCK);
    else go(WINDOW);
  }
  function returnHome(cruiseSeconds=0,returnSpeed=speed){
    if(back)return;
    elapsed+=cruiseSeconds;speed=returnSpeed;
    const height=heightAt(t);
    back={age:0,start:t,height,duration:height===0?3.16:7+Math.sqrt(height)*.38};
    paused=false;skip=0;
  }
  return {read,advance,next,go,returnHome,
    togglePause(){paused=!paused;},
    cycle(){speed=speeds[(speeds.indexOf(speed)+1)%speeds.length];skip=0;},
    hurry(){skip=5;paused=false;}
  };
}
