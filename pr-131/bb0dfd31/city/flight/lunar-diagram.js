import {MEAN_KM,NEAR} from './lunar-course.js';

// Fallback retains the same course, delay, ephemeris and occultation.
export function diagram(canvas,v){
  const ctx=canvas.getContext('2d');
  const {width:w,height:h}=canvas;
  const r=Math.min(w*.083,h*.122),m=.86*r,y=h*.515,x=w*.21,mx=w*.76;
  const theta=Math.atan2(v.normal.dot(v.side),-v.normal.dot(v.m));
  const shipX=v.t<NEAR?x+r+(mx-x-r-1.42*m)*v.odometer/MEAN_KM:mx-1.42*m*Math.cos(theta);
  const shipY=v.t<NEAR?y:y-1.42*m*Math.sin(theta);
  function disk(x,y,r,tone){
    ctx.fillStyle=tone;
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  }
  ctx.fillStyle='#061729';ctx.fillRect(0,0,w,h);
  ctx.textAlign='center';ctx.font='bold 14px system-ui';ctx.fillStyle='#cdeafe';
  ctx.fillText('地球',x,y+1.88*r);
  ctx.fillText('月球',mx,y+1.88*r);
  ctx.strokeStyle='#688d9d';ctx.lineWidth=1;
  ctx.beginPath();ctx.arc(mx,y,1.42*m,0,Math.PI*2);ctx.stroke();
  ctx.strokeStyle=v.blackout?'#f59a57':'#89f8de';ctx.lineWidth=2;
  ctx.setLineDash([6,3]);
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(shipX,shipY);ctx.stroke();ctx.setLineDash([]);
  disk(x,y,r,'#51b6dc');
  disk(mx,y,m,'#b5b2ac');
  disk(mx-m*.33,y-m*.25,m*.24,'#918f8d');disk(mx+m*.42,y+m*.41,m*.19,'#918f8d');
  disk(shipX,shipY,7,'#542811');disk(shipX,shipY,5,'#ffca77');
  return {moving:false,flat:true,zoom:0};
}
