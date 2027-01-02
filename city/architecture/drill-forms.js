const red=0xc34430,steel=0x263f4c,wheat=0xf9e5b8,cream=0xead9be,blue=0x9cdae1;
export function bridge(s,e){
  const {box,pane}=s;
  const {x,gap,front,landing,half,items}=e;
  const start=-landing-.136,mid=(front+start)/2,len=front-start;
  box(steel,x,-.041,mid,1.427,.234,len);
  box(wheat,x,.089,mid,1.216,.051,len);
  box(red,x,2.993,mid,1.537,.153,len);
  for(const a of [-1,1]){
    const u=x+a*(gap+.098);
    box(red,u,.539,mid,.164,.887,len);
    box(steel,u,2.743,mid,.162,.408,len);
    box(wheat,u,.986,mid,.177,.041,len);
    pane(u,1.766,mid,len,1.576,Math.PI/2,blue);
    for(const z of [start+.094,mid,front-.084])box(steel,u,1.578,z,.143,2.816,.089);
  }
  // The frame spans the public footpath. Posts stay on the west verge,
  // away from the pavement below and the cross-island link to the stadium.
  box(steel,x,-.123,(e.front+e.back)/2,2*half,.148,e.back-e.front);
  for(const {at,end,z} of items){
    const d=end-at,edge=x+half-.248;
    for(const a of [-1,1])box(red,x+a*(half-.165),-.139,z,.285,.296,d);
    box(steel,x,-.273,z,2*half,.147,.17);
    if(z<-.321||z>14.17){
      box(steel,edge,-1.961,z,.302,3.427,.314);
      box(cream,edge,-3.369,z,.466,.646,.513);
      s.tube(red,[edge,-2.985,z],[x-1.815,-.221,z],.113,.092,6);
      s.tube(red,[edge,-2.985,z],[edge,-.279,z+d*.43],.074,.074,6);
    }
  }
}

export function drillOutline(s,e){
  if(!e)return;
  const {x,height,back,front,items,half}=e;
  s.group(0,height-.1155,0,Math.PI,()=>{
    bridge(s,e);
    const z=(front+back)/2,len=back-front;
    s.box(cream,x,.039,z,2*half,.136,len);
    s.box(steel,x,3.535,z,2*half+.293,.211,len);
    s.box(cream,x,3.817,z,1.093,.271,len);
    for(const v of [front,back]){
      const opening=v===front?e.gap:0;
      for(const [l,r] of opening?[[x-half,x-opening],[x+opening,x+half]]:[[x-half,x+half]]){
        s.box(cream,(l+r)/2,.536,v,r-l,.897,.174);
        s.pane((l+r)/2,1.774,v,r-l,1.597,0,blue);
      }
      s.box(red,x,3.047,v,2*half,.938,.174);
    }
    for(const a of [-1,1]){
      const u=x+a*(half-.057);
      s.box(cream,u,.515,z,.171,.934,len);
      s.box(red,u,3.103,z,.175,1.061,len);
      if(e.side===a)s.box(cream,u,1.772,z,.17,1.606,len);
      else for(const {at,end} of items){
        // One ordinary window per bay, like the near model.
        const d=end-at,c=(at+end)/2,w=Math.min(1.56,d-.86);
        for(const b of [-1,1])s.box(cream,u,1.772,c+b*(d+w)/4,.17,1.606,(d-w)/2);
        s.pane(u,1.64,c,w,1.4,Math.PI/2,blue);
        s.box(cream,u,2.46,c,.17,.24,w);
      }
      for(const t of items)s.box(steel,u,1.821,t.at,.247,3.568,.153);
    }
  });
}
