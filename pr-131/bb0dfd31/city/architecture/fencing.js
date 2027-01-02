// A short training piste, not a competition field. Both the walk-up
// demonstration and the live players use these same joint positions.
// Metres measured along the strip from the initial hip centres.
export {stance} from './sports-program.js';
export const stride=.36,target=.19;
const arm=.595, shaft=.80, grip=.095, shift=.30, lean=.15;
export const reach=shift+lean+arm+grip+shaft+target;
export function tipForward(lunge){
  return .375+(shift+lean+arm-.375)*lunge+(grip+shaft)*Math.cos(.586*(1-lunge));
}
const white=0xf5f3e7,silver=0xb2cad6,ink=0x112237,
  cyan=0x2de4cb,orange=0xff8740,blue=0x1556a4,red=0xcb3d29,gold=0xffd062;

// Two links with a fixed total length. The elbow bends down, the
// front knee forwards. The rear knee opens over the turned back foot.
function hinge(a,b,r,side,across=0){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy);
  const full=Math.hypot(len,dz),bend=Math.sqrt(Math.max(0,r*r-full*full/4));
  const t=side*bend*Math.sqrt(1-across*across)/len,k=bend*across/full;
  return [(a[0]+b[0])/2-t*dy-k*dz*dx/len,(a[1]+b[1])/2+t*dx-k*dz*dy/len,(a[2]+b[2])/2+k*len];
}
const along=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t);
export function athlete(s,d,base,{lunge=0,guard=0,wind=0,front=0,rear=0,bob=0,foil=0}={}){
  const trim=d===1?cyan:orange,team=d===1?blue:red;
  const pt=(x,y,z=0)=>[base+d*x,.034+y,z];
  const tube=(c,a,b,r)=>s.tube(c,a,b,r,r,8);
  const oval=(c,p,x,y,z,angle=0,yaw=0)=>s.oval(c,...p,x,y,z,0,yaw*d,angle*d);
  const h=.855-lunge*.172+bob-.032*wind,x=shift*lunge;
  const hip=pt(x,h),shoulder=pt(x+.044+(lean-.044)*lunge-.047*wind,h+.467-.014*lunge);
  for(const lead of [-1,1]){
    const ahead=lead>0;
    const foot=ahead?.314+lunge*.55+front:-.417+rear;
    const lift=Math.min(.064,Math.abs(ahead?front:rear)*.28);
    const z=lead*.094;
    const ankle=pt(foot,.105+lift,z);
    const joint=pt(x+.014*lead,h-.014,z*.74);
    const knee=hinge(joint,ankle,.453,lead*d,ahead?0:-.954);
    const yaw=ahead?.04:1.04,tip=ahead?.051:.028,toeZ=z+(ahead?0:-.046);
    oval(ink,pt(foot+tip,.021+lift,toeZ),.16,.021,.067,0,yaw);
    oval(white,pt(foot+tip,.064+lift,toeZ),.151,.06,.07,-.106,yaw);
    oval(team,pt(foot+tip,.071+lift,toeZ),.035,.049,.073,-.32,yaw);
    tube(white,ankle,knee,.056);
    const calf=along(ankle,knee,.58);
    oval(white,calf,.072,.138,.066,Math.atan2(d*(ankle[0]-knee[0]),knee[1]-ankle[1]));
    tube(team,along(ankle,knee,.36),along(ankle,knee,.49),.069);
    tube(trim,along(ankle,knee,.23),along(ankle,knee,.31),.061);
    oval(silver,knee,.079,.093,.08);
    tube(white,knee,joint,.099);
    tube(silver,knee,along(knee,joint,.185),.103);
    oval(white,joint,.122,.129,.109);
    const stripe=[0,0,.098];
    const edge=t=>along(joint,knee,t).map((n,i)=>n+stripe[i]);
    tube(team,edge(.05),edge(.69),.014);
  }
  oval(white,hip,.149,.118,.181);
  tube(team,hip,shoulder,.148);
  oval(team,along(hip,shoulder,.58),.166,.249,.192,-.057-lunge*.17);
  oval(silver,along(hip,shoulder,.111),.172,.052,.193);
  oval(trim,along(hip,shoulder,.185),.171,.021,.195);
  oval(team,shoulder,.162,.098,.204);
  oval(trim,[shoulder[0]+d*.075,shoulder[1]-.125,.161],.019,.069,.013,-.29);
  const neck=along(hip,shoulder,1.175),mask=along(hip,shoulder,1.537);
  mask[0]+=.045*d;
  tube(white,shoulder,neck,.109);
  // Padded bib, side harness, mesh ribs, crown tape and rear strap.
  oval(white,neck,.15,.129,.159);
  oval(silver,mask,.168,.197,.153,-.112);
  oval(ink,[mask[0]+.058*d,mask[1],.008],.151,.184,.151,-.105);
  for(let i=-2;i<=2;i++){
    const a=i*.054;
    oval(0x395468,[mask[0]+(.086-i*.005)*d,mask[1]+a,.009],.127-Math.abs(a)*.27,.005,.153-Math.abs(a)*.27);
  }
  oval(team,[mask[0]-.053*d,mask[1],.022],.037,.185,.145,.122);
  oval(trim,[mask[0]-.066*d,mask[1]+.009,.161],.033,.043,.012);
  const back=pt(x-.061,h+.446,-.146);
  const elbow=pt(x-.336,h+.333-.136*lunge,-.225);
  const hand=pt(x-.52-.089*lunge,h+.553-.346*lunge,-.218);
  tube(white,back,elbow,.074);oval(white,elbow,.072,.071,.072);
  tube(white,elbow,hand,.058);tube(team,along(elbow,hand,.71),along(elbow,hand,.85),.063);
  oval(white,hand,.061,.074,.062,.45);oval(silver,[hand[0]+d*.041,hand[1]+.022,hand[2]+.032],.032,.046,.024,-.37);
  const a=[shoulder[0],shoulder[1]-.005,.135];
  const b=pt(x+.375+(lean+arm-.375)*lunge-.084*wind+.092*guard,
    h+.232+.222*lunge+.114*guard,.137+.046*guard);
  const e=hinge(a,b,.30,-d);
  oval(white,a,.106,.091,.096);
  tube(white,a,e,.074);tube(trim,along(a,e,.156),along(a,e,.342),.08);
  oval(silver,e,.077,.076,.077);tube(white,e,b,.057);
  tube(team,along(e,b,.68),b,.064);
  oval(white,b,.082,.076,.073);
  const angle=.586*(1-lunge)+.498*guard+.105*wind+foil;
  const blade=t=>[b[0]+d*Math.cos(angle)*t,b[1]+Math.sin(angle)*t,b[2]];
  tube(ink,blade(-.091),blade(grip),.021);
  oval(silver,blade(grip),.043,.093,.093,angle);
  oval(trim,blade(grip+.019),.034,.082,.082,angle);
  tube(white,blade(grip),blade(grip+shaft),.011);
  oval(gold,blade(grip+shaft),.021,.021,.021);
  return blade(grip+shaft);
}

export function fence(s,frame){
  const {box,sign,part,oval}=s;
  const start=frame.ports.find(([name])=>name==='blue');
  const [blueX]=frame.local(start[1],start[3]);
  const rose=frame.ports.find(([name])=>name==='orange');
  const [redX]=frame.local(rose[1],rose[3]);
  box(ink,0,.016,0,4.7,.028,1.895);
  box(0x698998,0,.029,0,4.647,.008,1.465);
  for(const d of [-1,1]){
    box(white,0,.032,d*.741,4.604,.004,.033);
    box(d===1?orange:cyan,1.83*d,.033,0,.052,.005,1.461);
    box(0x0c283f,1.162*d,1.206,-1.009,2.317,2.367,.097);
    box(0x193e53,1.16*d,1.239,-.954,2.303,1.768,.018);
    for(let i=0;i<4;i++){
      box(i===0?(d===1?orange:cyan):0x286074,d*(2.197-i*.122),1.187,-.911,.049,2.345,.066,0,0,d*-.062);
    }
    box(0x17354a,d*2.31,1.202,-.97,.066,2.4,.168);
    box(d===1?orange:cyan,d*1.153,2.349,-.914,2.266,.034,.092);
  }
  box(ink,0,2.392,-.99,4.677,.05,.146);
  box(white,0,.034,0,.021,.005,1.469);
  for(let i=-12;i<=12;i++)box(white,i*.18,.036,.647,.013,.005,i%2?.062:.111);
  sign('擊劍步法',0,1.743,-1.062,2.156,.547,Math.PI,'#132c43');
  part({practice:frame.id},()=>{
    athlete(s,-1,redX);
    for(const x of [blueX,redX])oval(0x425e70,x,.034,.021,.654,.006,.176);
  });
  for(const active of [false,true])part({channel:frame.id,active},()=>{
    athlete(s,1,blueX,{lunge:active?1:0});
    sign(active?'前腳跨出，後腳蹬直':'擊劍　試試弓步',0,2.051,-.901,3.142,.489,0,'#0e2537');
    const front=blueX+.314+(active?.55:0);
    box(cyan,front,.042,.404,.049,.013,.49);
    if(active)box(gold,blueX+.314,.042,.404,.049,.013,.49);
    sign(active?'弓步':'預備',front,.232,.796,.82,.281,0,'#12466a');
  });
}
