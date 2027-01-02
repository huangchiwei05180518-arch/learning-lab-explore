// Street-only canopy in the actual stair frame. The two high-detail gates
// keep their own glass ribs, names and wall artwork when the visitor enters.
import {subwayY as stairDepth} from './metro-plan.js';
import {shell} from './shell.js';

const navy=0x163553,sky=0x82cfe0,cream=0xffefc4,brass=0xf1ac48;
function eaves(s,w,l,campus){
  const colors=campus?[navy,0x206697,sky,0x267baf,navy]:[0xb13429,0xf35c34,0xf39b51,0xe6482d,0xa12b22];
  const profile=campus?[
    [-1,3.11],[-.65,3.269],[-.24,3.364],[.24,3.364],[.65,3.269],[1,3.11]
  ]:[
    [-1,3.268],[-.77,3.159],[-.238,3.383],[.213,3.224],[.748,3.36],[1,3.21]
  ];
  const front=campus?.208:.244,back=-l-.081;
  for(let j=0;j<5;j++){
    const node=(i,z,fall=0)=>[profile[i][0]*w,profile[i][1]-fall,z];
    const a=(...v)=>node(j,...v),b=(...v)=>node(j+1,...v);
    const trim=colors[j];
    if(campus?j>0&&j<4:j===2)s.glassFace(0x87c5df,a(back),a(front),b(front),b(back));
    else{
      s.face(trim,a(back),a(front),b(front),b(back));
      s.face(campus?cream:0xc44929,a(back,.087),b(back,.087),b(front,.087),a(front,.087));
    }
    for(const [z,f] of [[front,1],[back,-1]]){
      const points=[a(z,.238),b(z,.238),b(z),a(z)];
      s.face(trim,...(f>0?points:points.reverse()));
    }
    if(!j||j===4){
      const edge=j?b:a;
      const [p,q]=j?[back,front]:[front,back];
      s.face(trim,edge(p,.232),edge(q,.232),edge(q),edge(p));
    }
    if(j)s.tube(campus?navy:brass,a(back),a(front),.027,.027,4);
    if(campus)for(const z of [front,-l/2,back])s.tube(z===front?sky:navy,a(z),b(z),.045,.045,4);
  }
}

export function buildMetroStation(builder,{stair,accent,campus}){
  const {half,top,end,entry}=stair;
  const [u,v]=stair.point(top),r=half+(campus?.19:.219),l=end-top;
  builder.batch((pieces,x,y,z)=>{
    const s=shell(pieces,x,y,z);
    s.group(u,-stairDepth,v,entry[2],()=>{
      eaves(s,r,l,campus);
      const metal=campus?navy:0x164b46;
      for(const side of [-1,1]){
        const a=side*(half+.088);
        for(const t of [0,-l/2,-l+.079])s.box(metal,a,1.524,t,.159,3.061,.154);
        s.box(metal,a,2.96,-l/2,.205,.218,l+.24);
        s.pane(a,1.908,-l/2,l,1.676,Math.PI/2,0x9bd7e2);
        s.box(accent,a,1.237,-l/2,.085,.107,l);
        // A descending rail is visible through the open end and glass.
        const rail=side*(half-.089);
        s.tube(brass,[rail,.949,.218],[rail,.949+stairDepth,-l+.218],.044,.044,6);
        // Seat each rail on the built stair wall. Use the same slope as
        // the tube, including its short extension beyond the first tread.
        for(const t of [.061,.292,.523,.754,.985]){
          const h=.949+stairDepth*t,z=.218-l*t;
          s.tube(metal,[rail,h,z],[a,h,z],.032,.032,4);
        }
        for(let j=0;j<4;j++){
          const d=-l*(j+.5)/4;
          if(campus){
            s.tube(navy,[a,1.247,d],[a,2.922,d],.036,.059,4);
            for(const t of [-1,1])s.tube(t>0?sky:0x287dbb,[a,1.897,d],[a,2.753,d+.451*t],.122,.027,4);
          }else{
            s.tube(j%2?0xf27840:0xb53727,[a,3.039,d+.297],[a,2.232,d-.195],.107,.052,4);
          }
        }
      }
      for(const t of [0,-l/2,-l+.079])s.box(metal,0,3.056,t,2*r,.112,.082);
      // Support the public sign, including the step back to the columns.
      for(const side of [-1,1])s.box(metal,side*(half+.079),2.747,.126,.113,.107,.268);
      s.box(accent,0,2.601,.245,r*2,.631,.153);
      s.box(campus?cream:brass,0,2.262,.241,r*2,.054,.16);
    });
    s.finish();
  });
}
