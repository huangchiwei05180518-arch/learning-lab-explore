import * as T from '../../vendor/three.module.js';
import {studio} from '../architecture/studio.js';
import {unit,course as p} from './drive-motion.js';

const teal=0x0b776b,mint=0x66ffd0,amber=0xffb233,cream=0xfff7df,ink=0x172a34;
function shapes(parent,draw){
  const group=new T.Group(),meshes=[],s=studio(meshes);
  parent.add(group);draw(s);s.finish();
  for(const m of meshes)group.add(m);
  return group;
}

// Paint is local to practice, including the narrow guide across the sill.
// Posts stand beyond the end of the run, never across the public walkway.
function paint({box,tube,sign},seat){
  const strip=(c,x,z,w,d,y=.099)=>box(c,x,y,z,w,.008,d);
  // Cover the old route chalk during the exercise so an arrow cannot
  // pass for a third tyre path. Both sidewalks stay visible.
  const center=(p.east+p.west)/2,run=p.east-p.west+2*(p.length+p.post+.23);
  strip(0x414e53,center,p.lane,run,3.50,.089);
  const span=unit.door[1]-unit.door[0];
  strip(teal,unit.x,p.line,span,p.zone*2,.128);
  for(const d of [-1,1]){
    strip(mint,unit.x,p.line+d*p.zone,span,.07,.134);
    for(let i=0;i<3;i++)strip(cream,unit.x+d*(.25+.38*i),p.line,.18,.068,.135);
    const x=d>0?p.east:p.west,z=p.lane;
    for(const a of [-1,1]){
      strip(teal,x,z+a*p.width,p.length*2,.228);
      strip(mint,x,z+a*p.width,p.length*2,.088,.108);
      strip(teal,x+a*p.length,z,.228,p.width*2);
      strip(mint,x+a*p.length,z,.088,p.width*2,.108);
      if(d<0)for(let i=0;i<2;i++){
        const u=x-d*(p.length+.64+i*.892);
        box(cream,u,.107,z+a*.275,.617,.009,.107,0,d*a*.682);
      }
      const u=x+d*(p.length+.64),v=z+a*1.12;
      box(ink,u,.12,v,.33,.108,.34);
      tube(amber,[u,.148,v],[u,.85,v],.154,.044,9);
      tube(cream,[u,.425,v],[u,.536,v],.118,.106,9);
    }
    // A high contrast marker, readable through the narrow windscreen.
    const u=x+d*(p.length+p.post),v=z-d*seat;
    box(ink,u,.844,v,.083,1.575,.092);
    box(ink,u,1.598,v,.093,.502,1.159);
    sign('停車區',u-d*.052,1.598,v,1.102,.46,-d*Math.PI/2,'#07594e','#d8ffee');
    box(mint,u,1.866,v,.109,.045,1.14);
  }
}

// The steering rim, windscreen and seat remain part of the original truck.
// Reuse the mounting point to turn the spokes and the stripe with the lock.
function cabin(mount){
  shapes(mount,({box,tube})=>{
    // Rubber trim and a ribbed shade above the open sightline.
    box(ink,0,1.775,2.114,1.692,.052,.066);
    box(0x334554,.368,1.837,1.964,.886,.132,.023,.19);
    box(0x1a2b35,.368,1.779,1.949,.86,.012,.022,.19);
    for(const x of [.024,.703]){
      box(0x131f26,x,1.888,1.94,.099,.052,.064);
      box(0xbbc8c7,x,1.884,1.904,.048,.012,.011);
    }
    for(let i=0;i<10;i++)box(ink,.164+.023*i,1.835,1.947,.008,.057,.007,.19);
    box(0xa1acac,.56,1.839,1.947,.166,.041,.008,.19);
    box(amber,.626,1.839,1.941,.02,.039,.005,.19);
    for(const d of [-1,1]){
      tube(0x1b2d33,[.102*d,1.237,2.177],[.447*d,1.29,2.13],.011,.014,6);
      box(ink,.422*d,1.292,2.135,.73,.015,.022,0,0,-d*.041);
    }
  });
  const wheel=shapes(mount,({box,oval,tube})=>{
    oval(ink,0,0,0,.063,.051,.039);
    for(const a of [-1,1]){
      tube(ink,[.036*a,0,0],[.166*a,.031,0],.021,.013,8);
      tube(0x89949c,[.05*a,.002,-.019],[.13*a,.021,-.014],.009,.006,6);
    }
    box(ink,0,-.108,0,.039,.118,.026);
    box(amber,0,.17,0,.022,.049,.049);
    box(cream,0,0,-.04,.023,.021,.007);
  });
  const pivot=new T.Group();
  mount.add(pivot);pivot.position.set(.365,1.319,1.783);
  pivot.rotation.x=.45;pivot.add(wheel);
  const consolePanel=shapes(mount,({box,ring})=>{
    box(ink,0,0,0,.732,.154,.094);
    box(0x445460,0,.08,0,.758,.014,.104);
    for(const a of [-1,1]){
      ring(0x94bcbe,a*.263,0,-.05,.055,.0036);
      for(let i=0;i<9;i++){
        const b=-1.96+i*.49;
        box(i>6?amber:cream,a*.263+.045*Math.sin(b),.045*Math.cos(b),-.052,.004,.01,.003,0,0,-b);
      }
    }
    box(0x0b3946,0,0,-.05,.343,.114,.009);
    for(let i=0;i<8;i++)box(i<5?mint:amber,.122-i*.034,0,-.057,.022,.044,.004);
  });
  consolePanel.position.set(.365,1.273,1.927);
  consolePanel.rotation.x=.28;
  const pointer=shapes(consolePanel,({box})=>box(amber,0,.021,0,.006,.044,.004));
  pointer.position.set(-.263,0,-.056);
  return {wheel,pointer};
}

// Two dynamic ribbons mark the actual inside tyre paths. Untravelled
// segments collapse to the current axle, including in the CPU renderer.
function ribbon(parent,color){
  const n=32,g=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(6*(n+1)),3),idx=[];
  for(let i=0;i<2*n;i+=2)idx.push(i,i+1,i+2,i+1,i+3,i+2);
  g.setAttribute('position',points);g.setIndex(idx);
  const object=new T.Mesh(g,new T.MeshBasicMaterial({color,side:T.DoubleSide}));
  parent.add(object);object.frustumCulled=false;object.visible=false;
  return (side,at,radians,advance)=>{
    object.visible=!!side&&radians>0;
    if(!object.visible)return;
    const cx=unit.x+side*p.radius,cz=p.line+at-p.axle;
    for(let i=0;i<=n;i++){
      const angle=Math.min(radians,i*Math.PI/(2*n));
      const c=Math.cos(angle),s=Math.sin(angle);
      for(let j=0;j<2;j++){
        const radius=p.back+(j-.5)*.123;
        const x=cx+side*(advance*s-radius*c),z=cz+radius*s+advance*c;
        points.setXYZ(i*2+j,x,advance?.132:.145,z);
      }
    }
    points.needsUpdate=true;
  };
}

export function equipment(parent,seat){
  shapes(parent,s=>paint(s,seat));
  const mount=new T.Group();
  parent.add(mount);mount.scale.setScalar(unit.scale);
  const {wheel,pointer}=cabin(mount);
  const front=ribbon(parent,mint),back=ribbon(parent,amber);
  // At a common bearing, measure the gap between two concentric arcs.
  const gauge=shapes(parent,({box})=>{
    box(cream,0,0,0,.054,.019,p.difference);
    for(const d of [-1,1])box(cream,0,.005,d*p.difference/2,.34,.026,.063);
  });
  return (rig,pose,s,compare)=>{
    mount.position.copy(rig.root.position);
    mount.rotation.copy(rig.root.rotation);
    wheel.rotation.z=pose.angle*2.36;
    pointer.rotation.z=-1.84+1.27*s.speed;
    gauge.visible=compare;
    if(compare){
      const r=(p.front+p.back)/2;
      gauge.rotation.y=s.side*(1.14-Math.PI/2);
      gauge.position.set(unit.x+s.side*p.radius+Math.sin(gauge.rotation.y)*r,
        .174,p.line+s.at-p.axle+Math.cos(gauge.rotation.y)*r);
    }
    front(s.side,s.at,Math.abs(pose.yaw),p.base);
    back(s.side,s.at,Math.abs(pose.yaw),0);
  };
}
