// Island museum. The wing openings are the same apertures as the walk
// graph. Frosted, backlit vaults are opaque from above, even at grazing angles.
import {doors} from '../places.js?v=island-streets-1';
import {studio} from './studio.js';
import {exhibits,galleryWidth,doorways,columnStations,museumFloor,museumWalk,galleryDevice} from './museum-layout.js';

const half=galleryWidth/2,turn=Math.PI/2,gold=0xd2aa68,dark=0x423834,
  bone=0xf2e6cd,iron=0x224747,light=0xffefc6;
function column(s,x,z,color){
  s.tube(color,[x,.135,z],[x,4.474,z],.143,.112,12);
  for(const [y,h,r,c] of [[.174,.173,.214,dark],[.292,.081,.19,gold],[3.4,.084,.149,gold],[3.58,.244,.181,color],[3.772,.17,.217,dark]]){
    s.tube(c,[x,y-h/2,z],[x,y+h/2,z],r,r,12);
  }
}
function floor(s,zone){
  const b=s.box,art=zone.id==='sculpture',theatre=zone.id==='shadow';
  const tile=art?0xdac9ac:theatre?0x704d49:0x8c9b8a;
  b(tile,0,.012,-5.133,galleryWidth,.164,10.95);
  // Inlays let the eye follow the path across the three different finishes.
  const line=art?0xbdab95:theatre?0x573639:0x789080;
  for(let i=-4;i<=4;i++)b(line,i*1.138,.096,-5.119,.012,.0036,10.36);
  for(let i=1;i<9;i++)b(line,0,.0961,-i*1.139,10.28,.0038,.012);
  for(const side of [-1,1]){
    const u=side*3.131;
    b(zone.accent,u,.098,-5.105,.054,.005,9.566);
    b(gold,u+side*.067,.098,-5.105,.024,.005,9.566);
    for(const {z,half:w} of doorways(zone.centre||side)){
      if(!art&&side===Math.sign(zone.centre))continue;
      for(const t of [-1,1]){
        b(zone.accent,4.184*side,.099,z+t*(w-.21),2.092,.006,.072);
        b(gold,4.184*side,.099,z+t*(w-.112),2.092,.005,.027);
      }
    }
  }
}
function vault(s,zone){
  const b=s.box,art=zone.id==='sculpture',theatre=zone.id==='shadow';
  const frame=art?0x98714b:theatre?0x582339:iron;
  const side=art?0xe8d6ae:theatre?0x472136:0x47706b;
  // Ribbed barrel roof, with narrow clerestories and two opaque layers
  // behind the highlights. No cutout reveals the disconnected exterior.
  const curve=i=>{
    const a=(i-5)*Math.PI/16;
    return [5.03*Math.sin(a),1.93+4.77*Math.cos(a)];
  };
  for(const d of [-1,1]){
    b(side,d*4.67,4.604,-5.17,1.332,.25,10.794);
    b(frame,d*4.147,4.364,-5.176,.257,.301,10.8);
    b(light,d*4.16,4.194,-5.163,.107,.052,10.356);
    // Brace the mill wall at its columns, clear of both roller housings.
    const mill=(art&&d<0)||(zone.id==='industry'&&d>0);
    for(const z of mill?columnStations(-1):[-2.012,-5.376,-8.99]){
      s.tube(frame,[d*4.93,3.505,z],[d*4.104,4.301,z],.068);
      s.tube(gold,[d*4.936,3.79,z],[d*4.455,4.404,z],.028);
    }
  }
  for(let i=0;i<10;i++){
    const [u,y]=curve(i),[v,h]=curve(i+1);
    const a=Math.atan2(h-y,v-u);
    const tint=theatre?(i%2?0x483342:0x503346):art?(i%2?0xe9f5ed:0xdcebe7):(i%2?0xd7e5da:0xc7ddda);
    b(tint,(u+v)/2,(y+h)/2,-5.153,Math.hypot(v-u,h-y)+.035,.121,10.987,0,0,a);
    b(frame,u,y-.071,-5.12,.052,.131,10.684);
    for(const z of [-.42,-2.757,-5.148,-7.538,-9.899]){
      s.tube(frame,[u,y-.169,z],[v,h-.169,z],.067,.067,6);
      if(art&&z> -9.83&&i>0&&i<9){
        const l=[u,y-.127,z],r=[v,h-.127,z-2.369];
        s.tube(0xc3ab7f,l,r,.021,.021,5);
        s.tube(0xc3ab7f,[u,y-.127,r[2]],[v,h-.127,z],.021,.021,5);
      }
    }
  }
  for(const dir of [-1,1])for(const z of [-2.745,-7.538]){
    const u=dir*2.701;
    s.tube(dark,[u,5.68,z],[u,4.16,z],.02);
    s.tube(frame,[u,4.309,z],[u,4.051,z],.081,.231,12);
    s.tube(light,[u,4.061,z],[u,4.015,z],.196,.196,12);
    s.pool(0x372f1d,u,.104,z,1.012,1.236);
  }
}
// Both mill shutters park above the real openings. Only the guides
// reach the floor, inside the jambs already used by galleryWalkable.
function millDoor(s,x,z,w){
  const {box:b,tube}=s,bronze=0xaa673e,steel=0x335d57;
  const span=2*w,y=3.927;
  tube(steel,[x,y,z-w-.12],[x,y,z+w+.12],.277,.277,16);
  for(let i=0;i<3;i++)b(i===2?bronze:steel,x,3.078-i*.076,z,.244,.067,span-.056);
  for(const d of [-1,1]){
    const edge=z+d*(w+.086);
    b(iron,x,1.519,edge,.42,2.824,.165);
    b(bronze,x,.338,edge,.438,.476,.196);
    b(gold,x,.589,edge,.441,.038,.195);
    for(const f of [-1,1]){
      const face=x+f*.218;
      b(bronze,face,1.927,edge,.032,2.632,.073);
      for(const h of [.768,1.883,2.974])
        tube(gold,[face,h,edge],[face+f*.03,h,edge],.034,.034,8);
      b(gold,face,3.372,z+d*(w-.315),.024,.044,.346);
    }
    for(const [u,metal] of [[w-.323,gold],[w-.075,bronze]])
      tube(metal,[x,y,z+d*u],[x,y,z+d*(u+.069)],.303,.303,12);
    b(iron,x,3.812,edge,.49,.706,.126);
    b(steel,x+d*.187,.104,z,.116,.009,span-.081);
    b(gold,x+d*.187,.111,z,.024,.007,span-.081);
  }
}
function passage(s,zone,other,d){
  const b=s.box,x=half*d,frame=other.accent;
  let last=-10.469;
  for(const {z,half:w} of [...doorways(d)].reverse()){
    const a=z-w,h=z+w;
    b(zone.wall,x,2.331,(last+a)/2,.207,4.702,a-last);
    b(dark,x, .204,(last+a)/2,.246,.232,a-last);
    b(zone.wall,x,4.031,z,.213,1.377,2*w+.006);
    for(const t of [-1,1]){
      const u=z+t*(w+.087);
      b(frame,x,1.871,u,.398,3.578,.174);
      b(gold,x,1.875,u-t*.083,.415,3.58,.036);
    }
    // Continue the brass threshold through both reveals. A lit soffit
    // separates the aperture from the adjacent solid wall at eye height.
    b(frame,x,3.38,z,.399,.487,w*2+.472);
    b(light,x,3.122,z,.305,.024,2*w-.147);
    b(gold,x,.105,z,.098,.008,2*w-.057);
    for(const n of [-1,1]){
      const target=n===-d?other:zone;
      s.sign(target.name,x+.211*n,3.365,z,2.057,.397,turn*n,target.ink);
    }
    if(other.id==='industry')millDoor(s,x,z,w);
    last=h;
  }
  b(zone.wall,x,2.331,(.179+last)/2,.206,4.702,.179-last);
  b(dark,x,.204,(.179+last)/2,.25,.238,.179-last);
}
function facade(s,door){
  const b=s.box;
  b(0xe9dbc3,0,5.212,.181,10.59,4.308,.345);
  const width=door.half+.252;
  for(const d of [-1,1]){
    b(0xe9dbc3,(half+width)*d/2,1.611,.181,half-width,3.219,.342);
    b(0x8c573d,d*width,1.669,.123,.231,3.339,.452);
    b(gold,d*(width-.099),1.669,-.113,.032,3.338,.047);
  }
  // The lettering sits on the lower bronze return, clear of the ceiling
  // and in the line of sight when turning around at the entrance.
  b(0x8c573d,0,2.936,.157,width*2+.46,.637,.299);
  b(0x694129,0,2.617,.131,width*2+.27,.522,.306);
  s.exitInlay(2.617,-.035,3.597,gold,0x70432b,'#5c3522');
  // The centre stays open to the plaza. Side windows remain diffused.
}
function frosted(s,x,y,z,w,h,yaw,tint){
  // A diffusing backing, mullions and a separate reflected band. It is
  // impossible to put the near plane behind the backing from the walkway.
  s.group(x,y,z,yaw,()=>{
    s.box(tint,0,0,-.053,w,h,.121);
    s.box(0xb5c6ba,0,-h*.343,.02,w,h*.314,.021);
    const p=w/2;
    s.face(0xe4ebe3,[-p*.91,-h*.261,.043],[-p*.739,-h*.261,.043],[p*.05,h*.434,.043],[-p*.121,h*.434,.043]);
    s.pane(0,0,.066,w,h,0,0xb8dedc);
    for(const d of [-1,0,1])s.box(0x46615e,d*(p-.027),0,.086,.08,h,.067);
    for(const d of [-1,1])s.box(iron,0,d*(h/2-.033),.082,w,.067,.099);
  });
}

function backdrop(s,zone){
  const {box:b,sign}=s,art=zone.id==='sculpture',theatre=zone.id==='shadow';
  b(zone.wall,0,3.511,-10.452,galleryWidth,7.076,.172);
  if(art){
    // A continuous bronze reveal frames the turning strip from a distance.
    for(const side of [-1,1]){
      for(let i=0;i<7;i++){
        const x=side*(3.369+i*.261);
        b(i%2?0x9c6c47:0xb27d50,x,2.572,-10.249,.109,5.176,.243);
      }
      b(0xb17449,side*3.187,2.886,-10.195,.055,5.357,.087);
      b(0xffedca,side*3.087,2.872,-10.198,.051,5.267,.113);
    }
    s.soft(0xf6e7cb,0,2.927,-10.347,6.029,5.321,.163,.57);
    b(0xb17b47,0,.361,-10.234,6.018,.09,.063);
    s.pool(0x382412,0,2.998,-10.257,2.883,2.464,true);
    return;
  }
  const outer=Math.sign(zone.centre);
  b(zone.wall,0,3.521,.121,galleryWidth,7.076,.17);
  b(zone.wall,outer*half,2.774,-5.166,.18,5.572,10.789);
  for(const x of [-3.723,0,3.723]){
    frosted(s,x,2.663,-.142,2.786,2.817,Math.PI,theatre?0xcfa999:0xcee0d7);
    b(theatre?0x471b2d:iron,x,1.197,-.171,2.971,.113,.411);
  }
  for(const z of [-.78,-4.632,-7.84,-9.824]){
    b(theatre?0x461529:iron,outer*4.994,2.243,z,.297,4.492,.202);
    b(gold,outer*4.828,2.544,z,.046,2.376,.082);
  }
  if(theatre){
    b(0x441833,0,4.379,-9.123,9.987,.556,.447);
    b(gold,0,4.053,-8.962,9.859,.06,.097);
    for(let i=-5;i<=5;i++)
      s.oval(i%2?0x762442:0x8b314c,i*.858,4.07,-9.056,.542,.314,.15);
  }else{
    // Exposed lintels, masonry end wall and sawtooth side lights.
    b(0x97553b,0,2.228,-10.317,10.248,4.444,.073);
    for(let i=0;i<10;i++){
      const y=.426+i*.364;
      b(0xc08461,0,y,-10.269,10.211,.033,.033);
      for(let k=-4;k<=4;k++)
        b(0xc08461,1.024*k+(i%2?.512:0),y+.178,-10.262,.024,.331,.027);
    }
    for(const x of [-4.669,-2.494,2.494,4.669]){
      b(iron,x,2.217,-10.107,.137,4.448,.232);
      s.tube(iron,[x,3.004,-10.034],[x-Math.sign(x)*1.405,4.41,-10.034],.079);
    }
    b(iron,0,4.421,-10.084,10.36,.184,.208);
    frosted(s,outer*5.042,2.666,-6.382,2.494,2.797,-outer*turn,0xc9d7c9);
    sign('橋仔頭糖廠',0,3.449,-10.003,4.151,.895,0,'#194640');
    sign('壓榨教具 · 非原機重建',0,2.723,-10.003,4.132,.512,0,'#eedbb5','#304137');
    for(const d of [-1,1]){
      b(iron,d*2.918,.156,-5.071,.089,.103,9.966);
      b(0xc78746,d*2.918,.222,-5.15,.056,.035,9.92);
    }
  }
}
function shell(s,zone,door){
  floor(s,zone);vault(s,zone);backdrop(s,zone);
  if(!zone.centre)facade(s,door);
  for(const d of [-1,1]){
    if(!zone.centre){
      const other=exhibits.zones.find(t=>Math.sign(t.centre)===d);
      passage(s,zone,other,d);
      const t=Math.sign(d);
      baffle(s,other,3.507*t,-8.984,-.357*t);
    }
    for(const z of columnStations(zone.centre||d))
      column(s,d*4.966,z,zone.centre?zone.accent:bone);
  }
}
function baffle(s,zone,x,z,yaw){
  s.group(x,1.249,z,yaw,()=>{
    const d=Math.sign(x);
    s.box(zone.accent,0,2.418,0,1.496,2.749,.066);
    for(const t of [-1,1]){
      s.box(gold,0,2.416+1.368*t,0,1.55,.051,.085);
      s.tube(gold,[t*.582,3.77,0],[t*.582,4.614,0],.013);
    }
    s.sign(zone.name,0,2.633,.042,1.432,.414,0,zone.ink);
    s.tube(light,[-.416,2.084,.044],[.416,2.084,.044],.032);
    for(const y of [-1,1])s.tube(light,[.394*d,2.084,.044],[.158*d,2.084+.193*y,.044],.031);
    s.sign('雕塑展廳',0,2.448,-.043,1.387,.419,Math.PI,'#6a4023');
  });
}

export async function create(shadow){
  const draw=await exhibits.renderer();
  const door=doors.find(d=>d.id===museumFloor.id);
  const presenters=[];
  const [x,z]=museumFloor.position;
  return {
    walks:[museumWalk()],
    fixtureAt(p){
      const action=galleryDevice(p);
      return action?.[2]?action:null; // Two-state devices. Readers own their buttons.
    },
    *build(list){
      for(const zone of exhibits.zones){
        const s=studio(list);
        s.group(x+zone.centre,0,z,0,()=>shell(s,zone,door));
        s.finish();
        yield;
      }
      const s=studio(list);
      // Local dynamic parts are drawn once in their own coordinates.
      // Retain only the callbacks, never a second copy of their geometry.
      const moving=[];
      presenters.length=0;
      s.shadow=shadow;
      s.actor=(unit,make,update)=>{
        const [u,v]=museumFloor.world(...unit.position);
        moving.push(()=>make(s,list,u,v));
        if(update)presenters.push((g,state)=>update(g,state,u,v));
      };
      s.group(x,0,z,0,()=>draw(s));
      for(const createActor of moving)createActor();
      s.finish();
      yield;
    },
    present(group,state){for(const show of presenters)show(group,state);}
  };
}
