// An asymmetric cover over the two seating bays, not a model of an
// existing airport. Both distances use the same roof, well and thresholds.
import * as T from '../../vendor/three.module.js';
import {shell,shape} from './shell.js';
import {airfield} from './sites.js';
import {landsidePlan,airSeats,rainBasin,section,vehicles,apron} from '../airport-landside.js?v=city-airport-landside-1';

const {cx,doorZ}=landsidePlan;
const {x:bx,z:bz}=rainBasin;
const pi=Math.PI, half=pi*.5;
const milk=0xffefd0,ink=0x164363,lagoon=0x087783,metal=0xb9dee1,amber=0xffad35;
const side=v=>Math.sign(v)*Math.sqrt(Math.abs(v));

// The offset rain well fixes the centre of the inner ring. Broaden the
// girders towards the four garden corners, keeping the perimeter bearing
// at the original clerestory. Visitors can see into the sky through both
// the outer glass shell and the inner funnel.
export function canopyPoint(angle,t,dy=0){
  const c=Math.cos(angle),s=Math.sin(angle);
  const x=bx+.776*c,z=bz+.776*s;
  const radius=t*.58+.21*(1-Math.cos(pi*t));
  const rise=(3.314+.314*c)*Math.sin(pi*t);
  const height=3.822+rise+(.363-.132*s)*t;
  return [x+radius*(cx+5.31*side(c)-x),height+dy,z+radius*(66.127+4.29*side(s)-z)];
}
export function airCanopy(s,close){
  const {tube,face,glassFace}=s;
  const count=close?32:16;
  const bands=close?[0,.106,.215,.341,.497,.638,.774,.898,.962,1]:[0,.215,.497,.774,.898,1];
  for(let i=0;i<count;i++){
    const angle=2*pi/count;
    const a=(t,dy)=>canopyPoint(i*angle,t,dy);
    const b=(t,dy)=>canopyPoint((i+1)*angle,t,dy);
    for(let j=1;j<bands.length;j++){
      const u=bands[j-1],v=bands[j],cross=(i+j)%2;
      const l=a(u),p=b(u),r=b(v),q=a(v);
      if(v>.898){
        // The eave is a continuous folded gutter at both distances.
        face(v<1?metal:ink,l,p,r,q);
        if(close)face(0xd29959,a(u,-.072),a(v,-.072),b(v,-.072),b(u,-.072));
      }else{
        // Each triangular pane has a straight shared edge. Small opaque
        // solar shades face the apron and leave the view above the well.
        const first=cross?[p,r,q]:[l,p,r],second=cross?[q,l,p]:[r,q,l];
        if(u>=.341&&v<=.898&&(i+j*2)%5===0){
          face(milk,...first);face(0xd9ad76,...first.slice().reverse());
        }else glassFace(cross?0x63c8dc:0x91d6d9,...first);
        glassFace(cross?0x4697ae:0x4bb5c1,...second);
      }
      if(close){
        tube(i%4?milk:ink,l,q,.037,.033,5);
        tube(i%4?0x427687:woodTone,a(u,-.074),a(v,-.074),.026,.026,4);
        if(v<=.898)tube(metal,cross?p:l,cross?q:r,.023,.023,4);
        if(j!==1)tube(j===5?ink:milk,l,p,.026,.026,4);
      }else{
        const strip=(a,b)=>[a[0],a[1]-b,a[2]];
        face(ink,l,q,strip(q,.075),strip(l,.075));
        face(milk,strip(l,.075),strip(q,.075),q,l);
        if(j%2===0)face(metal,l,p,strip(p,.082),strip(l,.082));
      }
    }
    // Return the curved edge to a rectilinear glass head. At corners
    // the broad eave folds in above the columns instead of floating.
    const header=([x,,z])=>{
      const u=x-cx,v=z-66.127;
      const t=Math.max(Math.abs(u)/4.252,Math.abs(v)/(v>0?3.311:2.921));
      return [cx+u/t,v<0&&Math.abs(u/t)<4.25?4.002:3.794,66.127+v/t];
    };
    const left=header(a(1)),right=header(b(1));
    face(0xba8958,left,a(1,-.261),b(1,-.261),right);
    if(close){
      tube(ink,left,right,.07,.07,5);
      tube(0xebdfbd,left,a(1,-.261),.036,.036,5);
    }
    face(ink,a(1),b(1),b(1,-.22),a(1,-.22));
    face(amber,a(1,-.22),b(1,-.22),b(1,-.265),a(1,-.265));
    face(lagoon,a(0),a(0,-.144),b(0,-.144),b(0));
    if(close){
      tube(amber,a(0),b(0),.055,.055,6);
      tube(milk,a(.497,-.105),b(.497,-.105),.048,.048,6);
      tube(milk,a(.898,-.096),b(.898,-.096),.051,.051,6);
      tube(milk,a(1),b(1),.038,.038,6);
      s.lit(()=>{
        face(0x50bfd2,a(1,-.214),b(1,-.214),b(1,-.255),a(1,-.255));
        tube(0x9cefff,a(0,-.133),b(0,-.133),.043,.043,5);
      });
    }
  }
  // Doorway and soffit stay in place when the high detail layer arrives.
  s.part({streetSign:true},()=>{
    s.box(ink,cx,3.198,62.107,5.072,.862,.253);
    for(const sign of [-1,1]){
      const x=cx+sign*2.481;
      s.box(amber,x,3.217,61.977,.075,.798,.059);
      s.box(milk,x,3.882,62.885,.068,1.061,.078);
      if(close){
        tube(ink,[x,3.62,62.112],[x,4.209,62.811],.046);
        s.box(ink,x,3.636,62.54,.072,.095,.875);
      }
    }
  });
}
// Keep a clear edge to the apron in the real view through the gate.
export function apronEdge(s,close){
  const {x,z,width,length,sock:[u,v]}=apron;
  const orange=0xe65a25;
  s.box(0x686f74,x,.027,z,width,.042,length);
  // On the apron the sleeve and lamps share the same retractable base.
  // It is lowered only for the pilot exercise, never on a street visit.
  function edge(){
    s.tube(ink,[u,.042,v],[u,2.837,v],.063,.026,6);
    const point=t=>[u+1.356*t,2.674-.474*t*t,v-.243-.418*t];
    const widthAt=t=>.242-.117*t;
    s.tube(orange,[u,2.672,v],point(0),.026,.032,5);
    for(let i=0;i<5;i++){
      const a=i/5,b=a+.2;
      s.tube(i%2?milk:orange,point(a),point(b),widthAt(a),widthAt(b),close?10:5);
    }
    if(!close)return;
    s.tube(0xf8ae4a,[u,.046,v],[u,.186,v],.221,.147,8);
    for(const d of [-1,1]){
      s.tube(ink,[u,2.672,v],[u,2.672+d*.21,v-.243],.014,.014,5);
    }
    for(let j=0;j<9;j++){
      const a=x+(j-4)*1.55,b=z+length*.5-.27;
      s.box(0xe5dbbd,a,.063,b,1.286,.019,.061);
      s.box(ink,a,.074,b,.191,.029,.206);
      s.box(0x63deed,a,.096,b,.136,.018,.064);
    }
  }
  if(!close)return edge();
  s.part({apronGate:true,localGeometry:true},edge);
  // Expansion joints, a parking centreline and flush edge reflectors.
  for(let i=1;i<5;i++){
    s.box(0x565f65,x+width*(i/5-.5),.05,z,.017,.003,length);
    s.box(0x565f65,x,.05,z+length*(i/5-.5),width,.003,.017);
  }
}
// One plan for the distant airliner and the parked craft. Positive z
// points to the radome. Each wing station gives span, rise, leading edge,
// trailing edge and local half-depth. The final ribs curl upward.
export const sweep=[
  [.516,1.219,1.512,-1.163,.144],[1.091,1.256,1.05,-1.387,.124],
  [1.814,1.312,.492,-1.563,.095],[3.283,1.456,-.637,-1.899,.071],
  [4.337,1.62,-1.444,-2.209,.048],[4.618,1.748,-1.681,-2.284,.034],
  [4.774,1.986,-1.929,-2.387,.023],[4.897,2.439,-2.39,-2.558,.014]
];
export function wingPoint(a,i,t,face=1){
  const [x,y,fore,aft,d]=sweep[i];
  const h=d*(.028+.986*Math.sin(Math.PI*Math.sqrt(t)));
  return [a*x,y+face*h-.053*t*(1-i*.128),fore+(aft-fore)*t];
}
export const finProfile=[[-.058,1.835,-4.897],[-.058,3.913,-5.116],
  [-.058,3.913,-4.491],[-.058,3.743,-4.219],[-.058,2.182,-3.013],[-.058,1.853,-2.533]];
export const sectionArc=(i,z,r=1)=>[r*2.409*Math.cos(i),1.261+r*2.218*Math.sin(i),z];

function apronProfile(s){
  apronEdge(s,false);
  s.group(...section.mount(),()=>{
    for(let i=-2;i<12;i++){
      const a=i*pi/10,b=(i+1)*pi/10;
      s.face(i===0||i===9?ink:milk,sectionArc(a,-2.705),sectionArc(b,-2.705),sectionArc(b,2.705),sectionArc(a,2.705));
    }
    s.box(lagoon,0,-.014,0,4.342,.051,5.451);
  });
  const v=vehicles.plane;
  s.group(v.x,.063,v.z,v.yaw,()=>{
    s.tube(milk,[0,1.493,-2.178],[0,1.492,3.381],.761,.738,12);
    s.tube(milk,[0,1.492,3.381],[0,1.379,4.243],.738,.542,12);
    s.tube(milk,[0,1.379,4.243],[0,1.198,5.126],.542,.168,12);
    s.tube(lagoon,[0,1.493,-2.178],[0,1.798,-5.046],.761,.126,10);
    s.box(0x133543,0,1.883,4.005,.801,.239,.469,.297);
    for(const a of [-1,1]){
      s.box(ink,a*.744,1.628,.172,.044,.128,4.509);
      for(let i=1;i<sweep.length;i++){
        const panel=[wingPoint(a,i-1,0),wingPoint(a,i,0),wingPoint(a,i,1),wingPoint(a,i-1,1)];
        s.face(i>5?lagoon:milk,...panel);
        s.face(metal,...panel.reverse());
      }
      s.tube(lagoon,[a*1.708,.764,-.606],[a*1.708,.764,.943],.298,.518,9);
      s.tube(ink,[a*1.708,.764,.943],[a*1.708,.764,.956],.435,.435,9);
      s.box(milk,a,1.847,-4.268,1.884,.094,.646,0,a*.38);
      s.tube(ink,[a*.848,.224,-.59],[a*.848,.224,-.217],.192,.192,7);
    }
    s.face(ink,...finProfile.slice(0,4));
    s.face(ink,...[finProfile[0],...finProfile.slice(3)]);
    s.face(lagoon,...finProfile.slice(0,4).reverse());
    s.face(lagoon,...[finProfile[0],...finProfile.slice(3)].reverse());
  });
}
// The bends in the airport approach leave planted strips outside both
// walking networks. Two offset openings preserve the path to the terminal.
// All lengths are in the airport plan. Draw the same section in both LODs.
export const plantedEdges=[
  // start x,z • end x,z • half-depth • hedge top • crown count • optional tip heights
  [-44.08,48.338,-20.55,48.338,1.533,2.564,11],
  // End behind the east return, clear of the neighbouring clean-gallery
  // terrace and wall. Leave the apron-side kerb at x = -18.44.
  // The island street meets the west tip at eye level. Step the hedge up
  // towards the east, where the high screen backs the upper mall windows.
  [-29.62,54.817,-17.276,54.817,.493,4.02,7,[1.008,1.064,1.167,3.174]],
  [-17.881,54.889,-17.881,77.36,.559,2.58,9],
  [-44.618,56.76,-44.618,77.55,1.09,2.28,9],
  ...(airfield.gallery?[
    [-44.63,77.5,airfield.gallery.hall[0]-.749,77.5,.82,1.21,2],
    [airfield.gallery.hall[1]+.825,77.5,-17.836,77.5,.82,1.21,7]
  ]:[[-44.63,77.5,-17.836,77.5,.82,1.21,8]])
];
// One indexed, twelve-vertex crown. The renderer bakes the instances
// into the existing colour batch with no per-plant texture or draw call.
function foliage(small=false){
  const v=[0,-1.18,0,.074,1,0],edge=[];
  for(let i=0;i<5;i++){
    const a=i*2*pi/5,c=Math.cos(a),d=Math.sin(a);
    v.push(c,.093*d,d);
    if(!small)v.push(.53*c,.653+.081*c,.53*d);
    const step=small?1:2,p=2+i*step,q=2+(i+1)%5*step;
    if(small)edge.push(p,1,q);
    else edge.push(p+1,1,q+1,p,p+1,q+1,p,q+1,q);
    edge.push(p,q,0);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));
  g.setIndex(edge);
  g.computeVertexNormals();
  return g;
}
export function airportGardens(s,retract=true){
  const {face,box,piece}=s;
  // Bury the open ends in stone, branches or foliage. Four shared sides
  // suffice for the stems. No cap triangles or per-tree materials.
  const stem=shape('airport-stem',()=>new T.CylinderGeometry(.74,1,1,4,1,true));
  function branch(color,[a,b,z],[x,y],r){
    piece(stem,color,(a+x)/2,(b+y)/2,z,r,Math.hypot(x-a,y-b),r,0,0,Math.atan2(a-x,y-b));
  }
  const greens=[0x427961,0x387260,0x437762,0x38695d,0x427655];
  const leaves=[0x699551,0x4c895e,0x7fa352,0x6d9764,0x539166];
  const tree=shape('airport-crown',foliage),leaf=shape('airport-leaf',()=>foliage(true));
  const crown=(x,y,z,r,depth,rise,i)=>piece(rise<.6?leaf:tree,leaves[i%5],x,y,z,r,rise,depth,0,.159*Math.cos(i));
  for(const [x,z,X,Z,w,h,n,tips] of plantedEdges){
    const length=Math.hypot(X-x,Z-z),step=length/n;
    const row=()=>s.group(x,0,z,Math.atan2(z-Z,X-x),()=>{
      // Sloped stone plinth and a continuous, folded evergreen screen.
      box(0x998b75,length*.5,.297,0,length,.651,2*w);
      box(0xe3d3b0,length*.5,.61,0,length,.109,2*w+.033);
      const top=i=>tips?.[i]??h;
      const knot=i=>[step*i,top(i)+(w<.5?.124:.445)*Math.sin(i*4.001)**2,.13*w*Math.sin(i*2)];
      for(let i=0;i<n;i++){
        const u=step*i,v=u+step;
        for(const d of [-1,1]){
          const a=[u,.607,d*w*.904],b=[v,.607,d*w*.904];
          const shoulder=k=>{
            const f=.542+.238*Math.sin(k+1)**2;
            // At the low end, measure the shoulder above the stone coping.
            const y=tips?.[k]!=null ? .665+(tips[k]-.665)*f : h*f;
            return [step*k,y,d*w*.704];
          };
          const p=shoulder(i),q=shoulder(i+1);
          const wall=(color,...corners)=>face(color,...(d>0?corners:corners.reverse()));
          wall(greens[i%5],a,b,q,p);
          wall(greens[(i+3)%5],p,q,knot(i+1),knot(i));
          crown(u+step*(.49+.065*d),.809+(i*3%7)*.041,d*w*.881,step*.62,w*.336,.333+.194*Math.cos(i),i+1);
          if(!i||i===n-1){
            const k=i?length:0;
            const rim=[[k,.58,d*w*.904],shoulder(i?n:0),knot(i?n:0),[k,.58,0]];
            wall(greens[3],...(i?rim.reverse():rim));
          }
        }
        // Asymmetric low-poly crowns rooted into the bank. The highest
        // point stays below the minimum eye height of the flight camera.
        const r=(i*7+3)%11/11,a=u+step*.5;
        crown(a,(top(i)+top(i+1))*.5-.049+.156*Math.cos(i),w*.1,step*.671,w*.701,w<.5?.236:.553+.231*r,i);
        if(w>1&&i%3!==2){
          const lean=.296*Math.sin(i+1),x=a+lean;
          for(const d of (w>1.3?[1,-1]:[-1])){
            const z=d*(w-.093),fork=[a+lean*.44,2.061,z];
            const height=3.011+.585*r;
            branch(0x715342,[a,.488,z],fork,.116);
            branch(0x896647,fork,[x,height],.079);
            branch(0x785d47,fork,[x+.769,height-.36],.052);
            crown(x,height,z,1.127,.954,.811,i+3);
            crown(x+.669,height-.457,z,.774,.832,.561,i+1);
            crown(x-.736,height-.361,z,.699,.796,.521,i+4);
          }
        }
        if(w>1&&i%3===1){
          // Slim bronze fins and recessed markers set a pedestrian rhythm.
          for(const d of [-1,1]){
            const t=w*d;
            branch(0x596452,[a,0,t],[a,1.322],.074);
            branch(milk,[a,1.304,t],[a,1.452],.075);
          }
        }
      }
    });
    // Preserve the west gallery and side hedges. Only the row across the
    // extension of this stand can retract, in the high-detail block.
    if(retract&&z===Z&&z>apron.z&&x<vehicles.plane.x&&X>vehicles.plane.x)
      s.part({apronGate:true,localGeometry:true},row);
    else row();
  }
}

export function airSilhouette(b){
  b.batch((list,x,y,z)=>{
    const s=shell(list,x,y,z);
    airCanopy(s,false);
    rearRoof(s,false);
    const {box,pane}=s;
    box(milk,cx,.037,66.369,9.17,.131,6.804);
    box(milk,cx,1.944,69.51,8.521,3.87,.166);
    for(const d of [-1,1]){
      const u=cx+2.593*d;
      pane(u,1.99,doorZ,3.502,3.626,0,metal);
      pane(cx+4.241*d,1.984,66.35,6.31,3.65,half,metal);
      box(ink,u,.234,doorZ,3.502,.312,.146);
      for(const shift of [.914,2.583,4.231])box(ink,cx+d*shift,2.03,doorZ,.099,4.036,.147);
      box(lagoon,cx+d*2.55,.691,68.185,2.358,1.293,.863);
    }
    s.tube(0x79ddee,[bx,.504,bz],[bx,3.76,bz],.169,.36,8);
    for(const [u,v] of airSeats)box(0x327467,u,.737,v,1.868,1.381,.533);
    apronProfile(s);airportGardens(s,false);
    s.finish();
  });
}

// A lower roof follows the two separate flows at the rear. Its raised
// clerestory follows the partition between the gate and baggage return.
export function rearRoof(s,close){
  for(const d of [-1,1]){
    const outer=cx+d*5.022,inner=cx+d*.353;
    const outerAt=z=>[outer,3.67,z],innerAt=z=>[inner,4.117,z];
    const first=69.438,last=76.113;
    const panel=[innerAt(first),innerAt(last),outerAt(last),outerAt(first)];
    if(d<0)panel.reverse();
    s.face(milk,...panel);
    s.face(0xcba578,...panel.reverse());
    s.box(lagoon,outer,3.531,72.769,.162,.309,6.688);
    s.box(ink,cx+d*.327,4.171,72.794,.071,.245,6.676);
    s.box(ink,cx+d*2.674,3.781,76.073,4.75,.223,.087,0,0,-d*.093);
    if(close){
      for(let i=1;i<10;i++){
        const z=first+(last-first)*i/10;
        s.tube(i%2?metal:milk,innerAt(z),outerAt(z),.043,.043,5);
        s.tube(woodTone,[inner,3.998,z],[outer,3.567,z],.045,.045,5);
      }
    }else{
      s.pane(cx+d*4.234,1.776,72.675,6.676,3.647,half,metal);
      s.box(ink,cx+d*4.234,.399,72.675,.13,.795,6.676);
    }
  }
  s.pane(cx,4.219,72.781,.581,6.648,0,0xacdfef,-half);
  const e=airfield.gallery;
  if(!e){
    s.box(ink,cx,1.819,75.841,8.616,3.64,.193);
    return;
  }
  const {a,b,x,front,link}=e;
  for(const [left,right] of [[cx-4.308,a],[b,cx+4.308]])
    s.box(ink,(left+right)/2,1.819,75.841,right-left,3.64,.193);
  s.box(ink,x,3.024,75.841,b-a,1.23,.193);
  for(const [l,r,n,f] of e.cheeks)s.box(ink,(l+r)/2,1.663,(n+f)/2,r-l,3.354,f-n+.06);
  s.box(milk,x,.049,(link[2]+link[3])/2,b-a,.111,link[3]-link[2]);
  s.box(ink,x,2.871,(front+75.79)/2,b-a+.277,.846,front-75.79);
  // A narrow planted verge follows the window wall, including beyond
  // the old apron. Its last edge moves with the back wall, never the door.
  const soil=e.back-airfield.footprint[3];
  s.box(0x7f9963,x,-.128,e.back-soil/2,e.half*2+2.351,.23,soil);
  const leaf=shape('airport-leaf',()=>foliage(true));
  for(const [i,t] of e.items.entries()){
    const u=x-e.half-.683,w=t.end-t.at;
    s.box(0xbbad92,u,.228,t.z,.939,.468,w);
    s.box(0x508569,u,.514,t.z,.89,.242,w);
    for(const d of [-1,1]){
      const z=t.z+d*w*.239,h=.618+.141*((i+d+2)%3);
      s.piece(leaf,d>0?0x427a62:0x729454,u,.691+h*.63,z,.437,h,.571,0,.17*i);
    }
    const z=t.z+w*.196;
    s.box(0x895738,u,1.262,z,.097,1.309,.097);
    s.piece(leaf,i%2?0x498d58:0x34755f,u,2.257,z,.658,.889,.791,0,.275);
  }
  // The same length is visible while arriving, before fetching exhibits.
  const outer=()=>{
    const {half,back,items}=e,z=(front+back)/2,d=back-front;
    s.box(metal,x,.011,z,2*half,.175,d);
    for(const a of [-1,1]){
      const u=x+a*(half-.075);
      s.box(ink,u,.476,z,.15,.869,d);
      s.box(lagoon,u,3.078,z,.155,1.171,d);
      if(a===e.side)s.box(milk,u,1.737,z,.135,1.873,d);
      else s.pane(u,1.737,z,d,1.873,pi/2,metal);
      s.box(0x7698a7,x+a*1.422,3.739,z,2.041,.151,d,0,0,-a*.207);
      s.box(amber,x+a*.452,3.953,z,.095,.157,d);
    }
    for(const t of items){
      s.box(ink,x-e.side*(half-.075),1.686,t.at+.058,.183,3.41,.128);
      s.box(lagoon,t.x,.433,t.z,t.work.size[1],.761,t.width);
    }
    s.pane(x,3.948,z,.905,d,0,metal,pi/2);
    for(const v of [front+.0775,back-.0775]){
      const opening=v<z?e.gate:0;
      for(const side of [-1,1]){
        const u=x+side*(opening+half)/2;
        s.box(milk,u,.424,v,half-opening,.845,.141);
        s.pane(u,1.727,v,half-opening,1.81,0,metal);
      }
      s.box(ink,x,3.086,v,2*half,1.178,.15);
      s.box(lagoon,x,3.777,v,2.234,.322,.152);
    }
    s.box(lagoon,x,.513,back+1.598,4.389,1.076,1.477);
  };
  if(close)s.part({fromStreet:true},outer);
  else outer();
}
const woodTone=0x825039;
