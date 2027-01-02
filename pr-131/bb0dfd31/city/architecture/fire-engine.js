import {poseOf,pumpPorts,wheelFrame} from './fire-plan.js';
import {vehicleRig} from './vehicle.js';
// Fictional island rescue engine, with an open equipment compartment.
const paint=0xd43830, wine=0x982939, tread=0x222934, alloy=0xb3c5c7,
  cream=0xfff1d4, stripe=0xffc844, glass=0x264453;

const brake=0xed4127,lemon=0xffba28;
// A low, short-bonnet cab sits in front of a much higher patient box.
// The front edge of the box stays behind the seat and the door swings.
function ambulance(s,unit,badge){
  const {box,soft,tube,sign,detail}=s;
  const white=0xf7f7e9,mint=0x0a826e,deep=0x0a5054,reflect=0xf3df53;
  soft(steel,0,.479,-.103,1.716,.308,4.389,.073);
  soft(white,0,.941,1.052,1.759,.792,1.313,.138);
  soft(white,0,.842,1.913,1.731,.669,.804,.148);
  soft(mint,0,1.121,1.946,1.468,.124,.71,.062,.098);
  soft(white,0,1.432,-.872,1.968,1.755,2.704,.112);
  soft(white,0,1.943,1.008,1.737,.145,1.093,.105);
  box(deep,0,1.767,.507,1.561,.577,.031);
  // Sloping split windshield. Leave actual space in front of the eye.
  for(const d of [-1,1]){
    box(white,d*.8,1.571,1.603,.084,.817,.095,-.358);
    box(mint,d*.811,1.557,.624,.12,.753,.207);
    s.pane(d*.845,1.553,1.074,.795,.55,Math.PI/2);
    soft(steel,d*.413,1.367,.786,.515,.909,.229,.077);
    tube(steel,[d*.864,1.553,1.472],[d*1.021,1.508,1.539],.029);
    soft(tread,d*1.031,1.455,1.558,.134,.247,.12,.047);
    box(mint,d*.887,1.157,1.111,.026,.184,1.242);
    sign(unit.name,d*.912,1.157,1.076,.663,.169,d*Math.PI/2,badge);
    soft(glass,d*.989,1.704,-1.529,1.022,.525,.027,.064,0,d*Math.PI/2);
    box(deep,d*.987,1.184,-.878,.029,.339,2.658);
    box(reflect,d*.99,.956,-.878,.025,.058,2.646);
    sign(unit.role,d*1.012,1.174,-1.496,.998,.263,d*Math.PI/2,badge);
    // A hinged equipment locker, distinct from the engines' shutters.
    box(mint,d*.989,1.667,-.312,.027,.735,1.156);
    box(white,d*1.007,1.663,-.312,.017,.68,1.098);
    const pulse=[[-.793,1.648],[-.568,1.648],[-.476,1.845],[-.317,1.432],[-.174,1.737],[-.116,1.648],[.073,1.648]];
    for(let j=1;j<pulse.length;j++){
      const at=([z,y])=>[d*1.02,y,z];
      tube(mint,at(pulse[j-1]),at(pulse[j]),.026,.026,6);
    }
    for(const z of [.174,-2.001]){
      box(steel,d*.992,2.136,z,.037,.186,.351);
      box(z>0?0xf34532:0x17abb1,d*1.013,2.136,z,.023,.141,.284);
    }
    for(const z of [-.764,.129])box(alloy,d*1.021,1.413,z,.024,.151,.04);
    soft(0xbde7e5,d*.651,2.149,.495,.47,.233,.062,.041);
    soft(d>0?0xe64230:0x0d8694,d*.651,2.149,.536,.373,.167,.029,.032);
    box(tread,d*.649,.793,2.316,.401,.226,.036);
    box(cream,d*.65,.807,2.34,.328,.142,.019);
    box(stripe,d*.743,.678,2.333,.14,.045,.033);
    tube(glass,[d*.699,1.262,1.787],[d*.085,1.305,1.735],.018);
  }
  box(tread,0,1.863,1.528,1.541,.078,.073);
  box(glass,0,1.534,1.634,.042,.715,.038,-.358);
  box(steel,0,1.219,1.695,1.528,.074,.247);
  box(mint,0,.458,2.235,1.839,.24,.245);
  sign(unit.name,0,.993,2.337,1.017,.215,0,badge);
  soft(deep,0,.736,2.327,.777,.261,.06,.059);
  for(const y of [.683,.781])box(alloy,0,y,2.367,.683,.025,.012);
  soft(steel,0,2.035,1.179,1.511,.081,.321,.039);
  for(const d of [-1,1])soft(d<0?0x18b5bf:0xff5434,d*.494,2.123,1.189,.521,.117,.287,.043);
  detail(()=>{
    soft(white,0,2.338,-.799,1.121,.116,1.11,.056);
    for(let i=-3;i<=3;i++)box(steel,0,2.399,-.792+i*.134,.886,.01,.05);
    for(const d of [-1,1]){
      box(deep,d*.871,.374,.436,.247,.072,.899);
      box(white,d*.53,.449,2.361,.443,.054,.021);
      for(const z of [-wheelFrame.rear,wheelFrame.front]){
        const arc=t=>[d*(z>0?.898:.984),.326+.365*Math.sin(t),z+.365*Math.cos(t)];
        for(let i=0;i<8;i++)tube(mint,arc(i*Math.PI/8),arc((i+1)*Math.PI/8),.032,.032,6);
      }
    }
  });
}

function chassis(s,unit){
  const {box,soft,ring,tube,sign,detail}=s;
  const medic=unit.id==='medical';
  const badge=medic?'#106359':unit.id==='water'?'#135471':'#802821';
  box(0x393d46,0,.4,.06,1.58,.28,4.21);
  if(medic)ambulance(s,unit,badge);
  else{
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
    // Angled brow, roof lights, and vertical chrome on the pump engine.
    const pumper=unit.id==='water';
    if(pumper){
      soft(cream,0,1.829,2.234,1.815,.153,.113,.073);
      soft(0x163a4c,0,1.797,2.298,1.676,.047,.021,.022);
      for(const x of [-.734,-.248,0,.248,.734])
        box(0xffa531,x,1.975,2.224,.093,.064,.053);
    }else soft(glass,0,1.831,2.204,1.723,.153,.061,.041);
    if(!pumper)soft(0xabcad0,0,1.79,2.245,1.52,.026,.01,.011);
    soft(pumper?alloy:tread,0,.779,2.211,1.019,.583,.093,.071);
    if(pumper)soft(tread,0,.764,2.258,.924,.438,.042,.048);
    soft(alloy,0,.397,2.244,1.928,.208,.242,.054);
    box(cream,0,1.13,2.222,1.87,.114,.066);
    soft(tread,0,2.081,1.798,1.60,.069,.32,.034);
    soft(cream,0,2.168,1.791,1.49,.135,.245,.061);
    // The identifier stays on the vehicle, even when it leaves the bay.
    sign(unit.name,0,1.097,2.286,1.112,.228,0,badge,'#fff8df');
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
      for(const z of [-wheelFrame.rear,wheelFrame.front]){
        // Mudguards follow the upper tyre contour and clear the road.
        for(let i=0;i<7;i++){
          const arc=t=>[a*.946,.326+.362*Math.sin(t),z+.362*Math.cos(t)];
          tube(wine,arc(i*Math.PI/7),arc((i+1)*Math.PI/7),.036,.036,6);
        }
      }
      for(const z of [-1.685,-.81,.066]){
        soft(0x3b4552,a*.927,1.46,z,.822,1.012,.033,.041,0,k);
        if(a<0||z>-.7||unit.id!=='water')box(alloy,a*.948,1.46,z,.022,.932,.748);
      }
    }
    detail(()=>{
      if(pumper){
        for(let i=-6;i<=6;i++)box(0xdce6e0,i*.069,.762,2.285,.029,.416,.019);
        box(alloy,0,.783,2.297,.911,.035,.017);
        for(const a of [-1,1]){
          box(0x155a79,a*.826,.846,2.201,.259,.525,.066);
          box(cream,a*.752,.385,2.355,.249,.084,.032);
          // Suction tube on the service side. Leave the teaching side clear.
          tube(0x28566b,[a*.713,2.083,-2.086],[a*.713,2.083,.593],.084);
          for(const z of [-2.103,-1.154,-.282,.561])
            tube(alloy,[a*.713,2.083,z],[a*.713,2.083,z+.085],.1);
        }
        // Folded supply hoses in an open rear bed.
        for(let i=0;i<5;i++){
          const x=(i-2)*.265;
          box(i%2?0xf4ce80:0xe7903e,x,2.123,-1.799,.235,.213,.738);
          for(const h of [2.078,2.159])box(wine,x,h,-2.172,.218,.018,.013);
        }
      }else for(let i=0;i<5;i++)box(0x829598,0,.657+i*.086,2.255,.894,.029,.02);
      soft(tread,0,.38,2.373,.394,.139,.023,.022);
      box(pumper?cream:0x98b4b4,0,1.53,2.25,pumper?.053:.028,.625,.029);
      for(const a of [-1,1]){
        for(const x of [.23,.69])box(stripe,x*a,.41,2.368,.093,.189,.012,0,0,a*.49);
        tube(tread,[a*.803,1.242,2.265],[a*.132,1.318,2.267],.014);
        tube(alloy,[a*.91,1.69,2.003],[a*1.082,1.68,2.095],.025);
        soft(tread,a*1.082,1.542,2.099,.148,.34,.107,.06,0,a*.18);
        if(pumper){
          for(const x of [.635,.797]){
            tube(steel,[a*x,.829,2.23],[a*x,.829,2.267],.095);
            tube(cream,[a*x,.829,2.268],[a*x,.829,2.282],.071);
          }
          box(brake,a*.711,.978,2.239,.308,.063,.026);
        }else box(cream,a*.715,.843,2.255,.237,.046,.022);
        if(unit.id==='water')box(alloy,a*.578,2.156,-.78,.072,.082,2.79);
        box(tread,a*.962,.989,1.021,.03,.052,.23);
        for(const z of [-1.685,-.81,.066]){
          if(a>0&&z<-.7&&unit.id==='water')continue;
          for(let i=0;i<7;i++)box(0x748b94,a*.963,1.112+.116*i,z,.012,.015,.729);
          box(tread,a*.968,1.045,z,.036,.051,.241);
        }
      }
      // Two bays are rolled up. The hose reels, couplings and tool cases
      // are visible on the walk-in side, at a visitor's eye height.
      if(unit.id==='water'){
      const reel=pumpPorts.hose[2];
      for(const z of [-1.685,reel]){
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
      // Use the front lip of the coupling tray. The lower paint stripe is
      // behind the touch controls in portrait and below the wide viewport.
      box(steel,1.054,1.25,reel,.088,.154,.68);
      sign('水帶與接頭',1.099,1.25,reel,.661,.143,Math.PI/2,'#a32823');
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
        // Turn beside the intake, above the portrait interaction controls.
        const [ix,iy,iz]=pumpPorts.inlet,elbow=[ix,iy,iz+.17];
        tube(blue,[ix,iy-.1,elbow[2]],elbow,.028);
        tube(blue,elbow,pumpPorts.inlet,.028);
      });
      }
      box(0x162330,0,.228,2.097,1.637,.192,.142);
      for(const a of [-1,1]){
        box(tread,a*.759,.169,2.036,.282,.327,.134);
      }
      if(unit.id==='water'){
        for(let i=0;i<8;i++)box(alloy,0,2.157,-1.223+.253*i,1.11,.054,.056);
      }
    });
  }
  if(unit.id==='ladder'){
    tube(steel,[0,2.01,-1.436],[0,2.251,-1.436],.578,.571,16);
    for(const a of [-1,1]){
      for(const h of [2.276,2.548])box(h>2.4?brake:alloy,a*.416,h,-.086,.082,.078,4.716);
      for(let j=0;j<15;j++){
        const z=-2.39+j*.31;
        tube(0x7e8d98,[a*.423,j%2?2.282:2.547,z],[a*.423,j%2?2.547:2.282,z+.31],.029,.029,6);
        if(a===1)box(alloy,0,2.305,z,.808,.054,.046);
      }
      for(const z of [1.813,2.276])box(cream,a*.583,2.506,z,.063,.493,.063);
      box(brake,a*.589,2.471,2.019,.052,.103,.527);
      box(cream,a*.589,2.713,2.019,.054,.053,.522);
      box(steel,a*.894,.702,-.401,.216,.349,.295);
      box(lemon,a*.991,.662,-.401,.046,.078,.236);
      // Stowed stabilisers at the corners of the turntable.
      for(const z of [-1.934,.37]){
        box(steel,a*.95,.591,z,.156,.375,.297);
        box(brake,a*1.03,.58,z,.023,.306,.245);
        for(const h of [.501,.66])box(cream,a*1.045,h,z,.014,.07,.243,.429);
        tube(alloy,[a*.951,.321,z],[a*.951,.434,z],.078);
        box(tread,a*.954,.311,z,.264,.052,.311);
      }
    }
    box(brake,0,2.312,2.028,1.239,.105,.585);
    box(steel,0,2.403,2.316,1.187,.142,.031);
    for(const x of [-.432,-.143,.143,.432])
      box(lemon,x,2.403,2.341,.187,.085,.02,0,0,x>0?-.363:.363);
    for(const y of [2.548,2.713])box(cream,0,y,2.291,1.178,.052,.047);
    for(const x of [-.171,.171])box(alloy,x,2.542,2.288,.037,.417,.035);
    tube(steel,[-.53,2.677,-1.764],[-.53,2.677,1.783],.046);
  }
  sign(unit.name,0,1.861,-2.303,1.053,.188,Math.PI,badge);
  // Rear loading doors, marker lamps and cab access on all three units.
  for(const a of [-1,1]){
    soft(medic?0xeff1ea:0x9d332e,a*.405,1.256,-2.237,.765,1.35,.057,.052);
    if(medic)soft(glass,a*.403,1.51,-2.277,.537,.501,.046,.055);
    box(alloy,a*.133,1.019,-2.275,.045,.24,.059);
    box(0xe35b3c,a*.848,.699,-2.277,.118,.296,.041);
    for(const h of [.702,.858])box(medic?0x088875:lemon,a*.405,h,-2.278,.711,.097,.021,0,0,-a*.185);
    box(cream,a*.851,.914,-2.276,.117,.064,.043);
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
  for(const a of [-1,1])for(const z of [-wheelFrame.rear,wheelFrame.front]){
    wheels.push({x:wheelFrame.track*a,y:.326,z,radius:.326,steers:z>0,draw:wheel(a)});
  }
  const rig=vehicleRig(unit.id,unit.scale,poseOf(unit),s=>chassis(s,unit),wheels,undefined,wheelFrame.front+wheelFrame.rear);
  if(unit.id==='medical')rig.beacon.position.set(0,2.109,1.188);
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
