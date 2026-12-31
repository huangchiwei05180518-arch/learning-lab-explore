// A white insulated envelope, an amber observation ribbon, receding
// filter plant and a round, scored wafer at the street portal.
const white=0xf0f3e9,steel=0x325066,blue=0x6399ab,grey=0xb5d0d6,
  dark=0x143f55,amber=0xea9831,cream=0xffda79,teal=0x0a8689;
export function cleanCaps(l,r,n,f){
  // The site looks up the first match. Cover the fans and filters
  // before falling back to the lower, continuous parapet.
  return [[l+1.181,r-1.181,n+1.598,f-.509,7.239],
    [l+.755,r-.755,n+1.008,f-.338,6.747],
    [(l+r)/2-1.23,(l+r)/2+1.23,n-.751,n+.269,6.217]];
}
export function cleanProfile(s,site,near=false){
  const {box}=s,[l,r,n,f]=site.footprint,c=(l+r)/2,m=(n+f)/2,w=r-l,d=f-n;
  box(dark,c,4.522,m,w+.086,1.489,d+.077);
  box(white,c,3.947,m,w+.264,.391,d+.267);
  box(white,c,5.453,m,w+.309,.479,d+.308);
  box(teal,c,5.203,m,w+.231,.123,d+.231);
  for(const a of [-1,1]){
    const x=c+a*w/2,z=m+a*d/2;
    box(amber,c,4.663,z+a*.068,w,1.003,.072);
    box(amber,x+a*.068,4.663,m,.072,1.003,d);
    box(white,x-a*.257,4.621,m,.503,1.298,d+.315);
    box(white,x+a*.048,4.643,m,.152,1.299,1.018);
    if(!near)continue;
    const strip=z+a*.138;
    for(let i=-5;i<=5;i++){
      const u=c+i*.663;
      box(steel,u,4.645,strip,.058,1.053,.087);
      box(grey,u,5.447,strip,.018,.388,.063);
      if(i!==5)box(i%2?0xfbb845:0xffc954,u+.331,4.589,strip-a*.027,.607,.851,.054);
    }
    for(let i=-3;i<=3;i++)box(steel,x+a*.135,4.659,m+i*.749,.089,1.119,.055);
    for(const Y of [4.129,4.933,5.136]){
      box(steel,c,Y,strip+a*.019,w+.04,.061,.09);
      box(steel,x+a*.146,Y,m,.087,.061,d+.04);
    }
    for(let j=0;j<7;j++){
      box(white,x+a*.095,1.838,n+.478+j*(d-.955)/6,.161,3.194,.584);
      box(blue,x+a*.183,1.852,n+.524+j*(d-.955)/6,.035,.092,.413);
    }
    // Keep the original strip windows clear at eye level.
    const faceX=c+a*3.687;
    box(white,faceX,3.173,n-.176,.769,.758,.142);
    for(let k=-2;k<=2;k++)
      box(blue,faceX,3.192+k*.121,n-.253,.651,.053,.056);
    for(let k=0;k<6;k++)
      box(white,c+a*(1.719+k*.189),3.147,n-.251,.077,.743,.253);
  }
  // Plant boxes are stepped back so the upper screens read separately.
  const h=m+.433;
  box(white,c,6.035,h,w-1.751,.748,d-1.664);
  box(blue,c,6.505,h,w-1.702,.211,d-1.611);
  for(let k=-1;k<=1;k++){
    const u=c+k*2.017;
    box(steel,u,6.084,n+1.221,1.818,.533,.129);
    box(grey,u,6.762,h,1.588,.362,2.592);
    if(near){
      for(let j=-2;j<=2;j++)box(grey,u,6.086+j*.11,n+1.131,1.829,.035,.106);
      for(const t of [-.613,.613]){
        s.tube(steel,[u,6.907,h+t],[u,7.032,h+t],.512,.482,16);
        s.ring(white,u,7.056,h+t,.453,.036,Math.PI/2);
        for(let j=0;j<3;j++)box(grey,u,7.051,h+t,.729,.055,.127,0,j*Math.PI/3);
      }
    }else box(steel,u,6.987,h,1.056,.133,2.152);
  }
  const tile=[0x80ceca,0xace0d6,0x537aa9,0x736bab,0x9aa7df,0xb8bee7,0x528cba,0x438cab];
  const y=4.968,z=n-.463;
  if(!near){
    // Keep the same rim, die grid and orientation flat across the street.
    // The coarse silhouette uses only the shared street boxes and rods.
    s.rod(cream,c,y,z+.086,1.096,.173,1.096,Math.PI/2);
    s.rod(dark,c,y,z-.009,.956,.035,.956,Math.PI/2);
    for(let i=-2;i<=2;i++)for(let k=-2;k<=2;k++){
      if(Math.abs(i)+Math.abs(k)===4)continue;
      box(tile[(i+k+8)%tile.length],c+i*.344,y+k*.344,z-.048,.308,.308,.052);
    }
    box(cream,c,y-.854,z-.066,1.107,.059,.066);
    for(let i=-5;i<=5;i++)if(Math.abs(i)>1)box(steel,c+i*.663,4.645,n-.138,.069,1.053,.086);
    return;
  }
  // Iridescent dies sit inside a circle cut by a short orientation flat.
  box(dark,c,y,n-.233,1.182,1.481,.478);
  s.tube(dark,[c,y,z+.088],[c,y,z],1.097,1.097,44);
  s.ring(cream,c,y,z-.029,1.001,.058);
  s.ring(white,c,y,z-.032,1.089,.029);
  for(let i=-4;i<=4;i++)for(let k=-4;k<=4;k++){
    if(Math.hypot(i,k)>4.451||k===-4)continue;
    box(tile[(i+k+8)%tile.length],c+i*.193,y+k*.193,z-.026,.176,.173,.047);
  }
  box(cream,c,y-.737,z-.043,1.113,.05,.055);
}
