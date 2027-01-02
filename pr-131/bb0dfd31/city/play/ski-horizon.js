// Layered mountain silhouettes for the simulated snow field. Project the
// horizon from the follow camera, behind the actual hillside and lake.
import {paint} from './approach-coast.js';
const tau=2*Math.PI;
const haze=0xcde3f3,dusk=0x597490;

export function summits(root,night){
  const sky=paint(root,{fog:false,transparent:true,depthWrite:false});
  const {v,quad}=sky;
  const hues=night?[dusk,0x647ea6,0x203b63,0x081835,0x0a1b38]:
    [haze,0xfff2d9,0x99d9f9,0x3e93ce,0x3b6da6];
  const pt=(a,y,c,r=126)=>v(r*Math.sin(a),r*y,-r*Math.cos(a),c);
  const angle=(i,n)=>tau*(i/n-.5);
  let line;
  for(const [j,h] of [-.55,.047,.244,.55,4].entries()){
    const row=[];
    for(let i=0;i<=50;i++){
      row.push(pt(angle(i,50),h,hues[j]));
      if(i&&line)quad(line[i-1],line[i],row[i],row[i-1]);
    }
    line=row;
  }
  // The two faces at each shoulder share the same irregular skyline.
  // Blend the last band into the island fog before it meets the water.
  const peaks=(a,far)=>{
    const crest=(center,width)=>Math.max(0,1-Math.abs(a-center)/width);
    const main=far?Math.max(.091*crest(-.34,.193),.127*crest(.182,.126),.089*crest(.307,.14)):
      Math.max(.156*crest(-.136,.15),.116*crest(-.023,.089),.096*crest(.4,.18));
    const b=far?a+1.29:a;
    return main+(far?.098:.043)+.027*Math.cos(b*8)+.021*Math.cos(b*29)
      +.013*Math.sin(b*52)+.007*Math.sin(b*97)+.006*Math.cos(b*159);
  };
  const base=night?dusk:haze;
  for(const far of [true,false]){
    const r=far?119:111,n=far?216:268;
    const [snow,blue,shadow,cliff,low]=night?
      far?[0xa1bad5,0x6c83a0,0x536e8d,0x577694,0x7289aa]:[0xcadce7,0x90acc7,0x2d4b69,0x486280,0x426285]:
      far?[0xfff9ec,0xd2e3f2,0x95b2cf,0xb5cde1,0xd7e6f5]:[0xfffcf2,0x9bbddd,0x5b84ac,0x779ec3,0xa6c3d8];
    function section(i,sun){
      const a=angle(i,n),h=peaks(a,far),t=.015*Math.cos(77*a);
      const snowLine=.67*h-.014+t;
      const flank=sun?cliff:shadow,ice=sun?snow:blue;
      return [
        pt(a,h,ice,r),
        pt(a+.085*h,snowLine,ice,r),
        pt(a+.085*h,snowLine,sun?blue:flank,r),
        pt(a+.024+.007*Math.sin(28*a),-.019+.014*Math.sin(9*a),flank,r),
        pt(a+.038,-.041+.009*Math.cos(18*a),low,r),
        pt(a+.043,-.109,base,r),pt(a+.055,-.175,base,r)
      ];
    }
    for(let i=0;i<n;i++){
      const a=angle(i,n),b=angle(i+1,n),sun=peaks(b,far)>peaks(a,far);
      const left=section(i,sun),right=section(i+1,sun);
      for(const j of [0,2,3,4,5])quad(left[j],right[j],right[j+1],left[j+1]);
      // A fissure on each shadow face gives the snow caps a jagged edge.
      if(!sun)quad(left[1],right[1],pt((a+b)*.5+.024,.34*peaks(b,far)-.015,cliff,r));
    }
  }
  // Near spurs descend towards the actual island. The last row has
  // exactly the fog colour, without a hard horizontal cut in the sky.
  let last;
  for(let i=0;i<=214;i++){
    const a=angle(i,214);
    const h=-.065+.026*Math.sin(7*a)+.018*Math.cos(17*a)+.004*Math.sin(59*a);
    const part=[pt(a,h,night?0x345772:0x86b1c7,107),pt(a,-.09+.012*Math.sin(11*a),night?0x486787:0xaac9db,107),
      pt(a,-.134,base,107)];
    if(last)for(let j=0;j<2;j++)quad(last[j],part[j],part[j+1],last[j+1]);
    last=part;
  }
  const dome=sky.done();
  dome.renderOrder=-10;
  dome.material.forceSinglePass=true;
  return dome;
}
