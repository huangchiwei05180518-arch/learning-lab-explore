import {shareCorners} from './compact-facets.js';
import {homeFloor} from './home-floor.js';
import {foodStreet} from './food-street.js';
import {fashion} from './boutiques.js';
import * as T from '../../vendor/three.module.js';
import {buildMall} from '../mall-world.js';
import {makeKaykitFurnitureMeshes} from '../kaykit-table-local.js';
import {atrium,clothing,coffeeStand} from './shops.js';
import {southPassage} from './mall-passage.js';
import {roomAsset} from './interior-plan.js';
import {mall as site} from './sites.js';
import {cinemaFloor,contains} from './mall-plan.js';
import {cinemaStair,stairFloorAt} from '../mall-stairs.js';

// One load unit for all connected shops. A visitor can see across the
// balcony or come in through any of the original doors.
export function* mall(list){
  let first=list.length;
  function pack(){
    for(;first<list.length;first++)shareCorners(list[first]);
  }
  function shop(id,draw){
    const start=list.length;
    draw(list);
    for(const mesh of list.slice(start))mesh.userData.shop=id;
  }
  buildMall(list);
  pack();yield;
  fashion(list);foodStreet(list);homeFloor(list);
  pack();yield;
  shop('shopping-centre',atrium);
  list.push(...makeKaykitFurnitureMeshes(T,'table_medium_long',{x:-9.60,y:.04,z:35.22,scale:.45}));
  pack();yield;
  shop('clothing-shop',clothing);shop('cafe',coffeeStand);
  pack();yield;
  shop('cinema',southPassage);pack();
}

// The shops never pay for the upstairs cinema. Start it on the stairs or a
// step from the foyer, and keep it while a visitor turns round at the edge.
const near=(p,pad)=>{
  const {x,z}=site.locate(p);
  return p.elevation===cinemaStair.level&&cinemaFloor.some(r=>contains(x,z,r,pad));
};
mall.interior={
  name:'影城',load:roomAsset('./cinema.js'),
  contains:p=>near(p,0),
  prepare(p,held){
    if(near(p,held?1.9:.9))return true;
    const {x,z}=site.locate(p);
    return p.elevation>0&&stairFloorAt(x,z)!==null;
  }
};
