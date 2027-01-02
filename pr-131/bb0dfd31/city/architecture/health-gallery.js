// These are original, schematic models of joints, vision and support.
// No scans or personal data. Each model faces its own operating side.
import {studio} from './studio.js';
import {shape} from './shell.js';
import {SphereGeometry} from '../../vendor/three.module.js';
import {terminalSheet} from './terminal-batches.js';
import {floor} from './finishes.js';
const cream=0xffe4b2,coral=0xc95642,white=0xfdf8df,blue=0x207c9b,
  steel=0x1e4956,jade=0x197965,wood=0xb5773e;
const top=.589;
function anatomy(s,{work:{model,size:[w,d,h]},input,x,dir}){
  const {box,oval,tube,ring}=s;
  const rod=(c,a,b,r,k=r)=>tube(c,a,b,r,k,16);
  box(steel,0,.063,0,w*.974,.113,d*.929);
  box(white,0,.129,0,w*.883,.033,d*.814);
  if(model==='joint'){
    // Pelvic wings around a socket, connected to two femurs.
    rod(steel,[0,.133,-.236],[0,1.221,-.236],.036);
    box(cream,0,1.043,-.102,.584,.236,.222);
    for(const a of [-1,1]){
      oval(cream,a*.317,1.236,-.042,.292,.304,.147,.17,0,a*.534);
      oval(white,a*.332,1.271,.009,.223,.219,.132,.178,0,a*.591);
      ring(cream,a*.166,.938,-.057,.161,.064,.177,0,a*.257);
      oval(cream,a*.315,1.025,.1,.139,.143,.159);
      ring(blue,a*.37,.975,.207,.125,.039,.177,0,a*.18);
      function femur(){
        oval(a===1?coral:cream,a*.37,.974,.211,.103,.111,.106);
        rod(cream,[a*.389,.951,.217],[a*.559,.797,.178],.061,.091);
        oval(white,a*.573,.796,.17,.104,.119,.099);
        rod(cream,[a*.564,.807,.177],[a*.422,.216,.116],.066,.079);
        for(const t of [-1,1])oval(white,a*.42+t*.063,.237,.105,.083,.084,.111);
      }
      if(a<0)femur();
      else s.part({motion:'slide',input,duration:.86,pivot:[x+dir*.37,top+.974,dir*.537]},femur);
    }
  }else if(model==='column'){
    // A shared low-tessellation template for the small processes of all
    // 39 vertebrae. Retain the central separators, profile and full count.
    const process=shape('health-spine',()=>new SphereGeometry(1,6,4));
    const segment=(c,x,y,z,w,h,d,p=0,r=0)=>s.piece(process,c,x,y,z,w,h,d,p,r,0);
    // The outer views stay assembled. Explode the middle sample into
    // three groups with two gaps, keeping the blue discs between levels.
    for(const [i,yaw] of [0,Math.PI/2,Math.PI].entries()){
      s.group((i-1)*.505,0,0,yaw,()=>{
        const count=13;
        function stack(begin,end){
          for(let j=begin;j<end;j++){
            const p=j/(count-1),y=.213+p*(h-.399),z=Math.sin(p*6.9)*.098;
            const length=.123-.049*p;
            tube(cream,[0,y-.038,z],[0,y+.033,z],length,length*.947,10);
            if(j<count-1)tube(blue,[0,y+.034,z],[0,y+.063,z],length*.885,length*.885,10);
            segment(white,0,y,z-.112,.045,.029,.103,-.111);
            for(const a of [-1,1])segment(cream,a*length*.93,y,z-.035,length*.626,.024,.049,0,.164*a);
          }
        }
        if(i===1){
          stack(0,4);
          for(const [a,b,rise] of [[4,8,.131],[8,13,.255]]){
            s.part({motion:'slide',input,duration:.79,path:[[0,0,0],[0,rise,0]]},()=>stack(a,b));
          }
        }else stack(0,count);
      });
    }
  }else if(model==='eye'){
    const r=.553,Y=.787;
    // Left, a full eye. Right, its equatorial section facing the aisle.
    oval(white,-.511,Y,-.018,.457,.464,.462);
    rod(blue,[-.511,Y,.367],[-.511,Y,.449],.236,.198);
    rod(steel,[-.511,Y,.447],[-.511,Y,.478],.114,.118);
    oval(white,-.571,Y+.083,.479,.041,.041,.013);
    const x=.446;
    rod(cream,[x,Y,-.187],[x,Y,.065],r);
    for(const [R,c,z] of [[.51,coral,.072],[.446,0xfab366,.084],[.414,0x86c6c6,.095]])
      rod(c,[x,Y,.06],[x,Y,z],R);
    for(const a of [-1,1]){
      box(blue,x-.324,Y+a*.174,.113,.055,.189,.066,0,0,.264*a);
      rod(white,[x-.176,Y+a*.22,.149],[x-.204,Y+a*.318,.151],.024);
    }
    oval(0xfaffef,x-.211,Y,.126,.087,.205,.086);
    // Section in front of the plate, with a clear aperture and a
    // bright point on the retinal lining. The intact eye is the control.
    s.part({channel:input,active:true},()=>{
      const gold=0xffcd30;
      for(const a of [-1,0,1]){
        const bend=[x-.211,Y+.064*a,.246];
        rod(gold,[x-.523,Y+.064*a,.246],bend,.012);
        rod(0xffea80,bend,[x+.476,Y,.246],.013);
      }
      oval(0xffffbd,x+.476,Y,.247,.049,.05,.026);
      ring(coral,x+.476,Y,.245,.067,.013);
    });
    for(const [X,R] of [[-.511,.087],[x,.137]])
      rod(steel,[X,.139,0],[X,.334,0],R);
  }else throw Error('Unknown anatomy model '+model);
}

const oak=0xdda767,linen=0xf9eed9;
function learningTable(s,item){
  const {work,x,z,yaw,plate,input}=item;
  const [w,d]=work.size;
  const {box,tube,sign,group}=s;
  const accent=work.model==='joint'?coral:work.model==='column'?blue:jade;
  // Two independently oriented lettered faces on an opaque aluminium
  // core. The cutout behind is low enough to walk around to read both.
  const [u,h,v]=plate,span=1.646;
  box(steel,u,h,v,span,.432,.09);
  for(const t of [-1,1]){
    tube(steel,[u+t*.637,h+.17,v],[u+t*.637,3.905,v],.016,.016,6);
    sign(work.name,u,h,v+t*.052,span-.096,.359,t>0?0:Math.PI,'#143f4e');
  }
  group(x,top,z,yaw,()=>{
    // The entire plinth and toe kick fit within the solid plan rectangle.
    box(steel,0,-.397,0,w*.854,.176,d*.747);
    box(oak,0,-.224,0,w*.931,.321,d*.861);
    box(accent,0,-.084,0,w+.044,.096,d+.063);
    box(linen,0,-.006,0,w+.076,.081,d+.104);
    const button=d*.5+.011;
    for(const active of [false,true])s.part({channel:input,active},()=>{
      box(steel,0,-.239,button-.035,.652,.189,.142);
      box(active?0x9aefad:0xffb849,0,-.239,button+.049,.443,.063,.035);
    });
    if(work.parts){
      // Data-only models can be mounted in the spare fourth bay.
      for(const active of [false,true])s.part({channel:input,active},()=>{
        s.group(0,0,0,active?.415:0,()=>{
          for(const [c,u,y,v,a,b,e,roll=0] of work.parts){
            box(c,u*w,y*work.size[2],v*d,a*w,b*work.size[2],e*d,0,0,roll);
          }
        });
      });
    }else anatomy(s,item);
    for(const t of [-1,1]){
      box(steel,t*w*.37,2.755,-.156,.024,1.056,.024);
      box(oak,t*w*.37,2.273,-.156,.086,.115,.516);
    }
    box(steel,0,2.25,-.156,w+.167,.104,.339);
    s.lit(()=>box(0xffeac1,0,2.191,-.156,w-.054,.027,.301));
    // Colour-coded alcove behind the model leaves an inspection path.
    const panel=-d/2-.947;
    box(steel,0,1.106,panel,w+.48,3.021,.061);
    box(0x275760,0,1.046,panel+.049,w+.292,2.82,.051);
    box(accent,0,.069,panel+.086,w+.214,.065,.025);
    for(const t of [-1,1])for(let j=0;j<3;j++)
      box(j%2?wood:oak,t*(w/2+.264+j*.088),1.063,panel,.054,2.91,.092);
  });
}
export function* education(list,area){
  if(!area)return;
  const room=studio(list,0,0,0,52);
  const {box,sign}=room;
  const {bounds}=area.room;
  const [l,r,n,f]=bounds;
  floor(room,'health-main',bounds,.111,'#e6f1ec','#b4c9c5',
    area.items.map(({x,z})=>[x,z,1.78,1.166]),.736,23);
  box(linen,0,.11,f+.104,2.052,.018,.251);
  for(const d of [-1,1]){
    const color=d>0?0xefac3e:jade;
    const x=d*.318;
    box(color,x,.122,area.mid+.61,.081,.009,f-n+.506);
    // In the room frame -Z leads to the garden, +Z to reception.
    for(let k=0;k<5;k++)for(const a of [-1,1])
      box(color,x+a*.09,.128,f-k*1.343,.048,.008,.317,0,-d*a*.72);
    box(steel,d*1.077,3.25,area.mid,.157,.178,f-n);
    box(oak,d*1.077,3.144,area.mid,.132,.053,f-n);
    for(const z of [n+1.34,area.mid,f-1.34])
      room.lit(()=>box(0xffe6b7,d*1.077,3.109,z,.08,.027,2.185));
    box(0x168578,d===-1?l:r,1.011,area.mid,.061,.136,f-n);
    const y=2.752;
    box(steel,0,y,f+.1+d*.129,1.971,.406,.056);
    sign(d>0?'衛教操作區':'大廳 · 正門',0,y,f+.1+d*.166,1.859,.365,d>0?0:Math.PI,'#13514a');
  }
  room.finish(terminalSheet);
  yield;
  for(const item of area.items){
    const s=studio(list,0,0,0,52);
    learningTable(s,item);
    s.finish(terminalSheet);
    yield;
  }
}
