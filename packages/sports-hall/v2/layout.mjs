// Option A: one compact ground floor, 3,082 m² in the city at 1.0517 m to
// one unit. The front door stays at z 29.4. Zone edges below are derived
// from court and pool sizes; checks/island/gym-plan-a.md lists the sources.
export const hall={x1:-26.57,x2:34,z1:-16.6,z2:29.4};
export const spawn={x:0,z:27.7,level:0};
export const ground={x1:hall.x1+.2,x2:hall.x2-.2,z1:hall.z1+.2,z2:hall.z2};
// Half sizes from the court centre: 28 x 15 m, ring centre 1.575 m inside
// the end line, free-throw line at 5.8 m and a 6.75 m three-point arc.
export const court={side:7.13,end:13.31,ring:11.81,rim:.214,ringY:2.9,key:2.33,foul:7.795,
  circle:1.711,arc:6.418,corner:6.275};
// One 13.4 x 6.1 m court with its net across the middle.
export const shuttleCourt={x:-21.6,z:-8.06,side:2.9,end:6.37,single:2.463,short:1.883,long:5.648,post:1.474,middle:1.449};
// The far face of each partition also bounds the two side wings.
export const wings={west:-16.5,east:18,divider:.5};
export const barriers=[
 {x1:17.64,x2:18.36,z1:-16.4,z2:19},{x1:17.64,x2:18.36,z1:23,z2:29},
 {x1:18,x2:22,z1:13.65,z2:14.35},{x1:27,x2:33.8,z1:13.65,z2:14.35},
 // Pool coping. The clear length between the two touch walls is 25 m.
 {x1:20.5,x2:31.5,z1:-14.55,z2:9.53},
 {x1:-16.84,x2:-16.16,z1:-16.4,z2:-12},{x1:-16.84,x2:-16.16,z1:-7,z2:9},
 {x1:-16.84,x2:-16.16,z1:14,z2:29},{x1:-26.37,x2:-16.5,z1:.16,z2:.84}
];
export const tank=barriers[4];
const is=(x,z,b)=>x>b.x1&&x<b.x2&&z>b.z1&&z<b.z2;
export function step(p,x,z){
 // Only the spectator seating rises above this floor; it has its own steps.
 if(p.level!==0||!is(x,z,ground)||barriers.some(b=>is(x,z,b)))return null;
 return {x,z,level:0,y:0};
}
export function area({x,z}){
 if(x>wings.east&&z<14)return'1F · 游泳池';
 if(x>wings.east)return'1F · 更衣與淋浴';
 if(x<wings.west)return z<wings.divider?'1F · 羽球場':'1F · 健身房';
 if(Math.abs(x)<10.5&&z>-16&&z<15.6)return'1F · 籃球場';
 if(z>17.4)return'1F · 大廳';
 return'1F · 共用走廊';
}
// The guided tour uses the same movement and floor constraints as free walking.
export const route=[[0,27.7,'從正門進大廳'],[0,19.6,'通過刷卡閘門'],[-5,11,'到籃球場'],[0,19.6,'回到閘門內側'],[16.44,19.6,'往更衣區'],[24.5,11.4,'來到泳池南側，看見池邊'],[16.44,19.6,'循更衣區回程'],[0,27.7,'通過閘門回大廳']];
