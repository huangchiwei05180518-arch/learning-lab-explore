// The concourse is a single folded lining, continuous from the foot of
// the stairs to the screen doors. Coordinates are in the B1 plan frame.
const frame=0x163342,brass=0xf1ac48,cream=0xffefc4;
const fire=[0xc83126,0xe5452f,0xad2926,0xf35c34,0xdf4029,0xc42e26];
const forest=[0x115e55,0x157463,0x358474,0x1a5354];
const at=(list,i)=>list[(i+list.length)%list.length];

// Subtle changes in the rock planes along the platform leave the ends
// and the top of each signpost in fixed positions.
function section(p,j){
  const [l,r]=p.edge;
  const dx=(r-l)/10,x=l+j*dx;
  const offsets=[-2.556,-2.363,-1.893,-1.277,-.561,.193,.943,1.672,2.252,2.556];
  const heights=[2.417,2.796,3.296,3.549,3.712,3.794,3.654,3.397,2.892,2.417];
  return offsets.map((z,i)=>{
    const edge=i===0||i===9,end=j===0||j===10;
    const u=x+(end||edge?0:.096*Math.sin(5*j+1.73*i));
    const v=z+(edge?0:.078*Math.cos(3.49*j+i));
    return [u,heights[i]+(edge?0:.089*Math.cos(i+2.31*j)),p.z+v];
  });
}
export function redVault(s,p){
  const [l,r]=p.edge,z=p.z;
  const ribs=Array.from({length:11},(_,i)=>section(p,i));
  for(let j=0;j<10;j++){
    const a=ribs[j],b=ribs[j+1];
    for(let i=0;i<9;i++){
      const c=at(fire,i*2+5*j),d=at(fire,i+9*j+2);
      if((j+i)%2){
        s.face(c,a[i],b[i],a[i+1]);
        s.face(d,a[i+1],b[i],b[i+1]);
      }else{
        s.face(d,a[i],b[i],b[i+1]);
        s.face(c,a[i],b[i+1],a[i+1]);
      }
    }
    // Narrow mineral streaks ride the same facet edges, crossing folds
    // instead of lying on a rectangular ceiling texture.
    const lower=([x,y,v])=>[x,y-.018,v];
    for(const i of [2,6,8]){
      const h=i===6?.027:.017;
      s.tube(i===8?0x7d291d:0xff9855,lower(a[i]),lower(b[i]),h,h,4);
    }
    if(j===1||j===6)for(const i of [3,4,5]){
      s.tube(0xff9a59,lower(a[i]),lower(a[i+1]),.012,.021,5);
    }
  }
  // High points stop well below grade. Close both end cheeks to the
  // slab without covering either existing stair opening.
  for(const k of [0,10]){
    const a=ribs[k];
    for(let i=0;i<9;i++){
      const u=a[k?i:i+1],v=a[k?i+1:i];
      s.face(at(fire,i+k),u,v,[v[0],3.926,v[2]],[u[0],3.926,u[2]]);
    }
  }
  for(const dir of [-1,1]){
    const v=z+dir*2.444;
    // Faceted evergreen silhouettes spill onto the shoulder of the arch.
    for(let i=0;i<21;i++){
      const a=l+(r-l)*i/21,b=l+(r-l)*(i+1)/21;
      const left=dir===1?b:a,right=dir===1?a:b,h=1.987+.258*Math.sin(i*3.88)+.139*Math.sin(i*.84);
      const peak=[(a+b)*.5,h,v-dir*.055];
      s.face(at(forest,i),[left,1.464,v],[right,1.464,v],peak);
      s.face(at(forest,i+1),[left,1.464,v-dir*.003],[(left+right)*.5,1.464,v-dir*.005],[(left+right)*.5,h,v-dir*.056]);
      if(i%2===0)s.tube(0x629562,[(a+b)*.5,1.394,v-dir*.072],[(a+b)*.5,h-.09,v-dir*.074],.015,.009,4);
    }
    const x=(l+r)/2;
    s.box(0x264d45,x,1.137,v,r-l,.681,.038);
    s.box(0x68968a,x,1.817,z+dir*2.506,r-l,.769,.048);
    s.box(0x13594c,x,2.233,z+dir*2.524,r-l,.462,.04);
    s.box(frame,x,2.891,z+dir*1.615,r-l+.028,.109,.138);
    s.box(cream,x,2.835,z+dir*1.615,r-l,.047,.113);
    for(const u of [l+.119,x,r-.119])s.tube(frame,[u,2.901,z+dir*1.615],[u,3.557,z+dir*1.615],.026,.026,5);
  }
  // Hang both faces of the directional signs clear of the cavern.
  for(const [x,d,start] of [[15.931,1,3.124],[16.304,.941,2.764],[20.13,.908,3.141]])for(const dir of [-1,1])
    s.tube(frame,[x,start,z+dir*d],[x,3.865,z+dir*d],.022,.022,5);
  for(const [x,v] of p.columns){
    s.tube(0x194b47,[x,.127,v],[x,3.083,v],.098,.082,8);
    s.tube(brass,[x,.174,v],[x,.415,v],.126,.126,8);
    s.tube(0x205955,[x,2.212,v],[x,3.149,v-Math.sign(v-z)*.624],.08,.042,7);
  }
}

// One folded cornice, with a pleated glass band above the descending
// stair. The opening, handrails and the overhead destination board stay put.
export function redEntrance(s,w,L,rise){
  const a=w/2,z0=.251,z1=-L-.121;
  const profile=[[-a,3.268],[-a*.77,3.159],[-a*.238,3.383],[a*.213,3.224],[a*.748,3.36],[a,3.21]];
  for(let i=0;i<5;i++){
    const point=(k,d,h=0)=>[profile[k][0],profile[k][1]-h,d];
    const A=(d,h)=>point(i,d,h),B=(d,h)=>point(i+1,d,h);
    if(i===2)s.glassFace(0x93bfcb,A(z1),A(z0),B(z0),B(z1));
    else{
      s.face(fire[i],A(z1),A(z0),B(z0),B(z1));
      s.face(0xad482d,A(z1,.151),B(z1,.151),B(z0,.151),A(z0,.151));
    }
    s.face(fire[(i+2)%6],A(z0,.275),B(z0,.275),B(z0),A(z0));
    s.face(0xb94b36,B(z1,.236),A(z1,.236),A(z1),B(z1));
    if(i<4)s.tube(0xe99758,B(z0),B(z1),.024,.024,4);
    if(i===0||i===4){
      const edge=i?B:A;
      const [f,b]=i?[z1,z0]:[z0,z1];
      s.face(0xa6352a,edge(f,.237),edge(b,.237),edge(b),edge(f));
      s.tube(brass,edge(f,.267),edge(b,.267),.033,.033,6);
      const dir=i?1:-1;
      for(let j=0;j<7;j++){
        const z=-j*L/7;
        s.tube(j%2?0xe76e3d:0xb94232,[dir*a,3.037,z],[dir*a,2.286,z-.344],.057,.043,6);
      }
    }
  }
  for(const side of [-1,1]){
    // Stair-wall strata descend at the handrail pitch, clear of the flight.
    const x=side*(a-.255);
    const edge=(t,h)=>[x,h-rise*t,-L*t];
    const trail=[0x164b46,0x1a6154,0x2c7560,0x2d625c];
    for(let j=2;j<19;j++){
      const d=j/19,f=(j+1)/19,mid=(d+f)/2;
      const A=side===1?d:f,B=side===1?f:d;
      s.face(at(trail,j),edge(B,.714),edge(A,.714),edge(A,1.126),edge(B,1.126));
      s.face(at(fire,j*5),edge(B,1.126),edge(A,1.126),edge(mid,1.335+.285*Math.abs(Math.sin(j*.88))));
      s.tube(0xeec375,edge(d,.738),edge(f,.738),.016,.016,5);
    }
    for(let k=0;k<2;k++){
      const y=.49+k*.12,x=side*(a-.244);
      s.tube(k===1?brass:0x994037,[x,y,-.164],[x,y-rise*.942,-L+.155],.029,.029,5);
    }
  }
}

// Blue leaves radiate from the stair-side arch. Each branch and each
// half-leaf follows the curve of the lining in station coordinates.
const navy=0x144d85,azure=0x1d72aa,berry=0x143e6f,sky=0x69aad1;
const porcelain=[0xfffcf1,0xe9f2ee,0xe0e9eb,0xf8f7ef,0xd1e1ec];
export function blueVault(s,p){
  const {edge:[l,r],z}=p;
  const surface=(x,t,drop=0)=>[x,3.798-.122*t*t-.009*t**4+.046*Math.sin(2.106*x-.757*t)-drop,z+t];
  for(let j=0;j<12;j++){
    const u=l+(r-l)*j/12,v=l+(r-l)*(j+1)/12;
    for(let k=-8;k<8;k++){
      const a=surface(u,k*.318),b=surface(v,k*.318),c=surface(v,(k+1)*.318),d=surface(u,(k+1)*.318);
      s.face(at(porcelain,3*j+k+10),a,b,c);
      s.face(at(porcelain,2*j-k+10),a,c,d);
      if(j===0||j===11){
        const [e,f]=j?[b,c]:[d,a];
        s.face(0xa4c5d3,e,f,[f[0],3.934,f[2]],[e[0],3.934,e[2]]);
      }
    }
  }
  function leaf(x,y,u,v,width){
    const scale=width/Math.hypot(u,v);
    const point=(t,a)=>surface(x+t*u-a*v*scale,y+t*v+a*u*scale,.041);
    const start=point(0,0),end=point(1,0),centre=point(.51,0);
    s.face(azure,start,centre,point(.486,1));
    s.face(navy,point(.486,-1),centre,start);
    s.face(azure,centre,end,point(.486,1));
    s.face(navy,point(.486,-1),end,centre);
    s.tube(0x91c7de,surface(x+.17*u,y+.17*v,.058),surface(x+.791*u,y+.791*v,.058),.012,.005,4);
  }
  for(const sign of [-1,1]){
    for(let j=0;j<3;j++){
      const bx=l+.736+j*1.701,dir=j===1?-1:1;
      const pos=t=>[bx+dir*(.357*t+.245*Math.sin(t*4.77)),sign*(2.467-t*2.082)];
      for(let i=0;i<12;i++){
        const a=i/12,b=(i+1)/12;
        s.tube(navy,surface(...pos(a),.059),surface(...pos(b),.059),.069-.044*a,.069-.044*b,6);
      }
      for(let i=0;i<6;i++){
        const t=.113+.14*i,side=i%2?1:-1;
        const [a,b]=pos(t);
        leaf(a,b,side*(.445+.089*Math.sin(t*4.7)),-sign*(.244+.118*t),.126);
      }
      const [a,b]=pos(1);
      leaf(a,b,-dir*.11,-sign*.294,.097);
    }
    const c=(l+r)/2,t=z+sign*2.374;
    s.box(0x163f63,c,2.498,t,r-l,.126,.093);
    s.box(0xcee9ee,c,2.428,t,r-l,.033,.087);
    const step=(r-l)/18;
    for(let i=0;i<18;i++){
      const x=l+step*(i+.5),v=z+sign*2.483;
      // The campus stair cuts through the north wall. No trim may
      // extend across its opening at head height.
      if(sign===-1&&Math.abs(x-p.stair.at)<p.stair.half+step/2)continue;
      s.box(at([navy,azure,sky],i),x,1.351,v,step-.017,1.266,.042);
      s.box(0x9fbecd,x,1.735,v-sign*.027,step-.02,.056,.019);
    }
    for(const x of [15.931,16.304,20.13]){
      const d=sign*(x===15.931?1:x===16.304?.941:.908);
      s.tube(frame,[x,x===16.304?2.715:3.115,z+d],surface(x,d),.02,.02,5);
    }
  }
  for(const [x,v] of p.columns){
    s.tube(navy,[x,.115,v],surface(x,v-z),.097,.079,9);
    s.tube(0x9ac4d9,[x,.145,v],[x,.603,v],.128,.111,9);
    s.tube(brass,[x,.606,v],[x,.671,v],.112,.112,8);
    const dir=Math.sign(z-v);
    s.tube(azure,[x,2.321,v],surface(x,v-z+dir*.582,.037),.071,.042,7);
  }
  // A longitudinal fixture leaves both climbing branches and the
  // central platform sign visible to a passenger leaving the train.
  s.box(berry,(l+r)/2,3.674,z,r-l,.098,.118);
  s.box(0xe3ffff,(l+r)/2,3.619,z,r-l,.024,.097);
  s.lit(()=>s.box(0xb3e3fd,(l+r)/2,3.592,z,r-l,.039,.135));
}

export function blueEntrance(s,w,L,rise){
  const radius=w/2,lip=.207;
  const point=(i,d,h=0)=>[radius*i/5,3.374-.266*(i/5)**2-h,d];
  for(let i=-5;i<5;i++){
    const a=(d,h)=>point(i,d,h),b=(d,h)=>point(i+1,d,h);
    if(i>=-3&&i<3)s.glassFace(0xb6ebf3,a(-L),a(lip),b(lip),b(-L));
    else{
      s.face(i%2?navy:azure,a(-L),a(lip),b(lip),b(-L));
      s.face(0xeef2e1,a(-L,.116),b(-L,.116),b(lip,.116),a(lip,.116));
    }
    for(let j=0;j<=6;j++){
      const d=lip-(L+lip)*j/6;
      s.tube(j?navy:0x6bc0e4,a(d),b(d),.047,.047,5);
      if(j%6===0){
        const [left,right]=j?[b,a]:[a,b];
        s.face(j?azure:navy,left(d,.186),right(d,.186),right(d),left(d));
        s.tube(cream,left(d,.188),right(d,.188),.025,.025,5);
      }
    }
    if(i%2===0)s.tube(sky,a(-L),a(lip),.021,.021,5);
  }
  for(const sign of [-1,1]){
    s.box(navy,sign*(radius-.005),3.037,-L/2,.066,.185,L+.388);
    // Branches wrap the glass sides and descend beside the handrail.
    const x=sign*(radius-.005);
    for(let i=1;i<=7;i++){
      const d=-L*i/8;
      s.tube(navy,[x,1.632,d],[x,3.031,d-.053],.039,.025,5);
      for(const side of [-1,1])s.tube(side===1?sky:azure,[x,2.121,d],[x,2.688,d+side*.331],.079,.018,6);
    }
    for(let j=0;j<12;j++){
      const d=.115+j*.069;
      const a=t=>[sign*(radius-.258),.559-rise*t,-L*t];
      s.tube(navy,a(d),a(d+.069),.041,.041,5);
      const blade=(y,t)=>[sign*(radius-.26),y-rise*d,-L*(d+t)];
      const base=blade(.527,0),tip=blade(1.084,.058),m=blade(.855,.024);
      const left=blade(.943,-.017),right=blade(.688,.084);
      s.face(azure,base,sign>0?left:right,tip);
      s.face(navy,base,tip,sign>0?right:left);
      s.tube(0x8acbe0,a(d),m,.016,.009,4);
    }
  }
}
