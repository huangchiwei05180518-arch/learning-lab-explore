// Island teaching exhibits, all illustrations are procedural. No scans,
// patient records or medical measurements are read or stored.
import {torso,bed,imaging,wash} from '../hospital-lobby.js?v=city-hospital-lobby-1';

const half=Math.PI/2,blue=0x3999b9,red=0xdb4945,rose=0xdf877a,ochre=0xe5a55f,
  green=0x187e78,mint=0xa6dbcf,ink=0x21374a,metal=0x5c7683,
  bone=0xf4dfb7,plaster=0xefdfc8,milk=0xfaf6e5;
const navy='#173649',teal='#13625d';

function line(s,c,w,points){
  for(let i=1;i<points.length;i++)s.tube(c,points[i-1],points[i],w,w,7);
}

export function anatomy(s){
  const {group,box,tube,oval,soft,sign,ring}=s;
  group(...torso.mount(),()=>{
    tube(ink,[0,0,0],[0,.132,0],.467,.432,22);
    tube(green,[0,.111,0],[0,.397,0],.406,.362,22);
    tube(milk,[0,.387,0],[0,.469,0],.465,.463,22);
    ring(ochre,0,.45,0,.466,.014,half);
    tube(metal,[0,.414,-.147],[0,1.387,-.147],.046);
    // Cutaway figure on a rotating stand. The island's interactive body
    // viewer remains the canonical detailed model behind the E action.
    oval(plaster,0,1.039,-.026,.276,.216,.181);
    oval(plaster,0,1.474,-.048,.309,.412,.166);
    oval(plaster,0,1.744,-.044,.384,.149,.134);
    tube(plaster,[0,1.74,0],[0,1.99,0],.124,.081);
    oval(plaster,0,2.104,0,.172,.223,.179);
    oval(plaster,0,2.022,.091,.132,.144,.118);
    oval(plaster,0,2.056,.197,.026,.052,.038);
    for(const a of [-1,1]){
      oval(metal,.065*a,2.11,.159,.027,.012,.009);
      oval(plaster,.171*a,2.065,-.009,.022,.059,.025);
      tube(plaster,[a*.141,.518,.013],[a*.132,.995,0],.08,.128);
      oval(plaster,.139*a,.551,.012,.089,.082,.088);
      oval(plaster,.349*a,1.709,-.057,.112,.131,.116);
      tube(plaster,[.401*a,1.337,-.053],[.361*a,1.691,-.052],.063,.096);
      oval(plaster,.399*a,1.331,-.053,.064,.072,.063);
      // Red and blue paired vessels remain on the front of the limbs.
      for(const j of [-1,1]){
        const c=j>0?red:blue;
        line(s,c,.012,[[a*(.061+.019*j),1.036,.137],[a*(.132+.022*j),.916,.129],
          [a*(.149+.015*j),.541,.099]]);
        line(s,c,.011,[[a*.097,1.772,.131],[a*.273,1.785+j*.017,.068],
          [a*(.359+j*.017),1.706,.058],[a*(.396+j*.014),1.339,.014]]);
      }
      oval(a<0?rose:0xf09b8a,.165*a,1.596,.111,.129,.236,.096,0,0,-.205*a);
      for(let i=0;i<3;i++)tube(bone,[a*.045,1.849-.032*i,.114],[a*.016,1.849-.032*i,.114],.013);
    }
    line(s,red,.023,[[.058,1.532,.214],[.052,1.678,.213],[.006,1.72,.192],
      [-.051,1.684,.179],[-.054,1.353,.169]]);
    line(s,red,.016,[[.01,1.709,.189],[.046,1.813,.129],[.041,1.947,.084]]);
    line(s,blue,.019,[[-.033,1.95,.086],[-.04,1.806,.134],[-.084,1.743,.188],[-.047,1.566,.211]]);
    oval(0xb23143,.038,1.522,.211,.082,.103,.061,.039,0,.522);
    oval(red,.002,1.572,.209,.054,.052,.061);
    oval(0xb54c31,-.102,1.334,.143,.161,.089,.081,0,0,.126);
    oval(0xf1aa81,.132,1.311,.15,.078,.101,.067,0,0,-.483);
    line(s,ochre,.033,[[-.171,1.011,.141],[-.182,1.196,.143],[.171,1.196,.15],
      [.18,1.012,.148],[.028,.993,.161],[.011,.951,.161]]);
    for(let i=0;i<3;i++)oval(rose,.026*(i%2)-.011,1.055+i*.046,.158,.127,.029,.034);
    soft(ink,0,.542,.43,1.166,.247,.069,.058,-.146);
    sign('人體模型',0,.553,.474,1.066,.213,0,teal);
    for(const a of [-1,1])tube(metal,[.329*a,.161,.201],[.355*a,.489,.426],.025);
    // A sight line to the rear window, not an opaque backdrop.
    box(ink,0,2.644,0,1.506,.33,.122);
    sign('衛教展示',0,2.645,.067,1.421,.282,0,teal);
    for(const a of [-1,1])tube(metal,[a*.546,2.798,0],[a*.546,4.651,0],.012);
  });
}

function monitor(s){
  const {box,soft,tube,oval,sign,part,art}=s;
  tube(metal,[-1.054,.21,-.184],[-1.054,1.887,-.184],.044);
  soft(milk,-1.049,1.66,.04,.776,.586,.244,.075);
  soft(ink,-1.049,1.699,.163,.703,.408,.032,.017);
  sign('展示用',-1.052,1.438,.164,.297,.089,0,navy);
  for(let i=-1;i<=1;i++)oval(i===1?green:metal,-.799+i*.053,1.444,.169,.021,.021,.018);
  for(const active of [true,false])part({channel:'tracing',active},()=>{
    if(active){
      art('demo-trace',-1.049,1.699,.183,.646,.364,0,224,128,(c,w,h)=>{
        c.fillStyle='#132637';c.fillRect(-3,-3,w+6,h+6);
        c.strokeStyle='#28425a';c.beginPath();
        for(let i=0;i<w;i+=11){c.moveTo(i,0);c.lineTo(i,h);}
        for(let i=0;i<h;i+=11){c.moveTo(0,i);c.lineTo(w,i);}
        c.stroke();
        c.strokeStyle='#a3f4b3';c.lineWidth=3;c.beginPath();
        for(let i=0;i<4;i++){
          const x=i*69-18;
          for(const [dx,y] of [[0,52],[6,48],[11,52],[18,53],[22,58],[26,13],[29,69],[33,52],[44,52],[50,44],[56,52],[69,52]])c.lineTo(x+dx,y);
        }
        c.stroke();c.beginPath();c.strokeStyle='#69cdf0';
        for(let i=0;i<w;i++)c.lineTo(i,97-10*Math.sin(i*.077));
        c.stroke();
      });
    }else sign('待機',-1.049,1.681,.185,.361,.167,0,navy);
    box(active?0x65dcaa:ochre,-.773,1.963,.067,.099,.024,.062);
  });
}
export function examRoom(s){
  const {group,box,soft,tube,oval,ring,sign}=s;
  group(...bed.mount(),()=>{
    for(const a of [-1,1]){
      for(const b of [-1,1]){
        const x=.872*a,z=.395*b;
        ring(ink,x,.099,z,.074,.024);
        tube(metal,[x,.099,z-.037],[x,.099,z+.037],.029);
        box(metal,x,.193,z-.035,.059,.169,.021);
      }
      tube(metal,[-.811*a,.239,.277*a],[.811*a,.66,.277*a],.048);
    }
    soft(metal,0,.264,0,1.978,.106,.883,.031);
    soft(milk,0,.695,0,2.417,.143,1.033,.062);
    soft(0xf2ebda,.429,.814,0,1.552,.154,.987,.069);
    soft(milk,-.797,.939,0,.906,.146,.977,.068,0,0,-.278);
    oval(mint,-.886,1.071,-.051,.307,.102,.397,0,0,-.258);
    soft(0x8abfbc,.62,.881,0,1.148,.154,1.012,.062);
    soft(0xd9f0df,.146,.952,0,.219,.039,1.016,.012);
    for(const a of [-1,1]){
      soft(mint,1.231*a,.933,0,.982,.533,.07,.099,0,half);
      soft(metal,1.231*a,1.076,0,.504,.077,.08,.037,0,half);
      for(const x of [-.283,.326])tube(metal,[x,.688,.518*a],[x,1.138,.518*a],.023);
      tube(metal,[-.339,1.133,.518*a],[.381,1.133,.518*a],.032);
      tube(green,[-.318,.993,.518*a],[.353,.993,.518*a],.027);
    }
    monitor(s);
    sign('02    病床與監視器',-.271,2.245,-.564,2.031,.323,0,teal);
    box(green,-.271,2.244,-.586,2.064,.35,.036);
    for(const x of [-1.111,.568])tube(metal,[x,2.337,-.586],[x,3.89,-.586],.014);
  });
}

// Vector ribcage in the teaching lightbox. This is a schematic, not a scan.
function film(c,w,h){
  const glow=c.createRadialGradient(w/2,h*.4,11,w/2,h*.51,w*.702);
  glow.addColorStop(0,'#7ea4b2');glow.addColorStop(.75,'#1c384f');glow.addColorStop(1,'#0c2439');
  c.fillStyle=glow;c.fillRect(-3,-3,w+6,h+6);
  c.translate(w*.5,0);c.scale(w/300,h/300);
  c.fillStyle='#dcffffa8';
  for(let i=0;i<22;i++)c.fillRect(-9,7+13*i,18,10);
  for(const a of [-1,1]){
    c.save();c.scale(a,1);c.lineCap='round';
    c.fillStyle='#183448a8';
    c.beginPath();c.ellipse(62,143,46,99,-.155,0,Math.PI*2);c.fill();
    c.strokeStyle='#e4ffffa8';c.lineWidth=7;
    c.beginPath();c.moveTo(17,64);c.bezierCurveTo(53,62,98,12,127,45);c.stroke();
    for(let i=0;i<11;i++){
      const b=56+i*15.2,k=72+43*Math.sin((i+1)*.243);
      c.beginPath();c.moveTo(8,b-19);c.bezierCurveTo(k*.69,b-19,k,b,k,b+27);
      c.bezierCurveTo(k,b+45,k*.52,b+53,27,b+42);
      c.lineWidth=4.7;c.strokeStyle='#d3f7fc85';c.stroke();
    }
    c.restore();
  }
  c.fillStyle='#e8fff5';c.font='bold 16px sans-serif';c.fillText('R',-134,24);
}

export function teachingRoom(s){
  const {group,box,soft,oval,ring,tube,sign,part,art}=s;
  group(...imaging.mount(),()=>{
    soft(green,0,1.429,-.064,2.366,2.592,.124,.177);
    sign('03    觀片燈箱',0,2.522,.015,1.867,.29,0,teal);
    soft(mint,0,1.632,.042,1.594,1.466,.13,.086);
    soft(ink,0,1.621,.109,1.473,1.366,.049,.034);
    for(const active of [false,true])part({channel:'film',active},()=>{
      if(active)art('teaching-ribs',0,1.629,.137,1.332,1.261,0,284,274,film);
      else sign('點亮燈箱',0,1.628,.14,.902,.232,0,navy);
      oval(active?0x79dbb6:ochre,.839,1.172,.124,.039,.039,.031);
    });
    soft(milk,0,.829,.163,2.29,.063,.488,.026);
    sign('教學示意圖',0,.669,.023,1.282,.199,0,teal);
    for(const a of [-1,1])box(metal,a*1.018,.391,.129,.047,.789,.312);
  });
  group(...wash.mount(),()=>{
    soft(mint,0,1.18,-.039,1.623,1.889,.16,.103);
    soft(0xa7cad0,0,1.693,.076,1.276,.627,.071,.042);
    box(0xe1eee5,-.337,1.719,.115,.062,.466,.01,0,0,-.406);
    soft(green,0,.538,.204,1.393,.839,.442,.062);
    soft(milk,0,.946,.22,1.576,.149,.608,.067);
    oval(0xaed1cb,.194,1.016,.283,.421,.023,.172);
    ring(metal,.194,1.038,.286,.039,.009,half);
    line(s,metal,.026,[[.233,.992,.077],[.233,1.323,.077],[.233,1.338,.264],[.233,1.288,.264]]);
    soft(0xe5a559,-.488,1.171,.266,.217,.31,.191,.049);
    sign('洗手乳',-.488,1.181,.37,.189,.081,0,teal);
    for(const active of [false,true])part({channel:'soap',active},()=>{
      const y=active?1.351:1.419;
      box(milk,-.488,y-.039,.25,.053,.104,.044);
      box(metal,-.421,y,.251,.222,.033,.047);
      if(active){
        tube(blue,[.233,1.287,.264],[.233,1.058,.264],.013);
        for(let i=0;i<10;i++)oval(milk,.129+.186*Math.sin(i),1.046+i%3*.022,.264+.078*Math.cos(i),.055,.049,.049);
      }
    });
    sign('洗手台',0,2.262,-.046,1.147,.251,0,teal);
    box(green,0,2.256,-.091,1.202,.304,.068);
  });
}
