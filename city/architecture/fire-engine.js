import {poseOf,pumpPorts} from './fire-plan.js';
import {vehicleRig} from './vehicle.js';
// Fictional island rescue engine, with an open equipment compartment.
const paint=0xd43830, wine=0x982939, tread=0x222934, alloy=0xb3c5c7,
  cream=0xfff1d4, stripe=0xffc844, glass=0x264453;

function chassis(s,unit){
  const medic=unit.id==='medical',paint=medic?0xeeeedd:0xd43830,cream=medic?0xe15c32:0xfff1d4;
  const {box,soft,oval,ring,tube,sign,group,detail}=s;

    // Chassis, crew cab with rounded shoulders, pump body and roller shutters.
    box(0x393d46,0,.4,.06,1.58,.28,4.21);
    soft(wine,0,.77,-.12,1.87,.65,4.14,.12);
    soft(paint,0,.79,1.43,1.88,.83,1.52,.117);
    box(tread,0,1.53,.727,1.816,.86,.116);
    box(0x374859,0,1.184,1.987,1.653,.113,.396);
    for(const a of [-1,1]){
      soft(0x293e48,a*.401,1.279,.918,.581,.616,.261,.071);
      soft(tread,a*.396,1.571,.948,.381,.256,.212,.055);
      for(const dz of [.763,2.133])box(paint,a*.86,1.532,dz,.113,.758,.15);
    }
    // Leave the forward windscreen clear along the driver sightline.
    for(const a of [-1,1])s.pane(a*.94,1.452,1.442,1.34,.506,Math.PI/2);
    ring(0x172331,.365,1.319,1.783,.17,.024,.45);
    tube(tread,[.365,1.176,1.941],[.365,1.319,1.783],.051);
    soft(paint,0,1.29,-.79,1.85,1.41,2.86,.09);
    soft(cream,0,1.98,1.43,1.89,.14,1.55,.061);
    soft(glass,0,1.831,2.204,1.723,.153,.061,.041);
    soft(0xabcad0,0,1.79,2.245,1.52,.026,.01,.011);
    soft(tread,0,.847,2.211,.986,.52,.077,.071);
    soft(alloy,0,.397,2.244,1.928,.208,.242,.054);
    box(cream,0,1.13,2.222,1.87,.114,.066);
    soft(tread,0,2.081,1.798,1.60,.069,.32,.034);
    soft(cream,0,2.168,1.791,1.49,.135,.245,.061);
    // The identifier stays on the vehicle, even when it leaves the bay.
    const badge=medic?'#106359':unit.id==='water'?'#135471':'#802821';
    sign(unit.name,0,1.097,2.286,1.112,.228,0,badge,'#fff8df');
    if(medic){
      soft(0xf8f5e5,0,2.068,-.761,1.799,.304,2.776,.141);
      for(const a of [-1,1]){
        box(0x167863,a*.731,1.08,2.26,.241,.065,.024);
        box(0x167863,a*.731,1.08,2.26,.065,.241,.024);
      }
    }
    for(const a of [-1,1]){
      sign(unit.name,a*.977,.909,1.683,.558,.162,a*Math.PI/2,badge);
    }
    for(const a of [-1,1]){
      const k=a*Math.PI/2;
      soft(0xff5446,a*.511,2.169,1.79,.581,.147,.259,.059);
      soft(0xffb4a0,a*.511,2.191,1.924,.42,.031,.012,.013);
      soft(glass,a*.945,1.839,1.46,1.14,.138,.038,.044,0,k);
      box(paint,a*.971,1.53,1.374,.027,.675,.056);
      box(cream,a*.95,1.126,1.432,.033,.109,1.487);
      box(cream,a*.94,.837,-.78,.035,.114,2.84);
      box(stripe,a*.949,.716,-.78,.03,.052,2.84);
      soft(0xfbe2ac,a*.711,.828,2.212,.336,.191,.07,.047);
      soft(stripe,a*.711,.646,2.215,.335,.082,.067,.02);
      for(const z of [-1.39,1.328]){
        // Mudguards follow the upper tyre contour and clear the road.
        for(let i=0;i<7;i++){
          const arc=t=>[a*.946,.326+.362*Math.sin(t),z+.362*Math.cos(t)];
          tube(wine,arc(i*Math.PI/7),arc((i+1)*Math.PI/7),.036,.036,6);
        }
      }
      if(!medic)for(const z of [-1.685,-.81,.066]){
        soft(0x3b4552,a*.927,1.46,z,.822,1.012,.033,.041,0,k);
        if(a<0||z>-.7||unit.id!=='water')box(alloy,a*.948,1.46,z,.022,.932,.748);
      }
    }
    detail(()=>{
      for(let i=0;i<5;i++)box(0x829598,0,.657+i*.086,2.255,.894,.029,.02);
      soft(tread,0,.38,2.373,.394,.139,.023,.022);
      box(0x98b4b4,0,1.53,2.25,.028,.625,.029);
      for(const a of [-1,1]){
        for(const x of [.23,.69])box(stripe,x*a,.41,2.368,.093,.189,.012,0,0,a*.49);
        tube(tread,[a*.803,1.242,2.265],[a*.132,1.318,2.267],.014);
        tube(alloy,[a*.91,1.69,2.003],[a*1.082,1.68,2.095],.025);
        soft(tread,a*1.082,1.542,2.099,.148,.34,.107,.06,0,a*.18);
        box(cream,a*.715,.843,2.255,.237,.046,.022);
        if(unit.id==='water')box(alloy,a*.578,2.156,-.78,.072,.082,2.79);
        if(medic){
          soft(0x334f61,a*.953,1.574,-1.429,1.212,.612,.051,.072,0,a*Math.PI/2);
          box(paint,a*.969,1.555,-1.409,.052,.041,1.217);
          box(0x1b8285,a*.968,1.416,-.271,.031,.508,.154);
          box(0x1b8285,a*.966,1.411,-.276,.049,.154,.503);
          sign(unit.role,a*.996,1.104,-1.391,1.061,.224,a*Math.PI/2,'#f8f4e1','#164552');
        }
        box(tread,a*.962,.989,1.021,.03,.052,.23);
        if(!medic)for(const z of [-1.685,-.81,.066]){
          if(a>0&&z<-.7&&unit.id==='water')continue;
          for(let i=0;i<7;i++)box(0x748b94,a*.963,1.112+.116*i,z,.012,.015,.729);
          box(tread,a*.968,1.045,z,.036,.051,.241);
        }
      }
      // Two bays are rolled up. The hose reels, couplings and tool cases
      // are visible on the walk-in side, at a visitor's eye height.
      if(unit.id==='water'){
      for(const z of [-1.685,-.81]){
        box(0x253744,.948,1.461,z,.037,.89,.765);
        box(alloy,1.01,1.019,z,.163,.053,.757);
        box(0xa0b4bc,.976,1.896,z,.102,.117,.743);
        for(let i=0;i<3;i++)ring(i%2?0xf6cb6f:0xe6793c,1.005,1.525,z,.247-i*.055,.028,0,Math.PI/2);
        tube(alloy,[.953,1.525,z],[1.096,1.525,z],.084,.061);
        for(const dz of [-.159,.159]){
          soft(0xdb8641,1.032,1.14,z+dz,.266,.191,.105,.031,0,Math.PI/2);
          box(cream,1.091,1.153,z+dz,.016,.033,.087);
        }
      }
      sign('水帶與接頭',.97,.849,-1.246,.731,.143,Math.PI/2,'#a32823');
      // Exposed pump manifold, gauges, hose ports and the blue tank stripe.
      box(0x203b47,.972,1.364,.064,.071,.581,.711);
      for(const dz of [-.139,.189]){
        tube(cream,[1.01,1.482,dz],[1.033,1.482,dz],.092);
        tube(0x365065,[1.037,1.48,dz],[1.038,1.521,dz+.046],.009);
        tube(0xdec382,[1.006,1.219,dz],[1.084,1.219,dz],.096);
        tube(0x273946,[1.087,1.219,dz],[1.091,1.219,dz],.066);
      }
      sign('幫浦',1.013,1.752,.066,.603,.176,Math.PI/2,'#16586e');
      s.part({channel:'water',active:true},()=>{
        const blue=0x45c9e7;
        soft(0x152f40,1.037,1.939,-.54,1.528,.215,.052,.034,0,Math.PI/2);
        sign('水箱或消防栓 → 幫浦 → 水帶',1.079,1.936,-.54,1.497,.181,Math.PI/2,'#173d4a','#bafaff');
        const trace=[pumpPorts.outlet,[1.091,1.219,-.423],[1.091,1.525,-.423],pumpPorts.hose];
        for(let i=1;i<trace.length;i++)tube(blue,trace[i-1],trace[i],.027);
        for(const [x,y,z] of Object.values(pumpPorts))ring(blue,x,y,z,.093,.017,0,Math.PI/2);
        tube(blue,[1.09,1.042,.373],[1.09,1.043,.19],.028);
        tube(blue,[1.09,1.043,.19],pumpPorts.inlet,.028);
      });
      }
      box(0x162330,0,.228,2.097,1.637,.192,.142);
      for(const a of [-1,1]){
        box(tread,a*.759,.169,2.036,.282,.327,.134);
      }
      if(unit.id==='water'){
        for(let i=0;i<11;i++)box(alloy,0,2.157,-2.027+.253*i,1.11,.054,.056);
      }
    });
    if(unit.id==='ladder'){
      tube(steel,[0,2.01,-1.436],[0,2.251,-1.436],.578,.571,16);
      for(const a of [-1,1]){
        for(const h of [2.276,2.548])box(alloy,a*.416,h,-.086,.082,.078,4.716);
        for(let j=0;j<15;j++){
          const z=-2.39+j*.31;
          tube(0x7e8d98,[a*.423,j%2?2.282:2.547,z],[a*.423,j%2?2.547:2.282,z+.31],.029,.029,6);
          if(a===1)box(alloy,0,2.305,z,.808,.054,.046);
        }
        box(0xeda331,a*.568,2.459,2.019,.052,.401,.487);
      }
      box(0xe59e35,0,2.289,2.028,1.19,.102,.536);
      for(const y of [2.44,2.632])box(0xefb34b,0,y,2.281,1.178,.052,.043);
    }
    sign(unit.name,0,1.861,-2.308,1.053,.188,Math.PI,badge);
    // Rear loading doors, marker lamps and cab access on all three units.
    for(const a of [-1,1]){
      soft(medic?0xeff1ea:0x9d332e,a*.405,1.256,-2.237,.765,1.35,.057,.052);
      if(medic)soft(glass,a*.403,1.51,-2.277,.537,.501,.046,.055);
      box(alloy,a*.133,1.019,-2.275,.045,.24,.059);
      box(0xe35b3c,a*.848,.699,-2.277,.118,.296,.041);
    }
}
const steel=0x485867;
function wheel(a){
  return ({tube,ring})=>{
    tube(tread,[-a*.148,0,0],[a*.131,0,0],.326,.326,16);
    tube(alloy,[a*.131,0,0],[a*.155,0,0],.199,.199,12);
    tube(0x3c535a,[a*.156,0,0],[a*.17,0,0],.123);
    for(let i=0;i<5;i++){
      const angle=i*Math.PI*.4,y=.154*Math.sin(angle),z=.154*Math.cos(angle);
      tube(cream,[a*.156,y,z],[a*.166,y,z],.017,.017,6);
    }
  };
}
export function fireEngine(unit){
  const wheels=[];
  for(const a of [-1,1])for(const z of [-1.39,1.328]){
    wheels.push({x:.822*a,y:.326,z,radius:.326,steers:z>0,draw:wheel(a)});
  }
  const rig=vehicleRig(unit.id,unit.scale,poseOf(unit),s=>chassis(s,unit),wheels);
  // The silhouette study hides vehicle text as well as the bay plates.
  // Keep the labels attached to the moving cab in normal visits.
  rig.root.traverse(m=>{
    if(m.userData.architecture==='signs')m.userData.streetSign=true;
  });
  if(unit.id==='water'){
    rig.ports=Object.fromEntries(Object.entries(pumpPorts).map(([name,point])=>[name,rig.mount(name,...point)]));
  }
  return rig;
}
