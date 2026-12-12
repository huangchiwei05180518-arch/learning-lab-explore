export const height=4.6;
export const spawn={x:0,z:27.7,level:0};
export const stair={x1:-2,x2:2,z1:21,z2:26.8};
export const outer={x1:-16,x2:16,z1:-21,z2:21};
export const inner={x1:-10.8,x2:10.8,z1:-15.6,z2:15.6};
export const ground={x1:-36.8,x2:36.8,z1:-23.4,z2:29.4};
export const trackPosts=Object.freeze([-1,1].flatMap(x=>[-1,1].map(z=>({x:x*15.38,z:z*20.04,width:.86}))));
export const postBarriers=trackPosts.map(p=>({x1:p.x-p.width/2,x2:p.x+p.width/2,z1:p.z-p.width/2,z2:p.z+p.width/2}));
export const barriers=[
 {x1:17.64,x2:18.36,z1:-23,z2:19},{x1:17.64,x2:18.36,z1:23,z2:29},
 {x1:18,x2:22,z1:13.65,z2:14.35},{x1:27,x2:36.8,z1:13.65,z2:14.35},
 {x1:22,x2:33,z1:-16,z2:7},
 {x1:-18.34,x2:-17.66,z1:-23,z2:-12},{x1:-18.34,x2:-17.66,z1:-7,z2:9},
 {x1:-18.34,x2:-17.66,z1:14,z2:29},{x1:-36.8,x2:-18,z1:-2.34,z2:-1.66}
];
const is=(x,z,b)=>x>b.x1&&x<b.x2&&z>b.z1&&z<b.z2;
export function step(p,x,z){
 const upper=p.level!==0;
 const slope=x>stair.x1&&x<stair.x2&&z>=stair.z1&&z<stair.z2;
 if(slope&&(p.level===1||(p.level===0&&p.z>=stair.z2-.18)||(p.level===2&&p.z<=stair.z1+.18)))return{x,z,level:1,y:height*(stair.z2-z)/(stair.z2-stair.z1)};
 if(slope)return null;
 if(upper){
  if(p.level===1&&z>=stair.z2&&is(x,z,ground))return{x,z,level:0,y:0};
  if((p.level===2||z<=stair.z1)&&is(x,z,outer)&&!is(x,z,inner))return{x,z,level:2,y:height};
  return null;
 }
 if(is(x,z,ground)&&!barriers.some(b=>is(x,z,b))&&!postBarriers.some(b=>is(x,z,b)))return{x,z,level:0,y:0};
 return null;
}
export function area(p){
 if(p.level===2)return'2F · 環形跑道';
 if(p.level===1)return'樓梯';
 const {x,z}=p;
 if(x>18&&z<14)return'1F · 游泳池';
 if(x>18&&z<25)return'1F · 更衣與淋浴';
 if(x<-18&&z<-2)return'1F · 羽球場';
 if(x<-18&&z>=-2)return'1F · 健身房';
 if(Math.abs(x)<12&&z>-17&&z<16)return'1F · 籃球場';
 if(z>21)return'1F · 大廳';
 return'1F · 共用走廊';
}
// The guided tour uses the same movement and floor constraints as free walking.
export const route=[[-5,27.4,'離開大廳，從樓梯側邊進球場'],[-5,11,'到籃球場，往上看到二樓欄杆'],[-5,27.6,'回大廳，準備上樓'],[0,27.6,'沿樓梯上二樓'],[0,19.5,'開始沿著挑高球場繞行'],[13.4,19.2,'二樓跑道：往樓下可以看球場'],[13.4,-18.6,'沿外圈繼續走'],[-13.4,-18.6,'轉過北端'],[-13.4,19.1,'回到南端'],[0,19.5,'完成一圈，回原樓梯'],[0,27.8,'從同一座樓梯回到一樓'],[15.5,25.4,'循大廳東側往更衣區'],[16.8,21,'從乾區進更衣區'],[23.5,21,'通過更衣區和淋浴通道'],[24.5,11.4,'來到泳池南側，看見池邊'],[24.5,20.7,'循更衣區回程'],[16.8,21,'沿走廊回大廳'],[15.5,25.4,'返回大廳'],[0,27.7,'試走完成：球場、跑道和泳池皆可到達']];
