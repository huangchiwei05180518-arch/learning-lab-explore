// All positions are in the same drawing frame as the existing terminal.
// The wing facing the kerb is independent of the oculus over the garden.
import {airSilhouette} from '../air-rim.js';
import {shell} from '../shell.js';
import {airfield} from '../sites.js';

const chalk=0xfff8e5,silver=0xbad3d6,indigo=0x143752,turquoise=0x008783,
  gold=0xffb641,red=0xe34c30;
const {terminal:[west,east,front]}=airfield;

// Section from the rolled nose to the existing roof. The modulation across
// the frontage lifts the leading edge by the drop-off, away from the plane.
function airfoil(s,near){
  const {tube,face,glassFace}=s;
  const point=(j,k,h=0)=>{
    const u=j/16,v=k/4,peak=Math.sin(Math.PI*u);
    const x=west-.54+(east-west-.33)*u;
    const lip=front-1.21-.785*peak;
    const z=lip+(front+.217-lip)*v;
    const y=3.883+.241*peak+.105*(1-u)+.21*v+.207*v*Math.sin(Math.PI*v);
    return [x,y+h,z];
  };
  for(let j=0;j<16;j++){
    const a=(k,y)=>point(j,k,y),b=(k,y)=>point(j+1,k,y);
    for(let k=0;k<4;k++){
      if(k===2&&j%4!==0){
        glassFace(0x72cada,a(k),a(k+1),b(k+1),b(k));
      }else{
        face(k?chalk:turquoise,a(k),a(k+1),b(k+1),b(k));
        face(k?0xeed6aa:chalk,a(k,-.084),b(k,-.084),b(k+1,-.084),a(k+1,-.084));
      }
      if(near){
        tube(silver,a(k,-.103),a(k+1,-.103),.037,.041,5);
        if(j===15)tube(silver,b(k,-.103),b(k+1,-.103),.037,.041,5);
      }
      if(!j)face(indigo,a(k),a(k,-.115),a(k+1,-.115),a(k+1));
      if(j===15)face(indigo,b(k),b(k+1),b(k+1,-.115),b(k,-.115));
    }
    face(chalk,a(0),b(0),b(0,-.153),a(0,-.153));
    face(indigo,a(0,-.153),b(0,-.153),b(0,-.242),a(0,-.242));
    face(gold,a(0,-.242),b(0,-.242),b(0,-.277),a(0,-.277));
    face(indigo,a(0,-.277),b(0,-.277),b(1,-.084),a(1,-.084));
    if(near){
      tube(chalk,a(0),b(0),.054,.054,7);
      tube(indigo,a(2,-.175),b(2,-.175),.038,.038,6);
      tube(turquoise,a(1,-.135),b(2,-.175),.022,.027,5);
      s.lit(()=>tube(0xffecae,a(0,-.264),b(0,-.264),.019,.019,5));
    }
  }
  // Seat the struts on the existing glazed wall. Nothing meets the floor.
  for(const j of [1,4,12,15]){
    const [x]=point(j,0);
    for(const d of [-1,1])tube(chalk,[x,3.129,front+.289],point(j+d,1,-.11),.083,.053,6);
  }
}

// A compact airside control cab. The column foot stays inside the corner
// pier, the flared cab and signal mast below the island's flight clearance.
function lantern({tube,box,face,glassFace,lit},near){
  const x=east+.102,z=front-.383;
  const pole=(a,b,r,q,c,n=10)=>tube(c,[x,a,z],[x,b,z],r,q,n);
  const base=[east-.265,2.196,front+.159],top=[x,3.252,z];
  tube(indigo,[base[0],.08,base[2]],base,.207,.177,8);
  tube(chalk,base,top,.18,.274,8);
  for(const d of [-1,1])
    tube(turquoise,[base[0]+d*.132,2.324,base[2]],[x+d*.51,3.298,z],.052,.036,6);
  pole(3.079,3.361,.259,.695,indigo);
  pole(3.352,3.452,.783,.783,chalk);
  pole(3.452,3.635,.517,.562,turquoise);
  const rim=(i,y,r)=>[x+r*Math.cos(i*Math.PI/5),y,z+r*Math.sin(i*Math.PI/5)];
  for(let i=0;i<10;i++){
    const a=rim(i,3.623,.549),b=rim(i,4.361,.705);
    const c=rim(i+1,4.361,.705),d=rim(i+1,3.623,.549);
    glassFace(0x249ace,a,b,c,d);
    tube(indigo,a,b,.037,.041,5);
    if(near){
      tube(chalk,rim(i,3.402,.729),rim(i,3.731,.729),.018,.018,4);
      tube(silver,rim(i,3.731,.729),rim(i+1,3.731,.729),.024,.024,5);
    }
  }
  pole(3.577,3.764,.482,.481,indigo);
  pole(3.753,4.367,.149,.137,0x2c627b);
  pole(4.342,4.433,.789,.789,indigo);
  pole(4.431,4.508,.799,.781,chalk);
  pole(4.505,4.686,.781,.307,turquoise);
  pole(4.685,4.764,.309,.308,chalk);
  pole(4.762,5.194,.037,.031,indigo,6);
  pole(5.167,5.276,.088,.058,red,8);
  if(near){
    for(const d of [-1,1]){
      tube(chalk,[x+d*.461,4.54,z],[x+d*.461,4.923,z],.028,.018,6);
      box(red,x+d*.461,4.94,z,.058,.068,.058);
      box(indigo,x+d*.239,3.836,z-.296,.217,.143,.067,-.184);
    }
    box(indigo,x,5.047,z,.747,.045,.059,0,.327);
    lit(()=>pole(5.177,5.265,.09,.067,0xff5544,7));
  }
}

export function terminalWing(s,near){
  airfoil(s,near);
  lantern(s,near);
}

export function airportStreet(b){
  airSilhouette(b);
  b.batch((list,x,y,z)=>{
    const s=shell(list,x,y,z);
    terminalWing(s,false);
    s.finish();
  });
}
