// White stepped shelving turns the corner of the reading hall. The existing
// teaching volumes remain the only loans and keep their original controls.
import {library as site} from '../sites.js';
import {terminal,shelves,sunDesk,reception} from '../learning-plan.js';

const cream=0xfff5df,white=0xf6faf4,ink=0x17374a,sea=0x056b68,light=0x76d2c2,
  green=0x15925f,gold=0xe9ae53,red=0xe1573a,blue=0x3778a7,brass=0xab6b32;

// The entrance lintel carries a pleated projecting edge. Each curved leaf
// has a top, a lip and a return. Keep the original sign below and the
// structural arch behind it, with no panel across the opening.
function folio({group,tube,face}){
  const [centre]=site.entrances.library;
  group(centre,0,0,0,()=>{
    for(const d of [-1,1]){
      tube(ink,[d*1.182,2.77,-1.094],[d*1.146,3.479,-1.506],.046,.036,7);
      tube(brass,[d*1.264,2.778,-1.036],[d*1.008,3.433,-1.516],.039,.035,7);
      const point=(i,layer,z)=>{
        const u=i/12;
        return [d*u*(1.155-.052*layer),3.324+.157*u+
          .069*layer+(.069+.051*layer)*Math.sin(Math.PI*u),z];
      };
      for(let layer=0;layer<5;layer++){
        const depth=-1.55+layer*.009;
        const color=[sea,0xe7b565,cream,0xffdeb1,white][layer];
        for(let i=0;i<12;i++){
          const a=point(i,layer,depth),b=point(i+1,layer,depth);
          const h=layer?.048:.091;
          const c=[b[0],b[1]-h,b[2]],f=[a[0],a[1]-h,a[2]];
          const r=[...a],s=[...b];
          r[2]=s[2]=-1.475;
          r[1]+=.018;s[1]+=.018;
          if(d===1){
            face(color,a,b,c,f);face(color,b,a,r,s);
          }else{
            face(color,b,a,f,c);face(color,a,b,s,r);
          }
          const u=[r[0],r[1]-h,r[2]],v=[s[0],s[1]-h,s[2]];
          if(d===1)face(color,f,c,v,u);else face(color,c,f,u,v);
          if(i===11){
            if(d===1)face(color,b,s,v,c);else face(color,b,c,v,s);
          }
        }
      }
    }
    tube(sea,[0,3.313,-1.559],[0,3.332,-1.492],.077,.077,12);
    // A cloth ribbon hangs from a fold beside the spine.
    face(red,[.483,3.662,-1.565],[.631,3.655,-1.565],[.604,3.305,-1.566],[.548,3.374,-1.566]);
    face(red,[.483,3.662,-1.565],[.548,3.374,-1.566],[.445,3.324,-1.566]);
  });
}

// Pair of slim induction loops entirely over the unwalkable jambs.
function threshold({box,pane,soft,lit}){
  const [cx]=site.entrances.library;
  for(const d of [-1,1]){
    const x=cx+d*1.002;
    soft(ink,x,.148,.091,.152,.157,.527,.026);
    for(const z of [-.109,.331])box(white,x,.884,z,.119,1.398,.072);
    box(sea,x,1.586,.111,.13,.134,.531);
    box(white,x,1.667,.111,.137,.045,.543);
    box(light,x,.965,-.15,.061,.949,.023);
    pane(x,.864,.107,.40,1.31,Math.PI/2,0x67c7c4);
    for(const side of [-1,1])box(green,x,1.576,.111+side*.271,.099,.049,.023);
    lit(()=>box(0xa5ffda,x,1.576,-.175,.093,.041,.009));
  }
  // A shallow book return built into the solid outside panel.
  const x=site.door[0]-.348;
  soft(ink,x,.946,-.074,.446,1.384,.133,.049);
  soft(white,x,.919,-.15,.414,1.279,.023,.045);
  box(sea,x,.617,-.165,.341,.437,.018);
  box(ink,x,1.197,-.163,.383,.136,.029);
  box(brass,x,1.287,-.155,.411,.039,.071);
  box(blue,x,1.165,-.175,.315,.073,.036);
  box(cream,x,1.164,-.19,.287,.046,.009);
  for(let i=0;i<3;i++){
    const u=x+.098*(i-1);
    box(i===1?gold:red,u,.64,-.179,.079,.268,.016);
    box(cream,u,.562,-.189,.069,.039,.008);
  }
}

// A continuous indexing band along each stack separates the book spines
// from the plain, white cantilever. Taller rows step back towards the light.
function terraces(s){
  const {box,face,tube,group}=s;
  const tones=[0xb45740,0x418f8b,0x567bb0,0xd5ac55,0x294d65,0xcd906e,0x85aa71,0xe2b679];
  function row(x,y,z,size,seed){
    const width=size*2,depth=.161;
    box(white,x,y,z+depth/2,width,.067,depth+.03);
    box(0x63898d,x,y+.196,z+depth-.008,width,.346,.024);
    for(const end of [-1,1])box(cream,x+(size-.022)*end,y+.196,z+.073,.046,.366,.185);
    const count=Math.floor(width/.099);
    const pitch=(width-.122)/count;
    for(let i=0;i<count;i++){
      const n=i+seed,k=x-size+.061+(i+.5)*pitch;
      const h=.257+(n*17%7)*.014,w=pitch-.009,base=y+.034;
      const shade=tones[(n*3+Math.floor(n/3))%tones.length];
      const l=k-w*.5,r=k+w*.5,v=z+.007+(n*13%5)*.006;
      // Only three exposed surfaces of each bound volume are needed.
      face(shade,[l,base,v],[l,base+h,v],[r,base+h,v],[r,base,v]);
      face(cream,[l,base+h,v],[l,base+h,z+.131],[r,base+h,z+.131],[r,base+h,v]);
      face(ink,[l,base,z+.128],[l,base+h,z+.128],[l,base+h,v],[l,base,v]);
      face(white,[l,base+.056,v-.002],[l,base+.108,v-.002],[r,base+.108,v-.002],[r,base+.056,v-.002]);
    }
  }
  // Lower bays stay in the thickness of the archive wall. Keep the east
  // three lesson shelves, sorting cart and clerestory in their own bays.
  for(let i=0;i<5;i++)row(-2.96,.297+i*.392,5.361+i*.016,1.032,i*9);
  box(ink,-2.96,.194,5.436,2.048,.157,.148);
  box(white,-2.96,2.256,5.48,2.101,.089,.236);
  for(let level=0;level<2;level++){
    const y=2.474+level*.427,z=4.854+level*.314;
    for(let i=0;i<5;i++)row(-4.765+2.382*i,y,z,1.186,i+level*23);
    box(white,0,y-.068,z+.257,11.937,.105,.802-level*.111);
    box(cream,0,y-.047,z-.171,11.955,.069,.091);
    box(gold,0,y-.096,z-.176,11.968,.027,.085);
    for(let i=0;i<=5;i++)box(white,-5.955+2.382*i,y+.135,z-.181,.049,.314,.045);
    tube(white,[-5.952,y+.248,z-.184],[5.952,y+.248,z-.184],.023,.023,6);
  }
  // Return the high shelf around the end walls like a miniature gallery.
  for(const side of [-1,1]){
    group(side*5.604,0,2.911,side*Math.PI/2,()=>{
      for(let level=0;level<2;level++){
        const y=2.474+.427*level,z=.142*level;
        for(const d of [-1,1])row(d*.791,y,z,.773,11*level+d+4);
        box(white,0,y-.068,z+.064,3.219,.102,.388);
        box(gold,0,y-.094,z-.135,3.242,.027,.046);
      }
    });
  }
}

function referenceDesk({box,tube,group}){
  // Brass lamp and two fanned leaves beside the existing task lamp.
  const [x,z]=sunDesk.position;
  group(x+1.044,0,z,0,()=>{
    tube(ink,[0,.939,-.197],[0,.974,-.197],.146,.129,12);
    tube(brass,[0,.974,-.197],[0,1.36,-.197],.021,.021,7);
    tube(brass,[0,1.351,-.195],[0,1.413,-.015],.033,.024,7);
    for(let i=-3;i<=3;i++){
      const a=.371*i;
      box(green,0,1.277+.114*Math.cos(a),-.012+.114*Math.sin(a),.476,.028,.056,a);
    }
    tube(cream,[-.163,1.294,-.005],[.163,1.294,-.005],.061,.061,10);
    for(const d of [-1,1]){
      box(sea,.155*d,.963,.173,.321,.025,.397);
      box(white,.15*d,.994,.173,.293,.048,.37,0,0,.083*d);
      box(cream,.135*d,1.033,.173,.258,.018,.364,0,0,.142*d);
    }
  });
  // The card drawers are part of the solid wall behind the returns
  // trolley. Keep their pulls above the original classification label.
  for(let i=0;i<4;i++){
    const x=-5.655+.442*i;
    for(let j=0;j<3;j++){
      const y=1.672+j*.226;
      box(0xc2804b,x,y,5.452,.418,.214,.127);
      box(brass,x,y,5.377,.211,.122,.028);
      box(cream,x,y+.021,5.361,.156,.058,.008);
      box(ink,x,y-.043,5.353,.091,.024,.051);
    }
  }
  box(white,-4.988,2.25,5.414,1.826,.071,.185);
  // Leave the cabinet faces, illuminated C03 search frame and loan display
  // untouched. End standards sit on top of their current uprights.
  for(const [i,frame] of shelves.entries()){
    group(...frame.mount(),()=>{
      for(const side of [-1,1]){
        box(cream,side*1.096,1.217,.314,.083,2.316,.036);
        box([blue,green,red][i],side*1.096,2.122,.337,.086,.416,.021);
      }
    });
  }
}

// Small, unlettered proxies for the main hall. The existing parent hides
// these when the local room arrives. Never double them on unsplit branches.
function atDistance({group,box,tube,part}){
  part({fromStreet:true},()=>{
    group(...terminal.mount(),()=>{
      box(sea,0,.416,0,1.093,.817,.691);
      box(cream,0,.821,0,1.248,.071,.857);
      box(ink,0,.985,-.122,.134,.301,.11);
      box(ink,0,1.259,-.069,1.082,.694,.161);
      box(light,0,1.259,.017,1.01,.628,.034);
    });
    group(...reception.mount(),()=>{
      box(sea,0,.52,0,2.027,1.009,.758);
      box(cream,0,1.015,0,2.075,.088,.912);
      box(ink,0,.705,.412,1.177,.186,.084);
      for(let i=0;i<4;i++)box(i%2?blue:red,-.723,1.095+i*.063,.122,.286,.059,.346);
    });
    for(const d of [-1,1]){
      const x=-4.981+d*.609;
      tube(ink,[x,.143,5.122],[x,.143,5.404],.115,.115,9);
      box(sea,x,.725,5.238,.076,1.181,.077);
    }
    tube(sea,[-5.597,1.284,5.238],[-4.366,1.284,5.238],.037,.037,8);
    for(const y of [.302,.775]){
      box(sea,-4.981,y,5.286,1.364,.094,.56);
      for(let i=0;i<10;i++){
        const h=.29+(i*3%5)*.023;
        box([blue,red,brass,green,sea][i%5],-5.513+i*.118,y+.05+.5*h,5.283,.105,h,.32);
        box(cream,-5.513+i*.118,y+.142,5.12,.102,.053,.022);
      }
    }
  });
}

export function readingGallery(s,split=true){
  folio(s);
  threshold(s);
  terraces(s);
  referenceDesk(s);
  if(split)atDistance(s);
}
