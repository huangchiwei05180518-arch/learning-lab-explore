// Small procedural finishes, baked into the same sign atlas. Contact shadows
// do not need a per-light shadow map and remain visible in software mode.
export function floor(s,key,bounds,y,base,grout,shadows=[],grid=1.06,density=48){
  const [l,r,n,f]=bounds,dx=r-l,dz=f-n;
  s.art(key,(l+r)/2,y,(n+f)/2,dx,dz,0,Math.min(480,Math.ceil(dx*density)),Math.min(352,Math.ceil(dz*density)),(c,w,h)=>{
    const sx=w/dx,sz=h/dz;
    c.fillStyle=base;c.fillRect(-3,-3,w+6,h+6);
    c.strokeStyle=grout;c.lineWidth=.85*density/48;c.beginPath();
    for(let x=grid*sx;x<w;x+=grid*sx){c.moveTo(x,0);c.lineTo(x,h);}
    for(let z=grid*sz;z<h;z+=grid*sz){c.moveTo(0,z);c.lineTo(w,z);}
    c.stroke();
    const light=c.createLinearGradient(0,h,0,0);
    light.addColorStop(0,'#fff2c533');light.addColorStop(.5,'#00000000');light.addColorStop(1,'#1611263b');
    c.fillStyle=light;c.fillRect(0,0,w,h);
    for(const [x,z,a,b] of shadows){
      c.save();c.translate((x-l)*sx,(z-n)*sz);c.scale(a*sx,b*sz);
      const shadow=c.createRadialGradient(0,0,.25,0,0,1);
      shadow.addColorStop(0,'#151122a3');shadow.addColorStop(.65,'#14102655');shadow.addColorStop(1,'#14102600');
      c.fillStyle=shadow;c.fillRect(-1,-1,2,2);c.restore();
    }
  },parseInt(base.slice(1),16),-Math.PI/2);
}
export function planter(s,x,y,z,height=1){
  const {tube,oval,group}=s;
  group(x,y,z,0,()=>{
    tube(0xaa634b,[0,0,0],[0,.405,0],.164,.244,12);
    tube(0xdf946f,[0,.342,0],[0,.428,0],.257,.257,12);
    tube(0x493a34,[0,.428,0],[0,.435,0],.228);
    for(let i=0;i<6;i++){
      const t=i*Math.PI/3,a=.085+.086*(i%2);
      oval(i%2?0x4d8363:0x358173,a*Math.sin(t),.69+i*.034,a*Math.cos(t),.089,.339,.037,.22+.235*(i%2),t);
    }
  },height);
}
export function hangingLight(s,x,y,z,length=1){
  s.tube(0x42414b,[x,y,z],[x,y-length,z],.019);
  s.tube(0xc58043,[x,y-length,z],[x,y-length-.21,z],.073,.297,14);
  s.oval(0xffefbb,x,y-length-.206,z,.253,.055,.25);
}
export function rampSign(s,label,x,y,z,w,yaw=0,bg='#15665e'){
  s.group(x,y,z,yaw,()=>{
    s.soft(0xffdb98,0,0,0,w+.06,.381,.096,.042);
    s.sign(label,0,0,.052,w,.325,0,bg);
  });
}
