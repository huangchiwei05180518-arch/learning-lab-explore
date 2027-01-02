// The active on-screen controls are the keyboard map. A shelf can
// offer a different destination, but only the guide starts that walk.
import {controlLabel} from './architecture/guide-notes.js';

export function walkKey(event){
  if(event.defaultPrevented||event.isComposing||event.ctrlKey||event.altKey||event.metaKey||
    event.target.closest?.('input,select,textarea,[contenteditable]:not([contenteditable=false])'))return '';
  return event.code==='KeyE'?'E':event.code==='KeyF'?'F':/^[ef]$/i.test(event.key)?event.key.toUpperCase():'';
}

function showKey(button,key){
  const previous=button.getAttribute('aria-keyshortcuts');
  if(key){
    if(previous!==key)button.setAttribute('aria-keyshortcuts',key);
    controlLabel(button,button.textContent,'互動',key);
  }else if(previous){
    button.removeAttribute('aria-keyshortcuts');
    button.removeAttribute('aria-label');
  }
}

export function walkControls(viewer){
  const use=viewer.querySelector('#building-use'),near=viewer.querySelector('#near-action');
  const rail=viewer.querySelector('#rail-action'),change=viewer.querySelector('#rail-direction');
  const guide=viewer.querySelector('#building-visit'),place=viewer.querySelector('#city-place-action');
  const actions=[use,near,rail,change,place];
  let primary;
  function sync(scene){
    // Hold-to-throw and door interactions own the foreground. Otherwise
    // offer the nearest instrument before a more distant entrance.
    primary=(scene.sportsAction||scene.door)&&!near.hidden?near:
      !use.hidden?use:!near.hidden?near:!rail.hidden?rail:
      scene.connection&&!change.hidden?change:
      guide.hidden&&!place.hidden&&!scene.guiding&&!scene.arriving?place:null;
    for(const button of actions)showKey(button,button===primary?'E':'');
  }
  function target(key){
    const button=key==='E'?primary:key==='F'?guide:null;
    if(!button||button.hidden||button.disabled||button.closest('[hidden],[inert]')||
       !button.getClientRects().length)return null;
    return button;
  }
  return {sync,target};
}
