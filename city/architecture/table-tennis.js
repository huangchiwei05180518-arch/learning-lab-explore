// ITTF Statutes 2026, 2.1, 2.2 and 2.6.3. Dimensions in the gym's
// workshop coordinates. This is a slow schematic of the two bounces,
// not an attempt to calculate spin or speed. Marks and ball enlarged.
const ink=0x142e41,steel=0x476279,birch=0xf2bf77,ivory=0xfff8df,amber=0xffac22,red=0xcf442f;
const long=2.74,wide=1.525,top=.76,net=.1525;
// Opposing practice partners in a staggered stance. All joints and both
// sides of the paddle are local to the court, including a rotated bay.
function partner(s,side,bat){
  const {tube,oval,box,group}=s;
  const shirt=side<0?0xdf4128:0x137b96,shorts=0x152836;
  const trim=0xffedc4,skin=side<0?0xd9895a:0xf4b476,hair=0x2a2438;
  const left=side===-1;
  const X=2.089*side,h=bat[1]-.205;
  // Stand just behind the end line with the free hand above the table.
  for(const foot of [-1,1]){
    const heel=[X+foot*.158*side,.095,foot*.259],knee=[heel[0]-.133*side,.496,foot*.211];
    const hip=[X,.846,foot*.103];
    oval(trim,heel[0]-.048*side,.075,heel[2],.165,.077,.098);
    oval(shorts,heel[0]-.058*side,.032,heel[2],.171,.029,.099);
    tube(trim,heel,[heel[0]-.058*side,.258,heel[2]-.028*foot],.064,.078,7);
    tube(skin,[heel[0]-.055*side,.253,heel[2]-.03*foot],knee,.07,.077,8);
    oval(skin,...knee,.076,.086,.077);
    const cuff=[(hip[0]+knee[0])*.5,.659,foot*.149];
    tube(skin,knee,cuff,.073,.092,8);
    tube(shorts,cuff,hip,.115,.122,8);
  }
  const neck=X-side*.11,head=neck-side*.061;
  oval(shorts,X,.829,0,.177,.135,.23);
  tube(shirt,[X,.875,0],[neck,1.252,0],.176,.222);
  tube(trim,[X-.017*side,.915,0],[X-.022*side,.938,0],.181,.185);
  oval(shirt,neck,1.244,0,.186,.108,.259);
  tube(skin,[neck,1.307,0],[head,1.476,0],.091);
  tube(trim,[neck,1.308,0],[neck,1.338,0],.123);
  for(const d of [-1,1]){
    const shoulder=[neck,1.259,.19*d];
    const elbow=[X-.066*side,1.03,d*.335];
    const hand=d>0?[bat[0]+side*.239,h,.063]:[X-.403*side,1.171,-.173];
    tube(shirt,shoulder,elbow,.096,.076,8);
    oval(skin,...elbow,.075,.074,.077);
    tube(skin,elbow,hand,.069,.046,8);
    oval(skin,...hand,.07,.067,.069);
  }
  group(head,1.489,0,-side*Math.PI/2+side*.156,()=>{
    oval(skin,0,0,0,.15,.181,.15,.103);
    oval(hair,0,.064,-.042,.162,.162,.157);
    oval(hair,-.04,.135,.081,.129,.052,.084,0,0,.16);
    if(!left)oval(hair,0,.108,-.181,.091,.102,.092);
    tube(trim,[0,.081,0],[0,.11,0],.168,.164,12);
    for(const d of [-1,1]){
      oval(skin,d*.143,-.016,0,.025,.045,.035);
      oval(hair,d*.049,.005,.143,.014,.017,.011);
    }
    oval(skin,0,-.033,.147,.021,.023,.019);
    box(0x904037,0,-.084,.131,.059,.011,.009);
  });
}

function paddle(s,x,y,z,side,color){
  s.group(x,y,z,side*.48,()=>{
    s.tube(birch,[0,-.04,0],[.132*side,-.257,0],.035,.042,8);
    s.oval(birch,0,0,0,.127,.151,.021,0,0,side*.39);
    for(const d of [-1,1])s.oval(d>0?color:ink,0,0,d*.017,.122,.142,.009,0,0,side*.39);
  });
}
function table(s){
  const {box,tube}=s;
  box(0x155b86,0,top-.032,0,long,.064,wide);
  box(ink,0,top-.085,0,long-.052,.069,wide-.051);
  box(ivory,0,top+.002,0,long,.004,.009);
  for(const d of [-1,1]){
    box(ivory,d*(long/2-.01),top+.002,0,.02,.005,wide);
    box(ivory,0,top+.002,d*(wide/2-.01),long,.005,.02);
    for(const b of [-1,1]){
      box(ink,d*1.05,.369,b*.571,.073,.664,.073);
      tube(steel,[d*1.05,.146,b*.571],[d*.46,.68,b*.571],.019);
      tube(ink,[d*1.05,.082,b*.571-.039],[d*1.05,.082,b*.571+.039],.074);
    }
    box(steel,d*1.05,.146,0,.063,.065,1.348);
    box(ink,0,top+.011,d*(wide/2+net),.032,2*net-.022,.03);
    box(steel,0,top-.053,d*.783,.068,.043,.291);
  }
  box(steel,0,.195,0,2.068,.062,.064);
  const length=wide+2*net;
  for(let i=-22;i<=22;i++)box(ink,0,top+net/2,i*length/44,.007,net,.007);
  for(let i=1;i<=4;i++)box(ink,0,top+i*net/5,0,.007,.007,length);
  box(ivory,0,top+net-.008,0,.019,.016,length);
}
function arc(a,b,h,t){
  return a.map((v,i)=>v+(b[i]-v)*t+(i===1?4*h*t*(1-t):0));
}
export function servicePath(frame){
  const point=key=>{
    const [,u,h,v]=frame.ports.find(([id])=>id===key);
    const [x,z]=frame.local(u,v);
    return [x,h-frame.mount()[1],z];
  };
  const a=point('paddle'),b=point('first'),c=point('second');
  // The orange sphere touches the playing surface at the two ports.
  b[1]+=.051;c[1]+=.051;
  const parts=[[a,b,.069,8],[b,c,.382,16],[c,[1.51,1.082,0],.078,7]];
  const samples=[a];
  for(const [start,end,rise,n] of parts){
    for(let i=1;i<=n;i++)samples.push(arc(start,end,rise,i/n));
  }
  return samples;
}
export function serve(s,frame){
  const {box,sign,part,ring,oval}=s;
  const points=servicePath(frame),start=points[0],end=points.at(-1);
  // A training mat and a dark ball screen below the scoreboard keep
  // both the toss and the contact marks visible against the light hall.
  box(0x176664,0,.011,-.012,4.704,.019,2.068);
  for(const d of [-1,1]){
    box(0xffda7a,0,.022,d*.978,4.612,.004,.027);
    box(0xffda7a,d*2.306,.022,0,.027,.004,1.966);
  }
  box(0x16384c,0,1.187,-1.016,4.629,2.32,.104);
  box(0x25585d,0,1.428,-.955,4.585,1.749,.035);
  for(const d of [-1,1]){
    box(birch,d*2.319,1.196,-1.016,.083,2.384,.142);
    for(let j=0;j<4;j++)box(j?0x9a5d36:birch,d*(2.223-.09*j),1.173,-.91,.051,2.284,.091);
  }
  box(birch,0,2.359,-1.016,4.718,.064,.162);
  table(s);
  part({practice:frame.id},()=>{
    partner(s,-1,start); partner(s,1,end);
    paddle(s,start[0]-.13,start[1],0,-1,red);
    paddle(s,end[0]+.13,end[1],0,1,0x16212e);
  });
  box(ink,0,1.89,-.92,3.321,.74,.076);
  box(amber,0,2.24,-.877,3.321,.043,.03);
  sign('桌球',0,1.916,-1.078,1.36,.46,Math.PI,'#162e44');
  sign('桌球發球',0,.33,-1.078,1.59,.39,Math.PI,'#162e44');
  part({channel:frame.id,active:false},()=>{
    sign('桌球　第一跳在哪邊？',0,1.879,-.877,3.264,.583,0,'#152d40');
    sign('發球方',-.75,.53,.764,1.094,.287,0,'#942e29');
    sign('接球方',.81,.53,.764,1.094,.287,0,'#132e44');
    oval(amber,...start,.051,.051,.051);
  });
  part({channel:frame.id,active:true},()=>{
    sign('先己方，再對方',0,1.879,-.877,3.264,.583,0,'#0e594d');
    for(const [i,label,color] of [[8,'1  己方','#942e29'],[24,'2  對方','#132e44']]){
      const [x,,z]=points[i];
      ring(amber,x,top+.014,z,.143,.014,Math.PI/2);
      sign(label,x,.53,.764,1.168,.312,0,color);
    }
    for(const p of points)oval(ivory,...p,.021,.021,.021);
  });
  const [x,z]=frame.position;
  const path=points.map(([u,h,v])=>{
    const [a,b]=frame.world(u-start[0],v-start[2]);
    return [a-x,h-start[1],b-z];
  });
  part({channel:frame.id,active:true,motion:'slide',input:frame.id,path,duration:2.4,oneWay:true},()=>{
    oval(amber,...start,.051,.051,.051);
  });
}
