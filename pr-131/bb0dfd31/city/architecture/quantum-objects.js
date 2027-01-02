// Equipment occupies local fixture bounds, not independent scenes.
import {openingOffsets} from '../slit-apparatus.js';
import {lineBench} from '../power/line-model.js';
export {lineBench};
import {labKeys,tallies,plateDepth,plateSlots} from './quantum-layout.js';
// A paper log and a histogram from the live shot buffers. No re-sampling,
// extra persistence, inferred particle tracks or second experiment session.

export const columns=36;
export function countColumns(session,equal){
  const counts=tallies(session),common=Math.min(...counts);
  let peak=0;
  const data=labKeys.map((key,r)=>{
    const bins=Array(columns).fill(0);
    const count=equal?common:counts[r];
    const samples=session?.experiments[key].hits;
    for(let j=0;j<count;j++){
      // The detector camera looks along +X. Screen right is +Z, and
      // the existing detector maps the first sample coordinate to 0.5-x.
      const index=columns-1-Math.min(columns-1,Math.floor(samples[j][0]*columns));
      peak=Math.max(peak,++bins[index]);
    }
    return bins;
  });
  return {counts,common,peak,data};
}

// One front-facing quad per segment. Change just the upper vertices,
// so a count of zero occupies no area and release owns the same buffers.
function digitsLayer(s,purpose,draw,wall=false){
  s.part({readout:purpose,wall},()=>{
    const quad=(c,x,y,z,w,h)=>s.face(c,[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]);
    draw(quad);
  });
}
export const rowY=r=>2.875-r*.901;
export function bars(s){
  digitsLayer(s,'plot',quad=>{
    for(let row=0;row<3;row++){
      const w=3.55/columns;
      for(let k=0;k<columns;k++)quad([0xe9cb8a,0x66dace,0xf29874][row],
        -1.282+k*w,rowY(row)-.284,.229,w*.823,.562);
    }
  });
}
const segments=[63,6,91,79,102,109,125,7,127,111];
export const digitY=r=>2.516-r*.594;
export function display(s,purpose,x,color,wall=false){
  digitsLayer(s,purpose,quad=>{
    for(let row=0;row<3;row++)for(let digit=0;digit<4;digit++){
      const a=x+digit*.242,y=digitY(row);
      for(const [u,v,w,h] of [
        [0,.147,.156,.025],[.144,.012,.026,.124],[.144,-.137,.026,.126],[0,-.173,.156,.025],
        [-.013,-.137,.026,.126],[-.013,.012,.026,.124],[0,-.012,.156,.024]
      ])quad(color,a+u,y+v,.134,w,h);
    }
  },wall);
}
export function updateReadout(mesh,values,peak){
  const {position:p}=mesh.geometry.attributes;
  const plot=mesh.userData.readout==='plot';
  const size=4*7;
  for(let i=0;i<p.count/4;i++){
    const k=i*4;
    let height=0;
    if(plot){
      height=peak ? .562*values[Math.floor(i/columns)][i%columns]/peak:0;
    }else{
      const count=values?.[Math.floor(i/size)];
      const place=10**(3-Math.floor(i%size/7));
      // Dashes mean no reading. Leave leading zeroes blank.
      const mask=count==null?64:count<place&&place>1?0:segments[Math.floor(count/place)%10];
      const segment=i%7;
      if(mask&(1<<segment))height=[.025,.124,.126,.025,.126,.124,.024][segment];
    }
    const y=p.getY(k)+height;
    p.setY(k+2,y);p.setY(k+3,y);
  }
  p.needsUpdate=true;
}


const dark=0x112638,steel=0x455866,chrome=0x9ebcc1,ink=0x0b323f,teal=0x116f70,
  ice=0x9ee2d0,gold=0xffc36a,pale=0xf3eee0,oak=0xb26a37,blue=0x237a93;
const names=['單縫','雙縫','雙縫＋路徑標記'];
const codes=[gold,ice,0xf38e68];
const sides=[-1,1];
// Low-poly instrument trim. These cues live inside each existing mount.
// No extra signs, textures or luminous "hits" along the electron path.
const brass=0xd6974b,porcelain=0xf9eac0,indigo=0x35457b,violet=0x593962;
function rim(s,x,y,z,r,border,c,from=0,to=2*Math.PI,n=24){
  const pt=(i,d)=>{
    const a=from+i*(to-from)/n;
    return [x+Math.cos(a)*d,y+Math.sin(a)*d,z];
  };
  for(let j=0;j<n;j++)s.face(c,pt(j,r),pt(j+1,r),pt(j+1,r-border),pt(j,r-border));
}
function consoleBase(s,w,z,d,col){
  const b=s.box;
  b(dark,0,.221,z,w-.435,.25,d-.347);
  s.soft(steel,0,.535,z,w-.284,.544,d-.142,.096);
  for(const t of sides){
    const x=t*(w/2-.444);
    b(dark,x,.531,z,.408,.449,d-.081);
    for(let j=0;j<5;j++)b(chrome,x,.358+j*.08,z+d/2-.023,.313,.018,.043);
    b(col,x-t*.314,.545,z+d/2-.062,.056,.489,.03);
  }
  s.soft(dark,0,.762,z,w,.193,d,.076);
  b(col,0,.796,z+d/2,.942*w,.041,.024);
  b(0x718391,0,.869,z,w-.128,.042,d-.09);
}
function panel(s,width,y,z,h,c){
  s.soft(ink,0,y,z,width,h,.158,.159);
  s.soft(c,0,y,z+.083,width-.087,h-.092,.061,.115);
  s.soft(dark,0,y,z+.137,width-.159,h-.158,.077,.117);
  for(const d of sides)for(const t of sides){
    s.oval(chrome,d*(width/2-.143),y+t*(h/2-.158),z+.184,.026,.026,.019);
  }
}
function pushButton(s,x,y,z,color){
  s.tube(ink,[x,y,z],[x,y+.055,z],.117,.122);
  s.tube(color,[x,y+.059,z],[x,y+.102,z],.089,.079,14);
}
export function apparatus(s){
  const b=s.box,q=Math.PI/2;
  // This is the live table. The slit, marked sensors, arrivals and wave
  // pulse still come exclusively from the island's slit apparatus.
  consoleBase(s,3.98,0,1.85,ice);
  for(const d of sides){
    b(chrome,0,.906,d*.792,3.755,.041,.038);
    for(let j=-9;j<=9;j++)b(dark,j*.195,.928,d*.791,.012,.008,j%3?.068:.119);
  }
  for(const x of [-1.255,0,1.302])b(oak,x,.907,0,.206,.036,1.448);
  // Source head stops at the nozzle. There is no track from it to a hit.
  s.soft(teal,-1.306,1.15,0,.56,.423,.617,.09,0,q);
  s.tube(steel,[-1.771,1.159,0],[-1.562,1.159,0],.128,.173,14);
  s.tube(ink,[-1.009,1.161,0],[-.858,1.161,0],.166,.119,14);
  s.tube(gold,[-.857,1.161,0],[-.833,1.161,0],.084,.084,14);
  for(let j=0;j<4;j++)b(dark,-1.495+j*.063,1.162,.283,.033,.191,.016);
  b(ice,-1.125,1.176,.285,.085,.089,.02);
  // Concentric armatures at the source end like the bell of a brass horn.
  // The upper halves frame the emitter from behind and never cross the beam.
  const cx=-1.077;
  for(const d of sides){
    b(ink,cx+d*.68,1.14,-.823,.156,.48,.153);
    b(brass,cx+d*.68,1.347,-.823,.181,.076,.185);
  }
  for(const [r,w,t,c] of [[.87,.186,-.883,teal],[.876,.037,-.878,gold],
    [.736,.043,-.874,ice],[.608,.034,-.82,brass],[.515,.053,-.817,ice]]){
    rim(s,cx,1.208,t,r,w,c,0,Math.PI,20);
  }
  for(let i=1;i<14;i++){
    const a=i*Math.PI/14;
    b(i%2?0x58aca1:porcelain,cx+.798*Math.cos(a),1.208+.798*Math.sin(a),
      -.859,.047,i%2?.055:.1,.053,0,0,a-q);
  }
  for(const x of [-1.565,-1.055])s.ring(brass,x,1.15,0,.306,.032,0,q);
  // One face on a swivel. Its base and the names stay on the bench.
  // The same transform is applied to the registered hits, including in software.
  s.part({slitPanel:true,localGeometry:true},()=>{
    s.soft(ink,1.307,1.52,0,1.712,1.395,.137,.067,0,-q);
    b(0x0d2330,1.232,1.52,0,.019,1.237,1.547);
    for(const d of sides){
      b(teal,1.303,1.52,d*.865,.108,1.021,.025);
      b(ice,1.238,1.52,d*.807,.008,.233,.018);
    }
  });
  b(dark,1.515,.97,.389,.59,.112,.416);
  b(chrome,1.564,1.136,.386,.114,.31,.114);
  b(teal,1.564,1.241,.386,.14,.071,.14);
  for(const d of sides)b(steel,1.318,.92,d*.651,.312,.107,.195);
  for(const [x,tag] of [[-1.25,'電子源'],[0,'狹縫'],[1.3,'偵測屏']]){
    b(dark,x,.701,.921,.926,.231,.066);
    s.sign(tag,x,.704,.965,.892,.217,0,'#143648');
  }
}

// Apertures are holes, never strokes on a plate. Their centres have
// exactly the same separation as the plate mounted on the experiment.
function cut(s,key,x,y,z,k){
  const b=s.box,open=openingOffsets(key),edge=.087;
  let a=-.66;
  for(const o of open){
    const h=o-edge;
    b(ink,x+k*(a+h)/2,y,z,(h-a)*k,1.183*k,.108);
    for(const d of sides)b(gold,x+(o+d*(edge+.014))*k,y,z+.063,.028*k,1.151*k,.023);
    if(key==='marked'){
      b(0xf28b46,x+o*k,y+.605*k,z+.069,.197*k,.154*k,.149);
      b(0xf28b46,x+o*k,y-.469*k,z+.082,.038*k,.25*k,.097);
    }
    a=o+edge;
  }
  b(ink,x+k*(a+.66)/2,y,z,(.66-a)*k,1.183*k,.108);
  for(const t of sides)b(steel,x,y+t*.61*k,z,1.388*k,.068*k,.164);
}
export function plates(s){
  const b=s.box;
  consoleBase(s,4.596,.054,1.222,gold);
  panel(s,4.589,2.225,-.397,2.843,oak);
  // The brass sun and folded shutters frame real, open apertures.
  for(const d of sides){
    for(let j=0;j<5;j++){
      const x=d*(1.238+j*.204),h=.52-.075*j;
      b(j%2?oak:gold,x,3.24+h/2,-.18,.136,h,.071,0,0,-d*.215);
    }
    b(brass,d*2.194,2.126,-.168,.081,2.103,.075);
  }
  rim(s,0,3.375,-.153,.72,.365,0xb95c25,0,Math.PI,20);
  rim(s,0,3.375,-.149,.742,.053,gold,0,Math.PI,20);
  for(let j=1;j<12;j++){
    const a=j*Math.PI/12;
    b(j%2?gold:porcelain,.518*Math.cos(a),3.375+.518*Math.sin(a),
      -.137,.041,j%2?.275:.214,.032,0,0,a-Math.PI/2);
  }
  for(const [i,slot] of plateSlots.entries()){
    const {mode:key,x}=slot;
    b(porcelain,x,2.438,-.189,1.316,1.424,.047);
    b(dark,x,1.205,-.176,1.346,.53,.063);
    for(const t of sides)s.tube(chrome,[x+t*.574,.914,.001],[x+t*.574,1.985,.001],.036);
    cut(s,key,x,2.441,plateDepth.face-.057,.936);
    s.sign(names[i],x,1.371,plateDepth.sign,1.336,.274,0,['#62431c','#0a4c46','#743827'][i]);
    b(steel,x,1.024,.041,1.285,.217,.449);
    pushButton(s,x+.49,.892,plateDepth.cap,codes[i]);
    s.part({plate:key},()=>{
      s.sign('已裝上',x-.118,1.018,plateDepth.strip,.883,.246,0,'#fcbd61','#112835');
      for(const t of sides)b(gold,x+t*.658,2.422,.129,.047,1.437,.05);
      b(gold,x,3.137,.131,1.365,.048,.049);
      b(gold,x,1.714,.131,1.365,.048,.049);
    });
  }
  b(brass,0,3.411,-.058,2.268,.424,.093);
  s.sign('狹縫準備室',0,3.412,-.007,2.143,.365,0,'#183448');
}
export function consoleDesk(s){
  const b=s.box;
  consoleBase(s,3.858,.053,1.269,0x80bbff);
  panel(s,3.819,2.145,-.326,2.597,indigo);
  // Two equally sized optical housings. No painted-on measurements.
  for(const t of sides){
    const x=t*1.433,y=3.298,metal=t<0?0x80e5ff:gold;
    s.tube(indigo,[x,y,-.315],[x,y,-.065],.51,.475,20);
    s.tube(dark,[x,y,-.062],[x,y,.038],.398,.344,20);
    rim(s,x,y,.04,.383,.054,metal);
    rim(s,x,y,.044,.26,.148,t<0?0x2786ae:0xb56b3f);
    rim(s,x,y,.045,.251,.041,porcelain,.619,2.253,8);
    b(indigo,1.731*t,1.955,-.093,.115,1.759,.121);
    b(metal,1.731*t,1.955,-.025,.046,1.694,.016);
  }
  b(indigo,0,3.13,-.116,2.184,.61,.069);
  s.sign('同量比較台',0,3.132,-.07,1.906,.381,0,'#243a65');
  // The three numbers show actual sample counts, including the initial zeroes.
  for(let r=0;r<3;r++){
    const h=digitY(r);
    b(steel,0,h,-.129,3.329,.49,.045);
    b(dark,.89,h,-.089,1.439,.454,.071);
    b(codes[r],-1.589,h,-.039,.048,.347,.049);
    s.sign(names[r],-.708,h,.019,1.579,.328,0,'#203647');
  }
  display(s,'totals',.464,ice);
  for(const t of sides){
    const x=t*1.324;
    b(steel,x,.976,.226,.594,.179,.412);
    b(dark,x,.976,.443,.545,.135,.028);
    for(let j=0;j<3;j++)b(j===1?gold:ice,x-.149+j*.149,.978,.471,.062,.076,.028);
  }
  pushButton(s,0,.899,.404,gold);
  s.sign('落點數',0,.722,.703,1.228,.225,0,'#143342');
}
export function charts(s){
  const b=s.box;
  panel(s,5.161,2.05,-.123,3.682,violet);
  // A violet spectrograph frame around three real distributions. Leave
  // the plot area completely empty until the learner actually emits.
  b(violet,0,3.591,.066,4.96,.443,.017);
  b(violet,0,.513,.064,4.96,.412,.017);
  for(const t of sides){
    const x=t*2.49;
    b(0x976999,x,2.055,.085,.092,3.244,.055);
    for(let j=0;j<7;j++){
      const h=.088+j*.026;
      b([0x96dbcb,0x79d2e9,0x7e9fe4,0xc498e6,0xf49588,0xffaf68,0xfede9f][j],
        t*(.96+j*.191),.505,.096,.122,h,.019);
    }
  }
  s.sign('落點分布',-1.279,3.598,.086,1.798,.354,0,'#493052');
  for(let i=0;i<3;i++){
    const y=rowY(i);
    b([0x3a3038,0x0d353e,0x382633][i],.49,y,.075,3.626,.702,.026);
    for(const t of sides)b(codes[i],-1.885,y+t*.236,.113,.968,.038,.054);
    b(chrome,.49,y-.311,.105,3.621,.029,.047);
    s.sign(names[i],-1.922,y,.166,1.1,.261,0,'#203647');
    for(let k=0;k<=4;k++)b(steel,-1.278+.887*k,y,.12,.018,.663,.025);
  }
  bars(s);
  for(const active of [false,true])s.part({channel:'labGraph',active},()=>{
    s.sign(active?'相同點數':'全部落點',1.32,3.597,.117,1.853,.353,0,active?'#a45c28':'#1d695f');
  });
  s.sign('偵測屏位置',0,.505,.091,1.715,.293,0,'#493052');
}
export function record(s){
  const b=s.box;
  panel(s,5.627,2.152,-.155,3.318,oak);
  s.part({livePanel:true},()=>{
    // A wall-sized bound notebook with ruled pages and gilt spiral rings.
    b(0x8d442b,0,2.151,.028,5.493,3.218,.009);
    b(porcelain,0,2.145,.034,5.263,3.073,.003);
    for(let j=-4;j<=4;j++){
      const x=j*.526;
      b(0x814b28,x,3.643,.047,.153,.124,.018);
      s.ring(j%2?brass:gold,x,3.785,-.005,.172,.035,0,1.15);
    }
    for(let j=0;j<3;j++)b(codes[j],2.669,digitY(j),.058,.325,.328,.056);
    b(0xbe5340,-2.516,2.035,.046,.031,2.729,.012);
    for(let j=0;j<4;j++)b(0x9e7155,.016,2.813-.594*j,.042,4.942,.021,.01);
    s.sign('實驗紀錄',-.003,3.435,.061,1.904,.324,0,'#813f2e');
    for(const [x,text] of [[-1.608,'狹縫板'],[.21,'抄錄'],[1.773,'現在']])
      s.sign(text,x,3.016,.047,1.223,.317,0,'#1b4856');
    for(let i=0;i<3;i++){
      const y=digitY(i);
      b(codes[i],-2.391,y,.072,.061,.42,.022);
      s.sign(names[i],-1.37,y,.108,1.827,.398,0,'#153345');
      for(const x of [.21,1.773])b(0x081e28,x,y,.046,1.348,.505,.029);
    }
  });
  s.part({livePanel:false},()=>{
    // A quiet standby screen behind the emitting apparatus. The headings
    // are readable on approach to the record wall, out of the beam view.
    s.sign('量子實驗室',0,3.093,.066,3.887,.689,0,'#143846');
    for(let i=-7;i<=7;i++)b(i%2?teal:blue,i*.318,1.837,.064,.099,1.481,.068);
    for(const t of sides)b(gold,2.504*t,2.016,.069,.043,2.437,.046);
  });
  display(s,'memory',-.239,gold,true);
  display(s,'totals',1.327,ice,true);
  s.sign('落點數',0,.796,.072,1.156,.28,0,'#173647');
}

// A physical cutaway on the entry wall. The two poles support a supply
// and return conductor; no loose wire is presented as a learner control.
export function powerTable(s){
  const b=s.box,copper=0xd27735,ceramic=0xf4edce;
  consoleBase(s,2.62,0,.823,gold);
  s.soft(teal,0,1.77,-.306,2.594,1.852,.152,.14);
  s.soft(0xc2e2dc,0,1.694,-.191,2.446,1.422,.11,.105);
  s.sign('輸電實驗台',0,2.519,-.204,1.92,.295,0,'#194851','#fff6dd');
  const rod=(u,y,v,h,r=.012,c=ink,z=.04)=>s.tube(c,[u,y,z],[v,h,z],r,r,5);
  // Trussed pylons, insulating strings and two sagging spans.
  for(const sign of sides){
    const x=sign*.552;
    b(steel,x,.945,.045,.382,.103,.281);
    b(ink,x,1.944,.04,.455,.033,.082);
    for(const side of sides){
      rod(x+side*.162,.983,x+side*.042,2.112,.019);
      for(let k=0;k<3;k++){
        const half=.157-k*.034;
        rod(x+side*half,1+k*.326,x-side*(half-.034),1.326+k*.326,.011,teal);
      }
      const u=x+side*.196;
      for(let j=0;j<3;j++)b(blue,u,1.889-j*.039,.04,.068,.03,.067);
    }
    b(ink,x,2.102,.04,.227,.035,.075);
    // Porcelain terminal and supply housings.
    const u=sign*1.003;
    s.soft(ink,u,1.18,.126,.328,.521,.276,.042);
    for(let j=0;j<3;j++)b(steel,u,1.057+j*.054,.271,.224,.021,.037);
    s.tube(chrome,[u,1.44,.118],[u,1.518,.118],.082,.078,9);
    if(sign<0){
      for(let i=0;i<4;i++)b(copper,u,1.558+i*.055,.118,.18,.038,.17);
      s.sign('送出',u,1.307,.276,.257,.118,0,'#184553');
    }else{
      s.oval(gold,u,1.59,.118,.123,.148,.114);
      s.oval(ceramic,u,1.622,.15,.102,.109,.088);
      s.sign('用電',u,1.307,.276,.257,.118,0,'#184553');
    }
    s.tube(copper,[u,1.498,.118],[sign*.748,1.812,.095],.012,.012,5);
    s.tube(ink,[u,1.201,0],[sign*.356,1.812,-.014],.013,.013,5);
    for(const [dx,z] of [[.748,.095],[.356,-.014]]){
      s.tube(chrome,[sign*dx,1.817,.04],[sign*dx,1.812,z],.02,.02,5);
    }
  }
  for(const [width,z,color] of [[.748,.095,copper],[.356,-.014,ink]]){
    const span=u=>1.812-width*.255*(1-u*u);
    for(let i=-5;i<5;i++)rod(i*width/5,span(i/5),(i+1)*width/5,span((i+1)/5),.012,color,z);
  }
  b(dark,0,1.179,.144,.653,.39,.354);
  for(const side of sides){
    const x=side*.181;
    s.tube(chrome,[x,1.196,.319],[x,1.196,.345],.128,.128,14);
    s.tube(ceramic,[x,1.196,.348],[x,1.196,.355],.103,.103,14);
    s.part({lineNeedle:side<0?'current':'heat'},()=>{
      s.face(side<0?teal:copper,[x-.009,1.17,.363],[x+.009,1.17,.363],
        [x+.005,1.266,.363],[x-.005,1.266,.363]);
    });
    for(let j=-2;j<=2;j++)b(ink,x+.086*Math.sin(j*.57),1.18+.086*Math.cos(j*.57),.359,.014,.014,.006);
    s.sign(side<0?'電流':'發熱',x,1.018,.326,.225,.087,0,side<0?'#11675e':'#843610');
  }
}

// Preserve the pivot and the local horizontal axis even if a future bay
// moves or rotates. A WeakMap lets the room release both needles on exit.
const pivots=new WeakMap();
export function showNeedle(mesh,reading){
  const p=mesh.geometry.attributes.position;
  if(!pivots.has(mesh)){
    const u=p.getX(1)-p.getX(0),v=p.getZ(1)-p.getZ(0),w=Math.hypot(u,v);
    pivots.set(mesh,[p.getX(0)+u/2,p.getY(0),p.getZ(0)+v/2,u/w,v/w]);
  }
  const [x,y,z,dx,dz]=pivots.get(mesh);
  const t=mesh.userData.lineNeedle==='current'?reading.current/10:reading.heat/200;
  const angle=(t-.5)*2.28,c=Math.cos(angle),s=Math.sin(angle);
  for(const [i,w,h] of [[0,-.009,0],[1,.009,0],[2,.005,.096],[3,-.005,.096]]){
    const u=w*c+h*s;
    p.setXYZ(i,x+dx*u,y+h*c-w*s,z+dz*u);
  }
  p.needsUpdate=true;
  mesh.geometry.computeBoundingSphere();
}
