import * as T from '../../vendor/three.module.js';
import {marketHall,basketStand,delivery,rack,greensLot,fruitLot,trolley} from './market-hall.js';
import {mall,marketSite} from './sites.js';
import {studio} from './studio.js';
import {attendant} from './people.js';
import {hangingLight} from './finishes.js';
import {rainCourt} from '../rain-court.js?v=city-rain-court-1';
import {contains} from './mall-plan.js';

const half=Math.PI/2;
const wood=0xad7045,cane=0xe9b978,teak=0x684836,steel=0x294341,paper=0xffebbf;
const green=0x346749,orange=0xeb8434;

function crate(s,x,z,w,d){
  const {box}=s;
  for(const a of [-1,1]){
    for(const b of [-1,1])box(teak,x+a*w/2,.916,z+b*d/2,.029,.211,.029);
    for(let i=0;i<2;i++){
      box(cane,x,.891+i*.079,z+a*d/2,w,.06,.021);
      box(wood,x+a*w/2,.891+i*.079,z,.022,.06,d);
    }
  }
}
function leaves(s,x,y,z,mag=1){
  s.group(x,y,z,.116,()=>{
    for(let i=-1;i<=1;i++){
      s.tube(0xb5cb80,[0,0,0],[.032*i,.072,.014*i],.019,.023);
      s.oval(i===0?0x588b41:0x3c7d57,i*.038,.124,.019*i,.05,.089,.031,.132*i,0,-i*.392);
    }
  },mag);
}
function fruit(s,x,y,z){
  s.oval(0xf1962f,x,y,z,.074,.068,.074);
  s.oval(0x549441,x+.014,y+.073,z,.037,.014,.025,0,0,.5);
}
function greens(s){
  const {box,soft,tube,part,sign}=s;
  crate(s,-.437,-.011,.563,.426);
  for(let i=-1;i<=1;i++)for(const z of [-.117,.081])leaves(s,-.437+i*.162,.877,z);
  for(const active of [true,false])part({channel:'bag',active},()=>{
    const x=.099,h=active?.388:.053;
    soft(0xb37542,x,.853+h/2,.02,.312,h,.258,.026);
    if(active){
      for(const z of [-.087,.109]){
        for(const a of [-1,1])tube(cane,[x+a*.079,1.205,z],[x+a*.079,1.371,z],.012);
        tube(cane,[x-.079,1.371,z],[x+.079,1.371,z],.013);
      }
      leaves(s,x,1.189,0,1.28);
    }else leaves(s,x,.924,.018,1.21);
    sign(active?'已裝袋':'青菜',.092,.631,.266,.536,.212,0,'#2c654e');
  });
  box(green,-.422,.632,.242,.61,.157,.022);
  sign('挑菜',-.423,.641,.258,.578,.153,0,'#276249');
}
function scale(s){
  const {soft,box,tube,sign,part}=s;
  crate(s,-.44,.001,.533,.395);
  for(const x of [-.601,-.439,-.28])for(const z of [-.087,.08])fruit(s,x,.98,z);
  for(const x of [-.526,-.36])fruit(s,x,1.087,0);
  soft(0x326558,.085,.937,.01,.413,.153,.374,.034);
  tube(0xa6bbb6,[.076,1.017,.005],[.076,1.11,.005],.162,.223,12);
  box(steel,.084,1.201,-.206,.043,.531,.049);
  soft(steel,.084,1.453,-.182,.501,.236,.117,.031);
  sign('秤重',.087,.647,.263,.43,.16,0,'#84431f');
  sign('橘子',-.438,.627,.263,.503,.183,0,'#84431f');
  for(const active of [false,true])part({channel:'weigh',active},()=>{
    sign(active?'180 g':'0 g',.084,1.449,-.119,.447,.177,0,'#223e39','#adf9cb');
    if(active)fruit(s,.065,1.175,.015);else fruit(s,-.441,1.189,.006);
  });
}
function stall(s,i){
  const {box,tube,group,soft,sign}=s;
  const lot=i?fruitLot:greensLot;
  const paint=i?orange:green;
  // Keep the stalls to either side of the original fork and hexagon.
  // A person can stand between the old sign and the new hanging valances.
  group(...lot.mount(),()=>{
    for(const a of [-1,1]){
      tube(teak,[a*.981,.02,-.204],[a*.981,2.413,-.204],.043);
      tube(teak,[a*.981,1.816,-.204],[a*.981,2.187,.501],.031);
      tube(steel,[a*.984,2.445,-.309],[a*.984,2.195,.573],.031);
    }
    for(let k=0;k<9;k++){
      const c=k%2?paper:paint,x=(k-4)*.242;
      box(c,x,2.332,.116,.242,.046,.992,.241);
      soft(c,x,2.119,.598,.242,.206,.042,.097);
    }
    tube(teak,[-1.099,2.19,.556],[1.099,2.19,.556],.032);
    hangingLight(s,-.288,2.4,-.119,.182);
    const bg=i?'#90431e':'#19583d';
    sign(i?'水果攤':'青菜攤',0,2.116,.628,1.021,.254,0,bg);
    for(let j=0;j<10;j++)box(j%2?wood:teak,-.677+j*.102,.406,.157,.096,.806,.079);
    box(teak,-.202,.527,-.082,1.086,.561,.203);
    box(cane,-.205,.815,.004,1.147,.079,.494);
    for(let j=0;j<3;j++)box(wood,-.207,.098+j*.192,.211,1.065,.055,.052);
    attendant(s,.664,.008,-.048,-.583,{coat:i?0xa64b31:0x446644,
      trim:paper,bun:!i,skin:i?0xd79465:0xe6ad86,hands:[[-.32,.926,.152],[.084,1.097,.164]]});
    if(i)scale(s);else greens(s);
  });
}
function court(s){
  const {box,tube,sign,part}=s;
  const {section:p,inlet:[x,z]}=rainCourt;
  // The original dry section and depression remain in the terrain. The
  // optional outline marks just the existing inlet, without simulating rain.
  sign('植栽槽剖面',p.x,1.525,p.z,.632,.154,p.yaw,'#245e55');
  for(let i=0;i<5;i++){
    const u=11.859+i*.526;
    box(wood,u,.596,30.307,.428,1.075,.045);
    for(let j=0;j<4;j++)box(cane,u,.187+j*.256,30.341,.379,.025,.028);
  }
  sign('市場後小院',12.705,1.281,30.328,1.327,.256,0,'#366953');
  for(const a of [-1,1]){
    tube(steel,[12.263+a*.395,1.108,30.306],[12.263+a*.395,1.393,30.306],.018);
  }
  part({channel:'inlet',active:true},()=>{
    for(const d of [-.119,.119])tube(0xffaf33,[x-.145,.023,z+d],[x+.122,.023,z+d],.013);
    for(const d of [-1,1])tube(0x28aeba,[x-.094,.042,z+d*.046],[x+.012,.038,z],.012);
    box(0x20bcc8,x-.114,.039,z,.218,.019,.026);
    // Bring the entire insert in front of the section post, even from
    // the off-centre approach. Use the same normal as the plaque above.
    sign('進水口',p.x+.069*Math.sin(p.yaw),1.007,p.z+.069*Math.cos(p.yaw),.419,.132,p.yaw,'#115559');
  });
}
export function* build(list){
  const hall=studio(list);
  marketHall(hall);hall.finish();
  yield;
  for(let i=0;i<2;i++){
    const s=studio(list);
    stall(s,i);s.finish();
    yield;
  }
  const s=studio(list);
  court(s);basketStand(s);delivery(s,fruit);s.finish();
  const job=new T.Group();
  job.name='market-duty';job.userData.architecture='anchors';
  for(const [name,x,y,z] of marketDuty){
    const node=new T.Group();node.name=name;node.position.set(x,y,z);job.add(node);
  }
  list.push(job);
}

// Future work orders can target the same job stations as the hand controls.
export const marketDuty=[
  ...rack.ports,...trolley.ports,...greensLot.ports,...fruitLot.ports,
  ['pickup',12.87,.14,37.142],['delivery',13.218,.096,40.107]
];
export function fixtureAt(place){
  const {x,z,elevation,yaw=0}=marketSite.locate(place);
  if(elevation!==0)return null;
  if(rack.reach('basket',x,z))return ['basket','取出購物籃','歸還購物籃'];
  if(trolley.reach('stock',x,z))return ['stock','點收水果籃','重新點收'];
  // Both stalls are reachable from the medallion. Looking left or right
  // changes the prompt in place. Facing down the aisle favours the nearer one.
  const bag=greensLot.reach('bag',x,z),weigh=fruitLot.reach('weigh',x,z);
  const left=Math.sin(yaw);
  if(weigh&&(!bag||(Math.abs(left)>.29?left<0:x>marketSite.origin[0]))){
    return ['weigh','秤一顆橘子','放回果籃'];
  }
  if(bag)return ['bag','把青菜裝袋','攤回台面'];
  if(contains(x,z,[12.46,13.25,30.4,31.55]))return ['inlet','找進水口','收起標示'];
  return null;
}
const visit=marketSite.route({
  id:'market',
  near:({x,z})=>contains(x,z,marketSite.approach),
  via:[[8.926,38.39],[11.881,38.382],[12.81,37.407],[12.84,35.119],[12.847,33.072],[12.825,31.799]],
  stops:[
    ['到入口取籃',...rack.views[0]],
    ['走到兩攤之間',12.854,35.587,0,-.392],
    ['看青菜攤',...greensLot.views[0]],
    ['到水果攤秤重',...fruitLot.views[0]],
    ['看收貨推車',...trolley.views[0]],
    // Frame both the low inlet arrow and the high return sign.
    ['進市場後小院',12.506,30.823,-half+.043,-.648],
    ['找回程箭頭',12.844,33.58,Math.PI,-.174]
  ]
});
visit.stops.push(['走回服飾店',...mall.pose([8.895,40.623,.159,.092])]);
export const walks=[visit];
