// These fittings stream with the building; dimensions and guides are in
// exhibition-plan. One real work owns one length of the gallery.
import {studio} from './studio.js';
const metal=0x324a52,gold=0xdab37b,ivory=0xffedc6,glow=0xfff5dd;
const tau=Math.PI*2,sides=[-1,1];
const palettes={
  museum:[0x195754,0xe7d8ba,0xb49165,'#13454a'],
  'art-gallery':[0x713854,0xe1c5b4,0xa65239,'#642744'],
  physics:[0x195c6e,0xb9d6d1,0x4c8081,'#134554']
};

// Split only the wall which actually receives the gallery. Without a
// collection the caller retains its original solid rear wall.
export function galleryEntrance(s,run,left,right,top,colour){
  const {x,front,gate,items,host}=run;
  const [paint,,,ink]=palettes[host];
  for(const [a,b] of [[left,x-gate],[x+gate,right]])
    s.box(colour,(a+b)/2,top/2,front,b-a,top+.069,.211);
  s.box(colour,x,(top+3.03)/2,front,gate*2+.018,top-3.009,.212);
  for(const d of sides){
    s.box(paint,x+gate*d,1.665,front,.123,3.338,.411);
    s.box(gold,x+(gate-.075)*d,1.568,front,.028,3.106,.346);
  }
  s.box(paint,x,3.351,front,gate*2+.496,.745,.415);
  s.box(glow,x,2.971,front,2*gate,.045,.319);
  s.sign('↑ '+items[0].record.title,x,3.34,front+.217,2*gate+.218,.521,0,ink);
  s.sign('↑ 回主廳',x,3.34,front-.217,2*gate+.218,.521,Math.PI,ink);
}

function vessel(s,{size,glaze,trim,profile,handles}){
  const [w,d,h]=size,r=Math.min(w*.385,d*.462);
  const lift=t=>h*t;
  for(let i=1;i<profile.length;i++){
    const [y,a]=profile[i-1],[z,b]=profile[i];
    s.tube(glaze,[0,lift(y),0],[0,lift(z),0],r*a,r*b,24);
    if(i%2||i===profile.length-1)s.ring(trim,0,lift(z),0,r*b,.029,Math.PI/2);
  }
  const rim=r*profile.at(-1)[1];
  s.tube(0x322426,[0,h,0],[0,h+.007,0],rim-.038,rim-.038,24);
  for(const d of sides)if(handles){
    const curve=[[.389,.828],[.894,.922],[1.121,.811],[.98,.588]];
    for(let i=1;i<curve.length;i++){
      const p=([u,y])=>[r*d*u,lift(y),0];
      s.tube(glaze,p(curve[i-1]),p(curve[i]),.083,.083,8);
    }
  }
  const y=.491;
  const i=profile.findIndex(p=>p[0]>=y);
  const [a,l]=profile[i-1],[b,m]=profile[i];
  const rx=r*(l+(m-l)*(y-a)/(b-a));
  for(let k=0;k<20;k++){
    s.group(0,lift(y),0,k*tau/20,()=>{
      s.box(trim,0,0,rx,.171,.17,.052,0,0,Math.PI/4);
      s.box(ivory,0,0,rx+.023,.064,.063,.029,0,0,Math.PI/4);
    });
  }
}
function screen(s,{size,colours}){
  const [w,d,h]=size;
  for(const [i,tint] of colours.entries()){
    const span=w/(colours.length+.94);
    const x=(i-(colours.length-1)/2)*span,z=.307*d*Math.cos(i*2.747);
    s.group(x,0,z,Math.cos(i*3)*.264,()=>{
      const top=h*(.782+.211*Math.sin(i*1.529));
      s.pane(0,top/2,0,1.765*span,top,0,tint);
      for(const side of sides)s.box(metal,side*.886*span,top/2,0,.048,top,.067);
      for(const y of [.074,top])s.box(tint,0,y,0,1.829*span,.138,.094);
      for(let j=0;j<3;j++){
        const a=.248*top+j*.473;
        s.box(tint,0,a,.016,.187,1.756*span,.083,0,0,i%2?1.217:-1.217);
      }
      s.ring(tint,0,top*.601,.079,.648*span,.054);
    });
  }
}
function waves(s,{size,phase}){
  const [w,d,h]=size;
  s.box(0x152d3c,0,h/2,-d*.197,w,h,.159);
  for(let i=-5;i<=5;i++)s.box(0x355460,w*i*.087,h/2,-d*.197+.091,.014,h*.92,.02);
  const traces=[a=>Math.sin(a),a=>Math.sin(a+phase),a=>Math.sin(a)+Math.sin(a+phase)];
  for(const [i,f] of traces.entries()){
    const center=h*(.822-.301*i),z=(i-1)*.176;
    const p=t=>[(t-.5)*w*.924,center+.073*h*f(t*2*tau),z];
    s.box(0x899899,0,center,z,w*.947,.014,.029);
    for(let j=0;j<36;j++)s.tube([0x4bd6c8,0xffb253,glow][i],p(j/36),p((j+1)/36),.03,.03,5);
  }
}
function crystal(s,{size,colours}){
  const [w,d,h]=size;
  for(let i=0;i<colours.length;i++){
    const a=(i/Math.max(1,colours.length-1)-.5),x=a*w*.668,z=.207*d*Math.cos(i*2.4);
    const rise=h*(1-.771*Math.abs(a)),r=Math.min(w/colours.length*.34,d*.25);
    const p=k=>[x+r*Math.sin(k*tau/6),0,z+r*Math.cos(k*tau/6)];
    const q=k=>[p(k)[0]+a*.232,rise*.794,p(k)[2]-.125];
    for(let j=0;j<6;j++){
      s.face(colours[i],p(j),p(j+1),q(j+1),q(j));
      s.face(j%2?ivory:colours[i],q(j),q(j+1),[x+a*.25,rise,z-.14]);
    }
  }
}
const forms={vessel,screen,waves,crystal};
function room(s,run,work,last){
  const {x,y,half:r,height:h,host}=run;
  const [accent,wall,trim,ink]=palettes[host];
  const {near,back,z,step,record}=work;
  const {title,form,size:[w,d]}=record;
  const b=s.box,length=near-back,mid=(near+back)/2;
  s.group(x,y,mid,0,()=>{
    b(wall,0,.005,0,2*r,.178,length);
    b(0xe5e4d5,0,h,0,2*r,.148,length);
    const panels=work.lights;
    for(const side of sides){
      const u=r*side;
      b(wall,u,h/2,0,.171,h,length);
      b(accent,u-side*.11,.364,0,.096,.535,length);
      b(gold,u-side*.127,.638,0,.092,.037,length);
      b(trim,u-side*.596,.097,0,.093,.006,length);
      b(metal,u-side*1.216,h-.124,0,.215,.136,length);
      for(let i=0;i<panels;i++){
        const at=length*((i+.5)/panels-.5);
        b(trim,u-side*.104,h/2,at,.079,h-.057,.049);
        s.lit(()=>b(glow,u-side*1.216,h-.207,at,.156,.049,length/panels-.123));
        s.pool(0x5d5641,u-side*.893,.102,at,.813,.816);
      }
    }
    b(accent,0,h-.18,.5*length-.079,r*2,.266,.143);
    b(gold,0,.097,.5*length-.053,r*2,.006,.067);
    if(last){
      b(accent,0,h/2,-.5*length,2*r,h,.173);
      for(let j=-4;j<=4;j++)b(trim,j*r*.213,h/2,-.5*length+.109,.068,h-.093,.046);
      for(const side of sides){
        b(metal,side*(r-1.126),2.315,-.5*length+.196,1.981,.738,.172);
        s.sign('回主廳',side*(r-1.126),2.315,-.5*length+.29,1.876,.531,0,ink);
      }
    }
  });
  s.group(x,y,z,0,()=>{
    b(metal,0,.201,0,w,.217,d);
    b(accent,0,.345,0,w-.062,.126,d-.057);
    b(gold,0,.408,0,w-.117,.027,d-.093);
    s.group(0,.425,0,0,()=>forms[form](s,record));
    const at=work.labelZ-z,cy=work.labelY;
    b(accent,0,cy,at,3.056,.617,.134);
    for(const side of sides){
      b(metal,side*1.303,(h+cy)/2,at,.046,h-cy,.052);
      s.sign(step+' · '+title,0,cy,at+.071*side,2.944,.522,side<0?Math.PI:0,ink);
    }
    for(const side of sides){
      b(accent,side*(r-.143),2.227,0,.121,1.425,2.43);
      s.sign(title,side*(r-.213),2.427,0,2.203,.434,-side*Math.PI/2,ink);
      s.sign((side<0?'← ':'')+'回主廳'+(side>0?' →':''),side*(r-.213),1.914,0,2.003,.369,-side*Math.PI/2,ink);
    }
  });
}
export function* exhibitionMeshes(list,site,runs){
  for(const run of runs){
    for(const [i,work] of run.items.entries()){
      const s=studio(list,0,0,0,43);
      s.group(site.position[0],0,site.position[1],site.heading,()=>room(s,run,work,i===run.items.length-1));
      s.finish();
      yield;
    }
  }
}
