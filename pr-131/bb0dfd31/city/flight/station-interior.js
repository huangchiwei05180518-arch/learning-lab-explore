// First-person pressure hull. Cabin metres are enlarged for a walking
// visitor. +Y is the teaching deck's up direction, not artificial gravity.
// Bays have individual sign sheets but share shell and trim materials,
// the flight's original sky, renderer and solar wing buffers.
import {deckPlan} from './deck-route.js';
import {installScreen} from './deck-screen.js';
import * as T from '../../vendor/three.module.js';
import {studio} from '../architecture/studio.js';
import {duringBuild,disposeBlock} from '../architecture/resources.js';

const pi=Math.PI,black=0x091525,seam=0x1e3143,rail=0x374c62,alloy=0x72869a,
  steel=0x9fb2bf,ice=0xc6d4dc,bone=0xdde1de,linen=0xd9cead,
  thermal=0xe18d38,grip=0xffb344,signal=0xfc732f,navy=0x164258,
  route=0x11bebb,mint=0x40fff1,lit=0xdcfbff,bulb=0xffdb86;
export {deckPlan};
export function clearDeck(x,z){
  const inside=([a,b,c,d])=>x>a&&x<b&&z>c&&z<d;
  return inside(deckPlan.passage)||inside(deckPlan.laboratory);
}

// Treat the overhead luminaires, grazing daylight, joints in the floor
// and reflected light as local fixtures. A single opaque pass, no AO map,
// shadow framebuffer, full-screen bloom or dynamic point-light arrays.
function cabinSurface(side){
  return new T.ShaderMaterial({
    vertexColors:true,side,
    vertexShader:`
      varying vec3 P,albedo;
      void main(){
        P=position;
        albedo=color;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 P,albedo;
      float pool(float d){return 1./(1.+d*d);}
      void main(){
        vec3 n=normalize(cross(dFdx(P),dFdy(P)));
        vec3 v=normalize(cameraPosition-P);
        float lab=smoothstep(1.8,2.32,P.x)*(1.-smoothstep(2.,2.63,abs(P.z+1.)));
        float obs=1.-smoothstep(-12.,-8.1,P.z);
        vec3 p=mix(P,vec3(P.z+1.,P.y,-P.x),lab);
        float side=abs(p.x);
        float bay=fract((p.z-.99)/2.12)-.5;
        float di=abs(side-.82);
        float ceiling=3.08-P.y;
        float stripe=pool(5.*di)*pool(5.*ceiling);
        float key=pool(di*.91)*(.88+.12*cos(bay*6.283));
        float rim=1.-max(0.,dot(v,n));
        float diffuse=.78+.21*n.y-.075*n.x+.08*n.z;
        float recess=1.-.27*pool(14.*min(abs(P.y),abs(ceiling)))*abs(n.x+n.z);
        recess*=1.-.19*pool(9.*(side-mix(1.76,2.04,lab)))*abs(n.y);
        recess*=1.-.16*pool(19.*(.5-abs(bay)))*smoothstep(1.5,1.85,side);
        float fill=obs*max(0.,.68-n.z)*.67;
        vec3 a=albedo;
        vec3 light=vec3(.37,.462,.57)*diffuse+vec3(.61,.68,.76)*key;
        light+=mix(vec3(.03,.096,.14),vec3(.34,.122,.022),lab)*(.7+.3*p.x);
        light+=vec3(.33,.74,1.25)*fill;
        vec3 c=a*light*recess;
        float metal=1.-smoothstep(.11,.64,a.g);
        float cone=max(0.,dot(n,normalize(v+normalize(vec3(.57-p.x*.55,1.,.48)))));
        c+=vec3(.11,.154,.224)*(rim*rim*.64+pow(cone,28.)*.58)*(.44+metal);
        c+=vec3(.16,.43,.57)*stripe;
        // Earthshine at the window and a warmer lamp over the rack.
        float reach=pool((P.z+11.9)*1.08);
        c+=vec3(.021,.15,.22)*reach*max(0.,n.y-n.z);
        c+=vec3(.25,.092,.018)*lab*pool((P.x-6.1)*1.1)*pool(2.6*(P.y-2.55));
        // Fine brushed edge along horizontal handrails and lockers.
        c+=vec3(.19,.224,.27)*pool((n.y+v.y-.33)*10.)*metal*.32;
        if(P.y<.042&&n.y>.8){
          // A fine, anti-aliased non-slip deck and the blurred reflection
          // of the two linear light strips on its outer service panels.
          vec2 grid=(p.xz+vec2(p.z,-p.x)) * 47.;
          vec2 fade=1.-smoothstep(.32,1.05,fwidth(grid));
          float rib=dot(fade,sin(grid*6.283))*.042;
          c*=1.+rib;
          float bands=abs(abs(p.x*1.55-cameraPosition.x*.42)-.84);
          c+=vec3(.059,.086,.114)*pool(5.*bands)*(.47+.38*cos(bay*6.283));
        }
        if(a.b>.68&&a.g>.69)c+=a*.57;
        if(a.g>.38&&a.r<.12)c+=a*1.85;
        if(a.r>.66&&a.g>.35&&a.b<.27)c+=a*.61;
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  });
}

// The thin pressure panes and the test cylinders share a reflection
// pass. A ray reflected towards a ceiling strip creates a narrow glint
// that moves with the eye. The actual Earth remains behind the glass.
function glazing(){
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`
      varying vec3 P,N;
      void main(){
        P=(modelMatrix*vec4(position,1.)).xyz;
        N=mat3(modelMatrix)*normal;
        gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
      }`,
    fragmentShader:`
      varying vec3 P,N;
      float band(float d){return 1./(1.+d*d);}
      void main(){
        vec3 n=normalize(N),ray=normalize(P-cameraPosition);
        vec3 bounce=reflect(ray,n);
        float edge=1.-abs(dot(ray,n));
        vec3 blue=vec3(.51,.78,.96);
        float gloss,alpha;
        if(P.x>6.&&P.z<0.){
          // Paired reflection of the rack's vertical work lights.
          if(!gl_FrontFacing)discard;
          float span=bounce.z+.239*bounce.y;
          gloss=.29*band(19.*(span+.65))+.114*band(12.*(span-.53));
          gloss*=smoothstep(1.,1.39,P.y);
          alpha=.052+.45*edge*edge+gloss;
        }else{
          float t=(2.962-P.y)/max(.01,bounce.y);
          vec2 hit=P.xz+t*bounce.xz;
          float h=mix(abs(hit.x),abs(hit.y+1.),step(2.5,P.x));
          float line=band(9.*(h-.816));
          gloss=line*smoothstep(.12,.81,bounce.y)*(.28+.72*band(t*.34));
          alpha=.012+.115*edge*edge+.159*gloss;
        }
        gl_FragColor=vec4(mix(blue,vec3(1.),min(1.,gloss)),alpha);
      }`
  });
  mat.forceSinglePass=true;
  return mat;
}

function build(s,zone){
  const {box,group,tube,art,ring,oval}=s;
  // The drawn flanges, tapered reveals and deck arrows are visible from
  // both sides. Cull back faces on everything else (all closed fittings).
  const face=(...points)=>s.detail(()=>s.face(...points));
  // Local coordinates place one wall in XY, facing the visitor at +Z.
  const at=(x,y,z,a,fn)=>group(x,y,z,a,fn);
  const onWall=(x,z,a,fn)=>at(x,0,z,a,fn);
  function octagon(w,h,beat){
    return [[w,-h+beat],[w,h-beat],[w-beat,h],[-w+beat,h],
            [-w,h-beat],[-w,-h+beat],[-w+beat,-h],[w-beat,-h]];
  }
  function circle(r,count=36){
    return Array.from({length:count},(_,i)=>[r*Math.cos(i*2*pi/count),r*Math.sin(i*2*pi/count)]);
  }
  function link(color,outer,inner,z0,z1=z0){
    for(let i=0;i<outer.length;i++){
      const j=(i+1)%outer.length;
      face(color,[...outer[i],z0],[...outer[j],z0],[...inner[j],z1],[...inner[i],z1]);
    }
  }
  function hoop(c,r,R,z,depth=0,count=36){
    link(c,circle(r,count),circle(R,count),z,z+depth);
  }
  function handle(color,x,y,z,width,vertical=false){
    const points=[[-width/2,0],[-width/2,.056],[-width/2+.07,.114],[width/2-.07,.114],[width/2,.056],[width/2,0]];
    const convert=([a,b])=>[x+(vertical?0:a),y+(vertical?a:0),z+b];
    for(const i of [0,5]){
      const [u,v,w]=convert(points[i]);box(seam,u,v,w,.104,.104,.08);
    }
    for(let i=1;i<points.length;i++)tube(color,convert(points[i-1]),convert(points[i]),.027,.027,7);
  }
  function rivets(r,d,n=12){
    for(const [x,y] of circle(r,n))tube(seam,[x,y,d],[x,y,d+.012],.021,.021,6);
  }
  function placard(label,code,w,h,x,y,z,accent,arrows=''){
    const width=Math.round(w/h*56);
    box(seam,x,y,z-.018,w+.065,h+.069,.05);
    art(code+label+arrows,x,y,z+.011,w,h,0,width,56,(ctx,W,H)=>{
      ctx.fillStyle='#0b202e';ctx.fillRect(-3,-3,W+6,H+6);
      ctx.fillStyle=accent;ctx.fillRect(0,0,58,H);
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 34px system-ui';
      ctx.fillStyle='#0b2232';ctx.fillText(code,29,28);
      ctx.fillStyle='#f3fbff';ctx.font='bold 35px "Noto Sans CJK TC","PingFang TC",sans-serif';
      ctx.fillText(label,(W+58)/2-(arrows?17:0),29,W-(arrows?112:76));
      if(arrows){
        ctx.translate(W-27,28);if(arrows==='up')ctx.rotate(-pi/2);
        ctx.strokeStyle=accent;ctx.lineWidth=5;ctx.beginPath();
        ctx.moveTo(-14,0);ctx.lineTo(12,0);ctx.moveTo(0,-13);ctx.lineTo(13,0);ctx.lineTo(0,13);ctx.stroke();
      }
    },navy);
  }
  function portal(width,color){
    const shape=d=>octagon(width-d,1.55-d,.48-d*.2)
      .map(([x,y])=>{
        if(y>=0)return [x,y];
        const corner=width-d;
        return Math.abs(x)<corner?[Math.sign(x)*(corner-.193),-1.555+d*.184]:[x,-1.328];
      });
    link(rail,shape(0),shape(.092),-.16,-.184);
    link(black,shape(.092),shape(.13),-.184);
    link(steel,shape(.13),shape(.163),-.184,-.146);
    link(seam,shape(.163),shape(.163),-.146,.147);
    link(steel,shape(.163),shape(.127),.147,.185);
    link(black,shape(.127),shape(.091),.185);
    link(ice,shape(.091),shape(0),.185,.16);
    link(rail,shape(0),shape(0),.16,-.16);
    for(const k of [-1,1]){
      const x=(width-.153)*k;
      for(const r of [-1,1]){
        box(black,x,.65*r,0,.095,.382,.194);
        box(color,x-k*.053,.652*r,0,.018,.309,.134);
        box(steel,x,.923*r,.007,.044,.054,.299);
        if(r>0)box(rail,.994*k,1.385,0,.312,.054,.302);
      }
      box(color,k*.506,1.381,0,.879,.037,.182);
      box(color,k*.765,-1.517,0,.56,.009,.145);
    }
    // Flush threshold. No rail across the walking surface.
    box(rail,0,-1.558,0,(width-.37)*2,.071,.326);
  }
  // A machined, open pressure port. Four arcs fill the square shell to
  // the rim, never the middle. The solar wing passes behind real openings.
  function viewport(radius){
    const r=radius,n=32,outer=circle(1,n).map(([u,v])=>{
      const scale=r/Math.max(Math.abs(u),Math.abs(v));return [u*scale,v*scale];
    });
    link(steel,outer,circle(r*.979,n),0);
    hoop(rail,r*.98,r*.94,0,.041,n);
    hoop(ice,r*.94,r*.816,.041,0,n);
    hoop(seam,r*.816,r*.78,.041,-.08,n);
    hoop(black,r*.78,r*.765,-.039,-.164,n);
    hoop(alloy,r*.765,r*.83,-.203,-.027,n);
    hoop(route,r*.831,r*.853,-.23,0,n);
    s.pane(0,0,-.152,r*1.571,r*1.571);
    rivets(r*.879,.042);
    for(const side of [-1,1]){
      box(rail,r*.921*side,0,.053,.097,.244,.059);
      box(grip,r*.921*side,0,.086,.052,.125,.019);
    }
  }
  function shellWithPort(x,y,z,r,wide,high){
    const L=x-wide/2,R=x+wide/2,top=y+high/2,base=y-high/2;
    for(const sign of [-1,1]){
      const a=x+sign*r,b=sign>0?R:L;
      box(ice,(a+b)/2,y,z-.051,Math.abs(b-a),high,.1);
      const u=y+sign*r,v=sign>0?top:base;
      box(ice,x,(u+v)/2,z-.051,r*2,Math.abs(v-u),.1);
    }
    at(x,y,z,0,()=>viewport(r));
  }
  function grille(x,y,z,w,h,count){
    box(black,x,y,z,w,h,.028);
    for(let k=1;k<=count;k++)box(alloy,x,y-h*.5+h*k/(count+1),z+.018,w*.938,h/(count+1)*.39,.029,-.26);
  }
  function drawer(x,y,z,w,h,c=bone){
    box(seam,x,y,z,w,h,.055);
    box(c,x,y,z+.035,w-.034,h-.036,.053);
    box(rail,x,y+h*.29,z+.064,w*.38,.041,.017);
    box(steel,x,y+h*.29-.009,z+.075,w*.276,.018,.016);
    box(navy,x+w*.269,y-h*.182,z+.067,w*.178,.063,.014);
  }
  function baggage(x,y,z,w,h){
    box(rail,x,y,z,w,h,.082);
    box(linen,x,y,z+.036,w-.045,h-.045,.109);
    for(const k of [-1,1]){
      box(rail,x+k*w*.317,y,z+.097,.044,h,.024);
      box(alloy,x+k*w*.317,y-h*.19,z+.116,.069,.054,.023);
    }
    box(ice,x,y+h*.19,z+.097,w*.36,.088,.012);
    box(rail,x,y+h*.19,z+.106,w*.26,.026,.006);
  }

  function consolePanel(x,y,z,w,h,c=route){
    box(black,x,y,z,w,h,.071);
    box(navy,x,y,z+.038,w-.066,h-.065,.017);
    for(let j=0;j<5;j++){
      const len=(.27+.35*Math.abs(Math.sin(2*j+.82)))*w;
      box(j%2?steel:c,x-w*.37+len/2,y+h*(.32-j*.116),z+.054,len,.015,.009);
    }
    for(let i=0;i<5;i++)box(i===4?c:alloy,x+w*(i-2)*.144,y-h*.31,z+.055,w*.084,h*.081,.016);
  }
  function arrow(x,z,c,turn=false){
    const p=(u,v)=>[x+(turn?-v:u),.024,z+(turn?u:v)];
    for(const k of [-1,1])face(c,p(0,-.108),p(.155*k,.013),p(.155*k,.085),p(0,-.035));
  }
  function spine(lo,hi,half,panels){
    const z=(lo+hi)/2,d=hi-lo;
    box(black,0,-.08,z,half*2,.135,d);box(seam,0,3.15,z,half*2,.124,d);
    const depth=d/panels;
    for(let i=0;i<panels;i++){
      const w=lo+depth*(i+.5);
      // Non-slip centre plates and recessed overhead service trays.
      box(i%2?rail:0x42566b,0,-.013,w,1.308,.039,depth-.014);
      box(rail,0,3.067,w,.804,.056,depth-.049);
      box(black,0,3.029,w,.619,.027,depth-.157);
      box(steel,0,3.007,w,.552,.026,depth-.225);
      for(const k of [-1,1]){
        box(alloy,k*(half+.48)*.5,0,w,half-.866,.034,depth-.021);
        box(rail,k*(half+.51)*.5,.018,w,half-.966,.01,depth-.101);
        box(ice,1.135*k,3.067,w,1.221,.061,depth-.039);
        box(seam,.815*k,3.026,w,.288,.074,depth-.069);
        box(steel,.815*k,2.981,w,.228,.037,depth-.22);
        box(lit,.815*k,2.953,w,.178,.021,depth-.255);
        for(const s of [-1,1])box(black,k*.545,.009,w+s*(depth/2-.103),.075,.009,.03);
      }
    }
    for(const k of [-1,1]){
      box(seam,.699*k,0,z,.08,.037,d);
      box(steel,.655*k,.006,z,.018,.027,d);
      box(route,.736*k,.007,z,.022,.024,d);
      box(alloy,.472*k,3.024,z,.064,.108,d);
    }
  }

  // Shallow fittings keep the original two rectangles of walkable space.
  // A wall is omitted at the right-hand intersection, not painted over.
  function systems(kind){
    const power=kind==='power',c=power?grip:mint;
    box(seam,0,1.659,.069,1.795,1.381,.109);
    box(black,0,1.66,.124,1.739,1.324,.025);
    placard(power?'太陽能配電盤':'空氣處理機',power?'P':'A',1.357,.213,0,2.17,.158,power?'#ffc36b':'#7bf5e2');
    for(const side of [-1,1]){
      handle(c,side*.926,1.622,.083,.851,true);
      const x=side*.49;
      if(power){
        box(steel,x,1.516,.15,.684,.791,.043);
        for(let i=0;i<2;i++)for(let j=0;j<5;j++){
          const u=x+.313*(i-.5),y=1.203+.157*j;
          box(navy,u,y,.177,.298,.136,.037);
          box(alloy,u-.055,y,.219,.096,.068,.074);
          box((i+j)%4?mint:grip,u+.076,y,.201,.061,.023,.015);
        }
      }else{
        for(const k of [-1,1]){
          const u=x+.132*k;
          tube(ice,[u,1.225,.145],[u,1.765,.145],.099,.099,12);
          for(const y of [1.205,1.751]){
            tube(steel,[u,y,.145],[u,y+.053,.145],.108,.108,12);
            tube(route,[u,y-.022,.145],[u,y,.145],.104,.104,12);
          }
          box(rail,u,1.491,.244,.057,.285,.014);
          box(mint,u,1.452,.254,.021,.164,.01);
          tube(steel,[u,1.8,.157],[u,1.886,.157],.034);
        }
        tube(route,[x-.135,1.883,.157],[x+.136,1.883,.157],.031);
      }
    }
    box(rail,0,1.59,.168,.325,1.026,.08);
    grille(0,1.27,.23,.241,.215,5);
    for(let i=0;i<3;i++)box(i===0?c:steel,0,1.505+i*.113,.224,.148,.076,.038);
    box(seam,0,1.961,.232,1.404,.149,.062);
    for(let i=-5;i<=5;i++)box(steel,i*.122,1.905,.266,.009,.022,.007);
  }
  function bay(w,kind){
    if(kind==='port')shellWithPort(0,1.64,0,.697,w,3.11);
    else{
      box(steel,0,1.55,-.056,w+.014,3.12,.107);
      box(rail,0,1.568,.006,w-.087,1.755,.052);
      if(kind==='power'||kind==='scrubber')systems(kind);
      else if(kind==='board'){
        const {w,h,position:[,y]}=deckPlan.console;
        box(alloy,0,y,.068,w+.139,h+.134,.084);
        box(black,0,y,.129,w+.098,h+.093,.089);
        for(const k of [-1,1])for(const j of [-1,1])
          box(steel,(w/2+.025)*k,y+(h/2+.02)*j,.175,.019,.019,.004);
        box(route,-.64,.995,.121,.235,.024,.016);
        for(let i=0;i<5;i++)box(i===0?mint:steel,.442+.062*i,.995,.121,.038,.024,.018);
      }else if(kind==='cargo'){
        for(const k of [-1,1]){
          baggage(k*w*.221,1.873,.055,w*.431,.762);
          drawer(k*w*.221,1.152,.046,w*.431,.515);
        }
      }else{
        const a=w*.209;
        drawer(-a,1.61,.046,w*.396,1.342,ice);
        if(kind==='air'){
          consolePanel(a,1.879,.063,w*.35,.68);
          grille(a,1.238,.056,w*.35,.411,7);
          box(signal,-a,1.32,.115,w*.119,.079,.01);
        }else{
          for(let i=0;i<3;i++)drawer(a,1.149+.459*i,.046,w*.396,.425,ice);
        }
        handle(thermal,.006,1.52,.093,.72,true);
      }
    }
    const w1=w-.062;
    box(rail,0,.55,.018,w1,.631,.071);
    box(black,0,.899,.034,w1,.104,.071);
    box(seam,0,2.61,.023,w1,.414,.126);
    for(const k of [-1,1]){
      box(ice,k*w*.236,.567,.079,w*.431,.369,.071);
      box(rail,k*w*.236,.562,.119,w*.334,.194,.025);
      box(alloy,k*w*.236,.567,.138,w*.221,.043,.023);
    }
    handle(kind==='port'?route:grip,0,.895,.063,w-.52);
    // Angled stowage above, bundled cables, a low recessed light channel.
    box(rail,0,.23,.155,w1,.103,.57,.81);
    box(alloy,0,2.863,.198,w1,.11,.688,-.77);
    box(bone,0,2.883,.261,w1-.149,.053,.509,-.77);
    box(alloy,0,2.498,.068,w1,.052,.1);
    for(let j=0;j<3;j++)box([alloy,navy,steel][j],0,2.542+j*.066,.115,w1,.049,.049);
    for(const k of [-1,1])box(rail,k*w*.328,2.6,.131,.043,.224,.041);
    box(black,0,.169,.274,w1,.051,.059);
    box(mint,0,.166,.31,w1*.765,.026,.011);
  }

  function corridor(){
    spine(-8.19,5,1.97,12);
    for(let i=0;i<10;i++)arrow(0,3.86-i*1.248,route);
    for(let i=0;i<3;i++)arrow(.46+i*.47,-1,grip,true);
    const ribs=[4.88,1.15,-.98,-3.17,-5.615,-8.11];
    for(let k=0;k<ribs.length-1;k++){
      const length=ribs[k]-ribs[k+1],center=ribs[k]-length/2;
      for(const side of [-1,1]){
        if((k===1||k===2)&&side===1)continue;
        const join=k===1||k===2;
        onWall(1.977*side,center,-side*pi/2,()=>{
          if(k===0){
            for(const i of [-1,1])onWall(i*length/4,0,0,()=>bay(length/2,i===side?'port':side===-1?'board':'air'));
          }else if(k===1)bay(length,'scrubber');
          else if(k===4&&side===1)bay(length,'power');
          else bay(length,side>0?(k===3?'cargo':'air'):(join?(k===1?'air':'port'):k===3?'locker':'port'));
        });
      }
    }
    for(const z of ribs){
      if(z===-.98){
        box(rail,-1.884,1.55,z,.298,3.08,.143);
        continue;
      }
      at(0,1.55,z,0,()=>portal(2.008,z===1.15||z===-3.17?grip:mint));
    }
    // Closed, pressurised hatch behind the visitor, aligned with the
    // capsule. The amber and mint paths diverge at the preceding arch.
    onWall(0,5,pi,()=>{
      box(rail,0,1.55,-.064,4.11,3.111,.133);
      at(0,1.427,.021,0,()=>{
        hoop(alloy,1.293,1.156,0,.036);
        hoop(seam,1.158,1.072,.036,.008);
        hoop(steel,1.075,.902,.044,.002);
        tube(ice,[0,0,0],[0,0,.065],.893,.893,32);
        hoop(rail,.68,.601,.069,.015);rivets(1.224,.034,16);
        tube(navy,[0,0,.065],[0,0,.092],.431,.431,16);
        ring(thermal,0,0,.177,.348,.033);
        for(let i=0;i<3;i++){
          const a=i*pi/3;
          box(thermal,0,0,.168,.697,.047,.036,0,0,a);
        }
        oval(rail,0,0,.166,.095,.095,.053);
        // Radial pawls, gasket, pressure indicator and captive hub.
        hoop(seam,1.022,1.014,.059,.01);
        hoop(steel,.855,.818,.067,.012);
        tube(steel,[0,0,.203],[0,0,.236],.065,.055,8);
        for(let i=0;i<12;i++){
          const a=i*pi/6;
          const pad=(c,r,z,w,h,d)=>box(c,r*Math.cos(a),r*Math.sin(a),z,w,h,d,0,0,a);
          pad(rail,1.021,.079,.127,.195,.081);
          pad(alloy,.969,.121,.17,.126,.066);
          pad(i%4?bone:route,.912,.155,.033,.081,.017);
          if(i%2===1)pad(seam,.744,.08,.042,.07,.025);
        }
        for(const side of [-1,1]){
          box(rail,side*.509,-.146,.09,.123,.496,.063);
          box(grip,side*.509,-.146,.137,.065,.349,.073);
        }
      });
      for(const k of [-1,1])handle(grip,k*1.431,1.45,.078,1.453,true);
      box(seam,0,2.059,.113,.894,.134,.059);
      for(let i=-4;i<=4;i++)box(ice,i*.096,2.008,.146,.008,.021,.004);
      placard('對接口','00',1.27,.266,0,2.684,.155,'#dae8f7');
    });
    placard('微重力實驗艙','01',1.706,.29,0,2.624,1.381,'#ffc063','right');
    placard('觀景艙','02',1.421,.293,0,2.626,-2.932,'#68eedc','up');
    placard('觀景艙','02',1.567,.311,0,2.572,-7.86,'#68eedc','up');
    onWall(0,-8.35,pi,()=>placard('對接口','00',1.567,.311,0,2.572,0,'#dae8f7','up'));
    onWall(0,1.381,pi,()=>placard('對接口','00',1.706,.29,0,2.624,.071,'#dae8f7','up'));
    // Facing back to the transit port, readable from the viewing node.
    onWall(0,-3.412,pi,()=>placard('對接口','00',1.35,.25,0,2.657,0,'#dae8f7','up'));
  }

  function laboratory(){
    // Rotate the local spine 90 degrees into the right-hand bay.
    onWall(0,-1,-pi/2,()=>{
      spine(-6.98,-1.976,2.255,5);
      at(0,1.55,-2.062,0,()=>portal(2.223,grip));
      placard('微重力實驗艙','01',2.003,.344,0,2.574,-1.835,'#ffc063');
      onWall(0,-1.91,pi,()=>placard('主走廊','00',2.003,.344,0,2.574,0,'#dae8f7','up'));
      for(const s of [-1,1]){
        box(thermal,1.991*s,1.473,-2.115,.091,1.655,.342);
        box(bulb,1.875*s,1.6,-2.057,.044,1.522,.119);
        box(signal,.793*s,.022,-4.145,.04,.012,4.14);
      }
      arrow(0,-2.544,grip);arrow(0,-3.704,grip);
    });
    // A recessed instrument bay puts both diagrams in the same sight line
    // on a narrow screen, without turning the visitor or changing the lens.
    // The two low drawers and handholds still mark the physical wall.
    onWall(4.64,-3.225,0,()=>{
      at(-1.78,0,0,0,()=>bay(1.68,'cargo'));
      at(1.65,0,0,0,()=>bay(1.42,'air'));
      box(steel,0,.343,-.062,1.9,.721,.103);
      box(steel,0,2.886,-.062,1.9,.46,.103);
      box(rail,0,2.802,.098,1.911,.286,.346);
      box(lit,0,2.651,.147,1.523,.028,.236);
      at(0,1.674,0,0,()=>{
        const rim=octagon(.948,1.002,.071),collar=octagon(.858,.913,.149);
        const throat=octagon(.812,.87,.138),seat=octagon(.767,.818,.117);
        link(ice,rim,collar,.119,.166);
        link(seam,collar,throat,.166,.09);
        link(alloy,throat,throat,.09,-.19);
        link(rail,throat,seat,-.19,-1.247);
        link(seam,seat,seat,-1.247,-1.401);
        // Louvered sun hood, inset latch rails and the two coloured
        // channels under the display repeat the marks on the glass rack.
        for(let j=0;j<3;j++)box(seam,0,.842-.011*j,-.409-.224*j,1.107,.062,.048);
        for(const s of [-1,1]){
          box(steel,s*.914,0,.023,.094,2.016,.168);
          box(s<0?grip:mint,s*.809,-.037,-.12,.02,.991,.026);
          box(seam,s*.787,-.032,-.73,.039,.947,.062);
          box(alloy,s*.762,-.032,-.73,.022,.72,.029);
          box(seam,s*.337,-.826,-.78,.615,.069,.121);
          box(s<0?grip:mint,s*.337,-.79,-.78,.482,.016,.044);
          for(let j=0;j<4;j++)box(steel,s*.762,.324-.231*j,-1.25,.021,.124,.035);
        }
      });
      for(const s of [-1,1]){
        drawer(s*.457,.385,.029,.887,.493);
        handle(grip,s*.905,1.59,.147,.847,true);
        box(rail,s*.456,.714,.178,.91,.099,.277);
        box(alloy,s*.456,.759,.197,.876,.033,.18);
      }
      box(seam,0,1.667,-1.433,1.68,1.79,.071);
      box(alloy,0,1.526,-1.384,1.419,1.133,.044);
      box(black,0,1.526,-1.354,1.381,1.096,.024);
      placard('微重力實驗艙','01',1.317,.223,0,2.267,-1.351,'#ffc063');
      art('free-fall',0,1.526,-1.34,1.32,1.044,0,268,212,(ctx,w,h)=>{
        ctx.fillStyle='#0b2238';ctx.fillRect(-3,-3,w+6,h+6);
        ctx.strokeStyle='#15354a';ctx.lineWidth=1;
        for(let i=0;i<22;i++){
          ctx.beginPath();ctx.moveTo(i*14,0);ctx.lineTo(i*14,h);ctx.moveTo(0,i*14);ctx.lineTo(w,i*14);ctx.stroke();
        }
        ctx.font='bold 22px system-ui';ctx.fillStyle='#ffb949';ctx.fillText('01   /   μG',17,30);
        for(const [x,y,c] of [[69,124,'#ffbe54'],[199,90,'#61fff2']]){
          ctx.lineWidth=3;ctx.strokeStyle=c;ctx.strokeRect(x-43,59,86,91);
          ctx.fillStyle='#ffb336';ctx.beginPath();ctx.arc(x,y,11,0,2*pi);ctx.fill();
          ctx.textAlign='center';ctx.fillStyle='#eefaff';
          ctx.font='bold 23px "Noto Sans CJK TC",sans-serif';ctx.fillText(x===69?'地面固定':'自由落體',x,187);
        }
        ctx.strokeStyle='#b6d9e5';ctx.setLineDash([3,5]);ctx.beginPath();ctx.moveTo(23,90);ctx.lineTo(245,90);ctx.stroke();
      });
    });
    onWall(4.472,1.249,pi,()=>{
      for(let j=0;j<3;j++)onWall((j-1)*1.746,0,0,()=>bay(1.747,['air','port','cargo'][j]));
    });
    // Two transparent fall columns face the equipment preset. Their
    // demonstration beads follow the existing experiment's time control.
    onWall(deckPlan.rack[0]+.229,deckPlan.rack[2],-pi/2,()=>{
      box(alloy,.35,1.55,-.196,4.63,3.127,.075);
      box(rail,.35,1.51,-.112,4.53,2.975,.17);
      box(seam,0,1.475,-.035,1.611,2.924,.13);
      for(const side of [-1,1]){
        const x=side*.331,base=side<0?grip:mint;
        const rack=side<0?-1.329:1.729,w=side<0?.953:1.626;
        box(steel,rack,1.51,-.015,w,2.769,.103);
        box(bone,rack,1.68,.056,w-.087,1.487,.076);
        consolePanel(rack,1.982,.118,w-.18,.614,base);
        if(side<0){
          grille(rack,1.352,.147,.702,.391,8);
        }else{
          for(let i=0;i<4;i++){
            const y=1.145+.116*i;
            box(rail,rack,y,.128,1.318,.104,.071);
            for(let j=0;j<7;j++)box(j===i?mint:steel,rack+(j-3)*.162,y,.17,.096,.041,.019);
          }
        }
        drawer(rack,.629,.056,w-.094,.546);drawer(rack,2.613,.056,w-.094,.299);
        box(alloy,x,1.535,.056,.601,1.513,.157);
        box(black,x,1.522,.141,.544,1.14,.026);
        for(const f of [-1,1]){
          const u=x+.229*f;
          tube(steel,[u,1.025,.241],[u,2.069,.241],.028,.028,8);
          box(base,x+.207*f,1.554,.171,.014,.858,.017);
          const y=1.538+.513*f;
          tube(rail,[x,y-.058,.212],[x,y+.058,.212],.219,.219,20);
          tube(base,[x,y-.011,.212],[x,y+.011,.212],.225,.225,20);
        }
        for(let j=0;j<12;j++)box(j%3?alloy:ice,x-.15,1.17+j*.07,.169,j%3?.043:.084,.012,.012);
        drawer(x,.607,.047,.594,.47);
        box(navy,x,.856,.178,.58,.116,.08);
        for(let i=0;i<3;i++)box(i?steel:base,x+(i-1)*.131,.868,.226,.078,.04,.022);
        handle(grip,.755*side,1.547,.12,1.294,true);
      }
      box(rail,0,2.56,.185,1.439,.383,.451);
      placard('微重力台','01',1.342,.282,0,2.553,.445,'#ffc063');
      for(const [x,label] of [[-.331,'A 固定盒'],[.331,'B 對照盒']]){
        box(seam,x,2.258,.355,.608,.191,.151);
        box(steel,x,2.258,.437,.6,.183,.015);
        s.sign(label,x,2.258,.449,.571,.153,0,'#132638','#f0faff');
      }
      // The instrument rail marks the closest standing position. Keep
      // both beads in frame even at the end of the short portrait walk.
      const bar=deckPlan.rack[0]+.229-deckPlan.laboratory[1]-.32;
      for(const j of [-1.33,-.79,.79,2.01]){
        box(alloy,j,.43,bar-.49,.076,.095,.99);
        box(seam,j,.532,bar,.116,.313,.116);
        tube(steel,[j,.622,bar],[j,.82,bar],.047,.047,8);
        box(rail,j,.811,bar,.087,.121,.115);
      }
      for(const [a,b,color] of [[-1.489,-.85,alloy],[-.85,-.071,grip],[-.071,.071,alloy],
                                 [.071,.85,mint],[.85,2.177,alloy]]){
        tube(color,[a,.821,bar],[b,.821,bar],.046,.046,10);
      }
      box(rail,0,2.853,.021,1.571,.228,.42);
      box(lit,0,2.754,.326,1.332,.03,.254);
    });
  }

  // A clamped camera and a folding monitor flank the dark sill.
  // Keep the main optical axis free, including the lower side pane.
  function instrumentSill(){
    at(-.861,.551,-12.419,.279,()=>{
      tube(seam,[0,-.063,0],[0,.117,0],.123,.073,10);
      tube(thermal,[0,.073,0],[0,.121,0],.083,.083,10);
      tube(rail,[-.109,.129,0],[.109,.129,0],.085,.085,12);
      box(black,0,.291,0,.438,.258,.184);
      box(rail,0,.3,.091,.415,.224,.021);
      box(seam,-.184,.292,.009,.105,.264,.233);
      box(black,.001,.307,.108,.244,.165,.031);
      box(navy,.001,.301,.133,.208,.129,.026);
      for(let i=0;i<4;i++)box(i===0?route:alloy,.16,.224+.045*i,.116,.036,.024,.031);
      box(black,0,.447,.047,.173,.091,.118);
      box(rail,0,.448,.114,.136,.081,.075);
      box(navy,0,.448,.157,.092,.045,.016);
      tube(steel,[-.173,.422,.042],[-.173,.444,.042],.044,.044,10);
      tube(grip,[-.173,.444,.042],[-.173,.455,.042],.026,.026,10);
      const lens=(z,d,r,c)=>tube(c,[0,.305,z],[0,.305,z-d],r,r,14);
      lens(-.071,.454,.127,black);lens(-.079,.063,.135,steel);
      for(let i=0;i<6;i++)lens(-.173-i*.035,.021,.139,rail);
      lens(-.39,.09,.143,alloy);lens(-.431,.021,.147,signal);
      lens(-.454,.123,.153,seam);
      const tether=[[-.196,.364,.12],[-.257,.318,.158],[-.317,.142,.134],[-.378,.043,.094],[-.444,-.047,.054]];
      for(let i=1;i<tether.length;i++)tube(thermal,tether[i-1],tether[i],.012,.012,6);
    });
    at(.84,.479,-12.513,-.263,()=>{
      box(rail,0,.102,0,.579,.211,.071);
      tube(seam,[-.319,.139,0],[.319,.139,0],.054,.054,10);
      box(black,0,.303,-.014,.633,.364,.076,-.216);
      box(steel,0,.303,.022,.611,.329,.02,-.216);
      box(navy,0,.303,.035,.589,.308,.011,-.216);
      art('observation-console',0,.303,.051,.564,.286,0,174,88,(ctx,w,h)=>{
        ctx.fillStyle='#081a30';ctx.fillRect(-3,-3,w+6,h+6);
        ctx.beginPath();ctx.arc(w*.4,190,142,0,2*pi);
        ctx.fillStyle='#184876';ctx.fill();
        ctx.strokeStyle='#41dbf2';ctx.lineWidth=2;ctx.stroke();
        ctx.strokeStyle='#d6f6ff';ctx.lineWidth=1;
        ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(6,48);ctx.lineTo(w-6,48);ctx.stroke();
        ctx.fillStyle='#91f2ed';ctx.font='600 23px system-ui';ctx.fillText('400 km',10,32);
        ctx.fillStyle='#f5ab37';ctx.beginPath();ctx.arc(148,18,5,0,2*pi);ctx.fill();
      },navy,-.216);
      box(route,.254,.499,-.044,.08,.012,.014);
    });
  }

  function observation(){
    const lip=-12.076,z=-13.76;
    spine(lip,-8.19,2.283,4);
    for(const k of [-1,1]){
      onWall(k*2.283,-10.102,-k*pi/2,()=>{
        shellWithPort(0,1.589,0,.744,4.006,3.173);
        box(seam,0,.508,.097,3.97,.76,.264);
        box(steel,0,.807,.194,3.901,.192,.278);
        for(const i of [-1,1]){
          handle(route,i*.93,.833,.298,1.411);
          consolePanel(i*1.368,1.676,.073,.842,.607);
          drawer(i*1.216,.466,.241,1.212,.36);
        }
        grille(0,.498,.245,.867,.204,4);
        box(rail,0,2.754,.135,4,.65,.25);
        box(ice,0,2.66,.247,3.877,.308,.172);
        box(mint,0,2.577,.34,3.618,.033,.015);
        box(seam,0,.182,.223,3.933,.041,.121);
      });
      box(steel,k*2.143,1.55,-8.16,.377,3.138,.214);
      box(rail,k*1.991,1.55,-8.746,.394,3.099,.256);
      box(steel,k*1.975,1.55,-8.745,.372,3.112,.314);
      box(mint,k*1.776,1.67,-8.739,.042,1.313,.087);
      box(rail,k*1.891,2.906,-10.135,.702,.336,3.937,0,0,k*.47);
      box(lit,k*1.714,2.691,-10.214,.122,.037,3.512,0,0,k*.47);
      handle(grip,k*1.821,1.502,-11.657,.799,true);
      box(alloy,k*1.832,1.446,-11.802,.215,1.16,.271);
    }
    // Six sloping lights and a round centre. Connect the corner shoulders
    // of the rectangular hull to this hexagon without sealing the view.
    at(0,1.55,0,0,()=>{
      const hex=(angle,u)=>[Math.cos(angle)*2.291*u,Math.sin(angle)*1.798*u,lip];
      const rim=(angle,r,at)=>[Math.cos(angle)*r,Math.sin(angle)*r,at];
      s.part({visor:true},()=>{
        for(let i=0;i<6;i++){
          const a=i*pi/3,b=a+pi/3;
          s.face(navy,hex(a,1),hex(b,1),rim(b,1.227,z),rim(a,1.227,z));
        }
        for(let i=0;i<48;i++){
          const at=angle=>rim(angle,1.021,z-.067);
          s.face(navy,at(i*pi/24),at((i+1)*pi/24),[0,0,z-.067]);
        }
      });
      for(let i=0;i<6;i++){
        const a=i*pi/3,b=a+pi/3;
        const p=hex(a,1),q=hex(b,1);
        if(i%3!==1){
          face(rail,p,q,[Math.sign(Math.cos(a))*2.298,Math.sign(Math.sin(a+.502))*1.575,lip]);
        }
        tube(rail,p,q,.101,.101,8);
        tube(steel,hex(a,.964),hex(b,.964),.047,.047,8);
        tube(seam,p,rim(a,1.275,z),.128,.099,8);
        tube(alloy,hex(a,.953),rim(a,1.208,z+.126),.073,.059,8);
        tube(ice,hex(a,.933),rim(a,1.184,z+.17),.021,.023,6);
        box(rail,...hex(a,.981),.248,.248,.249,0,0,a);
        // External louvre hinges on the rim of each pane.
        const end=rim(a,1.31,z+.045);
        tube(steel,end,rim(a,1.225,z+.23),.121,.077,6);
      }
      hoop(rail,1.314,1.289,z-.151,.24,48);
      hoop(ice,1.292,1.231,z+.081,.079,48);
      hoop(steel,1.232,1.121,z+.16,0,48);
      hoop(seam,1.122,1.057,z+.161,-.029,48);
      hoop(alloy,1.057,1.009,z+.133,-.145,48);
      hoop(black,1.009,.995,z-.012,-.151,48);
      hoop(route,.996,1.041,z-.16,-.086,48);
      rivets(1.172,z+.161,24);
      for(const sign of [-1,1]){
        box(seam,.742*sign,.958,z+.197,.245,.117,.114,0,0,-sign*.588);
        box(grip,.742*sign,.958,z+.26,.16,.065,.023,0,0,-sign*.588);
        box(seam,sign*1.15,0,z+.156,.181,.303,.161);
        box(mint,sign*1.15,0,z+.25,.03,.185,.037);
      }
    });
    // Recessed waist-high sill. The visual axis at 1.55 m stays clear.
    box(seam,0,.169,-12.365,2.972,.378,.561);
    box(alloy,0,.408,-12.423,2.755,.167,.611,-.29);
    box(black,0,.494,-12.436,2.653,.031,.443,-.29);
    handle(route,0,.417,-12.175,1.982);
    for(const k of [-1,1]){
      box(navy,k*.668,.537,-12.541,.665,.049,.281,-.29);
      for(let j=0;j<4;j++)box(j===0?grip:ice,k*(1.116+j*.052),.548,-12.553,.025,.036,.201,-.29);
      box(mint,k*.641,.568,-12.571,.528,.017,.021,-.29);
    }
    instrumentSill();
    placard('地球觀測','02',1.507,.272,0,2.781,-11.84,'#68eedc');
  }
  ({corridor,laboratory,observation})[zone]();
}

export function stationInterior(wings){
  const scene=new T.Scene();
  scene.name='Orbital station • visitor deck';
  const cabin=new T.Group(),meter={bytes:0,peak:0};
  scene.add(cabin);
  const items=[],windows=new T.Scene(),glass=glazing();
  windows.name='Pressure glass and test cylinders';
  // Close each zone's writers before allocating the next. This keeps
  // every fitting, with a tighter atlas and room for hand-held photos.
  duringBuild(meter,()=>{
    for(const zone of ['corridor','laboratory','observation']){
      const work=studio(items,0,0,0,46);
      build(work,zone);work.finish();
    }
  });
  const opaque=cabinSurface(T.FrontSide),trim=cabinSurface(T.DoubleSide);
  for(const m of items){
    if(m.userData.visor||m.userData.architecture==='glass'){
      m.name=m.userData.visor?'Seven observation panes':'Side ports';
      m.geometry.computeVertexNormals();
      m.material=glass;
      windows.add(m);
      continue;
    }
    if(m.userData.architecture==='shell'){
      m.name='Transit, research rack and observation ports';
      m.material=opaque;
    }else if(m.userData.architecture==='detail'){
      m.name='Aperture rims, reveals and guidance markings';
      m.material=trim;
    }else m.name='Navigation and experiment labels';
    cabin.add(m);
  }
  const screen=installScreen(cabin);
  const beads=[];
  const cylinder=new T.CylinderGeometry(.181,.181,1.031,28,1,true);
  const ball=new T.SphereGeometry(.091,24,16);
  const finish=new T.ShaderMaterial({
    vertexShader:`
      varying vec3 N,P;
      void main(){
        N=normal;
        P=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
      }`,
    fragmentShader:`
      varying vec3 N,P;
      void main(){
        vec3 n=normalize(N),v=normalize(cameraPosition-P),l=normalize(vec3(-.55,.89,-.42));
        float lambert=max(0.,dot(n,l));
        float glitter=pow(max(0.,dot(n,normalize(v+l))),48.);
        vec3 c=mix(vec3(.38,.075,.008),vec3(1.,.65,.116),lambert);
        c+=vec3(.21,.32,.42)*max(0.,-n.y)+vec3(.1,.17,.23)*(1.-abs(dot(v,n)));
        gl_FragColor=vec4(c+vec3(glitter),1.);
        #include <colorspace_fragment>
      }`
  });
  for(const side of [-1,1]){
    const mesh=new T.Mesh(ball,finish);
    mesh.name=side===-1?'Fixed chamber':'Falling chamber';
    mesh.position.set(deckPlan.rack[0],1.766,deckPlan.rack[2]+side*.331);
    cabin.add(mesh);beads.push(mesh);
    const column=new T.Mesh(cylinder,glass);
    column.name='Quartz column';
    column.position.set(mesh.position.x,1.536,mesh.position.z);
    windows.add(column);
  }
  const panel=wings?.clone();
  if(panel){
    // Pull the truss through the side windows into the deck's enlarged
    // coordinate system. Its real depth produces parallax when walking.
    panel.rotation.set(.215,-1.07,-.208);
    panel.position.set(-10.856,-4.341,-3.769);panel.scale.setScalar(1.129);
    scene.add(panel);
  }
  // Each instrument has its own physical indicator. The thin white
  // pointer marks the balance point even when the bars share a colour.
  const bars={},bar=new T.BoxGeometry(1,.057,.017);
  for(const key of ['hatch','air','power']){
    const base=new T.Group(),back=key==='hatch';
    base.position.set(back?0:key==='air'?-1.693:1.693,back?2.063:1.967,back?4.84:deckPlan[key][2]);
    base.rotation.y=back?pi:key==='air'?pi/2:-pi/2;
    const lit=new T.Mesh(bar,new T.MeshBasicMaterial());
    const target=new T.Mesh(bar,new T.MeshBasicMaterial({color:0xffffff}));
    target.scale.set(.016,1.7,1);target.position.z=.014;
    base.add(lit,target);cabin.add(base);
    bars[key]={lit,target,width:back?.768:1.22};
  }
  function reading(key,{needle,neutral}){
    const {lit,target,width}=bars[key];
    lit.visible=needle>0;
    lit.scale.x=width*needle;lit.position.x=width*(needle-1)/2;
    lit.material.color.set(needle<neutral?grip:mint);
    target.position.x=width*(neutral-.5);
  }
  reading('hatch',{needle:9/25,neutral:16/25});
  reading('air',{needle:3/8,neutral:4/8});
  reading('power',{needle:.4,neutral:.6});
  function release(time,sample){
    // At rest both balls start 60 cm above the stop. The bench already
    // accounts for contact and returns relative displacement in metres.
    const start=1.166+(sample?.gap??.6);
    beads[0].position.y=start-(sample?.a.down??Math.min(.6,4.9*time*time));
    beads[1].position.y=start-(sample?.b.down??0);
  }
  function dispose(){
    panel?.removeFromParent();
    disposeBlock(windows);disposeBlock(cabin);
  }
  return {scene,windows,cabin,screen,meter,release,reading,dispose};
}
