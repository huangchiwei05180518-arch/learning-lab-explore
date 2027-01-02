import * as T from '../../vendor/three.module.js';
import {mobiusGeometry,ribbonEdge,ribbonFinish,ribbonPose} from '../world.js?v=island-streets-1';

export function ribbon(list,x,z){
  for(const [shape,color] of [[mobiusGeometry(),ribbonFinish.band],[ribbonEdge(),ribbonFinish.edge]]){
    const mesh=new T.Mesh(shape,new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.5,metalness:.19}));
    mesh.position.set(x,ribbonPose.y,z);
    mesh.rotation.set(...ribbonPose.rotation);
    // The assembled mesh keeps its material. Use its real ring vertices,
    // already in room coordinates, for tracing on either side of the plinth.
    if(color===ribbonFinish.edge){
      const {radialSegments,tubularSegments}=shape.parameters;
      mesh.material.userData.trace={radialSegments,tubularSegments,center:mesh.position.toArray()};
    }
    mesh.updateMatrix();list.push(mesh);
  }
}



const bronze=0xc29656,ebony=0x342d32,steel=0x204b44;
export function plinth(s,frame){
  s.actor(frame,(_,list,x,z)=>ribbon(list,x,z));
  const b=s.box;
  s.soft(0x7d6552,0,.146,0,3.793,.128,2.117,.05);
  s.soft(0xf0e3cb,0,.318,0,3.686,.267,2.05,.043);
  b(ebony,0,.676,0,2.724,.466,1.53);
  b(bronze,0,.897,0,2.74,.03,1.55);
  s.soft(0x553a31,0,.959,0,2.946,.121,1.702,.056);
  for(const d of [-1,1]){
    s.part({workLabel:true},()=>s.sign('《迴帶》',0,.681,.774*d,1.178,.316,d<0?Math.PI:0,'#342928','#ffdda4'));
    for(const x of [-.862,.862])b(bronze,x,.677,.768*d,.042,.261,.017);
  }
}
export function theatre(s,frame){
  const {puppets,project,stage}=s.shadow;
  // Readable from the normal front and side positions. The middle
  // caption belongs to the moving actor, never a fixed spot on the rail.
  s.actor(frame,scene=>{
    puppets(scene);
    scene.part({silhouette:'puppet',localGeometry:true},()=>{
      scene.sign('影偶',-.166,-1.008,.031,1.194,.491,-.395,'#502337','#ffe8a6');
    });
  },project);
  stage(s,false);
  for(const dir of [-1,1]){
    s.box(0x421827,dir*2.595,2.091,-8.282,.104,4.037,.103);
    s.tube(bronze,[dir*2.516,3.901,-8.186],[dir*4.905,3.901,-8.186],.061);
    s.box(bronze,dir*2.39,.591,-6.39,.033,.02,3.88);
  }
  s.sign('皮影小試驗',0,4.321,-8.202,2.111,.388,0,'#462233');
  for(const yaw of [.313,-1.875]){
    s.sign('燈',-1.253+.136*Math.sin(yaw),1.478,-4.72+.136*Math.cos(yaw),.362,.312,yaw,'#ffd19c','#4c2234');
  }
  s.part({galleryDirections:true},()=>s.tube(bronze,[.226,3.124,-8.181],[.226,3.763,-8.181],.039));
  s.sign('幕',.208,3.143,-8.104,.669,.502,-.518,'#502337','#ffe8a6');
}
export function sugarPress(s,frame,{pressFrame,pressOutputs}){
  const base=.593;
  s.soft(steel,0,.238,0,5.017,.28,2.312,.077);
  s.box(bronze,0,.291,0,5.032,.036,2.318);
  s.group(0,base,0,0,()=>{
    const box=(x,y,z,w,h,d,c)=>s.box(c,x,y,z,w,h,d);
    const roller=(x,y,z,r,d,c)=>s.tube(c,[x,y,z-d/2],[x,y,z+d/2],r,r,16);
    const stem=(c,x,y,z)=>s.tube(c,[x-1.4,y,z],[x+1.4,y,z],.051,.068);
    const juice=(c,x,y,z)=>s.tube(c,[x-.065,y-.267,z],[x+.065,y+.267,z],.025,.029);
    pressFrame({box,roller});
    for(const active of [false,true]){
      s.part({channel:frame.id,active},()=>{
        pressOutputs(active,{box,stem,juice});
        const color=active?'#ffe0a5':'#d6e8dc';
        for(const [x,text] of [[-2.47,'進料'],[.308,active?'蔗汁':'汁槽'],[2.47,active?'蔗渣':'出料']])
          s.sign(text,x,-.183,1.942,1.025,.327,0,'#1f4843',color);
      });
    }
  },.59);
  // Front elevation and the two outputs stay visible on a phone.
  for(const dir of [-1,1])for(const dx of [-1.906,1.872])
    s.box(bronze,dx,.505,.813*dir,.261,.062,.033);
}
