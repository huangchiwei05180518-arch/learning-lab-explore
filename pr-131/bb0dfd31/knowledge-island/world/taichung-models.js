import * as T from '../../vendor/three.module.js';
import {makeLandmark} from './landmark-models.js?v=landmark-catalog-2';
import {beam,blob,block,building,colors as c,cylinder,material,roof,shore,steps,tree} from './model-kit.js';

function yard(g,w,d,color=0xc5bd9e){block(g,0,-.12,0,w,.24,d,color);}
function paving(g,z,w,d){block(g,0,.025,z,w,.05,d,0xc9b9a0);}
function colonnade(g,z,w,count,r=.15,h=2){
  for(let i=0;i<count;i++){
    const x=w*(i/(count-1)-.5);
    cylinder(g,x,h/2,z,r,h,0xa24030,{sides:10});
    cylinder(g,x,.14,z,r*1.55,.28,c.lightStone,{sides:8});
  }
}
function tileRoof(g,z,w,d,y,rise=1){
  roof(g,0,y,z,w,d,rise,c.redRoof,'hip');
  beam(g,[-w*.39,y+rise,z],[w*.39,y+rise,z],.17,0xca8b46);
  for(const side of [-1,1]){
    beam(g,[side*w*.36,y+rise,z],[side*w*.48,y+rise+.3,z],.14,0xca8b46);
    beam(g,[side*w*.4,y+.18,z+d*.49],[side*w*.51,y+.43,z+d*.53],.14,c.redRoof);
  }
}
const models={
  'imperial-sugar-office'(g){
    yard(g,21,17,0x8b9b75);
    shore(g,{x:3.5,z:-5.1,w:12,d:7.6,color:0x4d8290});
    building(g,0,.35,12.5,3.8,2.48,{body:0xb3b99a,cap:0x595e55,kind:'hip',height:1,windows:9,levels:1});
    block(g,0,1.83,2.55,2.5,.93,.52,0xd5c4a1);
    steps(g,0,3.21,4,4.1,.23,.10);
    for(const [x,z] of [[-8,-5],[-7,-1],[8,-6],[8,4]])tree(g,x,z,.65);
  },
  'national-library-public-information'(g){
    yard(g,17,13,0xa4af8a);paving(g,5.1,13.4,3.3);
    block(g,0,2.29,0,13.6,4.58,7,0xe8e7d7);
    block(g,0,2.25,3.53,12.7,3.48,.12,0x44747a);
    for(let i=0;i<10;i++){
      const x=i*1.33-5.98;
      block(g,x,2.42,3.67,.12,3.96,.1,0xc9d9ca);
      block(g,x,4.42+Math.sin(i*.48)*.42,3.8,1.45,.59,1.25,0xf1eddf);
    }
    for(const y of [.95,1.96,3.08])block(g,0,y,3.71,13.2,.19,.13,0xd0d9ce);
    block(g,0,.92,3.94,3.64,1.6,.26,c.darkGlass);steps(g,0,4.84,3,5,.24,.07);
  },
  'national-taichung-theater'(g){
    yard(g,16.5,14,0xb8c1a0);
    block(g,0,3.32,-1.9,12.5,6.64,6.9,0xeeeade);
    block(g,0,2.42,2.2,11.7,4.82,.07,0x66817e);
    const wall=new T.Shape();
    wall.moveTo(-6.3,0);wall.lineTo(6.3,0);wall.lineTo(6.3,6.45);wall.lineTo(-6.3,6.45);wall.closePath();
    for(const [x,w,h] of [[-3.78,1.62,4.54],[-.06,1.79,5.66],[3.73,1.59,4.25]]){
      const cut=new T.Path();
      cut.moveTo(x-w*.69,.34);
      cut.bezierCurveTo(x-w*1.29,h*.41,x+w*.15,h*.55,x-w*.73,h*.78);
      cut.bezierCurveTo(x-w*1.04,h*1.17,x+w*1.14,h*1.08,x+w,h*.74);
      cut.bezierCurveTo(x+w,h*.51,x+w*.48,h*.48,x+w*.83,h*.2);
      cut.bezierCurveTo(x+w*.94,.27,x+w*.39,.34,x-w*.69,.34);cut.closePath();
      wall.holes.push(cut);
    }
    const shape=new T.Mesh(new T.ExtrudeGeometry(wall,{depth:.43,bevelEnabled:false,curveSegments:8}),material(0xeeeade));
    shape.position.z=2.24;g.add(shape);
    block(g,0,.65,2.83,3.1,1.29,.10,0x395557);
    shore(g,{x:-3.7,z:5.5,w:5.4,d:1.6,color:0x7ba5aa});
  },
  'dakeng-trail-4'(g){
    yard(g,16,19,0x77916d);
    blob(g,0,0,-1.5,7.2,4.1,8.4,0x6c8165);
    for(const [x,z,s] of [[-3.2,4,.72],[3.3,3.5,.68],[-3.4,-1,.77],[2,-3.3,.67],[-2.5,-4,.72]])tree(g,x,z,s,{height:3-Math.abs(z)*.20,conifer:true});
    for(let i=0;i<15;i++){
      const z=7-i*.8,y=.05+i*.29,x=Math.sin(i*.28)*1.23;
      block(g,x,y,z,2,.19,.48,0x86654b);
      for(const d of [-1,1]){
        cylinder(g,x+d*.94,y+.34,z,.055,.74,0x694e3a,{sides:6});
        if(i<14)beam(g,[x+d*.94,y+.64,z],[Math.sin((i+1)*.28)*1.23+d*.94,y+.93,z-.8],.06,0xb2a185);
      }
    }
  },
  'wuqi-cultural-branch'(g){
    yard(g,16,13,0xa9ac84);paving(g,3.6,12,5);
    building(g,-2.5,-.6,9.3,5.1,2.42,{body:0xa67f60,cap:0x514e4a,kind:'hip',height:1.19,windows:7});
    building(g,4.7,-.2,3.6,5,2.02,{body:0x957457,cap:0x5d5550,kind:'gable',height:.83,windows:3});
    for(const x of [-6.5,-4.2,-1.9,.4])block(g,x,1.08,2.03,.11,1.84,.13,0x735139);
    steps(g,-2.5,2.66,3,4.05,.25,.13);tree(g,5.7,3.9,.63);
  },
  'earthquake-museum-921'(g){
    yard(g,20,15,0x99a483);
    block(g,0,.03,1.65,13,.06,7.8,0x9b7761);
    for(const x of [-5.35,5.35])block(g,x,.07,1.52,.075,.04,7.05,0xe5d4a8);
    building(g,-2.1,-4.45,13.3,3.12,3.25,{body:0xddd1b6,cap:0x999386,kind:'flat',windows:8,levels:2,door:false});
    block(g,4.85,1.04,-4.17,3,1.94,3.6,0x9e8b73,-.19);
    beam(g,[-6,.09,4.02],[-2.4,.26,2.2],.13,0xc7a783);
    beam(g,[-2.4,.26,2.2],[2.1,.44,3.6],.13,0xc7a783);
    beam(g,[2.1,.44,3.6],[6.4,.31,2.18],.13,0xc7a783);
  },
  'dongshi-hakka-cultural-park'(g){
    yard(g,19,13,0xb1b48a);
    building(g,-1.55,-2.45,10.3,4.5,2.27,{body:0xcbb097,cap:0x785b46,kind:'hip',height:1,windows:7});
    block(g,-.9,.24,1.02,15.7,.46,2.05,0xc3b89c);
    for(const z of [2.58,3.64])block(g,0,.109,z,17,.09,.11,c.rail);
    for(let x=-7;x<7.6;x+=.6)block(g,x,.06,3.11,.19,.12,1.45,c.wood);
    block(g,.3,.81,3.11,4.3,1.1,1.21,0x343d3b);
    const boiler=cylinder(g,-.3,1.34,3.11,.49,2.78,0x354b44,{sides:12});boiler.rotation.z=Math.PI/2;
    cylinder(g,-1.23,1.87,3.11,.14,.93,0x303534,{sides:8});
    block(g,1.75,1.59,3.11,1.15,1.6,1.29,0x465346);
    for(const x of [-1.1,0,1.14])for(const side of [-1,1]){
      const wheel=cylinder(g,x,.47,3.11+side*.6,.28,.14,0x583f37,{sides:12});wheel.rotation.x=Math.PI/2;
    }
  },
  'lishan-guest-house'(g){
    yard(g,18,14,0x9ba883);
    for(const [x,z,s] of [[-6,-4,.9],[5.7,-4.5,.8],[-6,1,.7],[6,2,.74]])tree(g,x,z,s,{conifer:true});
    block(g,0,.36,0,12,.72,6.5,0xc2ae8d);
    building(g,0,0,11,5.7,3.16,{body:0xdcbb85,cap:0x9b4e38,kind:'hip',height:1.36,windows:7,levels:2,base:.72});
    tileRoof(g,0,11.8,6.1,3.85,1.15);
    colonnade(g,2.9,8.8,6,.115,2.46);
    steps(g,0,4.43,5,6.8,.26,.14);
  }
};

export function makeTaichungLandmark(id){
  const build=models[id];
  if(!build)return makeLandmark(id).object;
  const group=new T.Group();
  build(group);
  return group;
}
