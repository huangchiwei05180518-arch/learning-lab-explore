import {contactPatch} from './vehicle.js';
import {section,sectionRows,vehicles} from '../airport-landside.js?v=city-airport-landside-1';
import {skin,plate,luggage,exhibitRig} from './transport-studio.js';

const half=Math.PI/2,pi=Math.PI,blue=0x1c566e,mint=0x248676,
  cream=0xfffaec,ivory=0xeeeada,steel=0x81969f,ink=0x233c4d,citrus=0xf3ad42;

function jet(s){
  const {oval,tube,face,box,ring,soft}=s;
  const profile=[
    [-5.04,1.813,.044,.068],[-4.728,1.796,.169,.162],[-4.082,1.731,.361,.341],
    [-3.131,1.556,.613,.602],[-2.219,1.463,.747,.747],[2.866,1.463,.747,.747],
    [3.493,1.463,.692,.703],[3.917,1.393,.588,.562],[4.359,1.301,.511,.404],
    [4.864,1.24,.335,.281],[5.112,1.225,.164,.161],[5.18,1.225,.043,.043]
  ];
  const frames=profile.map(([z,h,w,d])=>Array.from({length:20},(_,i)=>{
    const t=pi*i/10;
    return [w*Math.cos(t),h+d*Math.sin(t),z];
  }));
  skin(s,frames,(row,i)=>i>=12&&i<18?blue:i===11||i===18?mint:row<2?ivory:cream);
  // Windshield panes wrap the nose along the same fuselage stations.
  // Offsetting the panes along the surface normal keeps them above the skin.
  function glass(t,z){
    const i=profile.findIndex(([v])=>v>=z),[x,h,w,d]=profile[i-1];
    const [u,H,W,D]=profile[i],p=(z-x)/(u-x);
    return [Math.sin(t)*(w+(W-w)*p+.027),h+(H-h)*p+Math.cos(t)*(d+(D-d)*p+.027),z];
  }
  for(const a of [-1,1]){
    for(const [start,end] of [[.036,.68],[.735,1.236]]){
      const curve=(t,v)=>glass(a*t,v-t*t*.374);
      for(let i=0;i<6;i++){
        const u=start+i*(end-start)/6,v=u+(end-start)/6;
        for(const [z,q] of [[3.715,3.932],[3.932,4.106],[4.106,4.363]]){
          const row=[curve(u,z),curve(v,z),curve(v,q),curve(u,q)];
          face(ink,...(a>0?row.reverse():row));
        }
      }
    }
    for(let i=0;i<10;i++){
      const z=-1.892+i*.421;
      oval(steel,a*.74,1.622,z,.022,.141,.105);
      oval(ink,a*.758,1.622,z,.019,.112,.086);
    }
    soft(mint,a*.747,1.514,2.602,.429,.692,.019,.073,0,a*half);
    soft(cream,a*.762,1.514,2.602,.349,.627,.019,.064,0,a*half);
    oval(ink,a*.78,1.643,2.604,.019,.097,.071);
    box(citrus,a*.766,1.418,2.596,.028,.032,.172);
    // Swept wings. Leading edges are round and the root has more chord.
    const wing=[[a*.53,1.257,-.996],[a*4.795,1.552,-2.218],
      [a*4.795,1.558,-1.604],[a*.539,1.292,1.307]];
    plate(s,ivory,a>0?wing.reverse():wing,[0,.09,0]);
    tube(0xbac7c4,[a*.57,1.348,1.299],[a*4.773,1.594,-1.606],.066,.033);
    tube(steel,[a*.944,1.381,-.767],[a*4.595,1.632,-1.985],.016);
    tube(mint,[a*4.741,1.544,-1.833],[a*4.889,2.176,-2.069],.158,.071,7);
    oval(a>0?0xdb6744:0x45b688,a*4.856,1.966,-1.961,.066,.083,.056);
    const tail=[[a*.098,1.773,-4.918],[a*1.911,1.91,-5.021],
      [a*1.911,1.916,-4.594],[a*.244,1.776,-3.484]];
    plate(s,cream,a>0?tail.reverse():tail,[0,.078,0]);
    s.group(a*1.695,.792,.709,0,()=>{
      // Pylon, tapered cowling, lip, spinner and recessed fan vanes.
      box(steel,0,.481,-.034,.19,.364,.761,-.253);
      tube(steel,[0,0,-.952],[0,0,-.119],.228,.413,14);
      tube(mint,[0,0,-.477],[0,0,.558],.435,.487,18);
      tube(ink,[0,0,.56],[0,0,.571],.435,.435,18);
      ring(0xd4dcd8,0,0,.574,.452,.049);
      for(let i=0;i<12;i++){
        const t=pi*i/6;
        box(steel,.231*Math.cos(t),.231*Math.sin(t),.596,.309,.04,.027,0,0,t+.21);
      }
      oval(ivory,0,0,.602,.105,.105,.132);
    });
    tube(steel,[a*.727,1.04,-.176],[a*.811,.277,-.309],.042);
    tube(steel,[a*1.09,.969,-.153],[a*.811,.34,-.309],.034);
    tube(0x242c37,[a*.666,.241,-.31],[a*.942,.241,-.31],.241,.241,12);
    tube(steel,[a*.941,.241,-.31],[a*.965,.241,-.31],.152);
  }
  tube(steel,[0,1.027,3.468],[0,.21,3.6],.047);
  tube(0x232632,[-.096,.185,3.595],[.096,.185,3.595],.185,.185,12);
  plate(s,mint,[[-.065,1.809,-4.799],[-.065,3.86,-5.088],[-.065,3.872,-4.411],[-.065,1.866,-2.707]],[.13,0,0]);
  for(const a of [-1,1]){
    oval(cream,a*.071,3.129,-4.482,.015,.301,.303);
    oval(citrus,a*.083,3.136,-4.471,.016,.205,.205);
  }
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
    const u=a*2.159;
    soft(ivory,u,1.482,z,.643,.936,.073,.29,0,-a*half);
    soft(0x506573,u-a*.042,1.48,z,.551,.789,.048,.228,0,-a*half);
    soft(0x95c8d3,u-a*.074,1.48,z,.468,.704,.032,.192,0,-a*half);
  }
}

export function cabin(s){
  const {group,box,soft,face,tube,sign,part}=s;
  group(...section.mount(),()=>{
    // The two cut ends reveal the shell, lining, floor and overhead bins.
    const arc=(i,z,r=1)=>[r*2.409*Math.cos(i),1.261+r*2.218*Math.sin(i),z];
    const step=(Math.PI+1.173)/20;
    for(let i=0;i<20;i++){
      const a=i*step-.586,b=a+step;
      face(i<4||i>=16?mint:ivory,arc(a,-2.705),arc(b,-2.705),arc(b,2.705),arc(a,2.705));
      face(cream,arc(a,2.705,.936),arc(b,2.705,.936),arc(b,-2.705,.936),arc(a,-2.705,.936));
      for(const z of [-2.704,2.704]){
        const u=arc(a,z),v=arc(b,z),w=arc(b,z,.936),q=arc(a,z,.936);
        if(z>0)face(blue,u,v,w,q);else face(blue,q,w,v,u);
        tube(0x73a7ac,u,v,.027,.027,6);
      }
    }
    box(0x526b70,0,-.026,0,4.356,.052,5.476);
    for(const a of [-1,1]){
      box(0xe7c579,a*.528,.009,0,.033,.015,5.432);
      box(0xffedb8,a*.544,3.199,0,.069,.099,5.315);
      box(0xd6dedb,a*1.449,2.565,0,1.009,.802,5.154);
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
      sign(active?'已收妥':'手提行李',.87,2.156,.08,1.134,.216,-half,'#18574f');
    });
  });
}
