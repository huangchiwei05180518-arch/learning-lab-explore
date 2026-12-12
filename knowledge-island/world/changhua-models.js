import * as T from '../../vendor/three.module.js';
import {
  colors as c,arch,beam,blob,block,building,cylinder,facade,material,plate,roof,tracks,tram,tree
} from './model-kit.js';

const red=0x9c4a3a, tile=0x5f5750, timber=0x4e382d;
const lawn=0x81986b, walk=0xc8b8a1;

function room(g,x,z,w,d,h,{tone=red,door=0,width=1.35,passage=false}={}){
  const y=.16, wall=.18, opening=Math.min(1.96,h-.14);
  block(g,x,.09,z,w,.18,d,0xb8a080);
  for(const side of [-1,1])block(g,x+side*(w-wall)/2,y+h/2,z,wall,h,d,tone);
  function end(side){
    const edge=z+side*(d-wall)/2;
    const left=door-width/2,right=door+width/2;
    const start=-w/2,finish=w/2;
    block(g,x+(start+left)/2,y+h/2,edge,left-start,h,wall,tone);
    block(g,x+(right+finish)/2,y+h/2,edge,finish-right,h,wall,tone);
    block(g,x+door,y+(opening+h)/2,edge,width,h-opening,wall,tone);
  }
  end(1);
  if(passage)end(-1);
  else block(g,x,y+h/2,z-(d-wall)/2,w,h,wall,tone);
}
function seat(g,x,z,length=1.28){
  block(g,x,.61,z,length,.38,.38,0x725747);
  block(g,x,.41,z,length,.25,.31,0x9a7858);
}
function openBuilding(g,x,z,w,d,h,{tone,cap,kind='gable',height=.85,door=0,width=1.35,passage=false}){
  room(g,x,z,w,d,h,{tone,door,width,passage});
  roof(g,x,h+.16,z,w,d,height,cap,kind);
}
function hall(g,z,w,d,{height=2.25,tone=red,cap=tile,trim=c.gold,passage=false}={}){
  height=Math.max(height,2.12);
  room(g,0,z,w,d,height,{tone,passage,width:Math.min(1.62,w*.50)});
  const front=z+d/2;
  for(const x of [-w*.38,w*.38]){
    cylinder(g,x,height/2+.26,front+.18,.105,height,timber,{sides:8});
  }
  const doorway=Math.min(1.62,w*.50);
  for(const side of [-1,1])block(g,side*(doorway/2+.06),1.12,front+.035,.12,1.92,.12,timber);
  block(g,0,2.13,front+.035,doorway+.20,.15,.14,timber);
  if(!passage){
    block(g,0,.49,z-d/2+.46,Math.min(2.05,w*.57),.65,.48,0x795a42);
    block(g,0,.91,z-d/2+.46,Math.min(2.15,w*.62),.13,.54,0xab784a);
  }
  roof(g,0,height+.29,z,w+.42,d+.22,.81,cap,'hip');
  block(g,0,height+1.13,z,w*.67,.12,.16,trim);
  for(const side of [-1,1]){
    const x=side*w*.34,y=height+1.16;
    beam(g,[x,y,z],[x+side*.43,y+.24,z],.11,trim);
  }
}
function gardenBase(g,width,depth,color=lawn){
  block(g,0,.08,0,width,.16,depth,color);
}

const models={
  'changhua-roundhouse'(g){
    const apron=new T.Group();g.add(apron);
    cylinder(apron,0,.16,0,2.45,.32,0x888e86,{sides:36});
    cylinder(apron,0,.32,0,2.17,.11,0x4e5e57,{sides:36});
    tracks(apron,0,0,4.29,{gauge:.68});
    for(let i=0;i<12;i++){
      const bay=new T.Group();
      if(i===5)openBuilding(bay,0,-8.6,1.47,3.45,2.20,{tone:0xcfb590,cap:0x54706f,height:.61,width:1.12});
      else{
        building(bay,0,-8.6,1.47,3.45,2.20,{body:0xcfb590,cap:0x54706f,height:.61,windows:0,door:false});
        block(bay,0,1.09,-6.86,1.04,1.80,.12,c.darkGlass);
      }
      tracks(bay,0,-4.6,4.37,{gauge:.53});
      bay.rotation.y=(i-5.5)*.188;g.add(bay);
    }
    tracks(g,0,4.56,4.77,{gauge:.68});
  },
  'xingxian-academy'(g){
    gardenBase(g,10.6,12.3,walk);
    hall(g,-3.55,7.85,3.8,{tone:0xb55b40,cap:0x77635d,trim:0xbd8551});
    for(const x of [-4.18,4.18]){
      building(g,x,-.92,1.45,4.2,1.61,{body:0xa75340,cap:tile,windows:0,base:.15});
      tree(g,x,3.65,.57,{height:.16});
    }
    hall(g,2.9,4.0,1.18,{height:2.12,tone:0xe9d0a1,cap:0x935945,passage:true});
    block(g,0,2.28,3.55,1.32,.20,.08,0x463d36);
  },
  'daodong-academy'(g){
    gardenBase(g,13.4,11.9,0xb8ab8f);
    hall(g,-3.22,9.9,3.4,{tone:0xbb6c4b,cap:0x75645a,trim:0xc09159});
    for(const x of [-5.08,5.08]){
      block(g,x,.92,-.25,1.75,1.51,4.0,0xd0a577);
      roof(g,x,1.71,-.25,1.76,4.0,.55,tile);
    }
    hall(g,3.0,8.0,2.1,{height:2.12,tone:0xca8b65,cap:0x9c5240,passage:true});
    block(g,0,.22,4.82,3.0,.16,1.35,c.lightStone);
  },
  'geli-barracks'(g){
    gardenBase(g,10.5,15.4,0x8f9a74);
    block(g,0,.176,0,2.38,.035,15,walk);
    for(const side of [-1,1]){
      const quarters=new T.Group();
      quarters.position.x=side*3.03;quarters.rotation.y=-side*Math.PI/2;g.add(quarters);
      openBuilding(quarters,0,0,12.5,2.67,2.16,{tone:0xa85747,cap:0x73534b,kind:'hip'});
      for(const x of [-4.1,4.1]){
        block(quarters,x,.72,1.36,.91,1.12,.07,0x5d4a40);
        arch(quarters,x,1.15,1.42,.45,.15,0xbd7960,{width:.12});
      }
      arch(quarters,0,1.69,1.42,.69,.15,0xbd7960,{width:.12});
      for(const x of [-3.0,2.7])seat(quarters,x,-.43,1.45);
    }
    for(const z of [-5.7,5.4])tree(g,-4.9,z,.54,{height:.16});
  },
  'white-dolphin-house'(g){
    gardenBase(g,13.6,9.5,0x91a667);
    block(g,0,.10,-5.37,13.6,.14,1.35,0x649ba5);
    const shellColor=material(0xf0f4e8);
    const traceTop=(shape,lift=0)=>{
      shape.lineTo(5.7,.54+lift);
      shape.bezierCurveTo(3.9,.42+lift,1.4,1.74+lift,-.8,3.04+lift);
      shape.bezierCurveTo(-2.92,4.17+lift,-4.38,2.93+lift,-5.88,1.44+lift);
    };
    const roofline=new T.Shape();
    roofline.moveTo(6,.21);traceTop(roofline);
    roofline.lineTo(-5.88,1.61);
    roofline.bezierCurveTo(-4.38,3.10,-2.92,4.34,-.8,3.21);
    roofline.bezierCurveTo(1.4,1.91,3.9,.59,5.7,.71);
    roofline.lineTo(6,.38);roofline.closePath();
    const shellRoof=new T.Mesh(new T.ExtrudeGeometry(roofline,{depth:4.8,bevelEnabled:false}),shellColor);
    shellRoof.position.z=-2.98;shellRoof.userData.visitScenery=true;g.add(shellRoof);
    const rear=new T.Shape();
    rear.moveTo(-5.88,.16);rear.lineTo(6,.16);traceTop(rear);rear.closePath();
    const rearWall=new T.Mesh(new T.ExtrudeGeometry(rear,{depth:.16,bevelEnabled:false}),shellColor);
    rearWall.position.z=-2.98;g.add(rearWall);
    block(g,-4.68,1.06,1.75,2.46,1.80,.15,0x476e76);
    block(g,-.07,1.16,1.75,3.46,2.0,.15,0x476e76);
    block(g,-2.66,2.37,1.75,1.58,.27,.16,0xf0f4e8);
    for(const x of [-5.65,-3.48,-1.85,-.74,.39,1.54])block(g,x,1.14,1.84,.07,1.94,.12,0xe3ebde);
    for(const x of [-5.71,1.55])block(g,x,1.02,-.72,.17,1.72,4.80,0xe4e9dd);
    block(g,-3.25,.13,-.64,4.87,.25,4.55,0xcbbfa8);
    seat(g,-4.45,-1.10,1.55);
    block(g,-.80,1.02,-1.59,.62,1.59,.19,0x779a9a);
    beam(g,[-.6,2.97,-1.83],[5.89,.52,-1.83],.17,0x889d67);
    block(g,-.55,.21,3.02,10,.09,1.66,0xd0cbbc);
  },
  'fuxing-granary'(g){
    gardenBase(g,13.7,10.3,0xb2ac8e);
    for(const x of [-3.15,3.15]){
      openBuilding(g,x,-1.45,5.65,5.3,2.40,{tone:0xb58058,cap:0x735349,height:1.43});
      const front=1.24;
      for(const u of [-1.71,1.50])block(g,x+u,.54,-2.62,.69,.88,.72,0x9c7658);
      for(const u of [-1.74,1.74])block(g,x+u,1.32,front,.30,.88,.10,0x785646);
      block(g,x,2.31,front,4.63,.18,.13,0xc3a77a);
    }
    roof(g,0,1.94,2.1,10.6,1.75,.44,0x886356);
    for(let x=-4.8;x<5;x+=2.4)block(g,x,1.04,3.02,.15,1.87,.15,timber);
  },
  'yiyuan-house'(g){
    gardenBase(g,14.7,12.75,walk);
    hall(g,-3.45,7.4,4.31,{tone:0xaa664e,cap:0x5e5551,trim:0x9f6f50});
    for(const x of [-6.05,-4.35,4.35,6.05]){
      building(g,x,.03,1.39,7.73,1.40,{body:0xb78664,cap:tile,windows:1});
    }
    block(g,0,.18,3.78,6.83,.09,3.85,0xb58269);
    for(const x of [-1.9,1.9]){
      block(g,x,.42,5.1,.46,.49,.43,c.stone);
      cylinder(g,x,1.37,5.1,.046,1.70,timber,{sides:8});
    }
  },
  'xihu-sugar-factory'(g){
    gardenBase(g,15,11.1,0x9c9c74);
    openBuilding(g,-2.76,-2.03,7.1,4.1,2.76,{tone:0xb98561,cap:0x8b5747,height:1.05});
    facade(g,-2.76,1.48,.07,6.48,5,{skip:2,frame:0xd3a881});
    block(g,-4.32,.64,-2.20,1.10,.96,1.23,0x707c72);
    cylinder(g,-4.32,1.31,-2.20,.45,.36,0x776a4f);
    seat(g,-1.02,-2.65,1.64);
    cylinder(g,-4.45,3.36,-4.18,.47,6.55,0x895c4d,{top:.69,sides:10});
    cylinder(g,-4.45,6.64,-4.18,.37,.18,0x544841,{sides:10});
    tracks(g,2.35,2.65,9.1,{yaw:Math.PI/2,gauge:.70});
    tram(g,-.05,2.65,0x374340,{steam:true,yaw:-Math.PI/2,length:2.87});
    tram(g,3.03,2.65,0xa86544,{yaw:Math.PI/2,length:2.77});
  },
  'tianwei-garden'(g){
    gardenBase(g,14.55,10.5,0x8c9e68);
    plate(g,[[-1.14,-5.25],[1.28,-5.25],[1.53,-1.3],[2.72,1.2],[3.48,5.25],[.9,5.25],[.36,2.0],[-.92,-.95]],.172,walk);
    const colors=[0xe0a94c,0xb75864,0xddce81,0x8f6db0];
    for(const side of [-1,1]){
      for(let i=0;i<4;i++){
        const x=side*(3.45+i*.39)-.35,z=i*1.91-2.32;
        block(g,x,.25,z,2.81,.15,.76,0x667f55);
        for(let j=0;j<6;j++)blob(g,x-1.08+j*.43,.43,z,.23,.22,.30,colors[(i+j)%colors.length]);
      }
    }
    for(const x of [-.55,2.54])block(g,x,1.16,4.29,.17,1.99,.17,timber);
    arch(g,1.0,2.03,4.29,1.56,.23,0x61825a,{width:.17});
    tree(g,-5.6,-3.66,.72,{height:.16});tree(g,5.8,-3.76,.65,{height:.16});
  },
  'ershui-station'(g){
    gardenBase(g,15,9.1,0xb6b29b);
    tracks(g,0,-3.62,14.8,{yaw:Math.PI/2});
    block(g,0,.26,-2.51,14.8,.34,1.11,c.lightStone);
    roof(g,0,1.99,-2.52,11.8,.92,.38,0x68806f,'flat');
    for(const x of [-4.8,-1.7,1.7,4.8])block(g,x,1.08,-2.52,.13,1.81,.13,c.iron);
    openBuilding(g,0,.1,9.1,3.22,2.30,{tone:0xe3dbb9,cap:0x719389,kind:'flat',door:1,width:1.72,passage:true});
    facade(g,0,1.43,1.74,8.44,6,{skip:3,frame:0xd1cfb2});
    seat(g,-2.72,-.56,2.05);seat(g,3.26,-.56,1.52);
    block(g,-2.95,1.80,-1.31,1.12,.46,.11,0x39766e);
    block(g,.99,2.43,1.76,2.73,.46,.15,0x718c78);
    roof(g,1.0,1.97,2.33,4.34,1.45,.33,0x7e9983,'flat');
  },
  'fangyuan-lighthouse'(g){
    gardenBase(g,10.2,8.6,0xc3bba7);
    cylinder(g,0,3.56,0,1.01,6.7,0xf1efe4,{top:.61/1.01,sides:8});
    const stripes=[];
    for(let i=1;i<8;i+=2){
      const a=i*Math.PI/4,b=(i+1)*Math.PI/4;
      const vertex=(angle,radius,y)=>[Math.sin(angle)*radius,y,Math.cos(angle)*radius];
      const left=vertex(a,1.013,.21),right=vertex(b,1.013,.21);
      const highLeft=vertex(a,.613,6.91),highRight=vertex(b,.613,6.91);
      stripes.push(...left,...right,...highRight,...left,...highRight,...highLeft);
    }
    const stripeGeometry=new T.BufferGeometry();
    stripeGeometry.setAttribute('position',new T.Float32BufferAttribute(stripes,3));
    stripeGeometry.computeVertexNormals();
    g.add(new T.Mesh(stripeGeometry,material(0x33413e)));
    cylinder(g,0,6.91,0,.88,.23,0x414d4b,{sides:8});
    cylinder(g,0,7.31,0,.61,.69,0x577a80,{sides:8});
    cylinder(g,0,7.80,0,.83,.40,0x343b3a,{top:.32,sides:8});
    building(g,-2.92,-1.69,3.15,2.50,1.26,{body:0xe3dfcc,cap:0x676d62,kind:'flat',windows:2});
    for(const x of [-4.87,4.87])block(g,x,.43,0,.16,.54,8.23,0xe4dfcd);
    for(const x of [-3.05,3.05])block(g,x,.43,4.05,3.67,.54,.16,0xe4dfcd);
  }
};

export function makeChanghuaLandmark(id){
  const model=new T.Group();model.name=id;
  models[id](model);
  return model;
}
