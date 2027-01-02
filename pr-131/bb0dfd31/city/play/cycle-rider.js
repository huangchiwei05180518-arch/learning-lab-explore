import {figures} from './figure.js';
import {crankX,crankY,arm,axle,radius} from '../architecture/cycle-rack.js';

const navy=0x153052,black=0x172232,skin=0xb96e49,white=0xfff6dd,orange=0xf35526,
  yellow=0xffc93e,blue=0x167682,trim=0x9cebd3;
const {sin,cos,hypot,sqrt}=Math;
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];

// Solve a two-link limb in the plane pointing towards the bend. The
// foot is on its real pedal, the gloved hand follows the steering fork.
function joint(a,b,upper,lower,f){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],d=hypot(x,y,z);
  const h=(upper*upper-lower*lower+d*d)/(2*d);
  const t=(f[0]*x+f[1]*y+f[2]*z)/(d*d);
  const u=f[0]-x*t,v=f[1]-y*t,w=f[2]-z*t;
  const n=sqrt(Math.max(0,upper*upper-h*h))/hypot(u,v,w);
  return [a[0]+x*h/d+u*n,a[1]+y*h/d+v*n,a[2]+z*h/d+w*n];
}
export function leg(side,angle){
  const x=crankX+side*arm*cos(angle),y=crankY-side*arm*sin(angle),z=side*.14;
  const foot=[x,y+.054,z],ankle=[x-.06,y+.099,z];
  const hip=[-.205,1.039,side*.089];
  const knee=joint(hip,ankle,.432,.422,[1,0,side*.073]);
  return {foot,ankle,hip,knee};
}
function limbs(s,side,angle,steer,shift,bob){
  const {foot,ankle,hip,knee}=leg(side,angle),shin=mix(ankle,knee,.353);
  s.tube(navy,hip,mix(hip,knee,.773),.084);
  s.tube(blue,mix(hip,knee,.71),mix(hip,knee,.81),.085);
  s.tube(skin,mix(hip,knee,.8),knee,.056);
  s.oval(skin,...knee,.062,.065,.061);
  s.tube(skin,knee,shin,.049);
  s.tube(white,ankle,shin,.044);
  s.tube(navy,mix(ankle,shin,.68),mix(ankle,shin,.8),.045);
  s.oval(yellow,...foot,.122,.052,.053);
  s.oval(black,foot[0],foot[1]-.027,foot[2],.126,.024,.055);
  const hand=[axle-.132*cos(steer)-side*.262*sin(steer),radius+.667,
    side*.262*cos(steer)-.132*sin(steer)];
  const shoulder=[.052,1.409+bob,side*.179+shift];
  const elbow=joint(shoulder,hand,.298,.292,[-1,-.5,side*.54]);
  s.oval(blue,...shoulder,.09,.087,.084);
  s.tube(blue,shoulder,mix(shoulder,elbow,.62),.077);
  s.tube(trim,mix(shoulder,elbow,.49),mix(shoulder,elbow,.61),.078);
  s.tube(skin,mix(shoulder,elbow,.58),elbow,.047);
  s.oval(skin,...elbow,.049,.052,.052);
  s.tube(skin,elbow,hand,.04);
  s.tube(navy,mix(elbow,hand,.73),hand,.046);
  s.oval(black,...hand,.061,.052,.055);
}
export function cyclist(gpu){
  let spin=0,steer=0,lean=0;
  const rider=figures(gpu,s=>{
    const sway=sin(spin)*.018+lean*.128,bob=cos(2*spin)*.009;
    const egg=s.oval;
    egg(navy,-.198,1.081,0,.155,.132,.186,0,0,-.55);
    egg(blue,-.055,1.266,sway*.65,.134,.281,.192,0,0,-.616);
    egg(blue,.045,1.399+bob,sway,.117,.108,.213,0,0,-.594);
    // Jersey pockets, a contrasting yoke and rear reflector.
    egg(0x0b505d,-.231,1.231,sway*.57,.056,.102,.158,0,0,-.624);
    egg(white,-.268,1.198,sway*.55,.023,.02,.104,0,0,-.63);
    egg(trim,-.053,1.448+bob,sway,.04,.034,.202,0,0,-.613);
    egg(orange,-.034,1.472+bob,sway,.036,.024,.181,0,0,-.613);
    for(const side of [-1,1])limbs(s,side,spin,steer,sway,bob);
    s.tube(skin,[.077,1.435+bob,sway],[.168,1.566+bob,sway],.068);
    egg(skin,.18,1.589+bob,sway,.106,.132,.095,0,0,-.24);
    egg(black,.132,1.617+bob,sway,.112,.106,.11);
    egg(0x15334b,.246,1.622+bob,sway,.067,.042,.114,0,0,-.15);
    egg(white,.164,1.697+bob,sway,.177,.119,.147,0,0,-.224);
    egg(orange,.16,1.702+bob,sway,.185,.126,.046,0,0,-.224);
    for(const side of [-1,1]){
      egg(navy,.153,1.749+bob,sway+side*.086,.118,.037,.019,0,0,-.18);
      egg(skin,.168,1.575+bob,sway+side*.098,.03,.044,.02);
      s.tube(black,[.109,1.641+bob,sway+side*.106],[.216,1.49+bob,sway+side*.062],.009);
    }
  });
  return {...rider,pose(angle,rotation,tilt){
    spin=angle;steer=rotation;lean=tilt;rider.frame();
  }};
}
