// The public south passage under the cinema. It stays with the mall, along
// with the picture-house walls that the arcade and the street look onto.
import {terminalSheet} from './terminal-batches.js';
import {beautyCounters} from './department.js';
import {studio} from './studio.js';
import {rampSign} from './finishes.js';
import {pictureWalls,theatreWalls,waitingBench} from './mall-plan.js';
import {mallFloor} from '../mall-world.js';
import {slab} from './floor-slab.js';

const ink=0x191929,brass=0xda944c,half=Math.PI/2;
function southHall(s){
  const {box,soft,sign}=s;
  slab(s,0xdac8aa,[-5.595,1.507,32.44,37.454],0,.093);
  // Continue the concourse paving and the floor guide to the stairs.
  for(const x of [-2.644,-1.367])box(brass,x,.121,34.92,.034,.017,4.77);
  for(let i=0;i<4;i++){
    const x=-2.006,z=33.012+i*1.219;
    box(0x24605c,x,.119,z,.392,.013,.392,0,Math.PI/4);
    box(0xffe4a2,x,.128,z,.216,.009,.216,0,Math.PI/4);
  }
  // A waiting bench faces the mall entrance. It has no ticket equipment.
  const [l,r,n,f]=waitingBench,x=(l+r)/2,z=(n+f)/2;
  box(0x2b5453,x,.436,z,r-l,.139,f-n);
  for(let i=0;i<3;i++){
    const v=n+.362+i*.69;
    soft(0x357670,x-.037,.574,v,.596,.126,.658,.046);
    soft(0x285057,r-.085,.817,v,.151,.63,.656,.052,0,0,-.117);
    for(const u of [l+.089,r-.115])box(0x79533b,u,.244,v,.057,.308,.433);
  }
  for(const v of [n+.026,f-.026])box(brass,x,.707,v,.581,.064,.047);
  for(const v of [33.416,35.056,36.597])box(0xfff0ca,-1.587,2.348,v,1.747,.043,.169);
  rampSign(s,'商場   南口',-1.991,2.151,33.58,1.514,Math.PI,'#185c54');
  rampSign(s,'←  2F 影城    美食街  →',-1.947,2.151,33.748,2.341,0,'#185c54');
  s.group(1.431,1.712,35.715,-half,()=>{
    soft(ink,0,0,0,1.601,1.476,.064,.054);
    sign('樓 層 指 南',0,.495,.044,1.286,.276,0,'#155f59');
    sign('2F  童書・家居・影城',0,.033,.044,1.419,.264,0,'#55314b');
    sign('1F   百貨・書店・餐飲',0,-.391,.044,1.434,.249,0,'#185c54');
  });
}

// Structure only. Carpets, seats, screens and signs arrive with cinema.js.
function pictureShell(s){
  for(const wall of theatreWalls.slice(0,-1))slab(s,ink,wall,2.55,3.349);
  for(const [u,v,b,d] of pictureWalls.slice(0,2)){
    if(v-u<1)slab(s,0x51343b,[u,v,b,d],2.55,3.28);
    else slab(s,0x245965,[u,v,b,d],2.55,.749);
  }
  // Coat the end wall on the inside as well as the stone exterior.
  slab(s,0x184654,pictureWalls[2],2.55,3.24);
  slab(s,0x214243,pictureWalls[3],2.55,.67);
  // Acoustic box. Its back wall and door are shared with the gallery.
  for(const a of pictureWalls.slice(4))slab(s,0x142333,a,2.55,3.598);
}

export function southPassage(list){
  const s=studio(list,0,0,0,43);
  mallFloor(list,'south',[-5.566,1.566,32.442,37.404],.102,'#e6d2b6','#b8a690',[
    [1.026,35.62,.987,2.302],[-3.917,34.824,1.67,2.784]],.992);
  southHall(s);
  beautyCounters(s);
  pictureShell(s);
  s.finish(terminalSheet);
}
