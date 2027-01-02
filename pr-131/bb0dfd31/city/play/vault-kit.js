import {studio} from '../architecture/studio.js';
import {pads,walkOff,landing,ledge} from './vault-run.js';

const blue=0x23547a,sky=0x37759c,deep=0x102841,red=0xe64a3b,ripe=0xff9d42,
  start=0xffcb37,ice=0xfffae3,green=0x15b594,mint=0x9fffce;

export function mats(){
  const list=[],s=studio(list);
  const {box,tube,soft}=s;
  // The runner's local ground plane is the top of the practice mats.
  // The complete set lifts from the floor while the arches retract.
  soft(deep,12.51,-.066,0,27,.119,2.69,.045);
  for(let i=0;i<18;i++)soft(i%2?blue:sky,-.254+1.5*i,-.042,0,1.494,.083,2.55,.014);
  for(const sign of [-1,1]){
    box(ice,12.51,.001,sign*1.207,26.91,.006,.039);
    for(let i=0;i<50;i++){
      const big=i%2===0;
      box(big?ice:mint,i*.5,.007,sign*(big?1.109:1.146),big?.031:.02,.006,big?.164:.092);
    }
  }
  for(const [i,{at,line,target,vault}] of pads.entries()){
    // Broad warm stripe for takeoff and a signed, two-tone landing target.
    box(start,line,.004,0,2*walkOff,.014,2.25);
    box(green,target,.004,0,2*landing,.014,2.25);
    for(const sign of [-1,1]){
      for(const x of [line-walkOff,line+walkOff,target-landing,target+landing])
        box(ice,x,.013,sign*.78,.033,.009,.68);
      box(mint,target,.015,sign*.843,.794,.011,.072);
      for(let j=0;j<2;j++)
        box(deep,line-.14+j*.239,.016,sign*.135,.087,.011,.39,0,-sign*.73);
      // High contrast bands give a matching sight line in peripheral vision.
      for(const [x,c] of [[line,start],[target,mint]]){
        soft(deep,x,.047,sign*1.262,.41,.15,.177,.06);
        soft(c,x,.098,sign*1.262,.41,.069,.183,.032);
      }
    }
    tube(deep,[target,.013,0],[target,.022,0],.337,.337,24);
    tube(ice,[target,.022,0],[target,.028,0],.29,.29,24);
    tube(green,[target,.028,0],[target,.031,0],.21,.21,24);
    tube(ice,[target,.031,0],[target,.034,0],.069,.069,18);
    // Padded flags on the far side identify the number of the drill.
    soft(blue,at,.009,-1.77,.87,.13,.558,.062);
    tube(deep,[at,.064,-1.77],[at,1.09,-1.77],.032);
    soft(vault?red:deep,at,1.13,-1.77,.819,.402,.071,.086);
    for(let j=0;j<=i;j++)box(ice,at+(j-i/2)*.176,1.13,-1.73,.088,.203,.026,0,0,-.2);
    if(vault){
      const h=ledge.height,w=ledge.width;
      soft(deep,at,.079,0,w+.18,.156,1.84,.046);
      soft(red,at,h*.505,0,w,h*.952,1.72,.09);
      soft(ripe,at,h-.095,0,w+.034,.19,1.762,.075);
      for(const side of [-1,1]){
        const z=side*.861;
        soft(deep,at,.376,z,.296,.096,.039,.043);
        for(const t of [-1,1])box(ice,at+t*.206,.394,z,.031,.401,.018);
        box(deep,at,h+.003,side*.57,.395,.006,.057);
      }
    }
  }
  s.finish();
  return list;
}
