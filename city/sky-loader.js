// The orrery, the Moon and radio do not need the telescope's star
// patterns, observer controls or catalogue. Share the lazy instrument
// for the whole visit, even when the guide returns from a lesson.
import {element} from './reading.js?v=estuary-pilot';
import {skyReference,rememberSky} from './sky-frame.js';

// A failed dynamic import can be cached for the life of this document.
// Give only failed entries another URL. A successful retry stays reusable.
const retries=new Map();
export async function instrument(url){
  const attempt=retries.get(url)||0;
  try{return await import(attempt?url+'&retry='+attempt:url);}
  catch(error){retries.set(url,attempt+1);throw error;}
}

export function createIslandSky(options){
  const placeholder=element('div',null,{class:'city-sky-control',role:'status'});
  let scope,serial=0,meridian,epoch;
  async function activate(){
    if(scope){scope.activate();return;}
    const id=++serial;
    placeholder.textContent='正在準備望遠鏡…';
    try{
      const mod=await instrument('./sky-ground.min.js?v=island-planets-1');
      if(id!==serial)return;
      scope=mod.createIslandSky(options);
      placeholder.replaceWith(scope.main);
      if(epoch!==undefined)scope.setTime(epoch);
      scope.activate();scope.focusMeridian(meridian);
    }catch{
      if(id!==serial)return;
      placeholder.replaceChildren(element('p','望遠鏡未載入。可在這裡讀月相知識卡或切到其他視角。'),
        options.makeButton('重試望遠鏡',activate));
    }
  }
  return {
    activate,
    get main(){return scope?.main??placeholder;},
    get phaseAngle(){return scope?.phaseAngle;},
    deactivate(){serial++;meridian=undefined;scope?.deactivate();},
    setTime(value){
      if(scope)scope.setTime(value);
      else{epoch=value;rememberSky(new Date(value),skyReference());}
    },
    focusMeridian(az){meridian=az;scope?.focusMeridian(az);},
    draw(...args){scope?.draw(...args);},
    pan(...args){scope?.pan(...args);},
    key(event){scope?.key(event);},
    pause(){scope?.pause();}
  };
}
