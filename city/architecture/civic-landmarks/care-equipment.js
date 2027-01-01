// Fitted on demand, after either pair of street doors starts opening.
// Each screen and physical output is driven by the same completed action.
import {caseTags} from './care-plan.js';
import {attendant} from '../people.js';
import {floor} from '../finishes.js';
import {terminalSheet} from '../terminal-batches.js';
import {studio} from '../studio.js';

const ice=0xe2f0ec,white=0xfffdf0,wood=0xb88451,honey=0xe4b275,ink=0x18334a,
  steel=0x426579,jade=0x56af9d,light=0xffecb7,gold=0xf9ac32;
function cabinet({box},x,y,z,w,h,columns,rows,pills){
  box(steel,x,y,z,w,h,.22);
  for(let i=0;i<columns;i++)for(let j=0;j<rows;j++){
    const a=x+w*((i+.5)/columns-.5),b=y+h*((j+.5)/rows-.5);
    box(pills?i%2?0xf2ede5:0xd6eee6:white,a,b,z+.112,w/columns-.024,h/rows-.026,.027);
    box(pills?[0x458c9d,honey,0x8cab69][(i+j)%3]:steel,a,b+.035,z+.137,w/columns*.44,.034,.026);
  }
}
function consoleAt(s,r){
  const {box,sign,soft,part,tube}=s;
  const clinic=r.id==='consult',pickup=r.id==='pharmacy';
  const w=2.245,h=clinic?.79:.975;
  if(clinic){
    // An open seated consult desk is visibly different from either
    // public counter. Leave the knees clear below the hardwood top.
    for(const d of [-1,1]){
      box(steel,d*1.05,.394,.164,.082,.766,.693);
      box(wood,d*.836,.615,.133,.376,.233,.592);
      box(honey,d*.836,.633,.453,.362,.202,.043);
      box(steel,d*.836,.647,.487,.17,.042,.034);
    }
    box(0x82b7af,0,.592,-.083,1.289,.322,.088);
    soft(wood,0,h,.179,w+.127,.092,.818,.04);
    box(honey,0,h+.052,.179,w+.116,.018,.801);
  }else{
    soft(r.accent,0,h/2,.178,w,h-.04,.684,.068);
    if(pickup){
      for(let k=-11;k<=11;k++)box(k%3?wood:honey,k*.093,h/2,.529,.068,h-.236,.043);
    }else{
      for(let i=-1;i<=1;i++)box(ice,i*.735,.568,.523,.698,.466,.026);
      for(const [w,h] of [[.52,.13],[.13,.354]])box(r.accent,0,.586,.544,w,h,.043);
      box(gold,0,.878,.523,2.131,.049,.031);
    }
    soft(white,0,h,.179,w+.127,.092,.825,.04);
    box(ink,0,.094,.536,w-.048,.083,.021);
  }
  cabinet(s,.756,1.418,-.72,.843,1.648,pickup?3:2,pickup?7:4,pickup);
  if(pickup)cabinet(s,-.842,1.635,-.72,.712,1.31,2,6,true);
  else {
    box(steel,-.847,1.811,-.749,.514,.848,.082);
    box(ice,-.847,1.811,-.698,.463,.81,.038);
    for(let i=0;i<6;i++)box(i%2?jade:steel,-.906,2.115-i*.124,-.672,.267+.066*(i%3),.042,.02);
  }
  attendant(s,-.184,.006,-.394,-.114,{coat:clinic?white:r.accent,trim:clinic?steel:white,bun:!clinic,
    hands:[[-.33,clinic?1.08:1.132,.438],[.161,1.107,.431]]});
  // A tilted monitor stays below eye level and to the side of the patient.
  tube(steel,[.674,h+.025,.133],[.674,1.416,.095],.042,.041);
  soft(ink,.664,1.382,.124,.747,.466,.084,.034,-.09);
  box(0x9dd5c4,.664,1.394,.168,.645,.311,.024,-.09);
  for(let i=0;i<3;i++)box(steel,.561-.043*(i%2),1.465-.078*i,.186,.344-.074*(i%2),.021,.016);
  box(steel,.578,h+.083,.391,.621,.051,.172,.11);
  if(pickup){
    box(steel,-.69,1.069,.372,.562,.087,.318);
    box(ice,-.69,1.117,.38,.467,.015,.232);
    part({channel:r.channel,active:true},()=>{
      soft(white,-.69,1.364,.41,.418,.471,.173,.032);
      box(jade,-.69,1.521,.503,.408,.045,.012);
      sign(caseTags.claim,-.69,1.348,.507,.293,.156,0,'#165b56');
    });
  }else if(clinic){
    box(steel,-.652,.94,.37,.52,.239,.293);
    box(ink,-.652,.993,.516,.397,.056,.014);
    part({channel:r.channel,active:true},()=>{
      box(white,-.652,1.128,.493,.348,.291,.014);
      sign(caseTags.claim,-.652,1.133,.516,.269,.152,0,'#225664');
    });
    // A stethoscope, two curved earpieces and the chest piece.
    const loop=[[-.305,1.378,-.303],[-.351,1.182,-.211],[-.297,1.009,-.164],[-.159,1.074,-.164],[-.112,1.382,-.302]];
    for(let i=1;i<loop.length;i++)tube(steel,loop[i-1],loop[i],.016);
    tube(steel,[-.158,1.075,-.175],[-.158,1.075,-.131],.053,.054,10);
    // A stool fits under the return.
    tube(ink,[.083,.081,.554],[.083,.521,.554],.047);
    tube(wood,[.083,.435,.554],[.083,.5,.554],.173,.173,10);
  }else {
    // Coloured intake cards and a status light over the priority one.
    for(const i of [-1,1]){
      box(ice,-.711+i*.17,1.062,.352,.3,.048,.379);
      box(i<0?0x5d938e:gold,-.711+i*.17,1.092,.204,.279,.01,.074);
    }
    part({channel:r.channel,active:true},()=>box(gold,-.541,1.253,.503,.297,.296,.029));
  }
}

function signals(s,r){
  const {box,sign,part,tube}=s;
  const [before,after]={
    consult:['門診 · '+caseTags.queue,'領藥單 '+caseTags.claim],pharmacy:['取藥窗口 '+caseTags.claim,caseTags.claim+' 已核對'],
    triage:['急診 · 檢傷',caseTags.red+' 優先'],theatre:['暫停確認','團隊已確認'],ward:['交班 · '+caseTags.red,'已交班']
  }[r.id];
  // A real backing behind each face prevents mirrored lettering.
  const op=r.id==='theatre',y=op?2.898:2.309,z=op?.137:.08;
  box(ink,0,y,z,1.873,.454,.08);
  for(const d of [-1,1])tube(steel,[d*.755,y,z],[d*.755,3.77,z],.021);
  for(const active of [false,true]){
    part({channel:r.channel,active},()=>{
      sign(active?after:before,0,y,z+.05,1.773,.369,0,active?'#036453':'#193a52',active?'#fffdfa':'#ffdf91');
      box(active?0x70eab3:gold,.76,y+.268,z,.211,.056,.056);
      if(op&&active)for(const d of [-1,1])box(light,d*.296,.892,0,.412,.012,.432);
    });
  }
}

function lane(s,care){
  const {box,sign,group}=s;
  const [l,r]=care.bounds,z=care.aisle;
  floor(s,'west-corridor',care.bounds,.11,'#eee8dc','#dfc9b5',[],.733,26);
  for(const d of [-1,1]){
    box(wood,(l+r)/2,3.49,z+d*.63,r-l,.162,.063);
    box(light,(l+r)/2,3.39,z+d*.63,r-l,.035,.078);
    box(d<0?0x007a75:honey,(l+r)/2,.124,z+d*.475,r-l,.015,.064);
  }
  for(let i=0;i<26;i++)box(i%3?wood:honey,l+.29+i*.397,3.577,z,.086,.11,1.329);
  for(const [i,p]of care.doors.entries())group(p.x,0,p.z,Math.PI/2,()=>{
    for(const d of [-1,1]){
      box(ink,0,2.806,d*.128,1.599,.358,.054);
      sign(d===-1?'回大廳':i?'藥局':'門診 · 病房',0,2.806,d*.164,1.557,.336,d===1?0:Math.PI,'#175560');
    }
    box(honey,0,.123,0,p.half*2,.018,.237);
  });
  // In a first-person side view the labels over the doors are edge-on.
  // A directory closes the sightline in each approach to the west wall.
  for(const [at,words,paint] of [[z,'病房　→','#76401f'],
    [care.rooms.find(r=>r.id==='triage').view[1],'←　檢傷台','#8a3727']]){
    group(l+.035,0,at,Math.PI/2,()=>{
      box(ink,0,1.79,0,1.345,.49,.063);
      sign(words,0,1.79,.043,1.304,.412,0,paint);
      box(honey,0,1.472,0,1.387,.073,.069);
    });
  }
  const x=care.door.axis;
  sign('急診出口',x,2.872,care.door.inner-.113,1.825,.371,Math.PI,'#993527');
  for(const d of [-1,1])box(d<0?gold:jade,x+d*.474,.123,-1.289,.07,.015,2.781);
  for(const {x,z,dir,accent,name} of care.portals){
    group(x,0,z,dir>0?0:Math.PI,()=>{
      box(accent,0,.116,0,1.442,.018,.288);
      box(ink,0,2.802,.106,1.596,.405,.053);
      sign(name,0,2.805,.142,1.538,.368,0,'#123954');
      for(const d of [-1,1])box(accent,d*.817,1.321,.089,.108,2.356,.07);
    });
  }
}

function bedsidePanel(s,r){
  const {box,tube}=s,op=r.id==='theatre';
  // In the private room a timber spine holds the call pendant and the
  // task light. In theatre the articulated monitor is on the rear service rail.
  const shade=op?0x63a4a8:wood;
  box(shade,0,1.508,-.849,2.298,2.931,.11);
  for(let k=-2;k<=2;k++)box(op?0xa3d7d4:k%2?honey:0xf6d0a0,k*.449,1.504,-.775,.426,2.837,.053);
  for(const side of [-1,1]){
    box(steel,side*1.053,1.671,-.719,.066,2.47,.082);
    box(ice,side*1.053,1.647,-.673,.035,2.291,.021);
  }
  box(steel,0,1.476,-.707,2.08,.117,.092);
  if(op){
    tube(steel,[.573,1.476,-.723],[.573,1.557,-.43],.069,.069,8);
    box(ink,-.689,1.609,-.628,.491,.63,.149);
    box(0xc9e6db,-.689,1.611,-.546,.37,.446,.028);
    for(const d of [-1,0,1])box(steel,-.689,1.605+d*.102,-.524,.245,.029,.029);
  }else{
    box(white,-.273,1.696,-.586,1.492,.736,.31);
    for(const d of [-1,1])box(steel,-.276+d*.574,1.179,-.711,.074,1.53,.118);
    tube(jade,[.81,.58,.276],[.81,2.145,.276],.03);
    tube(steel,[.632,2.138,.276],[.983,2.138,.276],.02);
    tube(steel,[.681,2.138,.276],[.681,2.015,.276],.012);
    box(ice,.681,1.888,.276,.161,.26,.091);
    box(jade,.681,1.804,.325,.136,.066,.014);
  }
}

// The doctor and the handoff bed remain the working targets. Arrange
// accessories around them without moving the centre line of either door.
function furnish(s,{kind,w,d}){
  const {box,tube,soft}=s;
  const steelLegs=(width,depth,h)=>{
    for(const a of [-1,1])for(const b of [-1,1])
      box(steel,a*width,h/2,b*depth,.041,h,.045);
  };
  if(kind==='family'||kind==='visitor'){
    const family=kind==='family';
    const tint=family?0xd69540:0x267f82;
    s.group(0,0,0,family?Math.PI/2:Math.PI,()=>{
      steelLegs(.39*w,.36*d,.392);
      box(wood,0,.336,0,w-.081,.109,d-.047);
      soft(tint,0,.418,0,w-.074,.113,d-.053,.044);
      soft(family?0xf2b659:jade,0,.698,-d*.397,w-.046,.502,.084,.041,-.097);
      for(const t of [-1,1]){
        box(steel,w*t*.425,.484,.066,.036,.291,.04);
        box(family?wood:steel,w*t*.425,.627,-.024,.05,.047,.398);
      }
      if(family)soft(ice,-.12,.601,-.167,.359,.325,.091,.045,-.29,0,.206);
    });
  }else if(kind==='wash'){
    // A clinical hand basin on the wall, soap and towel dispensers.
    box(0x83bdb3,-.216,1.252,0,.049,2.252,d-.021);
    box(white,0,.803,0,w-.026,.175,d-.108);
    soft(ice,.047,.899,0,.349,.025,.489,.012);
    box(steel,-.163,1.024,0,.039,.341,.039);
    box(steel,-.074,1.196,0,.208,.04,.035);
    box(steel,.022,1.157,0,.037,.077,.036);
    box(white,-.146,1.587,-.226,.137,.379,.225);
    box(jade,-.069,1.511,-.226,.034,.126,.144);
    box(steel,-.112,1.655,.143,.197,.452,.329);
    box(ice,-.005,1.513,.143,.036,.12,.283);
    box(white,-.006,1.417,.143,.021,.113,.178);
    for(const a of [-1,1])box(steel,-.065,.522,a*.184,.052,.446,.057);
  }else if(kind==='couch'){
    // An examination couch across the room from the wash station.
    steelLegs(.247,d*.407,.58);
    box(steel,0,.511,0,w-.03,.14,d);
    soft(0x4a888d,0,.655,.22,w-.035,.134,d-.461,.049);
    soft(0x4a888d,0,.731,-.722,w-.035,.123,.482,.051,.349);
    soft(white,0,.824,-.748,w-.105,.071,.32,.034,.349);
    box(white,.012,.728,.538,w-.088,.021,.611);
    box(jade,.012,.745,.721,w-.082,.016,.088);
    box(steel,.341,1.329,.033,.041,.064,1.305);
    for(const z of [-.433,-.351,-.269])box(white,.306,1.39,z,.065,.093,.057);
    // Examination light, folded partition and ceiling track.
    tube(steel,[.331,1.321,-.478],[.296,1.933,-.478],.031);
    tube(steel,[.296,1.933,-.478],[-.038,2.085,-.478],.026);
    tube(steel,[-.038,2.085,-.478],[-.038,1.961,-.478],.058,.141,10);
    box(light,-.038,1.961,-.478,.204,.01,.177);
    box(steel,-.293,2.568,0,.053,.049,d);
    folds(s,-.232,-.773,0x72bbb1);
  }else if(kind==='chart'){
    box(wood,-.071,.471,0,w-.196,.84,d-.135);
    box(honey,0,.918,0,w,.074,d);
    for(let i=0;i<3;i++){
      box(ice,.139,.241+.232*i,0,.056,.216,d-.183);
      box(steel,.189,.286+.232*i,0,.044,.026,.229);
    }
    // A handoff chart and a bedside display, inward facing for staff.
    box(ink,.036,.969,.221,.375,.024,.495);
    box(white,.027,.984,.211,.338,.014,.454);
    for(let i=0;i<4;i++)box(i?steel:jade,-.011,1,.097+i*.071,.209,.009,.017);
    s.group(-.028,0,-.19,1.07,()=>{
      box(steel,0,1.285,0,.081,.65,.077);
      box(ice,0,1.568,0,.568,.441,.103);
      box(ink,0,1.578,.059,.509,.329,.019);
      for(let i=-3;i<=3;i++)box(jade,.056*i,1.568+(i===0?.063:i===1?-.043:0),.076,.07,.019,.013,0,0,
        i===0?1.2:i===1?-1.18:0);
      box(0x61b9aa,0,1.482,.076,.38,.037,.012);
    });
  }else if(kind==='curtain'){
    box(steel,-1.307,2.711,0,3.055,.056,.054);
    for(const x of [-2.673,-.205])tube(steel,[x,2.74,0],[x,3.769,0],.014,.014,5);
    s.group(0,0,0,Math.PI/2,()=>folds(s,0,0,0x82bbb5));
  }
}

function folds({box,tube},x,z,color){
  for(let i=-3;i<=3;i++){
    const v=z+i*.054,angle=i%2?.686:-.686;
    tube(steel,[x,2.708,v],[x,2.517,v],.011,.011,5);
    box(i%2?color:0x9bcbc7,x,1.413,v,.042,2.258,.097,0,angle);
    box(ice,x,2.195,v,.054,.094,.103,0,angle);
    box(steel,x,.327,v,.052,.044,.105,0,angle);
  }
}

export function* clinicalInterior(list,care,bed){
  const hall=studio(list,0,0,0,48);
  lane(hall,care);hall.finish(terminalSheet);yield;
  for(const r of care.rooms){
    const s=studio(list,0,0,0,48);
    const [l,b,n,f]=r.bounds,[x,,z]=r.mount;
    floor(s,'care-'+r.id,r.bounds,.109,r.id==='theatre'?'#bddee1':'#f2eee3',
      '#c0d4cc',[[x,z,1.736,1.253]],.604,32);
    s.group(...r.mount,()=>{
      const unit=r.id==='ward'||r.id==='theatre';
      if(unit){
        bed(s,r.id==='ward');
        bedsidePanel(s,r);
      }
      else consoleAt(s,r);
      for(const d of [-1,1]){
        s.box(steel,d*1.013,3.476,.362,.291,.103,1.871);
        s.box(light,d*1.013,3.416,.362,.247,.041,1.821);
      }
      for(const item of care.fittings)if(r.id===item.id)
        s.group(item.u,0,item.v,0,()=>furnish(s,item));
      signals(s,r);
    });
    for(const d of [l,b])s.box(r.accent,d,1.473,(n+f)/2,.052,.141,f-n);
    s.box(ice,x,3.751,(n+f)/2,2.175,.116,f-n-.316);
    s.finish(terminalSheet);yield;
  }
}
