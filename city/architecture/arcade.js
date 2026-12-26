import {rearWallRuns} from './annex-plan.js';
// A single repeat at the joint between shops, plus the eight-way inlay
// at the crossing. Reuse the floor atlas regardless of the street length.
import {mall} from './sites.js';
import {mallRoomById,rearDoorLimits} from '../mall-layout.js';
const bronze=0xac7142,cream=0xfae5ba,clay=0xbe7851,green=0x18494a,
  shadow=0x4f4142,honey=0xe4ae66,glow=0xffefbc;
const pi=Math.PI;
function tessera(c,n,centre){
  const dark='#184648',paper='#fff1cf',rust='#ad4c35',gold='#d49a51';
  c.scale(n/240,n/240);c.translate(120,120);
  c.fillStyle='#f0deba';c.fillRect(-130,-130,260,260);
  function poly(col,vertices,r,phase=0,inner=r){
    c.beginPath();
    for(let i=0;i<vertices;i++){
      const a=phase+2*pi*i/vertices,t=i%2?inner:r;
      c.lineTo(t*Math.cos(a),t*Math.sin(a));
    }
    c.closePath();c.fillStyle=col;c.fill();
  }
  c.fillStyle='#dfbf8d';
  for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
    c.save();c.translate(i*24,j*24);poly((i+j)%2?'#e4cfa6':'#f7e7c3',4,12);c.restore();
  }
  for(const sign of [-1,1]){
    c.fillStyle=dark;c.fillRect(-124,sign*103-8,248,16);
    c.fillStyle=rust;c.fillRect(-124,sign*89-2,248,4);
    for(let i=-6;i<=6;i++){
      c.save();c.translate(20*i,sign*103);poly(gold,4,6);c.restore();
    }
  }
  if(centre){
    for(const [colour,span] of [[dark,128],[gold,123],[paper,119],[rust,115],[dark,105],[gold,101],[paper,97]])
      poly(colour,8,span,pi/8);
    for(let i=0;i<8;i++){
      c.save();c.rotate(pi*i/4);c.translate(79,0);c.scale(.83,1.44);
      poly(dark,4,14);poly(gold,4,9);c.restore();
    }
  }
  const t=centre?1:.68;
  c.scale(t,t);
  poly(rust,16,87,0,41);poly(gold,16,77,0,35);
  poly(dark,16,86,pi/8,37);poly(paper,16,70,pi/8,26);
  poly(gold,8,25,pi/8);poly(rust,8,20,pi/8);poly(paper,8,8,pi/8);
  c.lineWidth=.8;c.strokeStyle='#6d48342d';c.beginPath();
  for(let j=-120;j<=120;j+=6){
    c.moveTo(-120,j);c.lineTo(120,j);c.moveTo(j,-120);c.lineTo(j,120);
  }
  c.stroke();
}
export function mosaic(s){
  const {x,z,r}=mall.crossing,d=2*r;
  function tile(u,v,w,h,centre=false,yaw=0){
    const n=centre?220:116;
    s.art(centre?'compass':'star',u,.108,v,w,h,yaw,n,n,(c,size)=>tessera(c,size,centre),0xdcb580,-pi/2);
  }
  s.part({surface:true},()=>{
    tile(x,z,d,d,true);
    for(const [a,b] of [[-16.224,x-r],[x+r,11.149]]){
      const count=Math.round((b-a)/d),pitch=(b-a)/count;
      for(let i=0;i<count;i++)tile(a+(i+.5)*pitch,z,pitch,d);
    }
    for(let i=0;i<2;i++)tile(x,z+r+(i+.5)*2.468,2.468,d,false,pi/2);
  });
}

// All shafts are anchored in existing wall returns. Nothing occupies
// the pedestrian rectangle. The arch soffits sit above the lintels.
function arch(s,x,z,half,y,rise,colour,depth=.054){
  const n=12;
  for(let i=0;i<n;i++){
    const a=pi*i/n,b=pi*(i+1)/n;
    const dx=half*(Math.cos(b)-Math.cos(a)),dy=rise*(Math.sin(b)-Math.sin(a));
    s.box(colour,x+half*Math.cos(a)+dx/2,y+rise*Math.sin(a)+dy/2,z,
      Math.hypot(dx,dy)+.009,depth,depth*1.55,0,0,Math.atan2(dy,dx));
  }
}
function display(s,x,z,w){
  // Recessed bronze fanlights and arched double shutters, on the wall
  // above the lower shop joinery. No lettering on the outside of glass.
  const {box}=s;
  box(green,x,3.966,z,w-.089,2.712,.087);
  box(0x386465,x,4.236,z-.058,w-.276,1.974,.034);
  for(const a of [-1,1]){
    box(cream,x+a*(w/2-.108),4.159,z-.107,.203,2.991,.246);
    box(honey,x+a*(w/2-.108),4.683,z-.146,.256,.095,.281);
    box(clay,x+a*(w/2-.257),3.716,z-.078,.078,1.87,.083);
  }
  arch(s,x,z-.159,w/2-.123,4.641,.774,cream,.125);
  for(const dx of [-1,0,1])box(bronze,x+dx*w*.193,4.029,z-.144,.043,1.834,.061);
  for(const h of [3.198,4.667])box(honey,x,h,z-.148,w-.334,.067,.077);
  box(cream,x,5.414,z-.198,.162,.254,.169);
}
function shopArch(s,x,z,half,foot,rise){
  const {box}=s;
  for(const side of [-1,1]){
    const u=x+side*half;
    box(green,u,foot/2,32.371,.157,foot,.174);
    box(honey,u,foot/2,32.276,.052,foot,.028);
    box(shadow,u,.227,32.361,.198,.361,.226);
    box(cream,u,foot,32.278,.244,.117,.36);
  }
  arch(s,x,z,half,foot,rise,green,.173);
  arch(s,x,z-.109,half-.05,foot,rise-.079,honey,.047);
  box(honey,x,foot+rise,z-.083,.159,.287,.177);
}
export function arcadeOrders(s){
  const {box}=s;
  // The upper floor turns around the coffee court.
  for(const [a,b,count] of [[-5.635,1.687,3],[4.704,11.208,3]]){
    const w=(b-a)/count,mid=(a+b)/2;
    // Expose the full lintel on the west approach. Keep the soffit at
    // the original height above the clothing shop on the other side.
    const sill=a<0?2.608:2.299;
    box(0xd4b085,mid,(5.907+sill)/2,32.462,b-a,5.907-sill,.119);
    for(let i=0;i<count;i++)display(s,a+w*(i+.5),32.313,w);
    for(const y of [a<0?2.776:2.578,5.661]){
      box(cream,mid,y,32.261,b-a,.209,.364);
      box(clay,mid,y-.136,32.23,b-a,.089,.309);
      box(honey,mid,y+.127,32.171,b-a,.048,.217);
    }
  }
  shopArch(s,8,32.145,1.253,2.127,1.121);
  const [l,r]=rearDoorLimits(mallRoomById.get('cinema'));
  shopArch(s,(l+r)/2,32.147,(r-l)/2+.078,2.203,1.21);
  shopArch(s,3.193,32.28,1.57,2.293,1.58);
  shopArch(s,-12,32.204,1.23,1.962,.373);
  // A wall-mounted arcade on the north side. The cornice follows both
  // wings. Keep lamps to the side to expose the length of the vault.
  for(const [left,r] of rearWallRuns){
    const l=Math.max(left,-5.562),count=Math.round((r-l)/2.397);
    for(let i=0;i<count;i++){
      const w=(r-l)/count,x=l+w*(i+.5);
      box(0xd6b692,x,4.112,29.932,w,3.426,.059);
      box(0xe9d6b7,x,1.339,29.919,w,2.32,.019);
      // Marble dados sit flush with the pedestrian limit along this wall.
      box(0xb47d58,x,.799,29.931,w-.139,.715,.013);
      for(const dx of [-.503,.503]){
        box(0x396562,x+dx,.797,29.942,.963,.571,.012);
        box(0xebb775,x+dx,.797,29.954,.274,.274,.013,0,0,pi/4);
        box(0x975036,x+dx,.797,29.962,.184,.184,.013,0,0,pi/4);
      }
      box(bronze,x,1.191,29.944,w,.035,.033);
      for(const h of [.352,2.511,2.782,5.704]){
        box(h<2?green:cream,x,h,h<2?29.923:29.978,w,.154,.157);
        box(honey,x,h+.093,h<2?29.964:30.032,w,.054,.102);
      }
      const u=x-w/2+.025;
      box(cream,u,2.973,29.926,.163,5.631,.115);
      box(bronze,u,2.973,29.984,.046,5.344,.027);
      box(cream,u,4.453,30.074,.29,.147,.227);
      arch(s,x,30.067,w/2-.084,4.473,.991,cream,.138);
      box(green,x,3.83,29.982,1.443,1.774,.056);
      for(const dx of [-1,1])box(0x67928b,x+dx*.336,3.863,30.014,.589,1.523,.037);
      box(green,x,4.072,30.038,1.309,.042,.033);
      box(green,u,2.219,30.073,.119,.105,.326);
      box(glow,u,2.029,30.15,.133,.242,.139);
      for(const h of [1.891,2.168])box(bronze,u,h,30.15,.181,.069,.179);
      s.lit(()=>box(glow,u,2.028,30.15,.139,.243,.154));
      s.pool(0xe4ae64,u,2.05,30.013,.814,1.218,true);
    }
  }
  // A clock is visible down the whole east arm. It shares the rib
  // palette and marks the turning point above the clothing entrance.
  s.group(11.05,4.017,mall.crossing.z,-pi/2,()=>{
    for(const [r,colour,t] of [[1.036,green,.04],[.947,honey,.084],[.893,cream,.131]])
      s.tube(colour,[0,0,t-.061],[0,0,t],r,r,32);
    for(let i=0;i<12;i++){
      const a=pi*i/6;
      box(green,.785*Math.cos(a),.785*Math.sin(a),.14,i%3?.106:.159,.045,.032,0,0,a);
    }
    for(const [angle,len] of [[.41,.66],[2.587,.475]])
      box(green,len*.48*Math.cos(angle),len*.48*Math.sin(angle),.173,len,.067,.035,0,0,angle);
    s.tube(clay,[0,0,.18],[0,0,.213],.089,.089,10);
  });
}
