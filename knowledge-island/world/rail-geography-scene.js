import * as T from '../../vendor/three.module.js';
import {countyShapes} from './world-scenes.js';
import {block,cylinder,tree} from './model-kit.js';
import {makeLandmark} from './landmark-models.js';
import {geoLandmarks,railSegments,railStations} from './central-rail-geodata.js?v=landmark-catalog-2';
import {mapPoint,mapScale,origin,walks} from './rail-geography-route.js';

const tones={grass:0xa7b388,stone:0xe9dabe,path:0x398276,asphalt:0x515f60,roof:0x375453,glass:0x6f9e99,shade:0xc9ceba,white:0xf7ead7,rail:0x665d50};

export function daylight(background){
  const scene=new T.Scene();
  scene.background=new T.Color(background);
  scene.add(new T.HemisphereLight(0xfff4df,0xc7d4c3,2.05));
  const sun=new T.DirectionalLight(0xffebd0,2.65);
  sun.position.set(-14,24,15);scene.add(sun);
  return scene;
}

export function ribbon(scene,points,y,width,color,height){
  for(let index=1;index<points.length;index+=1){
    const [x,z]=points[index-1],[b,d]=points[index];
    const dx=b-x,dz=d-z,length=Math.hypot(dx,dz);
    if(length>0)block(scene,(x+b)/2,y,(z+d)/2,width,height,length+width*.4,color,Math.atan2(dx,dz));
  }
}

export function trainModel(scale=1){
  const train=new T.Group();
  for(const [i,z] of [-3.45,0,3.45].entries()){
    block(train,0,.74,z,1.31,1.22,3.28,0xdcdac9);
    block(train,0,.45,z,1.35,.16,3.31,0x16685f);
    block(train,0,1.42,z,1.24,.16,3.13,0x7c8987);
    for(const side of [-1,1]){
      for(const windowZ of [-.94,0,.94])block(train,side*.664,1.03,z+windowZ,.045,.40,.63,0x344e56);
      for(const wheelZ of [-.91,.91])block(train,side*.47,.17,z+wheelZ,.21,.26,.48,0x3b4446);
    }
    if(i===0||i===2){const dir=i===0?-1:1;
      block(train,0,.94,z+dir*1.65,1.19,.55,.08,0x31515a);
      for(const x of [-.34,.34])block(train,x,.50,z+dir*1.7,.14,.12,.03,0xffebac);
    }
  }
  train.scale.setScalar(scale);
  return train;
}

export function makeGeography(counties){
  const scene=daylight(0xaacacc);
  block(scene,0,-.29,0,1500,.53,1500,0x77a6ac);
  for(const [code,color] of Object.entries({F:0xa6b7a0,K:0xa8b9a2,B:0x90ae8a,N:0xc9bd8d,M:0xaeb892,P:0xbfc1a4,H:0xa6b7a0,V:0x9dad96,U:0xa7b99e,Q:0xbfc1a4})){
    const shape=countyShapes(counties[code],mapScale,origin);
    const mesh=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.75,bevelEnabled:false}),new T.MeshStandardMaterial({color,roughness:.92}));
    mesh.rotation.x=-Math.PI/2;
    scene.add(mesh);
  }
  for(const segment of railSegments){
    const line=segment.map(mapPoint);
    ribbon(scene,line,.79,.91,0x544c36,.11);
    ribbon(scene,line,.86,.51,0xf2bd58,.08);
  }
  for(const {id,point} of railStations){
    const [x,z]=mapPoint(point);
    const radius=id==='3300'||id==='3360'?.88:.57;
    cylinder(scene,x,.96,z,radius,.19,0x604b36,{sides:12});
    cylinder(scene,x,1.09,z,radius*.65,.10,0xffe4a3,{sides:12});
  }
  for(const {county,point} of geoLandmarks){
    const [x,z]=mapPoint(point);
    cylinder(scene,x,.99,z,.89,.26,0xf3edce,{sides:12});
    cylinder(scene,x,1.21,z,.68,.21,county==='B'?0x176655:0x8a5b3c,{sides:12});
  }
  const train=trainModel(.5);
  cylinder(train,0,-.08,0,2.5,.19,0x24594e,{sides:16});
  train.visible=false;
  scene.add(train);
  return {scene,train};
}

function rails(scene,x,z,length){
  block(scene,x,.017,z,2.4,.06,length,0xb1a087);
  for(let offset=-length/2+.5;offset<length/2;offset+=.88)block(scene,x,.065,z+offset,2.04,.09,.16,0x8c7258);
  for(const side of [-1,1])block(scene,x+side*.64,.151,z,.115,.115,length,0x535b5b);
}

export function modernStation(scene,x,z,large){
  const {stone,roof,glass,shade,white}=tones;
  const width=large?14:11;
  block(scene,x,.11,z,width+3,.22,9,stone);
  block(scene,x-.29,large?4.0:3.2,z,width+.3,.29,8.6,roof);
  block(scene,x,large?3.7:2.96,z,width+.8,.27,9.1,shade);
  for(const side of [-1,1]){
    block(scene,x+side*(width/2-1.38),1.45,z,2.76,2.9,6.5,white);
    for(let i=0;i<4;i++)block(scene,x+side*(width/2-1.38),1.75,z-2.35+i*1.51,2.8,.89,.97,glass);
    block(scene,x+side*(width/2-.24),1.67,z+3.74,.21,3.33,.21,roof);
  }
  block(scene,x,2.75,z+4.1,width*.53,.49,.20,0x1d604f);
  for(const side of [-1,1]){
    block(scene,x+side*2.14,.104,z,.13,.03,8,0xc59653);
    block(scene,x+side*2.33,1.04,z+1.7,.19,2.05,.23,roof);
  }
}

export function makeWalkingArea(area){
  const scene=daylight(0xcadbd2);
  scene.fog=new T.FogExp2(0xd3ded4,.014);
  block(scene,0,-.25,0,130,.5,123,tones.grass);
  block(scene,0,.022,16,57,.044,9,tones.asphalt);
  for(const x of [-22,-17,-12,-7,-2,3,8,13,18,23])block(scene,x,.049,16,2.8,.01,.085,tones.white);
  for(const [x,z,size] of [[-18,8,1.15],[-21,-8,1.2],[21,11,1.3],[19,-15,1.05],[-13,-17,1.15],[9,18,1.1]])tree(scene,x,z,size,{tint:0x779674});
  for(const x of [-26,-19,21,27]){
    block(scene,x,1.7,-30,5.1,3.4,6.1,x%2?0xac9385:0xc5b4a3);
    block(scene,x,3.53,-30,5.4,.36,6.3,tones.roof);
  }
  let roundhouse;
  if(area==='taichung'){
    block(scene,1,.034,1,33,.068,26,tones.stone);
    const old=makeLandmark('old-taichung-station');
    old.object.position.set(-8,.11,-8);scene.add(old.object);
    modernStation(scene,15,-13,true);
    block(scene,18.5,.11,-11.5,10.2,.23,27,tones.stone);
    rails(scene,22.7,-13.6,34);
    const train=trainModel(.72);train.position.set(22.7,.12,-10.2);scene.add(train);
  }else{
    block(scene,-2,.035,14,13,.07,17,tones.stone);
    modernStation(scene,-3,21,false);
    rails(scene,-12,-1,55);
    const train=trainModel(.72);train.position.set(-12,.12,15);scene.add(train);
    for(const x of [-9,-7,-1,8,13]){
      block(scene,x,.44,1.7,1.65,.88,.65,0xb2a58e);
      tree(scene,x,1.7,.5,{height:.78,tint:0x78916c});
    }
    roundhouse=makeLandmark('changhua-roundhouse');
    roundhouse.object.position.set(4,.11,-28);scene.add(roundhouse.object);
    block(scene,4,.046,-24,24,.09,20,0xa7a897);
  }
  ribbon(scene,walks[area],.076,2.45,tones.stone,.03);
  ribbon(scene,walks[area],.099,.13,tones.path,.02);
  return {scene,roundhouse};
}
