// Curb furniture, collision and operator sockets share one local survey.
import {busLine as line} from './sites.js';
import {fixture} from './fixtures.js';

const pad=line.apron;
export function onApron(x,z){
  const [u,v]=line.local(x,z);
  if(u<pad[0][0]||u>pad[4][0])return false;
  let inside=false;
  for(let i=0,j=pad.length-1;i<pad.length;j=i++){
    const [a,b]=pad[j],[c,d]=pad[i];
    if((b>v)!==(d>v)&&u<a+(v-b)*(c-a)/(d-b))inside=!inside;
  }
  return inside;
}

export const dutyDesk=fixture('shuttleOffice',[-50.016,.07,42.483,0],[-1.06,1.06,-.769,.395],{
  ports:{'old-dispatch':[0,1.345,.212],'old-radio':[-.668,1.099,.276]},
  views:[[.036,2.12,0,-.131]]
});
const plans=[
  [[-47.417,.072,42.567,0],[-45.495,.073,42.596,0],null],
  [[-17.884,.15,9.554,0],[-16.66,.145,9.585,0],[-15.897,.147,9.558,0]],
  [[-11.187,.088,44.862,Math.PI],[-9.951,.088,44.853,Math.PI],null]
];
export const canopies=[
  [-48.169,2.916,42.732,6.412,2.194,0],
  [-17.291,2.764,9.889,3.428,1.73,0],
  [-10.934,2.764,44.337,2.886,1.767,Math.PI]
];
export const stops=line.stops.map(([id,name,u,v,yaw,car,y],i)=>{
  const [panel,mast,seat]=plans[i];
  const map=fixture(id+'BusPlan',panel,[-.906,.906,-.121,.146],{
    ports:{[id+'-plan']:[0,1.447,.128]},views:[i===2?[.164,1.623,.101,-.087]:i===1?[-.521,2.368,-.217,-.059]:[0,1.919,0,-.093]]
  });
  const pole=fixture(id+'BusCall',mast,[-.227,.227,-.191,.202],{
    ports:{[id+'-call']:[0,1.174,.19]},views:[i===0?[.327,1.587,.201,-.16]:i===2?[-.254,1.463,-.172,-.171]:[0,1.536,0,-.201]]
  });
  const chair=seat?fixture(id+'Bench',seat,[-.478,.478,-.279,.337]):null;
  return {id,name,u,v,y,yaw,car,i,map,pole,chair,parts:[map,pole,chair,i===0?dutyDesk:null].filter(Boolean)};
});

// The two short uprights behind the desk brace the long western span.
export const braces=[-3.024,-1.052].map(dx=>[canopies[0][0]+dx,canopies[0][2]-.78]);
export function shuttleObstacle(x,z){
  const [u,v]=line.local(x,z);
  if(braces.some(([a,b])=>Math.abs(u-a)<.153&&Math.abs(v-b)<.153))return true;
  if(Math.abs(u+18)<.325&&Math.abs(v-13)<.325)return true;
  for(const p of stops){
    if(Math.abs(v-p.v)>2.85||Math.abs(u-p.u)>5.65)continue;
    if(p.parts.some(b=>b.within(u,v,b.footprint,.103)))return true;
  }
  return false;
}

// Only the area occupied by the three stops can take ownership. A passenger
// carries the coach through the intervening districts without rebuilding them.
export const besideBus=({x,z,lift})=>(!lift||lift<5)&&line.zones.some(r=>line.within(x,z,r));
