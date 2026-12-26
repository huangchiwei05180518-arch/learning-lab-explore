import {gym} from './sites.js';
import {course} from './skate-plan.js';

const ivory=0xfff6d6,ink=0x16384b,mint=0x94f4cd,teal=0x08756d,amber=0xffc052;
const orange=0xcf4628,sea=0x246579,steel=0x729eaa,asphalt=0x405566;
const {half,aperture,stop,gates,length}=course;
const mid=(stop[0]+stop[1])/2;

// Paint and the ride share the same measurements, including the braking
// box. All pieces are batched into the existing near facade on entry.
export function skateLane(s){
  const {group,part}=s,f=gym.scale;
  const box=(c,x,y,z,w,h,d,rx,ry,rz)=>s.box(c,x/f,y/f,z/f,w/f,h/f,d/f,rx,ry,rz);
  const tube=(c,a,b,r,d=r,n=8)=>s.tube(c,a.map(k=>k/f),b.map(k=>k/f),r/f,d/f,n);
  const sign=(t,x,y,z,w,h,yaw,c)=>s.sign(t,x/f,y/f,z/f,w/f,h/f,yaw,c);
  const paint=(c,x,z,w,d,y=.022)=>box(c,x,y,z,w,.008,d);
  const mark=(x,u,color)=>{
    for(const d of [-1,1])box(color,x,.036,u+.156*d,.46,.009,.067,0,d*.75);
  };
  group(course.origin[0],0,course.origin[1],0,()=>{
    part({skate:'lane'},()=>{
      box(asphalt,(length-2.18)/2,-.023,0,length+2.18,.073,half*2+.32);
      for(const d of [-1,1]){
        paint(ivory,(length-2.18)/2,d*half,length+2.18,.058);
        paint(orange,(length-2.18)/2,d*(half+.085),length+2.18,.097);
        for(let i=1;i<=30;i++)paint(i%5?steel:amber,i,d*(half-.14),.045,i%5?.11:.29);
      }
      paint(sea,-.68,0,2.81,half*2-.107);
      paint(ivory,.78,0,.092,half*2);
      for(const d of [-1,1])mark(-.61,d*.74,amber);
      let last=[0,0];
      for(const [i,[a,u]] of gates.entries()){
        // A dotted centre line bends from gate to gate. Its paint
        // stays on the pavement even when a rider leaves the line.
        for(let k=1;k<=4;k++){
          const t=k/5,blend=t*t*(3-2*t);
          mark(last[0]+(a-last[0])*t,last[1]+(u-last[1])*blend,mint);
        }
        last=[a,u];
        paint(teal,a,u,.92,2*aperture);
        paint(mint,a,u,.122,aperture*2,.036);
        part({skate:'arch',courseAt:a},()=>{
          for(const d of [-1,1]){
            const z=u+d*aperture;
            tube(ink,[a,.02,z],[a,.134,z],.191,.127);
            tube(orange,[a,.13,z],[a,2.535,z],.073,.056);
            for(const y of [.37,.66,2.06])tube(ivory,[a,y,z],[a,y+.141,z],.079);
            tube(ink,[a,2.28,z],[a,2.56,z],.083);
            box(amber,a,1.76,z,.156,.548,.156);
          }
          box(ink,a,2.548,u,.157,.25,aperture*2+.107);
          box(amber,a,2.711,u,.188,.066,aperture*2+.22);
          box(ink,a-.06,2.58,u,.12,.575,.62);
          sign('0'+(i+1),a-.132,2.58,u,.561,.458,-Math.PI/2,'#17394c');
        });
      }
      paint(teal,mid,0,stop[1]-stop[0],half*2-.091);
      for(const a of stop)paint(amber,a,0,.152,half*2-.026,.043);
      for(const d of [-1,1])for(let i=0;i<6;i++)box(mint,stop[0]+.47+.654*i,.038,d*2.14,.105,.009,.585,0,d*.55);
      for(let i=0;i<3;i++)paint(ivory,mid-.41+.41*i,0,.149,1.194,.038);
      for(let i=0;i<14;i++)paint(i%2?ivory:ink,30.08,-2.47+i*.38,.39,.38);
      // A narrow shaded spectator strip along the outside of the court.
      // Leave an open crossing between every pair of seats and planters.
      box(0xdac69d,(length-2.2)/2,-.019,4.14,length+2.2,.047,2.57);
      for(const [i,a] of course.grove.entries()){
        const u=4.27,y=i%2?3.14:3.51;
        tube(ink,[a,0,u],[a,.124,u],.576,.518,12);
        tube(0xdfd0ad,[a,.122,u],[a,.394,u],.505,.61,12);
        tube(0x715543,[a,.387,u],[a,y,u],.139,.109);
        for(const d of [-1,1]){
          tube(0x715543,[a,y*.68,u],[a+d*.844,y,u+d*.31],.077,.044);
          s.oval(d===1?0x367660:0x568957,(a+.71*d)/f,(y+.54)/f,(u+.211*d)/f,1.166/f,1.276/f,1.256/f,0,i,d*.29);
        }
        s.oval(i%2?0x729751:0x789f55,a/f,(y+1.321)/f,u/f,1.266/f,1.127/f,1.336/f,0,i);
      }
      for(const a of course.benches){
        for(const d of [-1,1]){
          box(ink,a+d*.96,.388,4.13,.129,.761,.284);
          box(ink,a+d*.96,.377,4.03,.147,.12,.69);
        }
        for(let i=0;i<3;i++)box(i%2?0xe4a65c:0xe8b26d,a,.461,3.76+i*.166,2.634,.074,.143);
        box(ink,a,.769,4.36,2.56,.464,.088);
        for(let i=0;i<2;i++)box(0xe4a65c,a,.69+i*.166,4.291,2.58,.139,.067);
      }
      // Low board rack on the left of the starting mat.
      for(const d of [-1,1]){
        const z=-2.42+d*.67;
        tube(ink,[-.73,0,z],[-.73,1.592,z],.063);
        box(orange,-.73,1.598,z,.142,.091,.197);
      }
      box(ink,-.73,1.211,-2.42,.123,.736,1.473);
      sign('滑板',-.815,1.23,-2.42,1.31,.621,-Math.PI/2,'#0d5552');
      box(amber,-.73,1.584,-2.42,.177,.065,1.61);
      for(const d of [-1,0,1]){
        const u=-2.42+d*.391;
        box(d===0?mint:orange,-.84,.412,u,.064,.732,.207,0,0,.17);
        for(const y of [.19,.63])tube(ink,[-.963,y,u-.144],[-.963,y,u+.144],.04);
      }
      // A finish screen with its own buttresses and two-sided trim.
      for(const d of [-1,1]){
        tube(ink,[length,0,d*2.36],[length,3.026,d*2.36],.079);
        for(const y of [.5,1.45])box(sea,length,y,d*2.18,.22,.82,.263);
      }
      box(ink,length,1.527,0,.163,2.935,4.652);
      box(teal,length-.09,1.65,0,.06,2.397,4.549);
      for(let i=0;i<3;i++)box(amber,length-.143,.491+i*.14,0,.036,.065,4.548);
      box(amber,length,3.013,0,.246,.098,4.909);
      sign('煞停區',length-.152,1.93,0,3.47,1.004,-Math.PI/2,'#09645f');
    });
    part({skate:'deck'},()=>{
      box(ink,0,.135,0,.787,.045,.243);
      for(const d of [-1,1]){
        box(amber,d*.398,.163,0,.121,.04,.242,0,0,.296*d);
        tube(ink,[.27*d,.077,-.114],[.27*d,.077,.114],.026);
        for(const a of [-1,1])tube(ivory,[.27*d,.067,.082*a],[.27*d,.067,.119*a],.052);
      }
    });
  });
}
