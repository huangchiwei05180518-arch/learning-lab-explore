// Changing the programme is independent of the shell, wayfinding and
// court physics. Only this small mount description travels with collision
// data. The actual table, net, paddles and moving ball stay behind the door.
import {roomAsset} from './interior-plan.js';
const table=roomAsset('./table-tennis.js');
export const programme={
  'east-centre':{
    area:'桌球練習區',caption:'看桌球發球',note:'猜猜第一跳在哪邊，再試發一球看兩次落點。',
    action:['serve','試發一球','重設發球'],
    body:[-2.385,2.385,-1.104,.964],view:[0,4.22,0,-.104],reach:[-2,2,.964,4.73],
    viewSize:[5.405,3.083],
    ports:{paddle:[-1.58,1.19,0],first:[-.75,.76,0],second:[.81,.76,0]},
    load:()=>table().then(module=>module.serve)
  }
};
