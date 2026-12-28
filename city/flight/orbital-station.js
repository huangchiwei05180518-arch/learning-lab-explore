// The transit ring at X=0, the viewing node and its amber lab share the
// spacecraft coordinate system. This is the island's own teaching station.
// The power truss is also visible from inside. Its geometry is built once.
import * as T from '../../vendor/three.module.js';
import {studio} from '../architecture/studio.js';
import {disposeBlock} from '../architecture/resources.js';

const hull=0xe9eef1,pearl=0xfff8e9,metal=0x98afc2,gun=0x485c73,seal=0x1b2b41,
  foil=0xe09639,copper=0xaf5525,orange=0xff8b29,blue=0x153c65,glass=0x105982,
  edge=0x66ebee,black=0x0b1324,pi=Math.PI;
const around=(count,fn)=>{for(let i=0;i<count;i++)fn(i*2*pi/count,i);};

// Broad forward sun and diffuse blue light from below. Smooth vertex
// normals carry specular highlights around the cylinders as you orbit.
function metalwork(name,draw){
  const list=[],work=studio(list);
  draw(work);work.finish();
  const m=list[0];
  m.geometry.computeVertexNormals();
  m.material=new T.ShaderMaterial({
    vertexColors:true,
    vertexShader:`
      varying vec3 base,N,V;
      void main(){
        base=color;
        N=normalMatrix*normal;
        vec4 v=modelViewMatrix*vec4(position,1.);
        V=-v.xyz;
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:`
      varying vec3 base,N,V;
      void main(){
        vec3 n=normalize(N),v=normalize(V);
        vec3 sun=mat3(viewMatrix)*normalize(vec3(-.65,1.,.55));
        float down=dot(n,viewMatrix[1].xyz);
        float a=max(0.,dot(n,sun));
        float b=max(0.,dot(n,normalize(v+sun)));
        float rim=pow(max(0.,1.-dot(n,v)),3.);
        vec3 fill=mix(vec3(.24,.42,.71),vec3(.064,.088,.135),.5+.5*down);
        vec3 spec=vec3(1.,.94,.8)*(.24*pow(b,16.)+.48*pow(b,74.));
        vec3 c=base*(fill+vec3(1.2,1.12,1.02)*a)+spec+rim*vec3(.082,.16,.255);
        // Cool specular reflection from the sunward limb on dark glass.
        float pane=step(base.r,.04)*step(.048,base.g)*step(base.g,.32);
        float sky=dot(reflect(-v,n),viewMatrix[1].xyz);
        c+=vec3(.12,.31,.52)*pane*exp(-abs(sky+.24)*16.);
        if (base.g>.42&&base.r<.24)c+=base*.97;
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  });
  m.name=name;
  return m;
}

function body({tube,box,oval,ring,face}){
  const collar=(x,d,r,c,end=r)=>tube(c,[x,0,0],[x+d,0,0],r,end,24);
  function module(x,length,r,accent){
    collar(x,length,r*.89,gun);
    collar(x+.11,length-.22,r,hull);
    for(const k of [0,1]){
      const u=x+.06+k*(length-.29);
      collar(u,.173,r+.055,metal);
      collar(u+.038,.078,r+.065,seal);
      collar(u+.157,.053,r+.066,accent);
    }
    collar(x+length*.49,.022,r+.009,metal);
    around(12,(a,i)=>{
      const at=(u,d)=>[u,d*Math.sin(a),d*Math.cos(a)];
      const l=x+.27,h=x+length-.27;
      tube(metal,at(l,r),at(h,r),.018,.018,5);
      // Recessed service covers and the end of each exterior handrail.
      if(i%3===2){
        const u=x+length*.335;
        box(metal,...at(u,r+.006),.276,.193,.024,-a);
        box(pearl,...at(u,r+.023),.233,.151,.018,-a);
        box(gun,...at(u+.059,r+.035),.021,.079,.008,-a);
      }
      if(i%3===1){
        tube(foil,at(l,r+.068),at(h,r+.068),.03,.03,7);
        for(const u of [l,h])tube(gun,at(u,r-.03),at(u,r+.09),.047,.047,6);
      }
    });
  }
  // The docking camera gets within a few metres of this face. Model
  // the seal, captive latches and wheel, including the reverse of the
  // pressure door that the visitor can see from inside the gallery.
  const band=(d,r,t,c)=>ring(c,d,0,0,r,t,0,pi/2);
  const lip=(d,r,c)=>tube(c,[d,0,0],[d+.023,0,0],r,r+.01,40);
  collar(.024,.54,.56,gun,.635);
  collar(.008,.083,.57,metal);
  collar(.094,.073,.589,orange);
  lip(-.012,.54,seal);
  lip(-.026,.474,black);
  lip(-.035,.438,metal);
  lip(-.044,.389,gun);
  lip(-.056,.347,seal);
  lip(-.061,.297,hull);
  lip(-.074,.239,metal);
  lip(-.084,.195,blue);
  band(-.012,.55,.018,hull);
  band(-.034,.425,.013,pearl);
  band(-.045,.371,.017,black);
  band(-.067,.294,.011,gun);
  band(-.117,.148,.016,foil);
  for(let i=0;i<3;i++)box(orange,-.12,0,0,.021,.298,.018,i*pi/3);
  lip(-.146,.052,seal);
  lip(-.153,.032,metal);
  around(12,(a,i)=>{
    const at=(x,r)=>[x,Math.sin(a)*r,Math.cos(a)*r];
    const part=(c,x,r,w,h,d)=>box(c,...at(x,r),w,h,d,-a);
    part(gun,-.019,.503,.069,.118,.05);
    part(i%4===0?edge:hull,-.054,.502,.016,.081,.033);
    if(i%4===2){
      part(foil,.051,.572,.207,.184,.06);
      part(black,-.055,.563,.019,.093,.037);
      part(orange,-.083,.423,.129,.08,.098);
      part(hull,-.149,.423,.016,.047,.05);
    }
    if(i%4===0)part(edge,-.085,.321,.051,.129,.022);
    if(i%2===1){
      part(seal,-.071,.259,.049,.117,.056);
      part(metal,-.106,.247,.071,.094,.038);
    }
    tube(black,at(-.065,.404),at(-.039,.404),.011,.011,6);
    tube(seal,at(-.087,.218),at(-.074,.218),.008,.008,6);
  });
  collar(.4,.457,.568,pearl,.8);
  module(.737,2.338,.793,orange);
  collar(2.89,.81,.632,seal);
  collar(3.15,.26,.696,foil);
  module(3.357,2.228,1.096,edge);
  collar(5.386,1.001,.799,gun);
  collar(5.77,.279,.856,blue);
  module(6.023,3.86,.896,blue);
  collar(9.76,.57,.866,hull,.603);
  collar(10.257,.7,.65,foil);
  collar(10.76,.65,.674,gun,.58);
  around(4,a=>{
    const at=(x,r)=>[x,Math.sin(a)*r,Math.cos(a)*r];
    tube(seal,at(11.22,.372),at(11.768,.39),.1,.209,12);
    tube(black,at(11.73,.39),at(11.77,.39),.178,.173,12);
  });
  // Earthward cupola, hinged shields and a glazed raised central port.
  const shaft=(y,length,r,c,end=r)=>tube(c,[4.424,y,0],[4.424,y+length,0],r,end,24);
  shaft(-.809,-.591,.737,hull);
  shaft(-1.136,-.127,.808,gun);
  shaft(-1.2,-.046,.824,edge);
  shaft(-1.38,-.5,.864,seal,.509);
  around(6,(a,i)=>{
    const pt=(r,y,b=a)=>[4.424+r*Math.sin(b),y,r*Math.cos(b)];
    const hi=a+pi/3;
    tube(metal,pt(.873,-1.385),pt(.52,-1.914),.033,.038,6);
    const u=a+.042,v=hi-.042;
    const A=pt(.883,-1.413,u),B=pt(.883,-1.413,v),C=pt(.564,-1.826,v),D=pt(.564,-1.826,u);
    face(i%2?glass:blue,D,C,B,A);
    const mid=a+pi/6;
    box(hull,...pt(.907,-1.286,mid),.675,.393,.06,0,mid);
    box(gun,...pt(.93,-1.44,mid),.47,.071,.061,0,mid);
  });
  shaft(-1.844,-.082,.552,metal);
  shaft(-1.919,-.042,.442,blue);
  // Amber experiment branch, exposed airlock, service rails and portholes.
  shaft(.938,.542,.63,seal);
  shaft(1.269,1.538,.721,pearl);
  shaft(1.369,.141,.756,foil);
  shaft(2.51,.092,.75,gun);
  shaft(2.604,.143,.746,orange);
  shaft(2.769,.289,.696,metal,.49);
  shaft(3.04,.063,.44,seal);
  for(const s of [-1,1]){
    box(gun,4.424+s*.509,1.967,.56,.094,1.25,.082);
    box(foil,4.424+s*.509,1.967,.62,.047,1.15,.059);
    for(const [x,y,r] of [[1.765,0,.788],[4.424,0,1.086],[4.424,2,.714],[6.842,0,.883],[8.911,0,.883]]){
      const p=d=>[x,y,(r+d)*s];
      tube(gun,p(-.08),p(.097),.305,.279,16);
      tube(blue,p(.09),p(.128),.225,.2,16);
      ring(hull,...p(.117),.244,.03);
      ring(edge,...p(.132),.17,.015);
    }
    for(const j of [0,1])box(blue,2.423+j*.147,0,s*.797,.093,.417,.039);
    box(orange,2.718,0,s*.797,.093,.417,.039);
  }
  // Two-link robot with articulated knuckles, cable cover and end effector.
  const joints=[[2.842,.464,.326],[2.848,1.12,.636],[2.947,2.229,1.49],
      [1.188,2.047,2.077],[.48,1.328,2.401],[.239,1.338,2.779]];
  for(let i=1;i<joints.length;i++){
    const a=joints[i-1],b=joints[i];
    tube(pearl,a,b,.131,.131,10);
    tube(foil,[a[0],a[1]+.12,a[2]],[b[0],b[1]+.12,b[2]],.029,.029,5);
    const [x,y,z]=b;
    tube(gun,[x,y,z-.13],[x,y,z+.145],.205,.205,12);
    tube(orange,[x,y,z+.143],[x,y,z+.176],.147,.147,12);
    oval(seal,x,y,z+.17,.093,.093,.028);
  }
  // Communications reflector, feed tripod and small tracking dish.
  for(const side of [-1,1]){
    const x=side>0?9.522:5.207,y=side>0?1.823:1.48,z=side>0?1.41:-1.55,k=side>0?1:.58;
    tube(gun,[x,.48,.448*side],[x,y,z],.121,.086,8);
    tube(hull,[x,y-.446*k,z-.576*k*side],[x,y,z],.168*k,.815*k,24);
    tube(metal,[x,y,z],[x,y+.022,z+.033*side],.785*k,.704*k,24);
    for(const a of [0,2.1,4.2])tube(foil,
      [x+.707*k*Math.cos(a),y+.559*k*Math.sin(a),z-.455*k*side*Math.sin(a)],
      [x,y+.444*k,z+.573*k*side],.021,.021,5);
    oval(gun,x,y+.45*k,z+.58*side*k,.126*k,.09*k,.128*k);
  }
}


// One shared material and a single set of UVs for both sides of the wings.
// Filter grid lines in screen space. Each cell remains legible at grazing
// incidence without uploading an image or making a mesh for every cell.
function photovoltaic(){
  const material=new T.ShaderMaterial({
    side:T.DoubleSide,
    vertexShader:`
      varying vec2 cell;
      varying float sheen;
      void main(){
        cell=uv;
        vec4 p=modelViewMatrix*vec4(position,1.);
        vec3 n=normalMatrix*normal;
        vec3 halfRay=normalize(normalize(-p.xyz)+mat3(viewMatrix)*vec3(-.3,.5,.81));
        sheen=pow(abs(dot(n,halfRay)),9.);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 cell;
      varying float sheen;
      vec2 grid(vec2 p,vec2 w){
        vec2 f=max(fwidth(p),vec2(.001));
        vec2 low=abs(fract(p+.5)-.5);
        return (1.-smoothstep(w-.45*f,w+.45*f,low))*(1.-smoothstep(.45,1.15,f));
      }
      void main(){
        vec2 p=cell*vec2(12.,4.);
        float waves=.5+.5*sin(4.8*cell.x+cell.y);
        vec3 face=mix(vec3(.045,.115,.265),vec3(.154,.342,.601),waves*.82+.18*cell.y);
        face+=vec3(.16,.11,.15)*(.09+.83*sheen);
        vec2 s=grid(p*vec2(4.,5.),vec2(.021));
        face+=max(s.x,s.y)*vec3(.084,.092,.114);
        vec2 g=grid(p,vec2(.014,.022));
        face=mix(face,vec3(.64,.73,.84),max(g.x,g.y)*.65);
        float split=grid(cell*vec2(3.,2.),vec2(.012)).y;
        face=mix(face,vec3(.025,.044,.09),split);
        gl_FragColor=vec4(face,1.);
      }`
  });
  const vertices=[],normals=[],uv=[],indices=[];
  const frame=metalwork('Power truss and thermal radiators',({tube,box})=>{
    for(const s of [-1,1]){
      const rod=(x,z)=>tube(metal,[x,.67*s,z],[x,9.977*s,z],.057,.057,6);
      rod(-.355,0);rod(.355,0);rod(0,-.57);
      for(let i=0;i<14;i++){
        const a=i%2?.355:-.355,b=.862+i*.646;
        tube(pearl,[a,b*s,0],[-a,(b+.646)*s,0],.038,.038,5);
        tube(metal,[a,b*s,0],[0,(b+.646)*s,-.57],.029,.029,5);
        if(i%3===0)box(gun,0,b*s,-.204,.86,.1,.697);
      }
      tube(foil,[0,1.731*s,-.149],[0,9.604*s,-.149],.061,.061,7);
      for(let i=0;i<5;i++){
        box(hull,1.845,s*(1.405+i*.44),-.286,2.851,.387,.05);
        box(metal,1.856,s*(1.42+i*.44),-.25,2.751,.032,.035);
      }
      for(const j of [0,1]){
        const y=s*(5.109+j*3.535),angle=-.39-s*.068-j*.175;
        const co=Math.cos(angle),si=Math.sin(angle);
        const pt=(x,dy,z)=>[co*x+si*z,y+dy,-si*x+co*z];
        tube(copper,pt(0,-.541,0),pt(0,.541,0),.404,.404,12);
        tube(foil,pt(0,-.281,0),pt(0,.281,0),.449,.449,16);
        tube(metal,pt(-6.55,0,0),pt(6.55,0,0),.115,.115,8);
        for(const k of [-1,1]){
          const cx=3.84*k;
          for(const d of [-1,1]){
            box(foil,...pt(cx+d*2.931,0,0),.056,2.898,.097,0,angle);
            box(foil,...pt(cx,1.421*d,0),5.878,.056,.108,0,angle);
            box(metal,...pt(cx+.977*d,0,0),.054,2.816,.092,0,angle);
          }
          box(gun,...pt(cx,0,0),5.873,.112,.151,0,angle);
          const start=vertices.length/3;
          indices.push(start,start+1,start+2,start,start+2,start+3);
          for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
            vertices.push(...pt(cx+5.86*(u-.5),2.84*(v-.5),0));
            normals.push(si,0,co);
            uv.push(u,v);
          }
        }
      }
    }
  });
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(indices);
  const group=new T.Group(),blankets=new T.Mesh(g,material);
  blankets.name='Photovoltaic blankets';
  group.name='Solar wings';
  group.add(frame,blankets);
  group.position.set(8.02,0,-.303);
  return group;
}

export function orbitalStation(){
  const lab=new T.Group();
  lab.name='Knowledge Island • orbital station';
  // The same truss is seen from either side of the airlock. The outer
  // pressure hull leaves memory while the visitor is inside.
  const wings=photovoltaic();
  lab.add(wings);
  let shell;
  function restore(){
    if(shell)return false;
    shell=metalwork('Pressure hull, lab, cupola and arm',body);
    lab.add(shell);
    return true;
  }
  function board(){
    if(shell){disposeBlock(shell);shell=null;}
    return wings;
  }
  restore();
  return {lab,board,restore,get docked(){return !shell;}};
}
