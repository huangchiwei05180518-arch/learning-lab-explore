// Small, static objects in the museum's additional galleries. The press,
// shadow theatre and ribbon continue to use their original interactive rigs.
const cream=0xffedc3,clay=0xb75836,blue=0x275965,ink=0x213840,red=0xbb4933,
  green=0x267066,gold=0xd8a25a,ochre=0xb17943,iron=0x43545b;
const both=[-1,1],tau=Math.PI*2;

function pottery(s){
  const profiles=[
    [clay,[[0,.354],[.199,.378],[.734,.663],[1.229,.692],[1.658,.326],[1.926,.228],[2.021,.356]]],
    [cream,[[0,.297],[.135,.361],[.448,.471],[1.348,.529],[1.63,.674],[1.945,.636],[2.19,.229],[2.53,.206],[2.631,.337]]],
    [0x51a298,[[0,.448],[.157,.453],[.618,.706],[1.244,.679],[1.371,.513],[1.455,.435],[1.561,.552]]]
  ];
  profiles.forEach(([base,profile],j)=>{
    const x=(j-1)*1.775;
    s.group(x,0,0,0,()=>{
      const trim=j===1?blue:cream;
      for(let i=1;i<profile.length;i++){
        const [h,a]=profile[i-1],[y,b]=profile[i];
        s.tube(base,[0,h,0],[0,y,0],a,b,16);
        if(i===2||i===4||i===profile.length-1)s.ring(trim,0,y,0,b,.028,Math.PI/2);
      }
      const [rim,r]=profile.at(-1);
      s.tube(ink,[0,rim,0],[0,rim+.004,0],r-.032,r-.032,16);
      for(let k=0;k<14;k++){
        const a=k*tau/14,rx=[.689,.516,.698][j],cy=[1.043,1.006,.91][j];
        s.group(0,0,0,a,()=>{
          s.box(trim,0,cy,rx,.185,j===1?.29:.147,.034,0,0,Math.PI/4);
          s.box(j===1?gold:ink,0,cy,rx+.024,.062,.062,.024,0,0,Math.PI/4);
        });
      }
      if(j===0)for(const d of both){
        const p=[[d*.281,1.879,0],[d*.597,1.791,0],[d*.813,1.549,0],[d*.67,1.157,0]];
        for(let k=1;k<p.length;k++)s.tube(clay,p[k-1],p[k],.065,.065,7);
      }
    });
  });
}

function wheel(s,x,y,z,r,paint){
  s.ring(ink,x,y,z,r,.071);
  s.ring(paint,x,y,z,r-.099,.044);
  for(let k=0;k<10;k++){
    const a=tau*k/10;
    s.tube(paint,[x,y,z],[x+.936*r*Math.sin(a),y+.936*r*Math.cos(a),z],.041,.028,5);
  }
  s.tube(gold,[x,y,z-.128],[x,y,z+.143],.119,.112,8);
}
function steam(s){
  const b=s.box;
  b(ink,0,.148,0,4.411,.251,1.635);
  b(green,-1.126,.526,0,1.872,.618,1.333);
  for(const d of both){
    s.tube(blue,[.956,.224,d*.461],[1.114,1.434,d*.461],.241,.103,6);
    s.tube(green,[1.817,.224,d*.461],[1.114,1.434,d*.461],.189,.108,6);
    wheel(s,1.107,1.466,d*.719,1.036,red);
  }
  s.tube(gold,[1.108,1.464,-.923],[1.108,1.464,.939],.105);
  s.tube(blue,[-1.985,1.429,0],[-.916,1.429,0],.529,.529,14);
  for(const u of [-1.985,-1.724,-1.139,-.918])s.tube(gold,[u-.046,1.429,0],[u+.035,1.429,0],.559,.559,14);
  s.tube(cream,[-.946,1.43,0],[.026,1.43,0],.091);
  s.tube(iron,[-.816,1.409,.947],[.027,1.409,.947],.066);
  s.tube(cream,[.023,1.407,.947],[1.486,1.122,.947],.084);
  for(const [x,y] of [[.023,1.407],[1.486,1.122]])s.tube(clay,[x,y,.752],[x,y,1.038],.131);
  s.tube(gold,[-1.759,1.762,0],[-1.759,2.511,0],.122);
  s.tube(gold,[-1.759,2.501,0],[-.663,2.501,0],.122);
  s.tube(iron,[-.663,2.501,0],[-.663,.18,0],.123);
}
function locomotive(s){
  const b=s.box;
  for(let j=-7;j<=7;j++)b(ochre,j*.428,.036,0,.234,.072,2.221);
  for(const d of both){
    s.tube(iron,[-3.18,.127,d*.762],[3.18,.127,d*.762],.077,.077,6);
    for(const x of [-2.156,-.897,.364])wheel(s,x,.798,d*.764,.554,red);
    for(const x of [1.576,2.544])wheel(s,x,.627,d*.764,.372,red);
    b(cream,-.856,.617,d*.942,2.734,.122,.092);
    for(const x of [-2.156,-.897,.364])s.tube(gold,[x,.615,d*.712],[x,.615,d*1.048],.087);
    b(green,2.033,1.661,d*.731,1.692,.733,.104);
    for(const x of [1.267,2.013,2.805])b(green,x,2.282,d*.749,.109,1.492,.103);
    s.pane(2.038,2.442,d*.734,1.498,.838,d<0?Math.PI:0,0x94e3e5);
  }
  b(ink,0,1.156,0,6.021,.272,1.367);
  b(red,0,1.276,0,6.122,.128,1.756);
  s.tube(green,[-2.657,1.877,0],[1.281,1.877,0],.635,.635,14);
  for(const x of [-2.66,-2.122,-.586,.956])s.tube(x===-2.66?ink:gold,[x-.066,1.877,0],[x+.048,1.877,0],.667,.667,14);
  s.tube(ink,[-2.039,2.33,0],[-2.039,3.104,0],.195,.322,10);
  s.tube(gold,[-2.039,3.011,0],[-2.039,3.135,0],.359,.359,10);
  s.oval(gold,-.45,2.516,0,.317,.433,.317);
  b(ink,2.005,3.047,0,1.966,.144,1.997);
  b(iron,1.28,2.016,0,.203,1.804,1.47);
  for(const d of both)s.tube(cream,[-3.166,1.061,d*.518],[-2.908,1.061,d*.518],.111,.123);
}
function minerals(s){
  const colors=[0x86573e,0xdab883,0xc57744,0xd5a176,0x884633,0xe3c68d,0xae6947];
  for(let i=0;i<7;i++){
    const x=i*.047-1.092,y=.47+i*.321;
    s.box(colors[i],x,y,0,3.115,.336,2.091,0,0,-.187);
    s.box(0x624440,x,y-.142,1.05,3.117,.021,.037,0,0,-.187);
  }
  s.box(0x754834,-1.14,.224,0,3.054,.414,2.077);
  for(const [i,[x,z,h,a]] of [[1.67,-.473,2.891,-.17],[2.082,-.26,2.008,-.372],[1.263,-.652,2.217,.093],[1.673,.397,1.738,-.281],[.88,.361,1.091,.346],[2.223,.668,1.249,-.395]].entries()){
    s.group(x,0,z,a,()=>{
      const t=[0x419994,0x417685,0x6090aa,0xcaa268][i%4],r=.291;
      const at=k=>[r*Math.sin(k*tau/6),0,r*Math.cos(k*tau/6)];
      const rise=([u,,v])=>[u-a*h*.24,h-.418,v];
      for(let k=0;k<6;k++){
        const A=at(k),B=at(k+1);
        s.face(t,A,B,rise(B),rise(A));
        s.face(k%2?t:0x9fddcf,rise(A),rise(B),[-a*h*.317,h,0]);
      }
    });
  }
}
function whale(s){
  const bone=0xf5ddb0,shadow=0xd1a36f;
  const line=(p,q,r=.044,t=r)=>s.tube(bone,p,q,r,t,7);
  // The suspended skeleton curves in both plan and elevation. Ribs
  // terminate before the tail. The jaw and the paired flippers hang free.
  const spine=t=>[-1.699+t*5.986,3.251+.427*Math.sin(4.986*t)-.213*t,.626*Math.sin(t*5.105)];
  for(let k=0;k<31;k++){
    const t=k/31,[x,y,z]=spine(t),r=.151-.081*t;
    line([x,y,z],spine((k+.82)/31),r,r*.917);
    line([x,y,z],[x-.168*(1-t),y+.196+.231*(1-t),z],r*.57,r*.204);
    if(k<12){
      const w=.764+.247*Math.sin(k*.39)-k*.021;
      for(const d of both){
        const pts=[[x,y,z],[x+.046,y-.231,z+d*w*.729],[x+.131,y-.656,z+d*w],
          [x+.218,y-1.119,z+d*w*.751],[x+.273,y-1.537+k*.035,z+d*w*.254]];
        for(let j=1;j<pts.length;j++)line(pts[j-1],pts[j],.053,.037);
      }
    }
    if(k===1||k===14||k===27)s.tube(iron,[x,y,z],[x,6.938-Math.abs(x)*.161,z],.017,.017,5);
  }
  s.oval(bone,-1.943,3.172,-.065,.512,.35,.678,.115);
  for(const d of both){
    s.oval(shadow,-2.077,3.019,d*.526,.188,.154,.126);
    const jaw=[[-1.923,3.04,d*.557],[-2.551,2.656,d*.861],[-3.674,2.602,d*.502],[-4.51,2.779,d*.072]];
    const muzzle=[[-1.917,3.236,d*.516],[-2.998,3.314,d*.452],[-4.466,2.894,d*.056]];
    for(const p of [jaw,muzzle])for(let k=1;k<p.length;k++)line(p[k-1],p[k],.158-k*.019,.115-k*.018);
    s.face(bone,...muzzle,[-2.503,3.35,0]);
    line([-1.172,3.038,d*.381],[-.846,2.362,d*.969],.136,.093);
    line([-.846,2.362,d*.969],[-.504,2.121,d*1.257],.083);
    for(let j=0;j<4;j++){
      const mid=[-.088+j*.113,2.068-j*.048,d*(1.552+j*.115)];
      line([-.504,2.121,d*1.257],mid,.046,.036);
      line(mid,[mid[0]+.443,mid[1]-.133,mid[2]+d*.192],.031,.017);
    }
  }

}
function reef(s){
  s.box(blue,0,.101,0,5.945,.158,3.016);
  for(let k=0;k<11;k++){
    const u=-2.457+.495*k;
    s.oval(k%3?0x798780:0xa89570,u,.274,.639*Math.sin(k),.541,.316,.51);
  }
  for(const [x,z,h,t] of [[-1.988,-.314,2.362,0xc4513e],[-.961,.828,1.37,0xe98649],[.172,-.667,2.579,0xd7843f],[2.194,.479,1.72,0xc65448]]){
    const base=[x,.306,z];
    s.tube(t,base,[x,h,z],.158,.061,6);
    for(let j=0;j<9;j++){
      const a=j*2.4,y=.486+j*(h-.49)/10;
      const tip=[x+.528*Math.cos(a),y+.279,z+.536*Math.sin(a)];
      s.tube(t,[x,y,z],tip,.104,.057,6);
      s.tube(t,tip,[tip[0],tip[1]+.292,tip[2]],.067,.034,6);
    }
  }
  for(const [x,y,z] of [[-.42,.868,.67],[1.248,1.326,-.222],[-1.156,1.668,-.635]]){
    s.tube(ochre,[x,.307,z],[x,y,z],.178,.197,8);
    for(let k=0;k<3;k++)s.tube(k%2?0xb97238:gold,[x+k*.188,y-.396+k*.261,z],[x+k*.213,y-.309+k*.26,z],.647,.835,12);
  }
}
const draw={pottery,steam,rail:locomotive,rock:minerals,reef};
export function displayCase(s,zone){
  const [z,w,d]=zone.casework;
  s.box(ink,0,.165,z,2*w,.146,2*d);
  s.box(zone.accent,0,.303,z,2*w-.041,.148,2*d-.043);
  s.box(gold,0,.373,z,2*w-.105,.027,2*d-.098);
  if(zone.id==='whale'){
    // Place the suspended bones below the clerestory and clear of the
    // sightline to the nameplates. Keep the supports on the plinth.
    for(const d of both){
      s.box(ink,0,.681,z+1.031*d,3.048,.596,.124);
      s.sign('鯨類骨骼',0,.688,z+1.099*d,2.933,.521,d<0?Math.PI:0,'#164962');
    }
    s.group(0,.765,z,0,()=>whale(s),.854);
  }else s.group(0,.388,z,0,()=>draw[zone.id](s));
}
