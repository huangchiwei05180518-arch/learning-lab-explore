// Scale each model to its own cabinet. Coordinates here are fractions of
// the dimensions in the catalogue. Positive local Z faces the visitor.
const steel=0x1a4058,blue=0x4787a0,white=0xf5f4e8,grey=0xaac9d1,mint=0x62c6b2;
const amber=0xed972d,cream=0xffe067,purple=0x665a96,teal=0x097c86;
export function cleanModel(s,{model,size:[w,d,h]}){
  const shape=(c,x,y,z,a,b,e,r=0)=>s.box(c,x*w,y*h,z*d,a*w,b*h,e*d,0,0,r);
  const line=(c,x,y,z,u,v,t,r)=>s.tube(c,[x*w,y*h,z*d],[u*w,v*h,t*d],r,r,12);
  shape(steel,0,.031,0,1,.062,.98);
  shape(grey,0,.073,0,.963,.035,.952);
  if(model==='gowns'){
    // Suspended coveralls, including hood, wrist and ankle seals.
    for(const a of [-1,1])shape(blue,a*.448,.539,-.115,.032,.909,.107);
    shape(steel,0,.919,-.115,.934,.035,.077);
    for(let k=-1;k<=1;k++){
      const x=k*.288,c=[white,0x8cd9d8,white][k+1];
      shape(steel,x,.87,-.111,.016,.106,.027);
      s.oval(c,x*w,.786*h,-.093*d,.057*w,.096*h,.082*d);
      s.oval(steel,x*w,.802*h,-.028*d,.045*w,.046*h,.029*d);
      shape(c,x,.592,-.091,.134,.268,.204);
      shape(blue,x,.599,.019,.009,.243,.024);
      shape(blue,x+.036,.642,.016,.035,.033,.029);
      shape(teal,x,.489,.025,.131,.024,.021);
      for(const a of [-1,1]){
        shape(c,x+.038*a,.335,-.081,.059,.268,.162,-a*.061);
        shape(teal,x+.044*a,.205,-.081,.059,.029,.162);
        shape(c,x+a*.09,.618,-.081,.046,.203,.139,a*.353);
        shape(teal,x+a*.114,.525,-.081,.051,.035,.142,a*.353);
        shape(white,x+.043*a,.139,-.016,.062,.078,.267);
      }
    }
    shape(steel,0,.173,.361,.895,.121,.112);
    shape(blue,0,.249,.361,.921,.049,.161);
  }else if(model==='shower'){
    shape(blue,0,.52,-.418,.942,.846,.075);
    shape(white,0,.539,-.373,.492,.738,.03);
    for(let k=-4;k<=4;k++)shape(steel,k*.059,.103,0,.024,.015,.79);
    for(const a of [-1,1]){
      shape(white,a*.404,.504,.001,.137,.828,.839);
      shape(teal,a*.405,.501,.427,.144,.792,.03);
      for(let k=0;k<5;k++){
        const y=.293+.117*k;
        for(const z of [.02,.291]){
          line(steel,.352*a,y,z,.288*a,y,z+.033,.062);
          line(grey,.288*a,y,z+.033,.271*a,y,z+.069,.043);
          line(blue,.27*a,y,z+.069,.186*a,y-.017,z+.133,.013);
        }
      }
      for(let i=0;i<4;i++)shape(steel,a*.401,.173+.035*i,.451,.113,.014,.025);
    }
    shape(white,0,.927,.014,.976,.125,.905);
    shape(steel,0,.927,.454,.744,.077,.061);
    shape(mint,0,.917,.489,.377,.038,.018);
    shape(cream,0,.854,.054,.364,.017,.678);
  }else if(model==='amber'){
    // Amber glazing and a gridded wafer, with the edge left visible.
    shape(amber,0,.544,-.392,.965,.879,.077);
    for(let i=-2;i<=2;i++){
      shape(cream,i*.183,.62,-.328,.146,.59,.055);
      shape(steel,i*.183,.87,-.29,.148,.024,.021);
    }
    shape(white,0,.233,0,.917,.283,.755);
    shape(steel,0,.376,.011,.945,.082,.822);
    for(const a of [-1,1]){
      shape(steel,.45*a,.656,-.167,.032,.658,.067);
      shape(amber,.405*a,.198,.399,.035,.131,.027);
    }
    shape(steel,0,.961,-.13,.96,.074,.596);
    shape(cream,0,.911,-.103,.875,.031,.445);
    const X=-.124*w,Y=.64*h,Z=.096*d,R=.21*h;
    s.tube(purple,[X,Y,Z],[X,Y,Z+.041],R,R,32);
    s.ring(steel,X,Y,Z+.038,R,.027);
    for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
      if(Math.hypot(i,j)>3.5)continue;
      s.box([grey,mint,blue,purple,cream][(i+j+10)%5],X+i*R*.239,Y+j*R*.239,Z+.05,R*.197,R*.198,.018);
    }
    shape(grey,.254,.551,.064,.12,.257,.261);
    shape(blue,.253,.691,.066,.168,.079,.363);
    shape(steel,.263,.533,.208,.073,.133,.046);
    shape(mint,.26,.559,.236,.055,.027,.016);
  }else if(model==='carrier'){
    for(const a of [-1,1]){
      shape(steel,.444*a,.524,-.184,.037,.911,.091);
      shape(blue,.444*a,.931,-.051,.041,.078,.539);
      shape(white,.29*a,.287,-.019,.304,.391,.684);
      shape(steel,.286*a,.498,-.029,.328,.052,.703);
      shape(blue,.29*a,.296,.331,.242,.26,.054);
      shape(mint,.29*a,.374,.369,.169,.027,.027);
    }
    shape(steel,0,.954,.077,.968,.073,.275);
    shape(mint,0,.961,.219,.945,.027,.023);
    for(const [x,y] of [[-.232,.532],[.228,.609]]){
      shape(blue,x,.869,.067,.213,.131,.37);
      shape(cream,x,.871,.261,.136,.046,.032);
      for(const a of [-1,1])shape(steel,x+a*.05,(y+.978)/2,.065,.011,.637-y,.033);
      shape(amber,x,y+.104,.069,.17,.176,.331);
      shape(steel,x,y+.201,.073,.183,.025,.376);
      for(let j=0;j<4;j++)shape(white,x,y+.057+j*.032,.245,.134,.014,.027);
    }
  }else throw Error('Unrecognised cleanroom model '+model);
}
