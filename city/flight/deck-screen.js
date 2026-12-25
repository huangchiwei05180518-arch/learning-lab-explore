import * as T from '../../vendor/three.module.js';
import {deckPlan as deck,deckPath} from './deck-route.js';

// Both the installed screen and the hand-held copy use the same floor,
// station order and measurements as the walking guide.
export const sequence=['hatch','air','microgravity','power','observation'];
export const shortName={hatch:'比較艙壓',air:'測二氧化碳',microgravity:'釋放雙球',power:'比較發電量',observation:'觀測地球'};
export const labels={hatch:'艙壓表',air:'空氣處理機',microgravity:'雙球實驗',power:'配電盤',observation:'觀景窗'};

const ink='#091c2d',mint='#88f5de',white='#effaff',gold='#ffca72',dim='#a3c5db';
const dot=(ctx,x,y,r,color)=>{
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
};
function write(ctx,s,x,y,color,px,align='left'){
  ctx.textBaseline='middle';
  ctx.font='bold '+px+'px "Noto Sans CJK TC","PingFang TC",sans-serif';
  ctx.textAlign=align;ctx.fillStyle=color;ctx.fillText(s,x,y);
}
const stops=sequence.map(id=>deckPath(deck,0,deck.entry[1],id).at(-1));
export function drawDeckMap(ctx,{x,z,goal,done},scale=1){
  ctx.save();ctx.scale(scale,scale);
  // Coordinates in a 128 x 242 panel, fore window above the airlock.
  const X=u=>42+12*u,Y=v=>161+12*v;
  ctx.fillStyle=ink;ctx.fillRect(0,0,128,242);
  ctx.lineJoin='round';ctx.lineCap='round';
  for(const [l,r,n,s] of [deck.passage,deck.laboratory]){
    ctx.fillStyle='#224862';ctx.strokeStyle='#56839a';ctx.lineWidth=1.7;
    ctx.fillRect(X(l),Y(n),12*(r-l),12*(s-n));
    ctx.strokeRect(X(l),Y(n),12*(r-l),12*(s-n));
  }
  ctx.fillStyle='#224862';ctx.fillRect(X(deck.laboratory[0])-.8,Y(deck.laboratory[2])+1,6,39);
  if(goal){
    ctx.lineWidth=3;ctx.strokeStyle=gold;
    ctx.beginPath();ctx.moveTo(X(x),Y(z));
    for(const [a,b] of deckPath(deck,x,z,goal))ctx.lineTo(X(a),Y(b));
    ctx.stroke();
  }
  stops.forEach(([u,v],i)=>{
    const a=X(u),b=Y(v),key=sequence[i];
    const color=done.includes(key)?mint:goal===key?gold:dim;
    dot(ctx,a,b,11,ink);
    dot(ctx,a,b,9.5,color);
    write(ctx,String(i+1),a,b,ink,13,'center');
  });
  // Place the position indicator outside the deck so it never covers a number.
  const here=Y(z);
  ctx.beginPath();ctx.moveTo(4,here-5);ctx.lineTo(15,here);ctx.lineTo(4,here+5);
  ctx.closePath();ctx.fillStyle=white;ctx.fill();
  ctx.lineWidth=1.3;ctx.strokeStyle=white;
  ctx.beginPath();ctx.arc(X(x),here,13,0,Math.PI*2);ctx.stroke();
  write(ctx,'觀景窗',42,7,dim,12,'center');
  write(ctx,'對接口',42,232,dim,12,'center');
  ctx.restore();
}

function paint(ctx,state){
  const {goal,done}=state;
  ctx.fillStyle=ink;ctx.fillRect(0,0,384,288);
  ctx.fillStyle='#153d54';ctx.fillRect(0,0,384,46);
  ctx.fillStyle=mint;ctx.fillRect(0,0,6,46);
  write(ctx,'艙內任務板',18,23,white,25);
  write(ctx,done.length+' / '+sequence.length,362,23,mint,24,'right');
  ctx.save();ctx.translate(8,46);drawDeckMap(ctx,state);ctx.restore();
  for(const [i,id] of sequence.entries()){
    const complete=done.includes(id),highlight=goal===id;
    const y=72+i*47,color=complete?mint:highlight?gold:dim;
    ctx.fillStyle=highlight?'#42372a':'#102e44';ctx.fillRect(136,y-20,239,40);
    write(ctx,'0'+(i+1),149,y,color,18);
    write(ctx,labels[id],190,y,highlight?gold:white,21);
    if(complete)write(ctx,'✓',349,y,mint,24,'center');
    else if(highlight)write(ctx,'◀',348,y,gold,18,'center');
    else dot(ctx,349,y,3,dim);
  }
}

// An emissive screen fixed to a real wall. The texture is charged with
// cabin resources. Only a new mission, goal or room repaints the map.
export function installScreen(cabin){
  if(!globalThis.document)return;
  const canvas=document.createElement('canvas');
  canvas.width=384;canvas.height=288;
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  const {w,h,position}=deck.console;
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,toneMapped:false}));
  mesh.name='Station duty board';
  mesh.position.set(...position);
  mesh.rotation.y=Math.PI/2;
  cabin.add(mesh);
  let last='';
  return {
    update(key,goal,done){
      const id=[key,goal,...done].join('|');
      if(id===last)return;
      last=id;
      const [x,z]=stops[sequence.indexOf(key)]||deck.entry;
      paint(ctx,{x,z,goal,done});
      texture.needsUpdate=true;
    },
    hit(eye,nx,ny){
      if(eye.position.z<deck.hatchAt||eye.position.x>deck.passage[1])return false;
      const ray=new T.Raycaster();
      ray.setFromCamera({x:nx,y:ny},eye);
      return !!ray.intersectObject(mesh,false).length;
    }
  };
}
