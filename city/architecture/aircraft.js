import {contactPatch} from './vehicle.js';
import {section,sectionRows,vehicles} from '../airport-landside.js?v=city-airport-landside-1';
import {sweep,wingPoint,finProfile,sectionArc} from './air-rim.js';
import {skin,plate,luggage,exhibitRig} from './transport-studio.js';

const half=Math.PI/2,pi=Math.PI,blue=0x1c566e,mint=0x248676,
  cream=0xfffaec,ivory=0xeeeada,steel=0x81969f,ink=0x233c4d,citrus=0xf3ad42;

// Tapered fuselage and wraparound visor. The window frame follows the
// local body section all the way around the shoulders of the radome.
const sections=[
  [-5.097,1.842,.028,.033],[-4.793,1.82,.163,.162],[-4.147,1.745,.381,.363],
  [-3.411,1.611,.581,.571],[-2.178,1.493,.761,.749],[2.872,1.493,.761,.749],
  [3.381,1.489,.727,.723],[3.737,1.461,.687,.686],[4.127,1.395,.613,.582],
  [4.405,1.324,.545,.488],[4.821,1.239,.439,.349],[5.103,1.208,.245,.179],
  [5.213,1.219,.119,.087],[5.234,1.217,.036,.04]
];
function prow(t,z,d){
  const i=sections.findIndex(p=>p[0]>=z),[v,h,w,r]=sections[i-1];
  const [Z,H,W,R]=sections[i],k=(z-v)/(Z-v);
  return [Math.sin(t)*(w+(W-w)*k+d),h+(H-h)*k+Math.cos(t)*(r+(R-r)*k+d),z];
}
function cockpit(s,a){
  const trim=0x112f41;
  // Project a raked multi-pane windshield and the continuous mask onto
  // the nose. The light separators appear only inside the mask.
  const band=(lo,hi,min,max,d,paint)=>{
    const edge=(t,v)=>{
      const lead=4.463-.187*t*t-.062*t;
      const back=3.842-.294*t*t;
      return prow(a*t,back+(lead-back)*v,d);
    };
    const n=Math.ceil((hi-lo)*12);
    for(let i=0;i<n;i++){
      const t=lo+(hi-lo)*i/n,u=lo+(hi-lo)*(i+1)/n;
      const q=[edge(t,min),edge(t,max),edge(u,max),edge(u,min)];
      s.face(paint,...(a>0?q:q.reverse()));
    }
  };
  band(0,1.352,-.039,1.024,.015,trim);
  for(const [u,v] of [[.036,.509],[.564,.946],[1.003,1.264]]){
    band(u,v,.101,.868,.026,0x275679);
    band(u,v,.64,.826,.031,0x538da0);
  }
}
function sweptWing(s,a){
  const cuts=[0,.076,.296,.684,.827,1];
  for(let i=1;i<sweep.length;i++){
    for(const side of [-1,1])for(let j=1;j<cuts.length;j++){
      const lo=cuts[j-1],hi=cuts[j];
      const corners=[wingPoint(a,i-1,lo,side),wingPoint(a,i,lo,side),wingPoint(a,i,hi,side),wingPoint(a,i-1,hi,side)];
      const paint=i===7?mint:i===6?blue:j===1?0x97b0b9:j===5?0xced3c6:side<0?0xc1c9c4:ivory;
      s.face(paint,...(a*side>0?corners:corners.reverse()));
      if(i===sweep.length-1&&side===1){
        const cap=[wingPoint(a,i,lo),wingPoint(a,i,lo,-1),wingPoint(a,i,hi,-1),wingPoint(a,i,hi)];
        s.face(citrus,...(a>0?cap:cap.reverse()));
      }
    }
    for(const t of [0,1]){
      const edge=[wingPoint(a,i-1,t),wingPoint(a,i,t),wingPoint(a,i,t,-1),wingPoint(a,i-1,t,-1)];
      s.face(steel,...((a>0)===(t===0)?edge:edge.reverse()));
    }
    if(i<=5){
      for(const t of [.684,.827])s.tube(steel,wingPoint(a,i-1,t),wingPoint(a,i,t),.009,.008,4);
      s.tube(steel,wingPoint(a,i,.684),wingPoint(a,i,1),.01,.01,4);
      if(i<=4){
        const [x,y,z]=wingPoint(a,i,.62,-1),rear=wingPoint(a,i,1,-1);
        s.tube(0xbac7c4,[x,y,z],[x,rear[1]-.042,rear[2]-.131],.081,.029,7);
      }
    }
  }
  s.oval(a>0?0xe44935:0x50c783,a*4.79,2.017,-1.966,.052,.073,.066);
}
function engine(s,a){
  const {tube,ring,oval,box,face}=s;
  s.group(a*1.708,.764,.417,0,()=>{
    box(steel,0,.495,-.176,.211,.34,.79,-.217);
    tube(ink,[0,0,-1.333],[0,0,-.134],.198,.441,16);
    tube(steel,[0,0,-1.031],[0,0,-.878],.329,.356,16);
    tube(0x225873,[0,0,-.89],[0,0,-.449],.386,.524,18);
    tube(mint,[0,0,-.453],[0,0,.528],.524,.532,20);
    tube(citrus,[0,0,.37],[0,0,.403],.535,.537,20);
    // Annular inlet with a recessed black back and cambered fan blades.
    ring(0xd6e1e1,0,0,.553,.493,.055);
    tube(0x142637,[0,0,.532],[0,0,.537],.459,.459,20);
    for(let i=0;i<16;i++){
      const t=i*pi/8;
      const u=(a,r,z)=>[r*Math.cos(t+a),r*Math.sin(t+a),z];
      face(steel,u(0,.091,.598),u(.096,.256,.584),u(.33,.268,.56),u(.296,.103,.556));
      face(0x9db3bc,u(.096,.256,.584),u(.348,.441,.559),u(.532,.452,.553),u(.33,.268,.56));
      face(0x475761,u(.33,.268,.56),u(.532,.452,.553),u(.348,.441,.559),u(.096,.256,.584));
    }
    oval(ink,0,0,.571,.113,.113,.151);
    tube(ivory,[0,0,.714],[.049,.025,.702],.011,.013,5);
  });
}
function gear(s,a){
  const {tube}=s;
  const x=a*.836;
  tube(steel,[a*.664,1.082,-.301],[x,.206,-.557],.057);
  tube(steel,[a*1.082,1.116,-.114],[x,.386,-.505],.041);
  tube(steel,[x,.233,-.913],[x,.233,-.151],.064);
  for(const z of [-.899,-.529,-.159]){
    tube(ink,[x-.172,.179,z],[x+.172,.179,z],.179,.179,12);
    tube(steel,[x-.177,.179,z],[x+.177,.179,z],.103,.103,10);
  }
}
function jet(s){
  const {oval,tube,box,soft,face}=s;
  const frames=sections.map(([z,h,w,d])=>Array.from({length:24},(_,i)=>{
    const t=pi*i/12;
    return [w*Math.cos(t),h+d*Math.sin(t),z];
  }));
  skin(s,frames,(row,i)=>i>=14&&i<22?blue:i===13||i===22?mint:row<2?ivory:cream);
  plate(s,mint,finProfile,[.116,0,0]);
  for(const a of [-1,1]){
    cockpit(s,a);
    // Island colours sweep up to the tail. No operator name or insignia.
    const mark=(y,z,d=.061)=>[a*d,y,z];
    const ribbon=[mark(2.367,-4.973),mark(3.488,-4.036),mark(3.252,-3.862),mark(2.056,-4.938)];
    face(blue,...(a>0?ribbon:ribbon.reverse()));
    oval(citrus,a*.066,3.444,-4.557,.018,.24,.242);
    for(let i=0;i<12;i++){
      const z=-1.994+i*.379;
      oval(steel,a*.748,1.626,z,.025,.127,.088);
      oval(ink,a*.764,1.626,z,.021,.103,.073);
      oval(0x6d9ba9,a*.779,1.658,z,.009,.037,.056);
    }
    for(const z of [-2.427,2.66]){
      const u=z<0?.726:.762;
      soft(mint,a*u,1.515,z,.378,.694,.029,.082,0,a*half);
      soft(cream,a*(u+.016),1.516,z,.316,.624,.023,.075,0,a*half);
      oval(ink,a*(u+.035),1.642,z,.017,.087,.065);
      box(citrus,a*(u+.038),1.42,z,.019,.034,.17);
    }
    sweptWing(s,a);
    const tail=[[a*.098,1.763,-4.824],[a*1.942,1.998,-5.121],
      [a*1.958,2.017,-4.679],[a*.24,1.799,-3.427]];
    plate(s,ivory,a>0?tail.reverse():tail,[0,.077,0]);
    engine(s,a);gear(s,a);
  }
  tube(steel,[0,1.027,3.468],[0,.21,3.6],.047);
  tube(0x232632,[-.096,.185,3.595],[.096,.185,3.595],.185,.185,12);
  tube(steel,[-.104,.185,3.595],[.104,.185,3.595],.102,.102,10);
}

export function displayAircraft(){
  const rig=exhibitRig('civil-aircraft',vehicles.plane,.063,jet);
  for(const [w,d,z] of [[1.13,4.962,0],[4.22,.917,-.362],[1.185,.391,-.298],[.311,.362,3.598]]){
    const shade=contactPatch(w,d);
    shade.position.z=z;
    rig.root.add(shade);
  }
  rig.eye=rig.mount('crew-view',.204,1.725,3.971);rig.eye.rotation.y=pi;
  rig.mount('cabin-door',.757,1.398,2.598);
  rig.mount('luggage-hold',-.646,.998,-1.911);
  rig.mount('tow',0,.244,3.67);
  return rig;
}

function seats(s,row){
  const {box,tube,soft}=s;
  const z=sectionRows[row];
  for(const a of [-1,1]){
    for(const i of [0,1]){
      const x=a*(.991+i*.651);
      box(ink,x,.229,z,.446,.356,.407);
      soft(blue,x,.479,z,.601,.169,.623,.082);
      soft(blue,x,.912,z-.215,.593,.882,.16,.079,-.094);
      soft(mint,x,1.289,z-.256,.581,.342,.198,.095,-.094);
      soft(cream,x,1.331,z-.157,.413,.221,.038,.036,-.094);
      // Seat-back tray and a latch seen from the following row.
      soft(0x96a9a9,x,.959,z-.326,.497,.343,.022,.035,-.094);
      box(steel,x,1.118,z-.346,.127,.062,.025);
      tube(steel,[x-.161,.582,z-.106],[x+.019,.58,z+.134],.025);
      tube(steel,[x+.198,.582,z-.136],[x-.008,.571,z+.143],.026);
      box(cream,x,.589,z+.116,.112,.022,.067);
    }
    for(let i=0;i<3;i++){
      const x=a*(.672+i*.646);
      box(steel,x,.569,z-.085,.055,.267,.089);
      soft(ink,x,.726,z-.018,.068,.083,.538,.03);
    }
  }
}

// Loft both skins around each real opening. Index and position follow the
// existing row data. A passenger sees the other parts of the airfield
// through a transparent pane all the way to the outside.
function windows(s,a){
  const arc=(t,z,r)=>sectionArc(a>0?t:pi-t,z,r);
  const face=(c,...p)=>s.face(c,...(a>0?p:p.reverse()));
  const cuts=[-2.705,...sectionRows.slice(1).map((z,i)=>(z+sectionRows[i])/2),2.705];
  const angle=.132,half=.258;
  for(const [i,z] of sectionRows.entries()){
    const edge=(j)=>{
      const t=j*pi/8,c=Math.cos(t),v=Math.sin(t),m=Math.max(Math.abs(c),Math.abs(v));
      const u=angle+half*c/m,w=z+(v<0?z-cuts[i]:cuts[i+1]-z)*v/m;
      const p=(h,d,r)=>arc(angle+c*h,z+v*d,r);
      return [arc(u,w),p(.215,.328,1),p(.176,.267,1.006),p(.157,.239,.982),
        p(.189,.282,.934),p(.221,.339,.936),arc(u,w,.936)];
    };
    const colors=[cream,0x91acae,blue,0x83a1a8,ivory,cream];
    for(let j=0;j<16;j++){
      const l=edge(j),r=edge(j+1);
      for(let k=0;k<colors.length;k++)face(colors[k],l[k],r[k],r[k+1],l[k+1]);
      s.glassFace(0x5fb5d1,l[3],r[3],arc(angle,z,.982));
    }
  }
}
function cabinShell(s){
  const arc=sectionArc;
  const band=(a,b,color)=>{
    s.face(color,arc(a,-2.705),arc(b,-2.705),arc(b,2.705),arc(a,2.705));
    s.face(cream,arc(a,2.705,.936),arc(b,2.705,.936),arc(b,-2.705,.936),arc(a,-2.705,.936));
  };
  const angles=[-.612,-.43,-.232,-.151,-.126,...Array.from({length:15},(_,j)=>.39+j*(pi-.78)/14),
    pi+.126,pi+.151,pi+.232,pi+.43,pi+.612];
  for(let i=1;i<angles.length;i++){
    const a=angles[i-1],b=angles[i];
    if(i===5||i===20)continue;
    band(a,b,i===3||i===22?citrus:i<5||i>20?mint:ivory);
  }
  for(const d of [-1,1]){
    windows(s,d);
    s.box(blue,d*1.97,.074,0,.161,.15,5.42);
    s.box(0x6bb6bc,d*.708,3.165,0,.139,.068,5.398);
    s.box(0xffd692,d*.817,3.111,0,.063,.036,5.36);
    for(const z of sectionRows){
      // Small paired reading lights and stowage latches stay clear of the aisle.
      for(let i=0;i<2;i++){
        const x=d*(1.061+i*.52);
        s.tube(ink,[x,2.013,z-.234],[x,2.057,z-.234],.109,.119,10);
        s.tube(0xffeab5,[x,2.005,z-.234],[x,2.014,z-.234],.078,.078,10);
      }
      s.box(0x829eaa,d*.87,2.949,z,.051,.031,1.338);
    }
  }
  // Cut ends expose shell thickness. The border follows the same arc
  // subdivisions as the side panels, including the window seam.
  const delta=.258*Math.tan(pi/8);
  const edge=[...angles.slice(0,5),.132-delta,.132,.132+delta];
  const keys=[...edge,...angles.slice(5,20),...edge.slice().reverse().map(t=>pi-t)];
  for(const z of [-2.705,2.705]){
    for(let i=1;i<keys.length;i++){
      const a=keys[i-1],b=keys[i],u=arc(a,z),v=arc(b,z),w=arc(b,z,.936),q=arc(a,z,.936);
      if(z>0)s.face(blue,u,v,w,q);else s.face(blue,q,w,v,u);
      s.tube(0x73a7ac,u,v,.025,.025,5);
    }
  }
}

export function cabin(s){
  const {group,box,soft,sign,part}=s;
  group(...section.mount(),()=>{
    // The two cut ends reveal the shell, lining, floor and overhead bins.
    cabinShell(s);
    box(0x526b70,0,-.026,0,4.356,.052,5.476);
    for(const a of [-1,1]){
      box(0xe7c579,a*.528,.009,0,.033,.015,5.432);
      box(0xffedb8,a*.544,3.199,0,.069,.099,5.315);
      // The back tapers into the curved liner instead of poking through
      // the outside of the fuselage above the windows.
      const bin=[[.934,2.16],[1.967,2.16],[1.686,2.59],[1.269,2.94],[.934,2.94]]
        .map(([x,y])=>[a*x,y,-2.577]);
      plate(s,0xd6dedb,a>0?bin:bin.reverse(),[0,0,5.154]);
      box(ink,a*1.368,2.121,0,.892,.113,5.131);
      box(0xfde5bc,a*1.366,2.055,0,.538,.022,5.035);
      for(const [index,z] of sectionRows.entries()){
        if(index===1&&a>0)continue;
        soft(ivory,a*.936,2.527,z,1.372,.672,.077,.071,0,-a*half);
        box(steel,a*.883,2.349,z,.038,.052,.316);
      }
    }
    for(let j=0;j<sectionRows.length;j++)seats(s,j);
    sign('客艙剖面',0,2.901,2.727,1.953,.435,0,'#174f65');
    sign('展示走道',0,2.738,-2.721,1.584,.332,pi,'#174f65');
    sign('3A',1.449,2.243,.831,.426,.164,0,'#21516a');
    // The same bag changes from the seat to the open bin. Keep the load
    // visible when stored so the connection to the cabin is unambiguous.
    box(ink,.938,2.506,.093,.041,.622,1.316);
    for(const active of [false,true])part({channel:'cabinBin',active},()=>{
      if(active){
        luggage(s,.861,2.194,.014,0xdf803f,-half);
        soft(ivory,.681,2.877,.079,1.361,.558,.068,.065,1.238,-half);
      }else{
        soft(ivory,.895,2.529,.091,1.361,.677,.061,.067,0,-half);
        luggage(s,.985,.567,.147,0xdf803f,-half);
      }
      // The label sits on the aisle lip, below the shutter and the bag wheels.
      sign(active?'已收妥':'手提行李',.879,2.058,.08,1.134,.216,-half,'#18574f');
    });
  });
}
