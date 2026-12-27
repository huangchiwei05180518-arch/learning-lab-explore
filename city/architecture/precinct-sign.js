// The close-up star and the two fixed lenses belong to the precinct
// facade. Keep their centres and diameters when the street switches to
// a simplified shell. No signs, canvases or service-room imports here.
import {shell} from './shell.js';
import {civic} from './sites.js';

export function policeEmblem(b){
  b.batch((list,x,y,z)=>{
    const s=shell(list,x,y,z);
    s.group(civic.origin[0],0,civic.origin[1],0,()=>relief(s));
    s.finish();
  });
}

function relief(s){
  const {box,face,tube}=s;
  const marine=0x234975,brass=0xf1c076,ink=0x213549;
  const y=5.21,sides=12;
  tube(marine,[0,y,4.06],[0,y,4.299],.76,.76,sides);
  tube(brass,[0,y,4.298],[0,y,4.332],.732,.7,sides);
  tube(ink,[0,y,4.331],[0,y,4.341],.656,.656,sides);
  const point=i=>{
    const a=i*Math.PI/5,r=i%2?.296:.612;
    return [-r*Math.sin(a),y+r*Math.cos(a),4.34];
  };
  for(let i=0;i<10;i++)face(i%2?brass:0xffe9a8,point(i),point(i+1),[0,y,4.491]);
  for(const side of [-1,1]){
    const x=side*2.768,lens=side<0?0x227de2:0xd4373f;
    box(ink,x,2.884,3.526,.835,.344,.186);
    box(lens,x,2.9,3.631,.748,.201,.06);
    box(0xf4efdf,x,2.952,3.666,.674,.022,.014);
  }
}
