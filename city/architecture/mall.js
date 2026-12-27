import {homeFloor} from './home-floor.js';
import {foodStreet} from './food-street.js';
import {fashion} from './boutiques.js';
import * as T from '../../vendor/three.module.js';
import {buildMall} from '../mall-world.js';
import {makeKaykitFurnitureMeshes} from '../kaykit-table-local.js';
import {atrium,clothing,coffeeStand} from './shops.js';
import {lobby,filmHall} from './cinema.js';

// One load unit for all connected rooms. A visitor can see across the
// balcony or come in through any of the original doors.
export function* mall(list){
  function shop(id,draw){
    const start=list.length;
    draw(list);
    for(const mesh of list.slice(start))mesh.userData.shop=id;
  }
  buildMall(list);
  yield;
  fashion(list);foodStreet(list);homeFloor(list);
  yield;
  shop('shopping-centre',atrium);
  list.push(...makeKaykitFurnitureMeshes(T,'table_medium_long',{x:-9.60,y:.04,z:35.22,scale:.45}));
  yield;
  shop('clothing-shop',clothing);shop('cafe',coffeeStand);
  yield;
  shop('cinema',lobby);shop('cinema',filmHall);
}
