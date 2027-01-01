// West services around a single hospital street. Everything, including
// the two public connectors, is expressed in the teaching hall's frame.
// Each room owns a full-height envelope and the footprint of its fittings.
export const caseTags={queue:'B11',claim:'06',red:'K7'};
export function planServices(hall,wall){
  const [edge,,back,front]=hall.bounds;
  const east=edge-wall,west=east-10.566,north=back-2.602;
  const red=0xae4032,sea=0x007a75,sky=0x346688,wood=0x995629;
  const precinct={id:'services',kind:'clinical',bounds:[west,east,north,front],
    cap:6.52,bands:3,accent:sky};
  const aisle=back+2.668,lo=aisle-.836,hi=aisle+.836,t=.16;
  const bounds=[west,east,lo,hi],axis=east-5.76,gap=1.026;
  const inner=front-hall.recess,outer=inner+hall.vestibule;
  const door={axis,gap,inner,outer,lock:[axis-gap,axis+gap,inner,outer+.001]};
  const doors=[
    {x:edge-wall/2,z:aisle,half:.706},
    {x:edge-wall/2,z:front-1.669,half:.652}
  ];
  const partitions=[],panels=[],rooms=[],portals=[],via=[],fittings=[];
  const panel=(side,bounds)=>panels.push({zone:precinct,side,bounds});
  panel('west',[west-wall,west,north-wall,front+wall]);
  panel('north',[west,east,north-wall,north]);
  panel('east',[east,edge,north-wall,back-wall]);
  panel('south',[west,axis-gap,front,front+wall]);
  panel('south',[axis+gap,east,front,front+wall]);
  let prev=back-wall;
  for(const {x,z,half} of doors){
    partitions.push([east,edge,prev,z-half]);
    prev=z+half;
    via.push([x-.49,z],[x+.44,z]);
  }
  partitions.push([east,edge,prev,front+wall]);
  for(const d of [-1,1]){
    const x=axis+d*(gap+.066);
    partitions.push([x-.066,x+.066,inner-.104,outer+.106]);
  }
  // Labels face into the aisle. Staff, patient and equipment use the same
  // local frame. Heading 0 faces south, so the visitor looks north.
  function row(items,dir){
    const n=dir>0?north:hi+t,f=dir>0?lo-t:front;
    const a=dir>0?f:hi,b=a+t,heading=dir>0?0:Math.PI;
    let l=west;
    for(const [id,name,accent,end,offset=0,entrance=0] of items){
      const r=end?east-end:east,mid=(l+r)/2;
      const x=mid+offset,z=dir>0?n+.996:f-.893;
      const bed=id==='ward'||id==='theatre';
      const mount=[x,.108,z,heading];
      const shape=bed?[-1.207,1.207,-.938,.683]:[-1.216,1.216,-.86,.744];
      const fitted=id==='ward'||id==='consult';
      // The theatre board hangs above the lamps. Leave the upper HUD row
      // clear in the shorter inline view as well as in fullscreen.
      const view=[x,z+dir*(fitted?2.778:dir>0?2.124:1.766),heading,id==='theatre'?.255:id==='triage'?.166:fitted?-.146:bed?-.211:-.105];
      // Keep the doorway and the patient side of the bed open. The
      // fittings have one registry for the renderer and walk clearance.
      function fit(kind,u,v,w,d){
        const a=x+u,b=z+v;
        fittings.push({id,kind,u,v,w,d,bounds:[a-w/2,a+w/2,b-d/2,b+d/2]});
      }
      if(id==='consult'){
        fit('wash',-1.421,1.339,.493,.921);
        fit('visitor',-.699,1.189,.531,.549);
        fit('couch',1.313,1.869,.672,1.983);
      }else if(id==='ward'){
        fit('chart',-1.337,1.272,.594,1.029);
        fit('family',1.242,1.299,.749,.814);
        fit('curtain',1.405,2.216,.452,.297);
      }
      const half=.746,portal={id,name,x:mid+entrance,z:(a+b)/2,dir,half,accent};
      const px=portal.x;
      if(l!==west)partitions.push([l-t,l,n,f]);
      partitions.push([l,px-half,a,b],[px+half,r,a,b]);
      portals.push(portal);
      via.push([px,aisle],[px,portal.z+dir*.26],[px,portal.z-dir*.344],view.slice(0,2));
      rooms.push({id,name,accent,channel:'care-'+id,bounds:[l,r,n,f],mount,shape,view,portal,fitted});
      l=r+t;
    }
  }
  row([
    ['ward','病房',wood,7.214],
    ['theatre','手術教學室',sky,3.567],
    ['consult','門診',sea,0]
  ],1);
  row([
    ['triage','急診檢傷',red,4.178,-1.102,1.233],
    ['pharmacy','藥局',sea,0,-.425,-.425]
  ],-1);
  via.push([axis,outer+.48],[axis,inner-.56],[axis,aisle],[east-.49,aisle]);
  const street=[west-.369,east+.369,north-.386,hall.canopy];
  const paving=[west-.94,-1.325,front+wall,5.66];
  const apron=[west-.774,east,front+.122,5.74];
  return {precinct,aisle,rooms,fittings,door,doors,portals,partitions,panels,via,bounds,street,paving,apron,
    upper:[east,edge,back-wall,front+wall,precinct.cap]};
}
