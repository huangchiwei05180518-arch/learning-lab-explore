// Public outdoor shelf exercise. Existing forest story; no new map destination.
export const readingArticle='ecosystem-forest-story-scroll.html#story-start';
export const readingNook=Object.freeze({
  plot:Object.freeze([6.38,9.62,12.53,15.70]),
  A:Object.freeze([6.53,7.13,13.60,15.35]),
  B:Object.freeze([8.89,9.49,13.60,15.35]),
  read:Object.freeze([8.23,8.76,13.98,14.62])
});
const inside=(x,z,[l,r,n,s])=>x>=l&&x<=r&&z>=n&&z<=s;
export const readingBlocked=(x,z)=>inside(x,z,readingNook.A)||inside(x,z,readingNook.B);
export function readingAt(x,z){
  if(inside(x,z,readingNook.read))return 'read';
  if(inside(x,z,[6.35,9.65,12.53,15.70]))return 'shelves';
  if(inside(x,z,[7.59,8.41,10.52,12.53]))return 'approach';
  return '';
}
const notes={
  approach:'開架閱覽角在廣場步道南側。看地牌，沿舊地面往兩架之間走。',
  shelves:'A 是溪流，B 是森林。找 B02：走到 B 架旁，再讀那一本。',
  read:'找到 B02：森林架。讀完關閉，可從同一路回廣場步道。'
};
export const readingNote=stage=>notes[stage]??'';
export const readingFallback='開架閱覽角（圖文，不提供步行）：B02 位於森林架，可直接讀這篇既有文章。';

const marks={
  A:[4,10,17,17,31,17,17],B:[30,17,17,30,17,17,30],
  '0':[14,17,19,21,25,17,14],'2':[14,17,1,6,8,16,31]
};
// Fixed bitmap glyphs use Noto Sans CJK; no font program is embedded.
const glyphs={
  '溪':[12, 53246, 65504, 9420, 1644, 67008, 116504, 126960, 19916, 1932, 20478, 26820, 32766, 57342, 49584, 116540, 105998, 6146],
  '流':[32960, 123072, 28670, 12286, 792, 67356, 118780, 61438, 17414, 1752, 9944, 14040, 30424, 26328, 59096, 117976, 105678, 34830],
  '森':[768, 768, 131070, 131070, 8160, 15224, 62238, 115462, 13106, 12336, 130558, 130558, 30840, 64764, 128446, 112438, 78384, 12336],
  '林':[12336, 12336, 12336, 12336, 130558, 130558, 28784, 30840, 31992, 64764, 62972, 111038, 242614, 78646, 78384, 12336, 12336, 12336],
  '閱':[130558, 101830, 130558, 101830, 130558, 98310, 101574, 105702, 112758, 106438, 104518, 106438, 101766, 101798, 105974, 113150, 98332, 0],
  '覽':[192, 130814, 102784, 131068, 99328, 130302, 102574, 130814, 32760, 24600, 32760, 24600, 32760, 24600, 32760, 7362, 129278, 114812],
  '角':[7168, 8128, 16352, 28864, 65532, 131068, 58252, 25484, 32764, 32764, 25484, 25484, 32764, 32764, 57356, 49164, 246012, 98424],
};
const wood=0x81563e, accentA=0x326168, accentB=0x475b3e, lettering=0xffefc1, backing=0x3a4135;
// Rows run from top to bottom. Wind each strip toward its own reader,
// including the smaller inscription printed on the other side.
const quad=(out,a,b,c,d)=>out.push(...a,...c,...b,...b,...c,...d);
function text(out,value,project,height){
  const cells=[...value].map(ch=>[glyphs[ch]||marks[ch]||[],glyphs[ch]?18:marks[ch]?5:3]);
  const widths=cells.map(([mask,w])=>[mask,w,height/(mask.length||7)]);
  const w=widths.reduce((sum,[,l,u])=>sum+(l+1.8)*u,0);
  let x=-w/2;
  for(const [mask,l,u] of widths){
    mask.forEach((bits,j)=>{
      // One strip per horizontal run keeps the original pixels, including
      // the floor plaque and the ticket, with fewer triangles on the street.
      const ink=i=>bits&(1<<(l-1-i));
      for(let i=0;i<l;){
        if(!ink(i)){i++;continue;}
        const a=x+i*u,b=height/2-j*u;
        do{i++;}while(i<l&&ink(i));
        const end=x+i*u;
        quad(out,project(a,b),project(end,b),project(a,b-u),project(end,b-u));
      }
    });
    x+=(l+1.8)*u;
  }
}
function board(b,surface,[x,y,z],id,value,bg){
  const shape=id==='A'
    ? [[-.54,-.25],[.54,-.25],[.54,.25],[-.54,.25]]
    : [[-.54,-.17],[-.45,-.25],[.45,-.25],[.54,-.17],[.54,.17],[.45,.25],[-.45,.25],[-.54,.17]];
  const background=[],face=(u,v)=>[x-u,y+v,z];
  for(let i=0;i<shape.length;i++)background.push(...face(0,0),...face(...shape[i]),...face(...shape[(i+1)%shape.length]));
  surface(background,bg);
  // The return path runs between the stacks and the library screen.
  // Use its own left-to-right inscription, sized for a much closer eye.
  const words=[];
  // Keep both front captions on the aisle side of their supports so the
  // reader can compare the two shelves from the end of the shared path.
  const side=id==='A'?1:-1;
  text(words,value,(u,v)=>[x+side*.22-u,y+v,z-.004],.145);
  for(let i=0;i<3;i++)b.box(i===1?lettering:0xe0a35b,x-side*(.219+i*.071),
    y-.016,z-.006,.051,.215+.056*(i%2),.008);
  text(words,value,(u,v)=>[x+u,y+v,z+.004],.108);
  surface(words,lettering,true);
}
export function buildCampusReading(b,surface){
  // This is the existing outdoor A/B nook across the path, not part of
  // the indoor reading desks. Keep both aisle entrances level and open.
  const [west,east,near,far]=readingNook.plot;
  const width=east-west,depth=far-near;
  b.box(0x406462,(west+east)/2,.011,(near+far)/2,width,.01,depth);
  for(let i=0;i<11;i++)b.box(i%3?0xca966a:0xc08c60,(west+east)/2,.018,
    near+.067+(i+.5)*(depth-.134)/11,width-.134,.008,(depth-.134)/11-.012);
  for(const [id,[l,r,n,s],sign,accent] of [
    ['A',readingNook.A,[6.95,1.72,15.43],accentA],
    ['B',readingNook.B,[9.05,1.72,15.43],accentB]
  ]){
    const x=(l+r)/2,z=(n+s)/2,d=s-n,w=r-l;
    for(const y of [.25,.64,1.04])b.box(wood,x,y,z,w,.067,d);
    for(const dz of [-1,1])b.box(wood,x,.59,z+dz*(d-.058)/2,w,1.13,.058);
    b.box(wood,x+(id==='A'?-.24:.24),.592,z,.06,1.12,d);
    b.box(wood,sign[0],1.265,s-.07,.08,.407,.08);
    b.box(wood,sign[0],1.466,sign[2]-.064,.08,.016,.17);
    board(b,surface,sign,id,id==='A'?'A 溪流':'B 森林',accent);
    for(const [shelf,y] of [.305,.695].entries()){
      for(let j=0;j<8;j++){
        const hh=.16+(j%3)*.042,w=.26,z=n+.15+j*.193;
        b.box([accent,0xc48951,0x73885d,0xbca977][(j+shelf)%4],x,y+hh*.5,z,w,hh,.12);
      }
    }
  }
  // Small floor plaque sits just inside the shared entrance, never over the
  // older blue / orange path graphics. Both adjoining ground heights are kept.
  const plaque=[],centre=[8,13.18];
  b.box(backing,centre[0],.034,centre[1],1.42,.012,.38);
  text(plaque,'閱覽角 B02',(u,v)=>[centre[0]-u,.045,centre[1]+v],.172);
  surface(plaque,lettering,true,centre);
  // B02's actual location is labeled on the aisle-facing shelf, not on A.
  const ticket=[],label=(u,v)=>[8.881,1.068+v,14.32+u];
  b.box(accentB,8.884,1.068,14.32,.012,.22,.53);
  text(ticket,'B02',(u,v)=>[label(u,v)[0]-.005,label(u,v)[1],label(u,v)[2]],.126);
  surface(ticket,lettering,true);
}
