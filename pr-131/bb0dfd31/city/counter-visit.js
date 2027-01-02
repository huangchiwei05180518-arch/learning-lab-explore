// An optional transaction across the existing shopping and cinema tours.
// Carry a paper slip between fixed desks. No item, booking or money persists.
import {mall} from './architecture/sites.js';
import {inEastHouse,inGallery,inTheatre,films,screens} from './architecture/mall-plan.js';
import {bookDesk,till,stock,shelfAt,inSight} from './architecture/fixtures.js';
import {walks} from './architecture/visits.js';

export function createCounterVisit(){
  const desk=id=>walks.find(w=>w.id===id);
  const shop=desk('shopping-centre'),film=desk('cinema');
  const [first,second]=screens;
  const goals=[
    ['到書店結帳',...mall.pose(bookDesk.views[0])],
    ['到二樓選片',...mall.pose(till.views[0]),2.55],
    ['到 1 廳入座',...mall.pose([...first.aisle,-.474,-.029]),2.55],
    ['到 2 廳入座',...mall.pose([...second.aisle,-.546,.008]),2.55],
    ['走出購物中心',...mall.pose(mall.entrances['shopping-centre'])],
    ['下樓回共用走廊',...mall.pose(mall.entrances.cinema)]
  ];
  let step=-1,exit=4,paper={},bag=[];
  const total=()=>bag.reduce((sum,i)=>sum+stock[i].price,0);
  const ground=mall.local(...goals[4].slice(1,3));
  const route={id:'box-office',rememberSource:true,stops:goals,freeStep:()=>step,via:[...shop.via,...film.via,...desk('clothing-shop').via,
    mall.world(-12,39.983),mall.world(-2,39.983),mall.world(-2,31.35)]};
  const close=(q,spot,max=.28)=>Math.hypot(q.x-spot[0],q.z-spot[1])<max;
  const allowed=p=>!p.room&&p.mode==='walk'&&!p.flying&&mall.within(p.x,p.z,mall.approach);
  const shot=p=>{
    if(!allowed(p))return;
    const q=mall.locate(p),{x,z,elevation:h}=q;
    if(h===0){
      if(bookDesk.reach('book',x,z))return 'book';
      if(close(q,ground,1.79)||close(q,mall.views.atrium,.86))return 'store';
      if(close(q,mall.entrances.cinema,.86)||close(q,[-2,38.063],.82))return 'entry';
    }
    if(h===2.55){
      if(till.reach('ticket',x,z))return 'ticket';
      if(inTheatre(x,z,h))return 'first';
      if(inEastHouse(x,z,h))return 'east';
      if(inGallery(x,z,h))return 'window';
    }
  };
  // The book counter is within reach of two shelves. Facing, floor and
  // the open aisle all have to agree; no picking from the street or above.
  function shelf(p){
    if(p.elevation!==0||!allowed(p)||step>0||paper.scanned||paper.paid)return;
    return shelfAt(mall.locate(p));
  }
  function aisle(i){
    const {section,view}=stock[i];
    return {id:'browse',via:route.via,stops:[['到'+section,...mall.pose(view)]]};
  }
  function browse(p){
    const i=prompt(p)?.rack;
    return i==null?null:aisle(i);
  }
  function leave(){step=-1;paper={};bag=[];}
  function itinerary(p){
    if(step<0)return;
    if(!allowed(p)){leave();return;}
    if(step>=4&&p.elevation===0&&close(mall.locate(p),step===4?ground:mall.entrances.cinema)){
      leave();return;
    }
    return route;
  }
  const atDesk=p=>shot(p)==='book'&&!shelf(p);
  // The till answers an empty bag too, but only to send it to the racks.
  const empty=p=>step<0&&atDesk(p)&&inSight(mall.locate(p),bookDesk.position);
  // A paid or finished round may go on to the box office. Unpaid goods may not.
  const queueing=p=>shot(p)==='ticket'&&(step<0||step>=4||step===0&&!!paper.paid);
  const inHouse=key=>key==='first'||key==='east'||key==='window';
  function ready(p){
    if(step===0)return atDesk(p)&&(paper.scanned||inSight(mall.locate(p),bookDesk.position));
    if(step===1)return shot(p)==='ticket';
    if(step===2||step===3){
      const q=mall.locate(p);
      return q.elevation===2.55&&close(q,screens[step-2].aisle,.245);
    }
    return false;
  }
  function fixture(p){
    const item=shelf(p);
    if(item)return ['studyShelf',(bag.includes(stock.indexOf(item))?'放回':'選')+item.name];
    if(empty(p))return ['studySale','結帳'];
    if(queueing(p))return ['startSale','選片劃位'];
    if(ready(p))return ['studySale',step===0?'結帳找零':step===1?'選片劃位':paper.seen?'回想電影':'入座看片'];
  }
  function prompt(p){
    if(!allowed(p))return;
    const item=shelf(p);
    const held=bag.length?'提袋 '+bag.length+' 件 · '+total()+' 元':'';
    if(item){
      const rack=(stock.indexOf(item)+1)%stock.length;
      return {label:'去'+stock[rack].section,note:held?held+'。':item.name+'售價 '+item.price+' 元。',rack};
    }
    const key=shot(p);
    if(queueing(p))return {note:'先選片，再選廳和座位，印好票才進場。'};
    if(step<0){
      if(key==='store')return {label:'逛貨架',note:'書店和服飾店都能選貨。',rack:0};
      if(!p.elevation&&close(mall.locate(p),mall.entrances['clothing-shop'],1.66))
        return {note:'選好後到書店櫃台結帳。'};
      if(key==='book')return {label:'逛貨架',note:'提袋是空的，先到貨架選商品，再回櫃台結帳。',rack:0};
      if(key==='entry')return {note:'先上二樓售票台選片、選座，再帶票進場。'};
      if(inHouse(key))return {label:'去售票台',note:'還沒有票，先到售票台選片、選座。'};
    }else if(step<4){
      if(step===0&&!paper.paid&&(key==='ticket'||inHouse(key)))
        return {note:'提袋還沒結帳，先回一樓書店櫃台。'};
      if(step===0&&!paper.scanned)return {note:held+(ready(p)?'，掃描結帳。':'，可繼續選貨。')};
      if(step===0)return {note:paper.paid?'收據已印好。':'接著核對找零。'};
      if(step===1)return {note:paper.code?'票已印好，帶著票進場。':ready(p)?'在這裡選片、選座。':
        inHouse(key)?'還沒有票，先到售票台選片、選座。':'售票台在二樓。'};
      return {note:(paper.index+1)+' 廳 · '+paper.code+'　'+films[paper.film]};
    }
  }
  function begin(p,equipment){
    // Goods start at a rack and a ticket starts at the box office. Without
    // one, the button in a picture house only leads back to that counter.
    if(!queueing(p)&&!(step<0&&inHouse(shot(p))))return;
    exit=paper.paid?4:5;
    step=1;paper={};bag=[];
    equipment.clearSwitches('book','ticket');
    return true;
  }
  function deskAt(p,equipment,follow,paint){
    const item=shelf(p);
    if(!allowed(p)||(!item&&!ready(p)&&!empty(p)))return;
    const job=paper;
    const current=step;
    const valid=()=>job===paper&&current===step;
    return {
      job,screens,films,stock,bag,total,item,page:item?'shelf':step<0?'empty':step===0?'checkout':step===1?'choose':'seat',
      toggle(){
        if(!valid()||!item||job.scanned)return;
        const i=stock.indexOf(item);
        if(bag.includes(i))bag.splice(bag.indexOf(i),1);
        else bag.push(i);
        equipment.clearSwitches('book');
        step=bag.length?0:-1;
        exit=4;paint();
      },
      scan(){
        if(!valid()||item||step!==0||job.scanned||!bag.length)return;
        equipment.setSwitch('book',true);
        job.scanned=true;paint();
      },
      issue(index,row,seat){
        if(!valid()||step!==1)return;
        const choice=job.film??index;
        if(!screens[index]||!films[choice])return;
        const [,,,,n,m]=screens[index].seat;
        if(row<0||seat<0||row>=m||seat>=n||!Number.isInteger(row)||!Number.isInteger(seat)||(!row&&seat===1))return;
        Object.assign(job,{index,film:choice,row,seat,seen:false,code:'ABC'[row]+(seat+1)});
        equipment.setSwitch('ticket',true);
        if(!index)equipment.setSwitch('projector',true);
        paint();
      },
      next(action){
        if(!valid())return;
        if(action==='browse'&&step<1&&!job.paid){
          equipment.clearSwitches('book');job.scanned=false;
          return follow(aisle(bag.length?(bag.at(-1)+1)%stock.length:0));
        }
        if(action==='counter'&&bag.length&&!job.paid)step=0;
        else if(action==='cinema'&&job.paid){
          equipment.clearSwitches('ticket','book');step=1;
        }else if(action==='show'&&job.code)step=job.index+2;
        else if(action==='out'){
          equipment.clearSwitches('book','ticket');step=exit;
        }else return;
        follow();
      },
      cancel(){
        if(!valid()||step>1)return;
        equipment.clearSwitches('book','ticket');
        leave();
      }
    };
  }
  return {fixture,prompt,begin,ready,itinerary,deskAt,leave,shelf,browse,
    get swapped(){return !!paper.code&&paper.film!==paper.index;}
  };
}
