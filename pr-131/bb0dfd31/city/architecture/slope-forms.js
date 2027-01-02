// Reuse the exact slope in silhouette, close view and roof clearance.
// Heights in island metres, with an open lower landing and a taller lookout.
const pale=0xd8e5da,leaf=0x62915e,steel=0x324e59,fern=0x2c7157,bronze=0xc28246;
const rise=t=>t<.21?6.062-.32*t:t<.69?5.9948-3.429*(t-.21):4.34888-.88*(t-.69);
const cuts=[0,.21,.69,1];
export function slopeCaps(l,r,n,f){
  const w=r-l;
  const caps=[[l,l+1.59,f-1.541,f,8.356]];
  for(let i=0;i<20;i++)caps.push([l+w*i/20,l+w*(i+1)/20,n,f,rise(i/20)+1.106]);
  return caps;
}
export function greenSlope(b,site,near=false){
  const {box}=b,[l,r,n,f]=site.footprint,w=r-l,d=f-n,m=(n+f)/2;
  const X=t=>l+w*t;
  const column=(color,x,z,y,h,a,end=a)=>{
    if(near)b.tube(color,[x,y,z],[x,y+h,z],a,end,16);
    else b.rod(color,x,y+h/2,z,a,h,a);
  };
  // A folded metal skirt above the unchanged shop windows.
  const num=near?32:12;
  for(let i=0;i<num;i++){
    const x=X((i+.5)/num),h=rise((i+1)/num)-3.764;
    box(near?0x39555d:i%2?0x8da5a3:0x95aeac,x,3.692+h*.5,m,w/num+.009,h+.07,d+.064);
    if(near)for(const a of [-1,1]){
      const z=m+a*(d/2+.066);
      const rows=Math.ceil(h/.465);
      for(let k=0;k<rows;k++){
        const y=3.684+h*(k+.5)/rows;
        box((k+i)%3===0?0xe3ece0:0xb7c9c5,x,y,z,w/num-.016,h/rows-.027,.054,0,(i%2?1:-1)*.274);
      }
    }
  }
  if(near){
    for(const sign of [-1,1]){
      const u=sign<0?l:r;
      for(let k=0;k<14;k++){
        const v=n+(k+.5)*d/14;
        if(sign<0)for(let j=0;j<5;j++)box((j+k)%3?pale:0xa9c0bd,u-.051,3.949+j*.441,v,.089,.403,d/14-.027,0,(k%2?.194:-.194));
        // Keep the street-side nameplate and its approach unobstructed.
        if(Math.abs(v-m)<1.019)continue;
        box(steel,u+sign*.048,1.872,v,.084,3.249,d/14-.032);
        for(let j=0;j<5;j++)box((j+k)%2?0xbdd3c5:0x81aaaa,u+sign*.121,.661+j*.587,v,.127,.455,d/14-.046,.078);
      }
    }
    b.group(l-.036,2.262,m,-Math.PI/2,()=>{
      box(steel,0,0,0,1.944,2.182,.055);
      // Recess the lightning-shaped inlay within the west screen.
      b.ring(0xe6a94e,0,0,.041,.713,.054);
      const line=[[.211,.537],[-.291,-.056],[.243,.049],[-.225,-.521]];
      for(let i=1;i<line.length;i++)b.tube(0xffdd82,[...line[i-1],.054],[...line[i],.054],.077,.077,8);
      for(const sign of [-1,1])box(bronze,0,sign*1.072,0,2.015,.147,.081);
    });
  }
  for(let k=1;k<cuts.length;k++){
    const a=cuts[k-1],z=cuts[k],x=(X(z)+X(a))/2,y=(rise(z)+rise(a))/2;
    const run=X(z)-X(a),dy=rise(z)-rise(a),len=Math.hypot(run,dy);
    const slope=(color,h,s,t,depth)=>box(color,x,y+h,m+s,len+.051,t,depth,0,0,Math.atan2(dy,run));
    slope(steel,-.096,0,.216,d+.464);
    slope(leaf,.045,0,.119,d+.319);
    slope(0x92b261,.101,-.947,.062,.874);
    slope(0xe6c389,.106,.728,.072,1.196);
    for(const sign of [-1,1]){
      slope(pale,.037,sign*(d/2+.182),.155,.124);
      if(near){
        slope(steel,.338,sign*(d/2+.064),.054,.042);
        slope(bronze,.614,sign*(d/2+.064),.06,.078);
        slope(0xffedc7,.148,.728+sign*.588,.051,.084);
      }
    }
  }
  if(near)for(let i=0;i<=20;i++){
    const t=i/20;
    for(const sign of [-1,1])box(steel,X(t),rise(t)+.344,m+sign*(d/2+.064),.031,.56,.036);
    box(0xc3a36e,X(t),rise(t)+.148,m+.728,.056,.03,.661);
  }
  for(const [t,s,h] of [[.064,-1.616,.746],[.163,-1.45,.888],[.324,-1.916,.731],[.482,-2.077,.773],
    [.624,-1.69,.902],[.789,-1.714,.958],[.928,-1.891,.67],[.864,2.16,.917],[.31,2.07,.872]]){
    const x=X(t),y=rise(t),z=m+s;
    if(near){
      column(bronze,x,z,y,.474,.047);
      b.oval(s>0?leaf:fern,x,y+h*.679,z,h*.319,h*.364,h*.326);
      b.oval(0x95b859,x+.104,y+h*.819,z-.076,h*.212,h*.21,h*.193);
    }else b.ball(fern,x,y+h*.618,z,h*.35,h*.48,h*.35);
  }
  // Insulated flue and its inspection rings stand off the public strip.
  const x=l+.703,z=f-.671;
  column(steel,x,z,5.626,2.576,.427,.338);
  for(const y of [6.266,6.956,7.652,8.139])column(pale,x,z,y,.11,.461-(y-6)*.034);
  if(near){
    column(0x172d34,x,z,8.237,.014,.289);
    for(let k=0;k<5;k++)column(bronze,x,z,7.795+k*.067,.029,.371);
    for(const a of [-1,1])box(bronze,x+a*.106,7.147,z-.398,.031,1.99,.038);
    for(let k=0;k<11;k++)box(pale,x,6.238+.173*k,z-.421,.209,.026,.031);
  }
}
export function teachingSilhouette(b,site){
  const e=site.extension;
  if(!e)return;
  const {grid,hall:[l,r,n,f],terrace:[a,c,z,g],posts}=e;
  const x=(l+r)/2,m=(a+c)/2,w=r-l,d=f-n;
  const wall=grid?0xcd9968:0x93bbbd;
  if(e.sideDoor){
    const {z,lo,hi,g}=e.sideDoor;
    for(const [a,bz] of [[n,lo],[hi,f]])b.box(wall,x,1.682,(a+bz)/2,w,3.364,bz-a);
    b.box(steel,x,2.932,z,w,.864,g*2);
    b.box(fern,l-.18,3.13,z,.68,.16,g*2+.52);
    // Mirror the threshold and the outline of the case while the
    // detailed equipment is being fetched. No extra label atlas.
    if(e.garden){
      const a=e.garden,run=a.crown-a.foot,len=Math.hypot(run,a.rise);
      const low=r+a.foot,high=r+a.crown,last=r+a.end;
      b.box(fern,r,2.722,z,.22,.416,g*2);
      b.box(steel,high,.11,z-1.52,last-high,.22,5.22);
      b.box(steel,(last+high)/2,a.rise/2,z-1.52,last-high,a.rise,5.22);
      b.box(leaf,(last+high)/2,a.rise+.054,z-1.52,last-high,.18,5.22);
      for(const [h,color,q,w]of [[.01,leaf,-1.52,5.23],[.125,bronze,0,2.03]]){
        b.box(color,(low+high)/2,a.rise/2+h,z+q,len,.12,w,0,0,Math.atan2(a.rise,run));
      }
      for(let i=0;i<5;i++){
        const h=(i+.7)*a.rise/5;
        b.box(steel,low+run*(i+.5)/5,h/2,z-1.52,run/5,h,5.09);
      }
      b.box(steel,(last+high)/2,a.rise+2.28,z-2.17,2.13,.376,.165);
      for(const dx of [-.86,.86])b.box(steel,(last+high)/2+dx,a.rise+1.15,z-2.17,.097,2.2,.097);
      const [u,v,n,k]=a.bed;
      b.box(fern,(u+v)/2,.243,(n+k)/2,v-u,.488,k-n);
      for(let i=1;i<4;i++)b.ball(leaf,u+i,.532,n+.92,.438,.468,.41);
    }else b.box(fern,r-.19,1.25,z,.38,2.5,g*2);
    for(const a of [-1,1]){
      b.box(bronze,l-.064,1.31,z+a*(g+.07),.208,2.51,.137);
      b.box(fern,l-.838,.121,z+a*(g-.197),2.07,.018,.075);
    }
    const [m1,m2,m3,m4]=e.garden?.mini||[r-1.06,r-1.06,z,z];
    b.box(bronze,(m1+m2)/2,.426,(m3+m4)/2,1.095,.719,2*g);
    b.box(leaf,(m1+m2)/2,1.093,(m3+m4)/2,.94,.659,1.603);
    b.box(pale,x-.95,.054,z,w+1.87,.108,g*2);
  }else b.box(wall,x,1.682,(n+f)/2,w,3.364,d);
  b.box(grid?fern:steel,x,3.525,(n+f)/2,w+.31,.336,d+.28);
  b.box(steel,x,1.47,n-.052,1.731,2.856,.132);
  b.box(pale,m,3.235,(z+g)/2,c-a,.163,g-z);
  for(const u of posts)b.box(steel,u,1.586,g-.28,.132,3.172,.143);
}
