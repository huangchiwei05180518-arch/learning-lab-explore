const $=id=>document.getElementById(id);
const directions=['北','東北','東','東南','南','西南','西','西北'];

function a(label,href){
  const link=document.createElement('a');
  link.textContent=label;link.href=href;return link;
}
function button(label,action){
  const control=document.createElement('button');
  control.type='button';control.textContent=label;control.addEventListener('click',action);return control;
}
export function countyAtlasInterface({getEngine,saveAddress,legacyPlaces,visitPlace,walkStreet}){
  const controls=$('world-taichung-controls'),panel=$('world-taichung-panel');
  const picker=$('world-town-select'),returnButton=$('world-town-back'),north=$('world-town-compass');
  const placesHost=$('world-town-places'),title=$('world-town-title'),notes=$('world-town-note'),links=$('world-town-links');
  const townsOnMap=$('world-town-labels'),placesOnMap=$('world-town-pins');
  const walk=$('world-visit-enter'),street=$('world-street-enter');
  let atlas,byTown,byPlace,towns=[],pins=[];
  let town='',selected='',opener=null;

  function configure(config){
    atlas=config;
    byTown=new Map(atlas.districts.map(record=>[record.code,record]));
    byPlace=new Map(atlas.places.map(place=>[place.id,place]));
    $('world-town-label').textContent=atlas.districtLabel;
    const boundary=$('world-town-boundary');
    boundary.textContent=atlas.boundaryName;boundary.href=atlas.boundaryUrl;
    placesOnMap.setAttribute('aria-label',atlas.name+'景點');
    picker.replaceChildren(new Option(atlas.allName,''),...atlas.districts.map(record=>new Option(record.name,record.code)));
    towns=atlas.districts.map(record=>{
      const label=document.createElement('span');
      label.hidden=true;label.textContent=record.name;return label;
    });
    townsOnMap.replaceChildren(...towns);
    pins=atlas.places.map(place=>{
      const control=button(place.name,()=>openPlace(place.id));
      control.setAttribute('aria-label',place.name+'・近看 3D 模型');
      control.dataset.place=place.id;
      control.hidden=true;return control;
    });
    placesOnMap.replaceChildren(...pins);
  }

  function openPlace(id){
    opener=document.activeElement;
    displayPlace(id);
    saveAddress(town,selected,'push');
    $('world-town-title').focus({preventScroll:true});
  }
  function displayPlace(id){
    selected=byPlace.has(id)?id:'';
    getEngine()?.focusCounty(selected);
    render();
  }
  function displayTown(code,id=''){
    const next=byTown.has(code)?code:'';
    if(next!==town){
      town=next;
      getEngine()?.townCounty(town);
    }
    displayPlace(id);
  }
  function chooseTown(code){
    displayTown(code);
    saveAddress(town,selected,'push');
  }
  function returnToMap(){
    displayPlace('');
    saveAddress(town,selected,'replace');
    const original=opener?.dataset.place;
    const control=opener?.isConnected&&!opener.hidden?opener:
      [...placesHost.children].find(button=>button.dataset.place===original);
    (control??picker).focus({preventScroll:true});
  }
  picker.addEventListener('change',()=>chooseTown(picker.value));
  returnButton.addEventListener('click',returnToMap);
  north.addEventListener('click',()=>getEngine()?.northCounty());
  walk.addEventListener('click',()=>visitPlace(byPlace.get(selected)));
  street.addEventListener('click',()=>walkStreet(selected));

  function render(){
    picker.value=town;
    returnButton.hidden=!selected;
    for(const control of $('world-camera').querySelectorAll('[data-camera^="turn-"]'))control.hidden=Boolean(atlas)&&!selected;
    const place=byPlace.get(selected);
    walk.hidden=!getEngine()||!atlas.visits?.[selected];
    street.hidden=!getEngine()||atlas.code!=='N'||Boolean(town&&!['10007020','10007060'].includes(town))||Boolean(place&&selected!=='fuxing-granary');
    const rows=town?atlas.places.filter(place=>place.town===town):atlas.places;
    placesHost.hidden=Boolean(place)||!rows.length;
    placesHost.replaceChildren(...(placesHost.hidden?[]:rows.map(item=>{
      const control=button(item.name,()=>openPlace(item.id));
      control.dataset.place=item.id;
      return control;
    })));
    links.replaceChildren();
    if(place){
      const heading=place.kind==='trail'?(place.bearing+180)%360:place.bearing;
      title.textContent=place.district+'・'+place.name;
      notes.textContent=(place.kind==='trail'?'步道延伸':place.kind==='site'?'入口朝向':'模型正面')+' '+directions[Math.round(heading/45)%8]+'（約 '+heading+'°） · '+place.orientation;
      links.append(a('景點來源',place.source),a('朝向圖資',place.orientationSource));
      const original=legacyPlaces.find(legacy=>legacy.id===selected);
      if(original&&atlas.walkAt!==selected)links.append(a('看地標教學',original.external??'./landmark.html?'+new URLSearchParams({place:selected})));
      if(atlas.walkAt===selected)links.append(a(...atlas.walkLink));
    }else{
      title.textContent=town?byTown.get(town).name:atlas.allName;
      notes.textContent=town?(rows.length?rows.length+' 個可近看的景點':'已標示區界與區名，景點規劃中'):atlas.districts.length+' 個'+atlas.districtLabel+' · '+atlas.places.length+' 個 3D 景點';
      links.append(a(...atlas.overviewLink));
      for(const pin of pins)pin.hidden=true;
    }
  }
  function frame({positions,townPositions,north:angle}){
    if(!atlas)return;
    north.firstElementChild.style.transform='rotate('+angle+'rad)';
    const used=[];
    function put(el,p,radius,always=false){
      const overlaps=p&&used.some(q=>Math.abs(q.x-p.x)<radius&&Math.abs(q.y-p.y)<27);
      el.hidden=!p?.visible||(!always&&overlaps);
      if(el.hidden)return;
      el.style.left=p.x+'px';el.style.top=p.y+'px';
      used.push(p);
    }
    for(const [i,pin] of pins.entries()){
      const place=atlas.places[i];
      put(pin,selected===place.id||!selected&&(!town||town===place.town)?positions[i]:null,85,selected===place.id);
    }
    for(const [i,label] of towns.entries()){
      put(label,selected?null:townPositions[i],49,town===atlas.districts[i].code);
    }
  }
  function showControls(show){
    for(const item of [controls,panel,townsOnMap,placesOnMap])item.hidden=!show;
  }
  function enter(config,code,id){
    if(atlas!==config)configure(config);
    town=byTown.has(code)?code:'';opener=null;
    showControls(true);
    getEngine()?.setCountyAtlas(config,town);
    displayPlace(id);
  }
  function leave(){
    if(!atlas)return;
    atlas=null;town='';selected='';opener=null;
    showControls(false);
    for(const control of $('world-camera').querySelectorAll('[data-camera^="turn-"]'))control.hidden=false;
  }
  return {enter,leave,frame,chooseTown,displayTown,showControls,get town(){return town;}};
}
