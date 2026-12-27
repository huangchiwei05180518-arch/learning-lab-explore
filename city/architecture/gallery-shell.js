// A continuous arcade across from the mall. The shopfronts share a sill,
// street finish and eave height. The halls have different structures inside.
import {teachingSigns} from './teaching-wing.js';
import {floor,hangingLight} from './finishes.js';
import {attendant} from './people.js';
import {paving} from '../ground-finish.js';

const pi=Math.PI,half=pi/2;
const steel=0x415866,ink=0x25394b,ice=0xb5dde2,gold=0xffc457,white=0xf1f2e5,
  ivory=0xfff1c9,lime=0x70d4b9,slate=0x1a4751,caramel=0xb57542;
const energy={accent:0xa35432,pale:0xedcd9d,dark:0x713d2d,metal:0xdc9650,letter:'#773822'};
const silicon={accent:0x196276,pale:0xd3e6e5,dark:0x19394a,metal:0x5aafb0,letter:'#164354'};
export function galleryShell(s,site,title,benches){
  const {box,soft,pane,group,tube,ring,sign}=s;
  const grid=site.id==='grid',{accent,pale,dark,metal,letter}=grid?energy:silicon;
  const [l,r,n,f]=site.footprint,[a,b]=site.door,c=(l+r)/2,m=(n+f)/2,w=r-l,d=f-n;
  box(paving,c,.024,m,w,.143,d);
  floor(s,'gallery-floor',[l+.115,r-.115,n+.016,f-.121],.101,
    grid?'#e3c5a4':'#c6dcdb',grid?'#cda986':'#a6bcc0',
    benches.map(t=>[...t.position,grid?1.411:.887,grid?1.362:.871]),grid?.917:.802);
  box(ink,c,3.725,m,w+.154,.19,d+.165);
  box(white,c,3.595,m,w,.126,d);
  // Recessed skirt and vertical jambs support a real glazed shopfront.
  for(const [u,v] of [[l,a],[b,r]]){
    const width=v-u,x=(u+v)/2;
    box(pale,x,.439,n,width,.836,.174);
    box(dark,x,.18,n,width,.172,.249);
    box(metal,x,.839,n,width,.064,.304);
    box(dark,x,2.64,n,width,.118,.203);
    box(pale,x,3.12,n,width,.894,.174);
    for(let i=0;i<4;i++)box(steel,u+.044+(width-.088)*i/3,1.716,n,.062,1.786,.123);
    pane(x,1.71,n,width-.063,1.71,0,grid?0xe7cb98:0x83c8de);
    if(grid){
      for(let i=0;i<10;i++)box(i%2?caramel:metal,u+.204+i*(width-.408)/9,3.117,n-.124,.091,.931,.158);
    }else{
      box(accent,x,.714,n-.096,width-.112,.06,.028);
      for(let i=0;i<4;i++)box(steel,u+.13+i*(width-.26)/3,3.103,n-.102,.036,.827,.038);
    }
  }
  for(const x of [l+.09,r-.09]){
    box(pale,x,1.838,m,.18,3.56,d);
    box(dark,x,.218,m,.253,.28,d);
    box(steel,x,1.846,n,.22,3.523,.31);
    box(accent,x,2.883,m,.263,.239,d);
    box(ivory,x,2.721,m,.254,.036,d);
  }
  // Split the rear wall only when a collection is installed.
  const e=site.extension;
  const [street,,exit]=teachingSigns(site);
  const faces=e?[[l,e.door-e.gap],[e.door+e.gap,r]]:[[l,r]];
  for(const [u,v] of faces){
    box(pale,(u+v)/2,1.822,f-.082,v-u,3.48,.164);
    box(dark,(u+v)/2,.24,f-.088,v-u,.287,.237);
  }
  if(e){
    const x=e.door;
    for(const side of [-1,1]){
      box(accent,x+side*(e.gap+.059),1.385,f-.078,.122,2.679,.32);
      box(metal,x+side*(e.gap+.092),1.46,f-.256,.035,2.075,.036);
    }
    box(pale,x,3.029,f-.082,e.gap*2,1.111,.164);
    box(dark,x,2.617,f-.085,2*e.gap+.168,.396,.308);
    sign(e.flags,x,2.623,f-.249,2*e.gap+.071,.342,pi,letter);
    sign('回正門',...exit,0,letter);
    box(metal,x,.103,f-.057,2*e.gap,.024,.225);
    box(accent,x,.112,f-.642,.13,.019,1.052);
  }
  box(accent,c,2.92,f-.107,w,.242,.254);
  box(steel,c,3.7,n-.038,w+.274,.263,.298);
  for(const x of [a-.066,b+.066]){
    soft(dark,x,1.397,n-.067,.173,2.643,.363,.046);
    box(metal,x,1.408,n-.259,.06,2.382,.026);
    box(ivory,x,1.954,n-.277,.046,.681,.02);
  }
  box(accent,c,3.144,n,b-a+.09,.982,.23);
  box(metal,c,3.541,n-.28,w+.157,.082,.584);
  soft(dark,c,2.848,n-.239,3.287,.621,.31,.106);
  sign(title,...street,pi,letter);
  sign('市 政 街',c,2.928,n+.168,1.744,.37,0,letter);
  for(const x of [c-1.32,c+1.32]){
    tube(steel,[x,3.438,n-.162],[x,3.337,n-.978],.028);
    tube(dark,[x,2.898,n-.164],[x,3.28,n-.913],.032);
    if(grid){
      ring(gold,x,2.906,n-.409,.101,.021);
      soft(ivory,x,2.765,n-.415,.075,.088,.033,.019);
    }else{
      tube(lime,[x,2.863,n-.397],[x,2.863,n-.433],.147,.147,20);
      for(const h of [-.063,.063])box(slate,x,2.863+h,n-.449,.224,.013,.014);
      for(const e of [-.049,.049])box(slate,x+e,2.863,n-.449,.011,.265,.015);
    }
  }
  soft(accent,c,3.291,n-.473,3.727,.133,1.068,.059);
  for(let i=-5;i<=5;i++)box(metal,c+.329*i,3.209,n-.733,.073,.074,.501);
  // Flush wayfinding, with clear gaps for the visitor's feet.
  for(const dir of [-1,1]){
    const x=c+dir*.674,z=n+.915,paint=dir<0?0x178178:0xc07d34;
    box(paint,x,.112,n,.079,.014,2.363);
    for(const side of [-1,1])box(paint,x+.084*side,.113,z-dir*.112,.046,.015,.224,0,dir*side*.806);
  }
  if(grid){
    for(let i=0;i<8;i++){
      const x=l+.475+i*(w-.95)/7;
      box(caramel,x,3.415,m,.109,.264,d-.12);
      box(metal,x,3.272,m,.117,.039,d-.126);
    }
    for(const z of [n+1.45,f-1.552])for(const x of [c-1.15,c+1.15])hangingLight(s,x,3.421,z,.437);
  }else{
    // Strip lights, filter grilles and a short overhead carrier track.
    for(const z of [n+1.082,n+2.669,n+4.26]){
      for(const x of [c-2.21,c,c+2.21]){
        box(steel,x,3.48,z,1.783,.138,.886);
        box(white,x,3.396,z,1.745,.06,.544);
        for(let k=0;k<3;k++)box(ice,x,3.407,z+.315+k*.041,1.666,.041,.018);
      }
    }
    for(const x of [c-1.74,c+1.74]){
      box(slate,x,3.157,m,.132,.135,d-.351);
      box(lime,x,3.077,m,.067,.031,d-.414);
      for(const z of [n+.498,f-.552])box(steel,x,3.319,z,.067,.327,.057);
    }
    group(c-1.74,2.809,m-.682,0,()=>{
      soft(slate,0,.174,0,.452,.246,.517,.056);
      soft(0xc9964b,0,-.055,0,.432,.344,.466,.055);
      for(let i=-1;i<3;i++)box(0xe7c075,0,-.097+i*.061,-.238,.378,.021,.034);
      box(lime,0,.191,-.263,.156,.031,.02);
    });
  }
}

// A staff member at the handoff desk and a physical docket. The desk
// mount is shared by the collision, control, job anchors and camera.
export function faculty(s,desk,grid){
  const {group,box,soft,sign,part}=s;
  const {dark,accent,metal,letter}=grid?energy:silicon;
  group(...desk.mount(),()=>{
    attendant(s,-.123,.1,-.297,.225,{coat:grid?0xa85334:0x4f849f,trim:ivory,hair:ink,
      bun:grid,hands:[[-.196,1.096,.418],[.263,1.062,.503]]});
    box(dark,0,.571,.22,.935,.944,.399);
    for(let i=-3;i<=3;i++)box(metal,.128*i,.576,.426,.043,.728,.026);
    soft(white,0,1.078,.213,.997,.112,.461,.049);
    box(steel,.311,1.186,.156,.066,.202,.065);
    soft(ink,.296,1.361,.16,.327,.251,.074,.029);
    box(metal,.296,1.361,.199,.156,.067,.014);
    soft(dark,0,2.191,-.213,1.068,.29,.081,.027);
    sign(grid?'展 示 臺':'交 接 臺',0,2.188,-.167,.986,.244,0,letter);
    for(const active of [false,true])part({channel:grid?'gridCall':'waferCall',active},()=>{
      const y=active?1.369:1.158;
      box(ink,-.139,y,.346,.384,active?.325:.063,active?.039:.192);
      box(ivory,-.139,y,.366,.359,active?.3:.068,active?.026:.177);
      if(active){
        for(let i=0;i<3;i++){
          box(accent,-.12,y+.07-i*.066,.383,.192,.016,.009);
          box(metal,-.273,y+.07-i*.066,.383,.037,.037,.009);
        }
      }
      sign(active?'已 確 認':'交 接 單',0,.732,.444,.842,.182,0,letter);
    });
  });
}
