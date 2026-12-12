import * as T from '../../vendor/three.module.js';
import {colors as c,arch,beam,blob,block,boat,building,cylinder,facade,jetty,material,railings,roof,shore,steps,tracks,tram,tree} from './model-kit.js';

const colors = [0xb67d66,0xd2ab68,0x788f8d,0xccab94,0x7f9c73,0xdac795];

function path(g,x,z,w,d,y=.08,tint=c.sand){block(g,x,y,z,w,.11,d,tint);}
function rows(g,coords,size=1,conifer=false){
  for(const [x,z,variant=0] of coords)tree(g,x,z,size+variant*.09,{conifer,tint:variant%2?c.grass:c.moss});
}
function rock(g,x,y,z,w,h,d,variant=0){
  return blob(g,x,y,z,w,h,d,[c.stone,c.darkStone,c.lightStone,0xae9b80][variant%4],variant*.28);
}
function flags(g,x,z,y=0,tint=c.brick) {
  cylinder(g,x,y+1.19,z,.05,2.4,c.wood,{sides:6});
  block(g,x+.35,y+1.95,z,.74,.52,.07,tint);
}
function clock(g,x,y,z){
  cylinder(g,x,y,z,.39,.12,c.plaster,{sides:18}).rotation.x=Math.PI/2;
  beam(g,[x,y,z+.07],[x,y+.21,z+.07],.045,c.rail);
  beam(g,[x,y,z+.07],[x+.17,y-.08,z+.07],.045,c.rail);
}
function portico(g,{width=4.8,depth=2,x=0,z=2,level=0,body=c.brick,frame=c.plaster,columns=4}={}) {
  block(g,x,level+.22,z,width,.44,depth,frame);
  for(let i=0;i<columns;i++){
    cylinder(g,x+width*.43*(i/(columns-1)*2-1),level+1.7,z+depth*.37,.15,2.9,frame,{sides:8});
  }
  block(g,x,level+3.15,z,width,.3,depth,frame);
  roof(g,x,level+3.3,z,width,depth,.95,body);
}
function street(g,{curb=3.0,w=2.1,z=-2,cap=c.redRoof,form='gable',builds=colors,base=0}={}) {
  for(let i=0;i<builds.length;i++){
    const x=(i-(builds.length-1)/2)*(w+.14), h=2.35+((i*5)%3)*.55;
    building(g,x,z+(i%2)*.18,w,3.45,h,{body:builds[i],cap,kind:form,base,windows:2,levels:2});
    block(g,x,base+1.28,z+1.78,1.14,.26,.13,i%2?c.gold:c.plaster);
  }
  path(g,0,z+curb,builds.length*(w+.25),1.55,base+.07);
}
function railStop(g,{brick=c.wood,cap=c.roof,steam=false,awning=false,width=8}={}) {
  building(g,-.4,-2.9,width,2.6,2.55,{body:brick,cap,windows:5});
  path(g,0,-.90,width+.5,1.65,.17,c.stone);
  tracks(g,0,1.37,width+5,{yaw:Math.PI/2});
  tram(g,2.1,1.37,steam?c.rail:0xaa755c,{steam,yaw:Math.PI/2});
  if(awning){
    for(const x of [-3,-1,1,3])cylinder(g,x,1.35,-.4,.09,2.65,c.wood,{sides:6});
    block(g,0,2.63,-.34,width,.15,2,c.roof);
  }
}
function coastalShelves(g,{layers=4,color=c.stone,z=-1.3,cols=5,water=c.water}={}) {
  shore(g,{z:1.7,w:15,d:10,color:water});
  for(let row=0;row<layers;row++){
    for(let i=0;i<cols;i++){
      const x=(i-(cols-1)/2)*2.3+Math.sin(i+row)*.32;
      const y=(layers-row)*.18;
      rock(g,x,y,z+(row-layers*.5)*1.53,1.55,.21+((i+row)%3)*.09,1.2,(i+row)%4);
      if(row===0&&i%2)block(g,x,y-.2,z+(row-layers*.5)*1.53,2.1,.18,1.5,color,.17*i);
    }
  }
}
function waterfall(g,falls=3){
  for(let i=0;i<falls;i++){
    const y=(falls-i)*1.18,z=-4+i*1.67;
    for(const side of [-1,1])rock(g,side*(2+i*.31),y*.47,z,2.2,y*.47+.17,1.72,i+side+2);
    block(g,0,y-.09,z,1.35,.14,1.64,0x8fbcc9);
    block(g,0,y-.63,z+.78,1.34,1.05,.08,0xaad4d8);
  }
  shore(g,{z:3,w:10,d:5});rows(g,[[-5,-4,1],[4.7,-3.8,0],[-5.5,1.7,2],[5.3,.8,1]],.86,true);
}
function boardwalk(g,{width=13,wet=true,x=0,z=0,turn=0}={}){
  const dock=new T.Group();
  jetty(dock,0,0,1.36,width);
  dock.position.set(x,0,z);dock.rotation.y=turn;
  if(wet)shore(g,{x:0,z:1.7,w:18,d:11});
  g.add(dock);
}
function dockBuildings(g,{town=false}={}){
  shore(g,{z:2.1,w:18,d:9});
  for(let i=0;i<3;i++)jetty(g,(i-1)*4,-.35,1.34,6);
  for(let i=0;i<3;i++)boat(g,(i-1)*4+1.45,3.0,1.0,colors[i+1],.21*i);
  if(town)street(g,{z:-3.95,w:2.05,cap:c.roof,form:'flat'});
  else {
    building(g,0,-4.2,8.4,2.8,2.4,{body:0xa9b5a0,cap:0x53747d,kind:'hip'});
    roof(g,0,2.5,-4.3,8.5,3.25,1.0,0x53747d,'hip');
  }
}
function woodedPonds(g,{round=false}={}){
  shore(g,{z:0.3,w:round?12:16,d:9,color:0x518994});
  for(let i=0;i<9;i++){
    const a=i*Math.PI*2/9,x=Math.cos(a)*6.2,z=Math.sin(a)*4.4;
    if(i!==2&&i!==7)tree(g,x,z,.68+(i%3)*.1,{tint:i%2?c.grass:c.moss});
  }
  jetty(g,-3.4,-1.0,1.15,5.2);
  rock(g,4.8,.31,-2.6,1.3,.32,.95,2);
}
function archiveHall(g,{w=11,h=4,d=6,body=c.lightStone,glass=c.darkGlass,band=c.roof}={}) {
  building(g,0,-1,w,d,h,{body,cap:band,kind:'flat',windows:0});
  block(g,0,h*.58,d/2-.93,w*.84,h*.52,.12,glass);
  for(let i=0;i<7;i++)block(g,w*.105*(i-3),h*.58,d/2-.84,.14,h*.52,.10,body);
  block(g,0,.45,d/2+.4,w*.66,.15,1.11,c.stone);
}
function observatory(g,{round=false}={}){
  const base = round?4.6:3.2;
  block(g,-2.15,.7,-1.5,7.2,1.4,5.0,c.lightStone);
  cylinder(g,2,1.5,-1.3,base,2.95,c.lightStone,{sides:24});
  const dome=new T.Group();
  dome.position.set(2,3.05,-1.3);
  const shape=new T.SphereGeometry(base*.94,24,10,.09,Math.PI*2-.18,0,Math.PI/2);
  dome.add(new T.Mesh(shape,new T.MeshStandardMaterial({color:round?0x84a7a9:0xd5ded2,roughness:.62,side:T.DoubleSide})));
  for(const side of [-1,1]){
    beam(dome,[.08,.14,side*(base-.22)],[.05,base*.93,0],.13,c.roof);
  }
  g.add(dome);
  steps(g,-2.8,3.6,5,2.55,.42,.28);
  return {name:'轉動圓頂',move(){dome.rotation.y+=Math.PI/4;}};
}
function mine(g){
  for(let i=0;i<4;i++){
    const y=.48+i*.59,z=.43-i*1.48;
    block(g,0,y/2,z,14.5-i*2.0,y,2.14,c.stone);
    block(g,0,y+.045,z,14.4-i*2.02,.075,2.05,i%2?c.grass:c.moss);
    building(g,i%2?-3.22:3.33,z,2.52,1.7,1.45,{body:colors[i],cap:c.redRoof,base:y,windows:2});
  }
  steps(g,0,3.58,11,1.38,.59,.25);
  for(let i=0;i<5;i++){
    const x=-6+i*.70,z=-.27-i*.71;
    path(g,x,z,2.7,.97,.20+i*.34,c.sand);
  }
  const shafts=[[-3.25,3.49,-5.3],[3.85,3.28,-3.9]];
  for(const [x,y,z] of shafts){
    for(const side of [-1,1])beam(g,[x+side*.70,y-.5,z],[x+side*.12,y+1.22,z],.18,c.iron);
    block(g,x,y+1.18,z,.45,.14,.62,c.iron);
  }
}
function beamBridge(g,{span=14,height=3.8,piers=5,broken=false,color=c.brick}={}){
  for(let i=0;i<piers;i++){
    const x=span*i/(piers-1)-span/2,h=broken&&(i===2||i===4)?height*.62:height;
    block(g,x,h*.47,-.5,.65,h*.94,1.68,color);
    block(g,x,h*.91,-.5,1.01,.16,2.04,c.darkStone);
    if(i>0&&(!broken||i===1||i===piers-1)){
      const previous=x-span/(piers-1);
      block(g,(x+previous)*.5,height+.08,-.5,x-previous,.32,1.77,color);
      if(broken)arch(g,(x+previous)*.5,height-(x-previous)*.31,-.5,(x-previous)*.5,1.08,color);
    }
  }
  shore(g,{z:.22,w:17,d:5.5,color:c.deepWater});
}
function lighthouse(g,{height=5.8,radius=.72,white=c.white,base=c.stone,trim=c.roof,rocky=false}={}){
  shore(g,{z:2.7,w:17,d:9,color:c.deepWater});
  for(let i=0;i<4;i++)rock(g,i*2.34-3.5,.30,-.2+i*.43,1.83,.52,2.5,i);
  block(g,0,.55,-1,5.1,.5,3.1,base);
  cylinder(g,0,height*.50+.65,-1,radius,height,white,{top:.69,sides:18});
  cylinder(g,0,height+.61,-1,radius*1.14,.21,white,{sides:18});
  const light=cylinder(g,0,height+.91,-1,radius*.62,.63,0xefa964,{sides:10});
  cylinder(g,0,height+1.36,-1,radius*.96,.39,trim,{top:0,sides:12});
  building(g,2.65,-1.24,2.4,2.25,1.25,{body:white,cap:trim,windows:2,base:.45});
  if(rocky) {
    steps(g,-2.55,3.1,5,1.14,.49,.19);
    rock(g,-3.4,.51,-1.33,2.6,.85,3.4,1);
  }
  return {name:'切換燈室光線',move(){light.material=material(light.material.color.getHex()===0xefa964?0xc4d7c8:0xefa964);}};
}
function treesAndHill(g,{high=3,count=11,conifer=true}={}){
  rock(g,0,.3,-.5,7.3,3.3,5.6,1);
  for(let i=0;i<count;i++){
    const a=i*2.39996,r=2.4+(i%4)*1.19;
    tree(g,Math.sin(a)*r,Math.cos(a)*r,.72+(i%3)*.13,{height:high-r*.26,conifer,tint:i%2?c.grass:c.moss});
  }
}
function tower(g,x,z,{height=7,w=1.25,body=c.brick,top=c.roof,pedestal=.12}={}){
  block(g,x,pedestal*.5,z,w*1.55,pedestal,w*1.55,c.darkStone);
  block(g,x,pedestal+height*.5,z,w,height,w,body);
  roof(g,x,pedestal+height,z,w,w,height*.17,top,'hip');
}
function hutGroup(g,{slope=false,brick=c.stone,roofColor=c.redRoof}={}) {
  for(let row=0;row<3;row++){
    const y=slope?row*.92:0,z=-3.8+row*2.8;
    for(let i=0;i<3;i++){
      const x=(i-1)*3.7+(row%2)*.55;
      block(g,x,y*.5,z,3.55,y+.09,2.5,c.stone);
      if(row!==2||i!==1)building(g,x,z,2.82,2.04,1.54,{body:i%2?brick:c.lightStone,cap:roofColor,kind:row===2?'gable':'hip',base:y,windows:3});
    }
  }
  if(slope)steps(g,0,5,6,1.03,.58,.22);
}

export const models = {
  'keelung-marine'(g){
    shore(g,{z:3.4,w:18,d:8});
    building(g,-3.5,-2.8,7.2,4.5,4.2,{body:c.brick,cap:c.roof,kind:'flat',windows:5,levels:2});
    archiveHall(g,{w:6.5,h:3.0,d:4.2,body:0x9faea2,band:c.roof});
    cylinder(g,-5.4,4.2,-4.1,.29,5.45,c.darkStone);
    jetty(g,3.6,3.0,1.5,6);boat(g,5.6,3.53,.92,c.white);
  },
  'heping-island'(g){
    coastalShelves(g,{layers:5,cols:5});
    for(let i=0;i<7;i++)rock(g,-5.3+i*1.64,.77+Math.sin(i)*.18,1.5+i*.21,.53,.53,.74,i);
    shore(g,{x:-2.4,z:-.1,w:2.8,d:1.6,color:0x77afbb});
  },
  'zhengbin-harbor'(g){dockBuildings(g,{town:true});},
  'taipei-hospital'(g){
    for(const x of [-5.05,5.05]){
      building(g,x,0,3.54,3.2,4.38,{body:c.brick,cap:c.roof,kind:'hip',windows:2,levels:3});
    }
    building(g,0,-.35,9.5,3.5,3.65,{body:c.brick,cap:c.redRoof,kind:'gable',windows:8,levels:2});
    for(const y of [1,2.03,3.07])block(g,0,y,1.5,13.7,.12,.13,c.plaster);
    portico(g,{width:4.35,z:1.95,body:c.brick});
    cylinder(g,0,3.65,3.19,.23,.11,c.roof,{sides:16}).rotation.x=Math.PI/2;
    steps(g,0,4.17,4,4.42,.39,.11);
    railings(g,-4.1,2.27,3.14,{y:.11});railings(g,4.1,2.27,3.14,{y:.11});
  },
  'beitou-library'(g){
    woodedPonds(g,{round:false});
    building(g,0,-1.48,12,4.2,2.68,{body:c.wood,cap:0x708567,kind:'hip',height:1.2,windows:8,levels:2,base:.37});
    roof(g,-2.4,3.16,-2,7.1,3.52,.80,0x6a8b65,'gable');
    for(const x of [-5,-3,-1,1,3,5])block(g,x,1.74,.96,.12,2.35,.13,c.wood);
    railings(g,0,1.38,11.5,{y:.53,color:c.wood});
  },
  'taipei-astronomy'(g){return observatory(g,{round:true});},
  jinguashi:mine,
  'banqiao-power'(g){
    archiveHall(g,{w:10,h:3.8,d:4.8,body:0xa8b6ae,band:c.iron});
    for(const x of [-4.4,0,4.4]){
      block(g,x,.67,3.7,2.15,1.28,1.45,0x656d65);
      for(const dx of [-.59,0,.59])cylinder(g,x+dx,1.53,3.7,.10,.55,c.plaster,{sides:8});
      beam(g,[x-1.1,2.22,3.7],[x+1.1,2.22,3.7],.10,c.gold);
    }
  },
  yehliu(g){
    coastalShelves(g,{layers:4,cols:5,color:c.sand});
    cylinder(g,1.05,1.57,.64,.55,2.12,0xb79567,{top:.74,sides:9});
    blob(g,1.0,2.76,.61,1.42,.49,1.08,0xb2a17c,.24);
    for(const [x,z] of [[-4.13,2.0],[4.1,1.73],[-1.8,3.2]]){
      cylinder(g,x,.69,z,.23,.90,c.sand,{top:.70,sides:8});
      blob(g,x,1.13,z,.55,.30,.45,0xa9926a);
    }
  },
  datung(g){
    path(g,0,-1,4.1,13.2,.08,c.stone);
    path(g,0,-1,.15,11,.158,c.plaster);
    rows(g,[[-4,-5.4,0],[-4,-2,1],[-4,1.8,2],[-4,5.0,0],[4.7,-5.3,1],[4.7,-.9,2],[4.7,3.8,1]],1);
    building(g,2.8,-2.5,2.5,3.0,1.59,{body:0x7f8972,cap:c.roof,kind:'flat',windows:0});
    railings(g,-2.0,3.6,3.7,{yaw:Math.PI/2,color:c.wood});
  },
  'daxi-old-street'(g){street(g,{form:'flat',builds:[0xb88d6f,0xd1ba8f,0x9e795e,0xceaf8c,0xaf947a]});for(let i=-2;i<=2;i++)arch(g,i*2.25,1.12,.0,.71,.17,c.plaster,{width:.15});},
  'shimen-reservoir'(g){
    shore(g,{z:-1.3,w:19,d:11});
    block(g,0,1.0,2.9,14.2,1.92,1.95,c.stone);
    for(let i=0;i<5;i++)block(g,-5.2+i*2.62,.72,3.88,1.57,1.40,.23,c.darkStone);
    railings(g,0,3.72,13.4,{y:1.9});
    rows(g,[[-6.1,-3.7,1],[6.9,-4.4,1],[7.8,-.5,0]],.94);
  },
  'hsinchu-glass'(g){
    building(g,0,-1.4,11.2,4.45,2.6,{body:0xe4d2a3,cap:c.redRoof,kind:'hip',windows:6});
    for(let i=0;i<5;i++){
      const x=(i-2)*1.73;
      block(g,x,.21,3,.94,.33,.83,c.darkStone);
      cylinder(g,x,.61,3,.26+.025*i,.46,[0x7aa99a,0x78a7bd,0xd0b980,0xbc8891,0x84a9a1][i],{top:1+((i+1)%3)*.58,sides:15});
    }
  },
  'yingxi-gate'(g){
    block(g,-2.5,1.1,0,4.3,2.2,3.5,c.stone);block(g,2.5,1.1,0,4.3,2.2,3.5,c.stone);
    arch(g,0,1.1,1.85,1.16,1.08,c.stone,{width:.55});
    block(g,0,2.56,0,9.35,.52,3.62,c.lightStone);
    building(g,0,-.05,3.84,2.35,1.25,{body:c.brick,cap:c.redRoof,kind:'hip',base:2.72,windows:3});
    steps(g,-3.64,4.5,7,1.2,.48,.40);
  },
  'hsinchu-park'(g){woodedPonds(g);roof(g,3.65,1.70,-2.1,3.12,2.45,.84,c.roof,'hip');for(const x of [2.5,4.8])for(const z of [-3,-1.2])cylinder(g,x,.91,z,.09,1.81,c.wood);},
  'beipu-old-street'(g){street(g,{z:-3.25,form:'hip',builds:[0xb9a27b,0xaf775d,0xbda080,0x98857a,0xc1906d]});path(g,0,.1,4.5,3.3,.08);},
  'neiwan-railway'(g){railStop(g,{brick:0xb89e75,cap:c.roof,awning:true});rows(g,[[-5.2,-4.3,0],[5.6,-2.2,1]],.88);},
  'sheipa-guanwu'(g){treesAndHill(g,{high:3.7,count:13});path(g,0,3,7.5,1.07,.1,c.sand);railings(g,0,3.53,7.5,{color:c.wood});},
  'miaoli-oil'(g){
    for(let i=0;i<4;i++)block(g,-3.7,.18+i*.36,.3,6.8,.35,5,colors[i]);
    building(g,3.75,-1.8,5.2,3.6,2.38,{body:0xd9d1b0,cap:c.roof,kind:'flat'});
    for(const [x,z] of [[-4.1,-1.4],[-1.1,1.9]]){
      for(const side of [-1,1]){
        beam(g,[x+side*.79,1.3,z-.55],[x+side*.17,6.03,z],.14,c.iron);
        beam(g,[x+side*.79,1.3,z+.55],[x+side*.17,6.03,z],.14,c.iron);
      }
      for(let y=2;y<6;y+=.76)block(g,x,y,z,1.13-(y-2)*.21,.12,.9,c.iron);
    }
  },
  'shengxing-station'(g){treesAndHill(g,{high:2.15,count:8});railStop(g,{brick:c.wood,steam:true,cap:c.redRoof});},
  'longteng-bridge'(g){beamBridge(g,{span:16,height:4.1,piers:6,broken:true});rows(g,[[-6,2.8,1],[5,2.7,0],[7.2,-2,2]],.65);},
  'old-taichung-station'(g){
    for(const x of [-4.4,4.4])building(g,x,-.3,5.6,3.1,2.97,{body:c.brick,cap:c.redRoof,kind:'hip',windows:5,levels:2,door:false});
    building(g,0,.11,3.78,3.72,5.12,{body:c.brick,cap:c.redRoof,kind:'hip',windows:0});
    for(const y of [1.05,2.12,3.31,4.15])block(g,0,y,2.04,3.78,.11,.19,c.plaster);
    clock(g,0,4.35,2.08);arch(g,0,1.35,2.10,.62,.22,c.plaster,{width:.20});
    block(g,0,.66,2.1,1.20,1.3,.15,c.wood);
    steps(g,0,3.51,4,4.2,.41,.105);
  },
  ntmofa(g){
    archiveHall(g,{w:14,h:3.24,d:7.1,body:0xb9aea0,glass:c.darkGlass,band:0xb6b4a3});
    block(g,-3.9,2.78,-5.6,5.2,5.56,2.57,0xb9aea0);
    steps(g,0,5.33,5,8.6,.44,.15);
    for(const [x,z] of [[-4.8,3.0],[5.4,3.25]])tree(g,x,z,.87);
  },
  gaomei(g){
    boardwalk(g,{width:12,turn:-.46});
    for(let i=0;i<4;i++){
      const x=i*3.58-5.37,z=-6.3+i*.32;
      cylinder(g,x,2.6,z,.14,5.2,c.white,{top:.65,sides:8});
      diskTurbine(g,x,5.17,z);
    }
    for(let i=0;i<9;i++)rock(g,i*1.27-5.7,.03,3.36+Math.sin(i)*.65,.43,.105,.26,i);
  },
  'changhua-roundhouse'(g){
    const turntable=new T.Group();
    cylinder(g,0,.21,1.35,2.1,.42,c.stone,{sides:30});
    tracks(turntable,0,0,3.8);turntable.position.set(0,.34,1.35);g.add(turntable);
    for(let i=-3;i<=3;i++){
      const angle=i*.31,x=Math.sin(angle)*6.3,z=1.35-Math.cos(angle)*6.3;
      const bay=new T.Group();building(bay,0,0,2.0,3.55,2.45,{body:c.brick,cap:c.roof,kind:'gable',windows:0});
      tracks(bay,0,2.1,4.5);bay.position.set(x,0,z);bay.rotation.y=-angle;g.add(bay);
    }
    return {name:'轉動車臺',move(steps=1){turntable.rotation.y+=.31*steps;}};
  },
  'sun-moon-lake'(g){
    woodedPonds(g,{round:true});rock(g,.92,.32,.14,1.12,.39,1.33,1);
    roof(g,-4.65,1.42,-2,2.4,2.47,.82,c.roof,'hip');
    for(const x of [-5.4,-3.9])cylinder(g,x,.78,-1.8,.10,1.55,c.wood);
    boat(g,3.61,2.71,.88,c.plaster,.55);
  },
  checheng(g){
    railStop(g,{brick:c.wood,steam:true,awning:true});
    for(let layer=0;layer<3;layer++)for(let j=0;j<4-layer;j++){
      cylinder(g,4+(j-(3-layer)/2)*.37,.27+.29*layer,-5.1,.19,2.7,c.wood).rotation.x=Math.PI/2;
    }
  },
  'yunlin-puppet'(g){
    building(g,0,-1.1,11,4.5,3.55,{body:c.brick,cap:c.redRoof,kind:'hip',windows:6,levels:2});
    portico(g,{width:3.85,z:1.22,body:c.redRoof});
    block(g,0,1.3,3.55,3.15,1.69,.13,0xe4c287);
    roof(g,0,2.23,3.55,3.45,1.05,.51,c.redRoof,'gable');
    for(const x of [-.68,.74]){blob(g,x,1.59,3.64,.17,.19,.13,c.brick);block(g,x,1.17,3.64,.36,.56,.08,c.wood);}
  },
  caoling(g){
    for(let i=0;i<5;i++)rock(g,-2.3+i*1.28,.71+i*.26,-4.15+i*.49,2.1,.86+i*.20,2.4,i);
    for(let i=0;i<12;i++)rock(g,Math.sin(i*.65)*4.2,.17,-1.1+i*.45,.45+(i%3)*.21,.2,.62,i);
    shore(g,{z:3.65,w:15,d:3.50});
  },
  'hinoki-village'(g){hutGroup(g,{brick:c.wood,roofColor:c.roof});rows(g,[[-6.1,-3.1,2],[6.2,2.7,0]],.83);},
  'beimen-station'(g){railStop(g,{brick:0x857357,cap:0x7f5647,steam:true,width:10.1});},
  'chiayi-park'(g){
    woodedPonds(g,{round:true});
    cylinder(g,0,3.62,-1.59,1.32,7.1,0xa16e52,{sides:16});
    cylinder(g,0,6.84,-1.59,2.01,1.1,c.roof,{sides:16});
    cylinder(g,0,7.56,-1.59,1.82,.33,c.plaster,{sides:16});
    beam(g,[0,7.52,-1.59],[.64,11,-1.59],.22,c.gold);
  },
  alishan(g){treesAndHill(g,{high:3.1,count:14});tracks(g,0,2.8,13,{yaw:Math.PI/2,gauge:.70});tram(g,.82,2.8,0xaa5d50,{yaw:Math.PI/2});},
  'npm-southern'(g){
    shore(g,{z:2.85,w:21,d:8.2});
    for(let i=0;i<5;i++){
      const x=(i-2)*2.37,z=-2.22-Math.sin(i*Math.PI/4)*1.22,y=1.25+.18*i;
      block(g,x,y,z,3.41,y*2,4.16,i%2?c.darkGlass:0x666c64,.2*(i-2));
    }
    for(let j=0;j<6;j++)block(g,-3.4+j*1.37,.24,3.5+j*.28,1.45,.24,1.46,c.stone,.17*j);
  },
  'dongshi-fishermans-wharf'(g){dockBuildings(g);roof(g,0,3.07,-3.46,9.0,.9,.75,0x6d939a,'gable');},
  nanying(g){return observatory(g);},
  'anping-fort'(g){
    for(let i=0;i<3;i++)block(g,0,.42+i*.66,-.85,12-i*2.2,.78,7.3-i*1.12,c.brick);
    tower(g,0,-1.46,{height:4.8,w:1.92,pedestal:1.74,body:c.plaster,top:c.redRoof});
    steps(g,-1.45,4.88,8,2.38,.46,.23);
    for(let i=-5;i<=5;i++)block(g,i*.88,1.22,2.34,.43,.38,.52,c.brick);
  },
  sicao(g){
    boardwalk(g,{width:12,turn:.20});
    for(const side of [-1,1])for(let i=0;i<6;i++){
      const x=side*(2.28+Math.sin(i)*.35),z=-5.7+i*1.95;
      tree(g,x,z,.85,{tint:i%2?c.grass:c.moss});
      for(const dx of [-.45,.54])beam(g,[x+dx,.17,z-.22],[x,.99,z],.071,c.wood);
    }
    boat(g,3.75,1.52,.85,c.plaster);
  },
  qiaotou(g){
    building(g,-2.4,-2.61,8.63,4.2,3.54,{body:0x9f715e,cap:c.roof,kind:'gable',windows:5});
    cylinder(g,-5.10,4.01,-3.64,.42,7.97,c.brick,{top:.69,sides:14});
    for(const x of [2.7,4.36,5.9])cylinder(g,x,1.02,-1.49,.68,1.82,c.iron);
    tracks(g,0,2.5,14.7,{yaw:Math.PI/2,gauge:.68});
    tram(g,2.43,2.5,colors[3],{yaw:Math.PI/2,steam:true});
  },
  'takao-consulate'(g){
    for(let i=0;i<3;i++)block(g,0,.26+i*.34,-1.8,12.3-i*1.37,.55,7-i*1.21,c.stone);
    building(g,0,-1.87,8.2,3.2,2.85,{body:c.brick,cap:c.redRoof,kind:'hip',base:1.23,windows:0});
    for(let i=-2;i<=2;i++){
      arch(g,i*1.47,2.69,-.19,.56,.23,c.plaster,{width:.17});
      block(g,i*1.47,2.13,-.12,.83,1.13,.18,c.darkGlass);
    }
    steps(g,0,4.65,7,2.48,.60,.185);
  },
  'national-science-technology'(g){
    archiveHall(g,{w:13,h:4.75,d:6.25,body:0x9dada2,glass:0x648d94,band:c.iron});
    for(const x of [-3.85,3.85])cylinder(g,x,2.92,1.72,1.36,5.54,c.lightStone,{sides:14});
    roof(g,0,5.1,-.57,7.89,5.61,.40,c.roof,'flat');
    for(const x of [-1.33,1.33])cylinder(g,x,1.47,3.01,.27,2.81,c.plaster);
  },
  'chishang-dapo'(g){woodedPonds(g);rows(g,[[-5.2,-5.0,0],[2.8,-5.1,2],[5.3,-4.3,0]],1.02);railings(g,0,4.5,8.5,{color:c.wood});},
  xiaoyeliu(g){
    coastalShelves(g,{layers:5,cols:6});
    for(let i=0;i<7;i++)rock(g,-5.7+i*1.82,.75,1.06+Math.sin(i)*.76,.77,.54,.58,i);
  },
  'national-prehistory'(g){
    archiveHall(g,{w:11.2,h:3.1,d:5.8,body:0xa19286,band:0x6c736b});
    for(let i=0;i<3;i++)block(g,i*2.42-2.42,.14+i*.14,3.32,2.16,.24,2.20,colors[i]);
    for(const x of [-4.37,4.43])tower(g,x,-.83,{height:3.08,w:1.30,body:c.lightStone,pedestal:.34});
  },
  'shitiping-shore'(g){coastalShelves(g,{layers:6,cols:5,color:c.lightStone});for(let i=0;i<4;i++)shore(g,{x:-4.6+i*3.0,z:1.3+i*.31,w:1.65,d:1.13,color:0x79adb5});},
  'taroko-gorge'(g){
    shore(g,{z:.9,w:19,d:4.8,color:0x86a9a8});
    for(const side of [-1,1])for(let i=0;i<4;i++){
      const x=side*(4.15+i*.58),z=-4.08+i*2.47,h=2.5+i*.57;
      rock(g,x,h*.49,z,2.73,h,2.40,i+2);
      beam(g,[x-.57,.44,z+.14],[x+.66,h*1.43,z-.19],.11,c.lightStone);
    }
    beamBridge(g,{span:7.7,height:2.1,piers:3,color:c.darkStone});
  },
  'hualien-railway-culture'(g){
    railStop(g,{brick:0xb2a184,steam:true,width:8});
    building(g,5.9,-2.05,3.42,2.99,3.03,{body:c.brick,cap:c.roof,windows:0});
    arch(g,5.9,1.63,-.48,1.03,.28,c.lightStone);
  },
  tongpan(g){
    shore(g,{z:1.57,w:18.8,d:10.4,color:c.deepWater});
    for(let row=0;row<3;row++)for(let i=0;i<13;i++){
      const x=(i-6)*.81+(row%2)*.29,z=-3.7+row*.81,h=2.4+Math.sin(i*.62)*.52+(2-row)*.80;
      cylinder(g,x,h*.5,z,.54,h,[c.stone,c.darkStone,0x8d8a75][(i+row)%3],{top:1,sides:6});
    }
    path(g,0,-4.45,11.3,2.1,4.42,c.moss);
  },
  'penghu-great-bridge'(g){
    beamBridge(g,{span:15.3,height:1.9,piers:6,color:c.lightStone});
    arch(g,-5.32,2.54,.23,1.21,.67,c.white,{width:.29});
    railings(g,0,.29,15.6,{y:1.99});
    boat(g,1.3,2.51,.84,c.white);
  },
  erkan(g){hutGroup(g,{brick:c.stone,roofColor:0x9d5e4e});for(const x of [-6,6])block(g,x,.71,0,.28,1.40,10.2,c.stone);},
  'yilan-traditional-arts'(g){
    street(g,{w:2.13,z:-2.84,form:'gable',builds:[c.brick,0xcb9d7c,c.redRoof,0xca995f,c.brick]});
    arch(g,0,1.78,1.33,1.15,.52,c.brick);
    for(const x of [-3.4,-1.13,1.12,3.4])flags(g,x,1.8,0,c.redRoof);
  },
  'lanyang-museum'(g){
    shore(g,{z:2.3,w:18,d:9.4,color:0x66999e});
    const wedge=new T.Group();
    const section=new T.Shape();section.moveTo(-7.2,0);section.lineTo(-7.2,1.1);section.lineTo(4.72,5.82);section.lineTo(6.73,.18);section.closePath();
    const geometry=new T.ExtrudeGeometry(section,{depth:5.12,bevelEnabled:false});
    const buildingMesh=new T.Mesh(geometry,new T.MeshStandardMaterial({color:0x9dad9f,roughness:.9}));
    buildingMesh.position.z=-4.18;wedge.add(buildingMesh);g.add(wedge);
    for(const y of [.8,1.59,2.41])beam(g,[-4.8+y*.49,y,1.0],[5.71-y*.28,y,1.0],.14,c.darkGlass);
    for(let i=0;i<8;i++){
      const x=-5.8+i*1.44,height=Math.min(.77+(x+6.2)*.39,2.4);
      block(g,x,height*.52,1.03,.09,height,.075,0x637873);
    }
    jetty(g,-2.35,3.08,1.43,4.12,0xa19077);
    for(const [x,z] of [[-7.5,2],[6.2,-3.7],[6.35,2.65]])rock(g,x,.21,z,.64,.36,.47,2);
  },
  wufengqi(g){waterfall(g,3);},
  'victory-village'(g){
    building(g,0,-1.38,8.23,4.4,2.56,{body:c.plaster,cap:0x63706b,kind:'hip',windows:6});
    building(g,-4.68,-1.63,2.47,3.5,1.98,{body:0xd3c4a3,cap:c.roof,kind:'hip',windows:1});
    roof(g,0,1.87,1.65,4.7,1.6,.38,c.roof,'flat');
    for(const x of [-2.02,2.02])cylinder(g,x,.91,2.20,.11,1.83,c.wood,{sides:8});
    block(g,0,.68,4.5,11.8,.16,.17,c.wood);
    rows(g,[[-5.45,2.97,1],[5.82,1.6,2]],.85);
  },
  'kenting-eluanbi'(g){return lighthouse(g,{height:5.06,white:0xe5e8d8,trim:c.roof});},
  'national-museum-marine-biology'(g){
    shore(g,{z:3.2,w:19,d:8.4});
    archiveHall(g,{w:12,h:3.65,d:5.3,body:0x95aba8,band:0x718a81});
    for(let i=0;i<4;i++)roof(g,i*2.63-4.0,3.82,-.8,3.0,5.7,.58,0xaac2ba,'gable');
    for(const [x,z] of [[-3.6,2.5],[3.8,3.5]]){blob(g,x,.6,z,1.68,.44,.62,0x648d9b,.3);blob(g,x+1.59,.6,z,.71,.18,.36,0x648d9b);}
  },
  shuitou(g){
    building(g,-2.7,-.9,5.7,3.21,3.53,{body:0xe1c9a1,cap:c.redRoof,kind:'hip',windows:5,levels:2});
    tower(g,2.42,-.62,{height:6.09,w:2.01,body:c.lightStone,top:c.roof});
    for(const y of [1.4,3,4.75])block(g,2.42,y,.48,.22,.59,.09,c.darkGlass);
    for(const x of [-4.65,-2.21,-.15])arch(g,x,1.48,.78,.56,.19,c.plaster,{width:.13});
  },
  zhushan(g){
    hutGroup(g,{brick:c.brick});
    shore(g,{x:.15,z:2.35,w:8.3,d:6.64,color:0x699b94});
    roof(g,-4.43,1.59,1.55,2.11,1.84,.62,c.redRoof,'hip');
  },
  'ci-lake'(g){
    woodedPonds(g);
    for(const [x,z] of [[.4,2.17],[2.35,.58],[-2.37,-1.77],[3.91,1.87]]){
      blob(g,x,.28,z,.31,.21,.22,c.white,.25);blob(g,x+.21,.42,z-.13,.13,.16,.16,c.lightStone);
    }
  },
  qinbi(g){shore(g,{z:2.65,w:18,d:8.3});const hillside=new T.Group();hutGroup(hillside,{slope:true,brick:c.darkStone,roofColor:c.redRoof});hillside.rotation.y=Math.PI;hillside.position.z=-.45;g.add(hillside);},
  'nianyu-jetties'(g){coastalShelves(g,{layers:4,cols:5});const village=new T.Group();hutGroup(village,{brick:c.stone});village.scale.setScalar(.69);village.position.z=-3.05;g.add(village);jetty(g,-4.2,1.6,1.23,4.5);},
  'dongyin-lighthouse'(g){return lighthouse(g,{height:6.05,radius:.66,trim:0x7b6c62,rocky:true});}
};

function diskTurbine(g,x,y,z){
  const rotor=new T.Group();rotor.position.set(x,y,z+.09);
  cylinder(rotor,0,0,0,.17,.28,c.white,{sides:7}).rotation.x=Math.PI/2;
  for(let i=0;i<3;i++){
    const blade=block(rotor,0,0,.17,.10,1.35,.09,c.white);
    const angle=(i/3)*Math.PI*2;
    blade.rotation.z=angle;
    blade.position.set(-Math.sin(angle)*.63,Math.cos(angle)*.63,.16);
  }
  g.add(rotor);
}
export function makeLandmark(id) {
  const build=models[id];
  if(typeof build!=='function')throw new Error('Missing landmark model '+id);
  const group=new T.Group();
  group.name=id;
  const action=build(group);
  group.updateMatrixWorld(true);
  const bounds=new T.Box3().setFromObject(group);
  const extent=bounds.getSize(new T.Vector3()), center=bounds.getCenter(new T.Vector3());
  const scale=Math.min(1.35,20/Math.max(extent.x,extent.z),13/extent.y);
  group.scale.setScalar(scale);
  group.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);
  const object=new T.Group();
  object.name=id;
  object.add(group);
  return {object,action,halfWidth:extent.x*scale*.5,halfDepth:extent.z*scale*.5,height:extent.y*scale};
}
