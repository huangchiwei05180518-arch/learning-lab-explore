// Explicitly marked diagram only when the walk has no live WebGL renderer.
import {calculateSky} from '../taiwan-sky.js';
import {dip,smooth,WINDOW} from './journey.js';
export function diagram(hud,assets,account){
  const canvas=document.createElement('canvas');
  canvas.setAttribute('aria-label','平面備援 · 高度和地平線示意圖');
  const c=canvas.getContext('2d');
  const {rows,reference}=assets;
  hud.prepend(canvas);
  const resize=()=>{
    canvas.width=hud.clientWidth;canvas.height=hud.clientHeight;
    account(null,true,canvas.width*canvas.height*4+(rows?.length||0)*128,'flight');
  };
  function rect(x,y,w,h,color){
    c.fillStyle=color;c.fillRect(x,y,w,h);
  }
  function render(v){
    const {width:w,height:H}=canvas,{h,t,back,elapsed}=v;
    const night=smooth(10,72,h),high=smooth(.06,44,h);
    const dipAngle=dip(h);
    const body=calculateSky(new Date(reference.epoch+Math.floor(elapsed)*1000),rows||[],{...reference,elevationMeters:1000*h},false);
    const focus=H*.5;
    const mid=t===WINDOW?.5*H:H*(.774-.185*high);
    const span=H*.628;
    const edge=x=>mid+Math.tan(dipAngle)*(Math.hypot(span,x-w/2)-span);
    const gradient=c.createLinearGradient(0,0,0,H);
    gradient.addColorStop(0,'#143d78');gradient.addColorStop(.7,'#7acbe6');
    rect(0,0,w,H,gradient);
    c.globalAlpha=night;rect(0,0,w,H,'#040d1c');
    if(night>0)for(const star of body.skyStars){
      const [n,e,u]=star.vector;
      if(n<=0||u<0)continue;
      const x=w/2+e*span/n,y=mid-u*span/n;
      const r=Math.max(.8,2.1-star.mag*.26);
      rect(x,y,r,r,'#f9fff5');
    }
    c.globalAlpha=1;
    c.beginPath();c.moveTo(0,H);
    for(let i=0;i<=w;i+=2)c.lineTo(i,edge(i));
    c.lineTo(w,H);c.fillStyle=h<1?'#639783':'#135583';c.fill();
    c.strokeStyle='#88e4ef';c.lineWidth=4;c.stroke();
    const scale=Math.min(w/470,H/640);
    c.save();c.translate(w/2,focus);c.scale(scale,scale);
    if(t>42&&t<WINDOW&&!back){
      c.save();c.translate((1-smooth(42,57,t))*300,-2);
      rect(-138,-9,312,18,'#a6c4cc');
      for(const a of [-1,1])for(const b of [-1,1]){
        rect(a*89-53,b*42-34,106,68,'#d09147');
        for(let i=0;i<8;i++)rect(a*89-51+i*13,b*42-31,11,62,'#164c8c');
      }
      rect(-22,-87,44,174,'#fffbea');rect(-27,-11,54,19,'#b1bdc0');
      c.restore();
    }
    if(t<53||back){
      c.translate(-129*smooth(39,53,t),0);
      if(t>=0&&!back&&t<43)rect(-8,22,16,44,'#f7ad42');
      if(t<23&&!back){rect(-18,13,36,79,'#e4e9ee');rect(-19,21,38,13,'#173749');}
      rect(-19,-61,38,79,'#fff8e3');
      rect(-19,-48,38,11,'#193044');
      rect(-19,-2,38,7,'#ea7945');
    }
    c.restore();
    return {angle:dipAngle*180/Math.PI,stars:rows?.length||0,sunlit:body.sunlit,flat:true};
  }
  resize();
  return {canvas,render,resize,home(){},pan(){},dispose(){canvas.remove();canvas.width=canvas.height=0;account(null,false,0,'flight');}};
}
