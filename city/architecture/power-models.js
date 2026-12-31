// Small teaching models for the five stages in the existing power lesson.
const steel=0x476774,blue=0x30719c,navy=0x294451,sea=0x5cbbae,
  ivory=0xffedc1,amber=0xffc651,red=0x953e2b,copper=0xc87433,
  white=0xe9ebd9,jade=0x28735a,iron=0x37434a,walnut=0x713828;
const pi=Math.PI,half=pi/2;
function wind(s){
  const {tube,box,soft,ring}=s;
  tube(white,[-.352,.949,-.092],[-.352,1.65,-.062],.075,.046);
  soft(steel,-.352,1.662,-.062,.187,.157,.395,.061);
  for(let i=0;i<3;i++){
    const t=i*pi*2/3-.254,x=-.352,z=.17;
    const at=r=>[x+Math.sin(t)*r,1.662+Math.cos(t)*r,z];
    tube(white,at(.043),at(.137),.034,.057,7);
    tube(white,at(.132),at(.444),.057,.009,8);
  }
  ring(blue,-.352,1.662,.209,.084,.018);
  tube(amber,[-.352,1.662,.168],[-.352,1.662,.272],.083,.046);
  // Cutaway wheel and fixed windings share a horizontal shaft.
  tube(steel,[-.724,1.084,.224],[.089,1.084,.224],.032);
  for(let i=0;i<7;i++){
    const x=-.327+.061*i;
    ring(copper,x,1.084,.224,.109,.021,0,half);
  }
  for(const x of [-.57,-.44,.064])tube(navy,[x,1.084,.224],[x+.04,1.084,.224],.144,.144,16);
  // A tilted photovoltaic module sits alongside the rotor.
  for(const x of [.292,.662])tube(steel,[x,.925,.063],[x,1.372,-.065],.027);
  box(white,.479,1.412,.043,.672,.469,.039,-.57);
  for(let i=0;i<4;i++)for(let j=-1;j<=1;j++){
    box(j===0?blue:0x305a81,.259+.146*i,1.424+j*.115,.071-j*.075,.132,.126,.018,-.57);
  }
}
function lines(s){
  const {tube,box}=s;
  for(const x of [-.589,.589]){
    for(const a of [-1,1]){
      tube(steel,[x+a*.192,.964,0],[x+a*.042,1.788,0],.023,.014,6);
      tube(steel,[x,.963,a*.142],[x,1.859,0],.018,.011,6);
      for(let k=0;k<4;k++){
        const y=.961+k*.19;
        tube(steel,[x+a*(.185-k*.034),y,.014],[x-a*(.151-k*.034),y+.194,.014],.011,.011,6);
      }
      tube(steel,[x,1.51,0],[x,1.684,.293*a],.019,.013);
      tube(steel,[x,1.743,0],[x+a*.045,1.957,0],.014);
    }
    box(navy,x,1.707,0,.056,.056,.626);
    box(steel,x,1.889,0,.051,.05,.426);
    box(white,x,.981,0,.443,.082,.427);
    for(const z of [-.246,0,.246])for(let i=0;i<3;i++){
      const y=(z?1.603:1.792)+.032*i;
      tube(sea,[x,y,z],[x,y+.021,z],.043,.038,8);
    }
  }
  for(const z of [-.246,0,.246]){
    const point=t=>[t*1.178-.589,(z?1.613:1.798)-.346*t*(1-t),z];
    for(let j=0;j<8;j++)tube(z?copper:iron,point(j/8),point((j+1)/8),.012,.012,6);
  }
  for(let i=-2;i<=2;i++)box(steel,i*.067,1.062,.382,.032,.215,.07);
}
function transformer(s){
  const {box,tube,ring,soft}=s;
  for(const x of [-.359,.359]){
    box(steel,x,1.426,0,.109,.866,.242);
    tube(navy,[x,1.172,0],[x,1.707,0],.144,.144,16);
    const turns=x<0?12:6,pitch=.498/turns;
    for(let i=0;i<turns;i++)ring(x<0?copper:amber,x,1.19+i*pitch,0,.175,pitch*.408,half);
    for(const y of [1.147,1.716])tube(ivory,[x,y,0],[x,y+.022,0],.229,.229,18);
    for(const z of [-.098,.098]){
      tube(steel,[x,1.776,z],[x,2.038,z],.039,.029);
      for(let i=0;i<3;i++)tube(sea,[x,1.893+.04*i,z],[x,1.911+.04*i,z],.067,.057);
    }
  }
  for(const y of [1.053,1.802]){
    soft(navy,0,y,0,1.217,.149,.314,.03);
    for(const z of [-.594,.594])tube(steel,[z,y,.142],[z,y,.173],.029);
  }
  for(const x of [-.68,.665]){
    const a=Math.sign(x);
    tube(copper,[x,.969,.228],[x,1.547,.228],.022);
    tube(copper,[x,1.547,.228],[a*.458,1.547,.187],.021);
  }
}
function neighbourhood(s){
  const {box,tube,oval}=s;
  box(jade,0,.982,0,1.747,.073,.768);
  box(steel,0,1.031,0,1.721,.021,.136);
  box(steel,0,1.032,0,.141,.022,.72);
  for(let i=-3;i<=3;i++)box(white,i*.233,1.047,.003,.112,.009,.012);
  for(const [x,z,c,floors] of [[-.623,-.226,sea,4],[-.246,-.231,ivory,2],[.431,-.22,copper,5],[-.368,.241,copper,1],[.566,.216,ivory,2]]){
    const h=.185*floors;
    box(c,x,1.03+h/2,z,.284,h,.215);
    box(white,x,1.044+h,z,.317,.033,.254);
    box(navy,x,1.104,z+.114,.062,.141,.02);
    for(let j=0;j<floors;j++)for(const a of [-1,1])box(amber,x+a*.092,1.144+.179*j,z+.112,.052,.073,.015);
  }
  for(const x of [-.679,.143,.826]){
    tube(walnut,[x,1.018,.176],[x,1.571,.176],.025,.017);
    box(steel,x,1.532,.176,.044,.048,.261);
  }
  for(const z of [.069,.266])tube(iron,[-.685,1.561,z],[.828,1.561,z],.008);
  for(const x of [.238,-.783]){
    tube(walnut,[x,1.02,.271],[x,1.244,.266],.016);
    oval(jade,x,1.262,.271,.065,.102,.063);
  }
}
function lamp(s){
  const {tube,soft,box,ring}=s;
  tube(navy,[0,.932,0],[0,1.01,0],.308,.291,20);
  tube(copper,[0,1.008,0],[0,1.038,0],.263,.216,20);
  tube(steel,[0,1.023,0],[-.323,1.475,-.098],.043);
  for(const x of [-.058,.058])tube(steel,[x-.318,1.48,-.098],[x+.118,1.93,.01],.032);
  for(const [x,y,z] of [[-.323,1.475,-.098],[.118,1.93,.01]]){
    tube(copper,[x,y,z-.093],[x,y,z+.086],.089,.089,16);
    ring(amber,x,y,z+.087,.042,.013);
  }
  tube(navy,[.197,1.764,.085],[.151,1.961,.044],.314,.092,24);
  tube(copper,[.199,1.749,.088],[.197,1.78,.083],.316,.316,24);
  tube(ivory,[.199,1.732,.088],[.199,1.748,.088],.265,.282,20);
  soft(red,.427,1.009,.224,.361,.131,.293,.037);
  box(steel,.427,1.108,.224,.179,.067,.202,-.217);
}
const forms=[wind,lines,transformer,neighbourhood,lamp];
export function benchModel(s,bench,i,count=forms.length){
  const {group,box,soft,sign,tube,ring,art}=s;
  group(...bench.mount(),()=>{
    soft(navy,0,.469,0,1.704,.748,.743,.082);
    soft(walnut,0,.85,0,1.883,.157,.953,.048);
    box(0xd29659,0,.923,0,1.866,.051,.937);
    soft(steel,0,.589,.391,1.314,.315,.072,.033);
    for(const x of [-.799,.799]){
      box(steel,x,1.632,-.338,.072,1.651,.07);
      tube(copper,[x,.856,.325],[x,.862,-.331],.041);
    }
    const label=(i+1)+'   '+bench.label;
    soft(walnut,0,2.31,-.314,1.798,.375,.105,.068);
    sign(label,0,2.317,-.254,1.647,.329,0,'#753a26');
    art('flow-'+i,0,.60,.432,1.266,.251,0,272,60,(c,w,h)=>{
      c.fillStyle='#223d46';c.fillRect(-3,-3,w+6,h+6);
      c.lineWidth=4;c.strokeStyle='#a3bab5';c.beginPath();c.moveTo(24,30);c.lineTo(248,30);c.stroke();
      for(let j=0;j<count;j++){
        c.fillStyle=i===j?'#ffda75':'#c1d5d4';
        c.beginPath();c.arc(24+j*224/Math.max(1,count-1),30,i===j?23:20,0,2*pi);c.fill();
        c.font='bold 30px sans-serif';c.fillStyle='#193b41';c.textAlign='center';c.textBaseline='middle';
        c.fillText(j+1,24+j*224/Math.max(1,count-1),30);
      }
    },navy);
    forms[i](s);
    for(const x of [-.615,.615])ring(steel,x,.254,.383,.046,.011);
  });
}
export function selectedModel(s,bench,i){
  const {group,box,tube,oval,ring}=s;
  group(...bench.mount(),()=>{
    box(amber,0,2.118,-.245,1.614,.037,.072);
    for(const x of [-.665,.665])oval(amber,x,2.316,-.238,.045,.045,.029);
    if(i===4){
      oval(0xffffca,.197,1.696,.109,.165,.127,.145);
      tube(0xffdf75,[.213,.946,.027],[.213,.961,.027],.387,.396,24);
      ring(amber,.19,1.754,.085,.327,.023,half);
    }else{
      box(amber,0,.925,.478,1.477,.033,.036);
    }
  });
}
