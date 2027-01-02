// Draw the short glazed neck only for a non-empty collection. Coordinates
// inside passage() use the same half turn as the exhibition cabinets.
const navy=0x14314a,slate=0x35546a,steel=0x87989c,silver=0xc9d8d6,
  cream=0xf8efd9,orange=0xf86c30,teal=0x157282,light=0xffdf94;
export function passage(s,e){
  const {box,pane}=s;
  const {x,gap,front,north,half,back}=e;
  const start=-north,mid=(front+start)/2,len=front-start;
  box(steel,x,.034,mid,gap*2+.217,.138,len+.063);
  box(cream,x,.107,(start+front+e.lip)/2,gap*2,.014,len+e.lip);
  box(navy,x,.028,(back+front)/2,2*half,.094,back-front);
  for(const d of [-1,1]){
    const u=x+d*(gap+.048);
    box(teal,u,.479,mid,.096,.832,len);
    box(navy,u,2.82,mid,.096,.699,len);
    pane(u,1.704,mid,len,1.655,Math.PI/2,0x82bec6);
    box(orange,u,.939,mid,.116,.071,len);
    box(silver,u,2.452,mid,.135,.097,len);
    for(const v of [start+.033,mid,front-.028])box(steel,u,1.688,v,.093,1.787,.062);
    box(orange,x+d*.382,.117,mid,.046,.013,len);
  }
  box(teal,x,3.187,mid,2*gap+.301,.196,len+.093);
  box(light,x,3.071,mid,.128,.061,len-.24);
}
export function controlDoor(s,e,w,b){
  const {box,pane,sign}=s,x=-e.x,v=e.north,L=x-e.gap-w;
  // The mission board finishes west of this frame. No opaque quad or
  // glass plane is left across the open strip in either direction.
  box(slate,w+L/2,.541,v,L,.962,.161);
  pane(w+L/2,1.856,v,L,1.721,Math.PI,0x6399a8);
  box(navy,w+L/2,2.804,v,L,.216,.181);
  box(cream,(w+b)/2,3.108,v,b-w,.497,.171);
  for(let i=0;i<7;i++){
    const a=w+L*(i+.5)/7;
    box(steel,w+L*i/7,1.693,v,.108,3.262,.141);
    box(cream,a,.317,v-.16,L/7-.052,.529,.212);
    box(orange,a,.589,v-.224,L/7-.043,.047,.092);
  }
  for(const d of [-1,1]){
    box(navy,x+d*(e.gap+.054),1.367,v,.109,2.574,.168);
    box(orange,x+d*(e.gap+.034),1.369,v+.081,.061,2.579,.049);
  }
  box(navy,x,2.813,v,1.201,.617,.256);
  // Fit the lettering between the door rebates on both sides, including
  // the narrow view back from the glazed neck.
  const clear=2*e.gap-.15;
  sign(e.flags,x,2.81,v+.134,clear,.288,0,'#115f6c');
  sign(e.exit,x,2.821,v-.139,clear,.269,Math.PI,'#16324a');
  // The tall entrance blade is visible from the main east-west path.
  box(teal,x,2.726,-2.137,1.252,.46,.129);
  sign(e.flags+' ↑',x-.046,2.733,-2.061,.966,.346,0,'#166a78');
  for(const d of [-1,1])box(steel,x+d*.39,3.129,-2.137,.038,.442,.04);
  for(let j=0;j<6;j++)for(const d of [-1,1])
    box(teal,x+d*.113,.128,-1.207-j*.621,.298,.008,.057,0,-d*.543);
}
export function gallerySilhouette(s,e){
  if(!e)return;
  const {x,half,front,back,items}=e;
  s.group(0,0,0,Math.PI,()=>{
    passage(s,e);
    const L=back-front,z=(back+front)/2;
    s.box(0x416655,x,3.678,z,2*half+.398,.285,L);
    s.box(silver,x,3.886,z,1.031,.226,L);
    for(const a of [-1,1]){
      const u=x+a*(half-.059);
      s.box(teal,u,.523,z,.166,1.003,L);
      s.box(navy,u,3.155,z,.168,1.099,L);
      if(e.side===a)s.box(cream,u,1.819,z,.174,1.733,L);
      else s.pane(u,1.818,z,L,1.732,Math.PI/2);
      for(const t of items)s.box(orange,u,1.833,t.at,.188,3.548,.094);
    }
    for(const p of [front,back]){
      s.box(teal,x,3.153,p,2*half,1.131,.124);
      // Leave the link open in the distant model while the cases load.
      const gap=p===front?e.gate:0;
      const span=gap?half-gap:2*half;
      for(const d of gap?[-1,1]:[0]){
        const u=x+d*(gap+span/2);
        s.box(navy,u,.503,p,span,.927,.123);
        s.pane(u,1.767,p,span,1.721);
      }
    }
  });
}
