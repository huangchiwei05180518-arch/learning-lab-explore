import {RAD} from './orbits.js';
import {projection,ruler,extent,ellipse} from './projection.js';

const tau=Math.PI*2;
const brass='#ffce82',ice='#81e6df',milk='#f3f5ea';
const within=(a,b)=>Math.abs(a.x-b.x)<a.w+b.w&&Math.abs(a.y-b.y)<a.h+b.h;
function disk(c,x,y,r,color,fill=false){
  c.beginPath();c.arc(x,y,r,0,tau);
  if(fill){c.fillStyle=color;c.fill();}
  else{c.strokeStyle=color;c.stroke();}
}
function line(c,x,y,u,v,color){
  c.strokeStyle=color;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
}
function text(c,label,x,y,color,size=13,bold=550){
  c.font=bold+' '+size+'px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';
  c.fillStyle=color;c.fillText(label,x,y);
}
function path(c,p,world,selected){
  c.beginPath();c.ellipse(...ellipse(p,world),0,tau);
  c.lineWidth=selected?1.5:1;
  c.strokeStyle=selected?brass+'ce':'#aecfe75c';c.stroke();c.lineWidth=1;
}
function marker(c,p,active,exact){
  const r=p.radius*extent(p);
  if(!active&&(!exact||r>=1.5))return;
  const ink=active?brass:p.color;
  if(active){
    const q=Math.max(r+6,12);
    c.lineWidth=1.75;
    for(let a=0;a<tau;a+=tau/4){
      c.beginPath();c.arc(p.x,p.y,q,a+.23,a+1.34);c.strokeStyle=ink;c.stroke();
    }
    c.lineWidth=1;
  }
  if(exact&&r<1.5)disk(c,p.x,p.y,3.5,ink);
}

// Names are guide marks on the instrument glass. Reserve the bodies and
// the selected caption first. Tiny projected separations are also reachable
// through the same full nine-item picker.
function labels(c,world,bounds,exact){
  const {x,y,w,h}=bounds,hits=[];
  const small=w<510||h<310;
  const bodies=world.bodies.slice().sort((p,q)=>
    Number(p!==world.selected)-Number(q!==world.selected)||q.i-p.i);
  const occupied=bodies.map(p=>{
    const a=Math.max(p.radius*extent(p),6)+3;return {x:p.x,y:p.y,w:a,h:a};
  });
  for(const p of bodies){
    const active=p===world.selected;
    marker(c,p,active,exact);
    if(p.x<x||p.x>x+w||p.y<y||p.y>y+h)continue;
    const right=p.x>x+w/2?1:-1,down=p.y>y+h/2?1:-1;
    const rw=p.name.length*(small?7:8)+6,rh=small?11:13;
    const r=Math.max(8,p.radius*extent(p));
    let label;
    for(let step=0;step<4&&!label;step++){
      for(const [a,b] of [[1,1],[1,-1],[0,1],[0,-1],[1,0],[-1,1],[-1,-1],[-1,0]]){
        const tx=p.x+right*a*(rw+r+8+step*13);
        const ty=p.y+down*b*(rh+r+7+step*15);
        const item={x:tx,y:ty,w:rw+2,h:rh+3};
        if(tx-rw<x||ty-rh<y||tx+rw>x+w||ty+rh>y+h||occupied.some(v=>within(item,v)))continue;
        label=item;break;
      }
    }
    if(!label)continue;
    occupied.push(label);
    const ink=active?brass:p.color;
    const dx=label.x-p.x,dy=label.y-p.y,t=(r+1)/Math.hypot(dx,dy);
    line(c,p.x+dx*t,p.y+dy*t,label.x,label.y,ink+'a8');
    c.fillStyle=active?brass:'#0b2033ee';
    c.beginPath();c.roundRect(label.x-rw,label.y-rh,rw*2,rh*2,6);c.fill();
    text(c,p.name,label.x,label.y,active?'#152a39':ink,small?13:15,active?700:560);
    hits.push({...label,i:p.i});
  }
  return hits;
}
function arrow(c,x,y,vx,vy,ink){
  const size=Math.hypot(vx,vy);
  if(size<1)return;
  const a=vx/size,b=vy/size,u=x+vx,v=y+vy;
  line(c,x-vx*.93,y-vy*.93,u,v,ink);
  for(const sign of [-4,4])line(c,u,v,u-9*a+b*sign,v-9*b-a*sign,ink);
}
function axes(c,world,box,measure){
  const p=world.selected,{x,y}=p;
  const [ax,ay]=world.project(p.pole),[nx,ny]=world.project(p.normal);
  const l=Math.min(box.w,box.h)*.435;
  c.save();c.lineWidth=1.6;
  if(measure){
    c.setLineDash([4,4]);line(c,x-l*nx,y+l*ny,x+l*nx,y-l*ny,ice);
    c.setLineDash([]);
    const a=p.tilt*RAD;
    if(a>.01){
      const r=l*.804;
      c.strokeStyle=brass;c.beginPath();c.arc(x,y,r,-tau/4,-tau/4+a);c.stroke();
    }
    if(p.orbit){
      line(c,x-l,y,x+l,y,'#bdf7ea80');
      for(let i=-4;i<=4;i++){
        if(!i)continue;
        const u=x+l*i/4;
        line(c,u,y-3,u,y+3,'#bdf7eaaa');
      }
    }
  }
  c.shadowColor='#000';c.shadowBlur=3;
  arrow(c,x,y,ax*l,-ay*l,brass);
  if(measure){
    const a=p.tilt*RAD/2;
    const label=p.tilt.toFixed(p.id==='mercury'?3:1)+'°';
    const dx=Math.min(l*.68,l*.52*Math.sin(a)+28),dy=-l*.61*Math.cos(a);
    c.fillStyle='#06182bea';
    c.beginPath();c.roundRect(x+dx-28,y+dy-12,56,24,6);c.fill();
    text(c,label,x+dx,y+dy,brass,13,680);
  }
  c.restore();
}
function scale(c,box,world){
  const {km,pixels}=ruler(world.ppu),x=box.x+12,y=box.y+box.h+18;
  line(c,x,y,x+pixels,y,ice);
  for(const u of [x,x+pixels])line(c,u,y-4,u,y+4,ice);
  const units=km>=1e8?(km/1e8).toLocaleString('zh-TW')+' 億':km.toLocaleString('zh-TW');
  text(c,units+' km',x+Math.max(34,pixels*.5),y-11,ice,12);
}
function glow(c,x,y,r,ink){
  const light=c.createRadialGradient(x,y,0,x,y,r);
  light.addColorStop(0,ink+'66');light.addColorStop(.364,ink+'19');light.addColorStop(1,ink+'00');
  disk(c,x,y,r,light,true);
}
// A lost context can leave us without any maps. Project a small rotating
// grid from the same body frame as the textured mesh, not screen angles.
// For the great circle u cos(t) + v sin(t), the half centred on maximum
// camera depth is visible. This also handles a direct view of the pole.
function grid(c,{x,y,radius:r,basis:[a,n,b]}){
  if(r<24)return;
  c.save();
  function arc(u,v,accent){
    const start=Math.atan2(v[2],u[2])-tau/4;
    c.beginPath();
    for(let i=0;i<=64;i++){
      const t=start+tau*i/128,m=r*Math.cos(t),s=r*Math.sin(t);
      c.lineTo(x+m*u[0]+s*v[0],y-m*u[1]-s*v[1]);
    }
    c.lineWidth=accent?3.4:1.1;c.strokeStyle='#0b274690';c.stroke();
    if(accent){c.lineWidth=1.65;c.strokeStyle='#b5fff5';c.stroke();}
  }
  arc(a,b,false);
  for(let i=1;i<=5;i++){
    const t=i*Math.PI/5;
    arc(a.map((k,j)=>k*Math.cos(t)+b[j]*Math.sin(t)),n,i===5);
  }
  c.restore();
}
function guide(c,p){
  // The ellipses use the same equatorial plane as the spatial mesh.
  const {x,y,radius:r,basis:[,n]}=p;
  function rings(front){
    if(p.id!=='saturn')return;
    // Draw the near half over the disc. Looking from below the equator
    // swaps the halves. Use the same two radii as the mesh.
    const start=front===(n[2]>=0)?0:Math.PI;
    const tilt=Math.atan2(n[0],n[1]);
    const band=(inner,outer,ink)=>{
      const slope=Math.max(.002,Math.abs(n[2]));
      c.beginPath();
      c.ellipse(x,y,r*outer,r*outer*slope,tilt,start,start+Math.PI);
      c.ellipse(x,y,r*inner,r*inner*slope,tilt,start+Math.PI,start,true);
      c.closePath();c.fillStyle=ink;c.fill();
    };
    band(616.15/500,1.92,'#e7c887d9');band(1.99,extent(p),'#c9a96dca');
  }
  rings(false);
  const light=c.createRadialGradient(x-r*.32,y-r*.39,0,x,y,r);
  light.addColorStop(0,milk);light.addColorStop(.35,p.color);light.addColorStop(1,'#364052');
  disk(c,x,y,r,light,true);
  grid(c,p);
  rings(true);
}
export function paint(ctx,planets,view,box,focus,renderer,viewport){
  const {width,height,ratio}=viewport;
  const world=projection(planets,view,box,focus);
  const {x,y,w,h}=box;
  const cx=x+w/2,cy=y+h/2;
  if(w<4||h<4)return;
  const wide=focus===0;
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  if(wide){
    // The dial divisions are angular guide marks, not invented stars.
    const r=Math.min(w,h)*.485;
    const inv=(1-view.height/(tau/4))*.48;
    for(const major of [false,true]){
      ctx.beginPath();ctx.strokeStyle=major?'#a1edf971':'#9de8ed32';
      for(let i=0;i<120;i++){
        if((i%5===0)!==major)continue;
        const a=i*tau/120,dx=Math.cos(a),dy=Math.sin(a)*(1-inv);
        const q=major?r-6:r-2;
        ctx.moveTo(cx+q*dx,cy+q*dy);ctx.lineTo(cx+r*dx,cy+r*dy);
      }
      ctx.stroke();
    }
  }
  if(focus<1){
    for(const p of planets.slice(1,view.inner?5:9)){
      const scale=view.trueScale?1:p.scale;
      if(p.orbit.semi*scale*world.ppu<1)continue;
      if(focus>.12&&p.orbit.semi*scale*world.ppu>Math.max(w,h)*35)continue;
      path(ctx,{...p,scale},world,p.id===world.selected.id);
    }
  }
  const visible=world.bodies.filter(p=>p.radius*ratio>=.22&&p.radius<=Math.max(w,h)*2);
  for(const p of visible){
    if(p.id==='sun')glow(ctx,p.x,p.y,p.radius*2.9,'#ffa346');
    if(!renderer?.has(p.id))guide(ctx,p);
  }
  // Only the disc of the instrument needs a depth buffer. Keep a full
  // field during travel so a second passing globe is never clipped.
  if(visible.length&&renderer){
    const side=Math.ceil(Math.min(w,h));
    const W=focus>0&&focus<1?Math.ceil(w):side,H=focus>0&&focus<1?Math.ceil(h):side;
    const u=cx-W/2,v=cy-H/2;
    ctx.save();ctx.translate(u,v);
    renderer.render(ctx,visible.map(p=>({...p,x:p.x-u,y:p.y-v})),
      {width:W,height:H,ratio:wide?Math.min(1.17,ratio):ratio,pitch:0,yaw:0});
    ctx.restore();
  }
  const hits=wide?labels(ctx,world,box,view.trueScale):[];
  if(focus===1)axes(ctx,world,box,view.measure);
  ctx.restore();
  if(view.trueScale)scale(ctx,box,world);
  return {hits,items:wide?world.bodies:[],radius:world.selected.radius};
}
