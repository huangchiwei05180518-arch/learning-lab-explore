// Changing the programme is independent of the shell, wayfinding and
// court physics. Only this small mount description travels with collision
// data. The actual table, net, paddles and moving ball stay behind the door.
import {roomAsset} from './interior-plan.js';
const table=roomAsset('./table-tennis.js');
const piste=roomAsset('./fencing.js');
export const stance=1.18;
export const programme={
  'east-inner':{
    area:'擊劍練習區',caption:'看擊劍步法',note:'先看前腳在哪裡。試試弓步，劍尖能多靠近多少？',
    action:['fence','看弓步','回預備姿勢'],
    body:[-2.36,2.36,-1.074,.955],view:[0,4.22,0,-.104],reach:[-2,2,.955,4.73],
    viewSize:[5.405,3.083],
    ports:{line:[0,.035,0],blue:[-stance,.035,0],orange:[stance,.035,0]},
    load:()=>piste().then(module=>module.fence)
  },
  'east-centre':{
    area:'桌球練習區',caption:'看桌球發球',note:'猜猜第一跳在哪邊，再試發一球看兩次落點。',
    action:['serve','試發一球','重設發球'],
    body:[-2.385,2.385,-1.104,.964],view:[0,4.22,0,-.104],reach:[-2,2,.964,4.73],
    viewSize:[5.405,3.083],
    ports:{paddle:[-1.58,1.19,0],first:[-.75,.76,0],second:[.81,.76,0]},
    load:()=>table().then(module=>module.serve)
  }
};
