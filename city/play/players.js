import {court,readyZ,reach} from './bounce.js';

export function players({paint:g,point},reduced){
  const pi=Math.PI,circle=2*pi;
  const ellipse=(x,y,rx,ry,fill,line,width=1)=>{
    g.beginPath();g.ellipse(x,y,rx,ry,0,0,circle);
    if(fill){g.fillStyle=fill;g.fill();}
    if(line){g.strokeStyle=line;g.lineWidth=width;g.stroke();}
  };
  const line=(a,b,w,color)=>{
    g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);
    g.strokeStyle=color;g.lineWidth=w;g.stroke();
  };
  const gradient=(l,t,r,b,...colors)=>{
    const fill=g.createLinearGradient(l,t,r,b);
    colors.forEach((c,i)=>fill.addColorStop(i/(colors.length-1),c));
    return fill;
  };
  function face(points,fill,stroke){
    g.beginPath();
    for(const p of points)g.lineTo(...point(...p).slice(0,2));
    g.closePath();g.fillStyle=fill;g.fill();
    if(stroke){g.strokeStyle=stroke;g.lineWidth=1;g.stroke();}
  }
  function bat(x,y,z,yaw,bot=false){
    const [u,v,r]=point(x,y,z);
    g.save();g.translate(u,v);g.scale(r,r);g.rotate(yaw);
    // The near bat is exaggerated, like the demonstration ball.
    const m=bot?1.09:1.26;
    g.scale(m,m);
    if(!bot){
      line([0,.202],[.041,.315],.092,'#723820');
      line([0,.202],[.053,.304],.087,'#e09b65');
      line([.042,.291],[.113,.52],.124,'#122f4b');
      line([.039,.296],[.109,.511],.107,'#09816e');
      line([.034,.267],[.041,.287],.122,'#fff5d7');
    }
    line([0,.043],[0,.202],.046,'#482f20');
    line([0,.045],[0,.2],.036,'#faa850');
    line([-.001,.077],[-.001,.2],.019,'#144861');
    ellipse(.006,.008,.105,.125,'#391d17');
    ellipse(0,.003,.105,.124,'#e8ae58','#794f25',.003);
    ellipse(0,-.002,.104,.122,
      bot?gradient(0,-.14,0,.13,'#436374','#1a3343','#00131f'):gradient(-.045,-.145,.02,.19,'#ff6549','#cd2729','#73131b'),
      '#ffe7bc',.004);
    g.beginPath();g.ellipse(0,0,.094,.114,0,3.48,4.79);g.strokeStyle='#ffffff77';g.lineWidth=.005;g.stroke();
    for(let i=-1;i<=1;i++)line([i*.014,.077],[i*.014+.009,.066],.005,'#ffdfb491');
    if(!bot){
      g.fillStyle='#ffd49d';g.beginPath();
      g.moveTo(-.035,.111);g.lineTo(.035,.111);g.lineTo(.02,.138);g.lineTo(-.02,.138);g.fill();
      line([.02,.19],[.012,.143],.055,'#984832');
      for(let i=0;i<4;i++){
        line([-.027,.148+i*.016],[.003,.153+i*.016],.022,'#9d5434');
        line([-.025,.146+i*.016],[.004,.151+i*.016],.019,'#e8a573');
      }
      line([.026,.169],[-.01,.118],.029,'#9c482d');
      line([.028,.165],[-.008,.113],.026,'#f8bb81');
    }
    g.restore();
  }
  function robot(s){
    // A ball feeder with a servo-driven return bat. The pivot tracks
    // the actual intersection of the outgoing trajectory and the end line.
    const {opponent:x,phase,age}=s;
    const strike=(phase==='incoming'||phase==='serve')?Math.max(0,1-age/.36):0;
    const [u,v,r]=point(x*.48,.49,-1.98);
    const near=point(x,.16,-1.51),base=point(x*.48,.08,-1.97);
    const elbow=point(x-.36,.432+strike*.084,-1.8);
    const shade=gradient(u-.32*r,v,u+.3*r,v,'#547b83','#faffec','#a9d0cd','#508590');
    // Clamps and stays locate the rail on the far table edge. The
    // moving unit can run along it without colliding with the return.
    g.save();g.lineCap='round';
    for(const d of [-1,1]){
      const foot=point(d*.594,.002,-1.34),stand=point(d*.59,.063,-1.94);
      line(point(d*.59,.005,-1.35),point(d*.64,.005,-1.14),.079*r,'#021d3444');
      line(foot,stand,.065*r,'#0f2f42');
      line(foot,stand,.026*r,'#c1d2bf');
      line(point(d*.554,.016,-1.35),point(d*.657,.016,-1.35),.047*r,'#ffbd51');
    }
    line(point(-.59,.063,-1.94),point(.59,.063,-1.94),.12*r,'#142e3b');
    line(point(-.59,.092,-1.94),point(.59,.092,-1.94),.031*r,'#b1cfc5');
    line(base,[u,v],.29*r,'#123e4f');
    line([u-.09*r,base[1]],[u-.09*r,v],.052*r,'#6aa1a1');
    line([u,v],elbow,.128*r,'#153849');
    line([u,v],elbow,.087*r,shade);
    line(elbow,near,.078*r,'#204758');
    line(elbow,near,.043*r,'#fecc67');
    for(const pos of [elbow,near]){
      ellipse(pos[0],pos[1],r*.061,r*.061,'#19374a','#608b8c',.021*r);
      ellipse(pos[0],pos[1],r*.028,r*.028,'#91b8b1');
    }
    g.translate(u,v);g.scale(r,r);
    for(const d of [-1,1])line([d*.23,-.034],[d*.23,.046],.09,'#e6a443');
    g.beginPath();g.roundRect(-.23,-.166,.46,.345,.106);g.fillStyle=shade;g.fill();
    g.strokeStyle='#284d56';g.lineWidth=.018;g.stroke();
    g.beginPath();g.roundRect(-.18,-.107,.36,.191,.072);
    g.fillStyle='#032536';g.fill();
    for(const d of [-1,1]){
      const a=d*.069+x*.047;
      line([a,-.026],[a,.015],.04,'#9dffef');
    }
    g.restore();
    bat(x+.031,.305+strike*.12,-1.5+strike*.081,-.23+.54*strike,true);
  }
  function ball(x,y,z){
    const [cx,cy,size]=point(x,y,z),radius=Math.max(5,size*.046);
    g.save();g.translate(cx,cy);g.scale(radius,radius);
    const glow=g.createRadialGradient(-.37,-.5,.04,0,0,1);
    glow.addColorStop(0,'#ffffe5');glow.addColorStop(.3,'#ffed85');
    glow.addColorStop(.78,'#ffa02d');glow.addColorStop(1,'#df5a17');
    ellipse(0,0,1.12,1.12,'#6b290dbb','#ffffd0',.13);
    ellipse(0,0,1,1,glow);
    g.restore();
  }
  return function draw(s){
    const {phase,ball:b,time}=s;
    const w=g.canvas.clientWidth,h=g.canvas.clientHeight;
    const near=point(0,0,court.end);
    g.clearRect(0,0,w,h);
    g.lineCap='round';
    robot(s);
    // The edge flashes only while a stroke could reach a legal return.
    const ready=phase==='receive'&&b.z>=1.04&&b.z<=1.82;
    if(ready){
      face([[-.748,0,.98],[.748,0,.98],[.748,0,1.36],[-.748,0,1.36]],'#4dffd437');
      line(point(-.754,0,1.357),point(.754,0,1.357),3,'#a9ffcb');
    }
    if(s.bounce){
      const a=time-s.bounce.at;
      if(a<.53){
        const [x,y,r]=point(s.bounce.x,0,s.bounce.z);
        g.globalAlpha=1-a/.53;
        ellipse(x,y,r*(.07+a*.29),r*(.03+a*.11),null,'#fff4b0',2.4);
        g.globalAlpha=1;
      }
    }
    const active=!['miss','ready'].includes(phase);
    if(active&&Math.abs(b.z)<=court.end&&Math.abs(b.x)<court.side){
      const [x,y,r]=point(b.x,0,b.z);
      ellipse(x,y,r*.059,r*.026,'#06213cb0');
      if(phase==='receive'||phase==='feed'||phase==='incoming'){
        g.save();g.setLineDash([3,5]);
        line([x,y],point(b.x,0,1.35),1.7,'#d4ffeaad');g.restore();
      }
    }
    const u=s.swung/.32,a=Math.sin(pi*u);
    const bx=s.x*(1-a)+s.hitX*a;
    const by=.083*(1-a)+s.hitY*a;
    const bz=1.53*(1-a)+s.hitZ*a;
    const centre=point(s.x,.205,readyZ),r=reach*centre[2];
    const aligned=Math.abs(b.x-s.x)<=reach;
    if(!['award','miss'].includes(phase)){
      const y=near[1]+8;
      line([centre[0]-r,y],[centre[0]+r,y],4,'#042231b3');
      line([centre[0]-r,y],[centre[0]+r,y],2.5,ready&&aligned?'#78ffc5':'#fff4d5');
    }
    bat(bx,by,bz,-.38+.81*a);
    if(active){
      if(!reduced&&phase!=='toss'&&phase!=='award'){
        for(let i=4;i>0;i--){
          const dt=i*.015;
          const [x,y,k]=point(b.x-b.vx*dt,b.y-b.vy*dt-4.905*dt*dt,b.z-b.vz*dt);
          ellipse(x,y,.034*k,.034*k,'rgba(255,229,132,'+(.4-.08*i)+')');
        }
      }
      ball(b.x,b.y,b.z);
    }else ball(s.opponent+.162,.255,-1.58);
  };
}
