// Open meridian deck. The two observing shutters leave a full slot in
// the roof, aligned with the north-pointing scope and clear of the walkway.
import {shell} from './shell.js';
import {gateClockHeight,gateClockRadius} from './sites.js';
const dark=0x162f3b,iron=0x254257,green=0x0c5b64,roof=0x328b8a,sea=0x52ac9d,
  gold=0xeab056,ochre=0xb37737,stone=0xece4d1;
const narrow=.527,pi=Math.PI;
const profile=[
  [2.477,1.234],[2.593,1.234],[2.621,1.259],[2.797,1.259],[2.879,1.304],
  [3.091,1.413],[3.361,1.496],[3.603,1.491],[3.889,1.421],
  [4.143,1.244],[4.363,.972],[4.473,.761],[4.621,.616],[4.781,.544]
];
const skin=[iron,gold,stone,green,roof,sea,sea,sea,sea,sea,sea,roof,roof];
// The street shows the whole dome. The detailed deck can uncover
// the eastern half as a teaching section while tracing the light path.
export function shutters(s,site,near,side=0){
  const [cx,cz]=site.instrument;
  const {face,tube}=s;
  const n=near?20:8;
  const rows=near?profile.map((_,i)=>i):[0,2,4,6,8,10,13];
  // A narrow annular track carries both halves above head height.
  // Keep its bore open and its northern edge below the optical path.
  const steps=near?44:16;
  const rim=(j,r,y)=>{
    const t=2*pi*j/steps,q=Math.sin(t);
    // A recessed section under the objective's lower brass rim.
    const dip=Math.max(0,Math.min(1,(-q-.848)/.06));
    return [cx+r*Math.cos(t),y-dip*(.068+.39*(y-2.312)),cz+r*q];
  };
  for(let i=0;i<steps;i++){
    if(side&&side!==(i<steps/4||i>=steps*3/4?1:-1))continue;
    const next=i+1;
    const band=(c,r,y,t,h)=>face(c,rim(i,r,y),rim(i,t,h),rim(next,t,h),rim(next,r,y));
    band(iron,1.192,2.312,1.284,2.343);
    band(near?0x98442e:ochre,1.284,2.343,1.284,2.445);
    band(gold,1.284,2.445,1.262,2.478);
    band(iron,1.262,2.478,1.174,2.478);
    band(iron,1.174,2.478,1.174,2.312);
    band(stone,1.174,2.312,1.192,2.312);
    if(near){
      const p=rim(i,1.284,2.34),q=rim(i,1.284,2.446);
      tube(i%2?ochre:stone,p,q,.012,.012,5);
      if(i%2===0){
        const u=rim(i,1.22,2.505);
        tube(iron,rim(i,1.22,2.475),u,.052,.045,7);
        if(Math.abs(u[0]-cx)>.62)tube(gold,u,rim(i,1.25,2.604),.024,.024,7);
      }
    }
  }
  for(const a of [-1,1]){
    if(side&&a!==side)continue;
    // Hinge edges run along two parallel planes. The opening stays
    // constant in world space, including where the shoulders flare out.
    function at(i,k,extra=0){
      const [y,r]=profile[i];
      const t=(2*k/n-1)*Math.acos(narrow/r);
      return [cx+a*(r+extra)*Math.cos(t),y,cz+(r+extra)*Math.sin(t)];
    }
    function panel(col,p,q,r,u,side=a){
      if(side>0)face(col,p,q,r,u);
      else face(col,u,r,q,p);
    }
    for(let j=1;j<rows.length;j++){
      const i=rows[j-1],h=rows[j];
      for(let k=0;k<n;k++){
        const t=skin[i];
        const c=near&&i>=4&&k%5===2?roof:t;
        const P=at(i,k),Q=at(h,k),R=at(h,k+1),S=at(i,k+1);
        panel(c,P,Q,R,S);
        if(near){
          panel(i<4?stone:green,at(i,k,-.046),at(h,k,-.046),at(h,k+1,-.046),at(i,k+1,-.046),-a);
          if(!i)panel(gold,P,S,at(i,k+1,-.046),at(i,k,-.046));
          if(h===profile.length-1)panel(gold,Q,at(h,k,-.046),at(h,k+1,-.046),R);
          if(k&&k%2===0&&i>=4)tube(green,P,Q,.013,.013,5);
          if(!k||k===n-1){
            const e=k===0?0:n;
            panel(iron,at(i,e),at(i,e,-.046),at(h,e,-.046),at(h,e),k===0?a:-a);
          }
        }else panel(iron,P,Q,R,S,-a);
      }
      for(const edge of [0,n]){
        const r=near?.039:.065;
        tube(gold,at(i,edge),at(h,edge),r,r,near?7:4);
      }
    }
    if(!near)continue;
    for(let i=0;i<n;i++){
      tube(iron,at(4,i),at(4,i+1),.04,.04,6);
      if(i%2===0){
        const k=i+1;
        tube(ochre,at(2,k,.013),at(3,k,.013),.024,.024,6);
        tube(gold,at(3,k,.013),at(4,k,.013),.016,.016,5);
      }
    }
  }
}
export function carrierFrame(s,site,near,side=0){
  const [x,z]=site.instrument;
  const {tube}=s;
  const r=site.radius-.133,phi=.372+(pi-.744)*2/22;
  for(const a of [-1,1]){
    // Two columns rise on existing guardrail posts. On the west, the
    // meridian arch carries the retracted shutter by a pair of hangers.
    const u=r*Math.cos(phi),v=r*Math.sin(phi)*a;
    const low=[u,.095,v],p=[u,2.707,v],q=[x+.838,2.652,z+.962*a];
    if(side>=0){
      tube(green,p,q,.072,.072,near?8:5);
      tube(iron,[u,2.267,v],q,.042,.037,near?7:4);
    }
    if(side===1)continue;
    tube(iron,low,p,.085,.065,near?10:5);
    const T=[x-.838,2.658,z+.962*a],h=T[2];
    const P=[.052,.977+Math.sqrt(site.arc**2-h**2),h];
    tube(iron,P,T,.047,.047,near?8:4);
    if(near){
      tube(gold,[u,1.103,v],[u,1.291,v],.092,.092,12);
      tube(gold,[u,2.678,v],[u,2.813,v],.085,.111,10);
      tube(ochre,P,[x-.639,2.687,z+a*1.091],.023,.023,6);
      tube(iron,T,[T[0],2.837,h],.078,.078,8);
    }
  }
}

// An ornamental 24-hour teaching dial, independent of the live sky clock.
export function gateClock(s,site,near=true){
  const {box,tube}=s;
  const [entry,solar]=site.westSigns;
  const {x,z}=entry,y=gateClockHeight(entry);
  // The street model also needs a support. Keep both boards at the
  // new clearance as the detailed instruments replace the silhouette.
  if(!near){
    for(const post of [entry,solar]){
      box(green,post.x,post.y/2,post.z,.12,post.y,.13);
      box(iron,post.x,post.y,post.z,.147,post.height,post.width);
    }
  }
  const disc=(c,u,v,r,n=24)=>tube(c,[x+u,y,z],[x+v,y,z],r,r,near?n:12);
  const seat=entry.y+entry.height/2-.014;
  box(green,x,(seat+y)/2,z,.115,y-seat,.146);
  disc(iron,-.087,.085,gateClockRadius,40);
  disc(gold,-.116,-.088,.556,40);
  disc(stone,-.127,-.115,.502,40);
  if(!near)return;
  for(let k=0;k<24;k++){
    const t=pi*k/12,r=k%3?.439:.425;
    box(dark,x-.134,y+r*Math.cos(t),z+r*Math.sin(t),.012,k%3?.057:.092,k%3?.018:.032,t);
  }
  for(const [number,up,across] of [['0',.318,0],['6',0,.327],['12',-.321,0],['18',0,-.327]]){
    s.sign(number,x-.142,y+up,z+across,.159,.139,-pi/2,'#ede7d7','#1a3041');
  }
  tube(iron,[x-.147,y,z],[x-.147,y+.243,z],.017,.012,7);
  tube(green,[x-.151,y,z],[x-.151,y-.202,z],.031,.018,8);
  disc(ochre,-.177,-.145,.058);
  box(iron,x+.084,y,z,.041,.198,.873);
  s.sign('正午示例',x+.113,y,z,.807,.171,pi/2,'#284355','#fff8df');
  for(const a of [-1,1])tube(ochre,[x,seat,z+.41*a],[x,y-.41,z+.31*a],.031,.031,7);
}
export function deckProfile(b,site){
  b.batch((list,x,y,z)=>{
    const s=shell(list,x,y,z);
    shutters(s,site,false);carrierFrame(s,site,false);gateClock(s,site,false);
    s.finish();
  });
}
