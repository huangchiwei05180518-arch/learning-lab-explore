import {field} from './survey.mjs';
import {box} from './source.mjs';

// This is an inspection aid, not a new keep-out rule in the game. Colour
// only gaps in the surveyed urban surface. Do not infer plots in habitats,
// on platforms, over tracks, or outside the surveyed walking envelope.
export function gaps(d){
  const {cols,rows,left,north,step}=d.fields.pass;
  const cells=new Uint8Array(cols*rows);
  function paint(f,v){
    f.spans.forEach((runs,j)=>{
      for(let k=0;k<runs.length;k+=3){
        const a=j*cols+runs[k];
        cells.fill(v,a,a+runs[k+1]);
      }
    });
  }
  paint(d.fields.pass,1);
  paint(d.fields.roof,0);
  const index=x=>Math.floor((x-left)/step),row=z=>Math.floor((z-north)/step);
  function exclude(pts,pad=0){
    const [l,r,n,s]=box(pts),a=Math.max(0,index(l-pad)),b=Math.min(cols,index(r+pad)+1);
    for(let j=Math.max(0,row(n-pad));j<=Math.min(rows-1,row(s+pad));j++){
      cells.fill(0,j*cols+a,j*cols+b);
    }
  }
  function lane(line){
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[u,v]=line[i];
      const n=Math.max(1,Math.ceil(Math.hypot(u-x,v-z)/step));
      for(let k=0;k<=n;k++)exclude([[x+(u-x)*k/n,z+(v-z)*k/n]],step/2);
    }
  }
  for(const p of [...d.parts,...d.zones,...d.prefetch])exclude(p.poly);
  for(const p of [...d.street,...d.paving,d.transit.tunnel])exclude(p);
  for(const q of [...d.entries,...d.services.vehicles])exclude([q.point]);
  for(const pt of [...d.details.trees,...d.details.poles,...d.services.waterPoints,
    ...d.services.incidentStaging,...d.doors.map(p=>p.point)])exclude([pt]);
  for(const [,x,z] of d.details.sign)exclude([[x,z]]);
  for(const f of [d.details.paving,...d.details.walls])exclude(f);
  for(const polyline of [...d.paths,...d.transit.bus,d.transit.track,...d.links.map(l=>l.line)])lane(polyline);
  // An undeveloped reservation is not vacant land for another building.
  for(const [l,n,r,s] of Object.values(d.z01.lots))exclude([[l,n],[r,s]]);
  for(const path of [d.z01.red,d.z01.back,d.z01.sewer,d.z01.feed])lane(path);
  const gap=2;
  const survey=field(d.extent,step,(x,z)=>{
    if(x>=d.landscape.west)return 0;
    const i=index(x),j=row(z),r=Math.ceil(gap/step);
    if(i<r||i>=cols-r||j<r||j>=rows-r||!cells[j*cols+i])return 0;
    for(let k=j-r;k<=j+r;k++)for(let l=i-r;l<=i+r;l++)if(!cells[k*cols+l])return 0;
    return 1;
  });
  d.fields.gaps=survey;
  d.gap=gap;
  return d;
}
