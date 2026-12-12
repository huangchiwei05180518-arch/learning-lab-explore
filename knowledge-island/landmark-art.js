const ink='#294743', green='#668568', light='#bfd297', ochre='#d6b781', white='#f4f0db', water='#50808b';

export function drawScene(ctx, place, state) {
  const {width:w,height:h} = ctx.canvas;
  ctx.clearRect(0,0,w,h);
  const sky = ctx.createLinearGradient(0,0,0,h);
  sky.addColorStop(0,place.view==='sky'?'#142634':'#1b3943');
  sky.addColorStop(1,'#375c58');
  ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
  const line = (points,color=light,weight=4) => {
    ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();
  };
  const fill = (points,color) => {
    ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.closePath();ctx.fillStyle=color;ctx.fill();
  };
  const rect = (x,y,ww,hh,color) => {ctx.fillStyle=color;ctx.fillRect(x,y,ww,hh);};
  const disk = (x,y,r,color) => {ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();};
  const label = (x,y,value,color=white,size=26) => {
    ctx.fillStyle=color;ctx.font='650 '+size+'px system-ui,sans-serif';ctx.fillText(value,x,y,w-x-10);
  };
  const sight = (x,y,x2,y2,color=light) => {
    ctx.setLineDash([10,9]);line([[x,y],[x2,y2]],color,3);ctx.setLineDash([]);
  };
  const group = {
    hill() {
      fill([[0,302],[112,254],[184,271],[302,190],[364,202],[481,109],[552,122],[646,77],[800,108],[800,h],[0,h]],green);
      for(let i=0;i<4;i++) line([[15,335+i*17],[180,298+i*17],[307,232+i*22],[378,246+i*22],[495,169+i*21],[587,164+i*27],[740,116+i*29]],i===1?light:'#8ba182',3);
      if(state.route==='slope'){
        const lane=[[92,302],[205,299],[318,294]], stairs=[[92,302],[180,261],[272,210]];
        const path=state.branch==='stairs'?stairs:lane;
        line(path,ochre,7);
        disk(...path[Math.min(state.position,2)],11,white);
        label(420,350,state.branch==='stairs'?'階梯線':'坡巷線');
      }else{
        disk(304,228,9,state.selected===1?'#dda489':light);
        label(27,365,'低處');label(629,92,'高處');
      }
    },
    forest() {
      fill([[0,360],[147,305],[311,255],[473,220],[668,143],[800,146],[800,h],[0,h]],ink);
      for(let i=0;i<12;i++){
        const x=25+i*66,y=342-14*i, size=33+(i%3)*12;
        rect(x-4,y-49,8,51,ochre);
        fill([[x-size,y-28],[x,y-109],[x+size,y-28]], i<6?'#81a46c':'#456e69');
        fill([[x-size*.73,y-60],[x,y-127],[x+size*.73,y-60]], i<6?'#a7ba7a':'#73987a');
      }
      sight(45,75,350,267,ochre);
      label(33,383,'林下');label(602,373,'林隙');
    },
    building() {
      rect(0,298,w,102,'#29443e');
      const doorOpen=state.opened||state.position>=2&&state.route==='house';
      rect(125,134,550,161,'#b47c62');
      fill([[100,138],[221,101],[305,106],[395,54],[492,105],[582,99],[700,138]],'#614642');
      for(const x of [157,233,535,611]) {
        rect(x,174,41,69,'#d9d2ad');rect(x+6,181,29,55,'#618181');
      }
      if(place.id==='old-taichung-station'){
        rect(350,88,100,207,'#a46953');disk(400,126,20,'#ede1b4');
        line([[400,116],[400,126],[408,130]],ink,3);
      }
      if(place.route==='hospital'){
        for(const x of [134,590]){
          rect(x,109,75,185,'#ad705b');
          rect(x-8,103,91,14,'#d4c3ab');
        }
        for(const y of [152,199,249]) rect(126,y,548,7,'#d4c3ab');
        fill([[303,160],[400,91],[497,160]],'#ae765e');
        disk(400,137,14,'#d7c9ae');disk(400,137,9,'#597673');
        for(const x of [321,345,441,465]) rect(x,190,13,106,'#d8cdb6');
        rect(310,180,179,11,'#d8cdb6');
      }
      rect(364,207,72,89,doorOpen?'#1e3032':'#69534a');
      line([[87,310],[709,310]],ochre,5);
      if(state.route==='house'&&state.position===2){
        rect(121,83,558,235,'#caad81');rect(146,108,508,195,'#e3c8a0');
        if(state.layout==='songs'){
          for(let i=0;i<5;i++) rect(183+88*i,122,58,44,'#647b72');
          label(211,260,'曲譜沿牆陳列',ink);
        }else if(state.layout==='story'){
          rect(286,171,225,63,'#657c72');
          for(const [x,y] of [[310,145],[468,145],[310,251],[468,251]]) disk(x,y,16,'#b47764');
          label(221,304,'口述紀錄空間',ink);
        }else label(258,213,'同一間展間',ink);
      }
    },
    coast() {
      fill([[0,202],[205,220],[310,267],[482,279],[800,348],[800,h],[0,h]],'#9e8e76');
      fill([[172,244],[269,230],[350,251],[324,270],[258,286],[200,276]],water);
      fill([[460,224],[800,224],[800,h],[647,323],[502,287]],water);
      for(let i=0;i<4;i++)line([[462,241+i*22],[609,243+i*22],[800,244+i*22]],'#81a8a7',3);
      sight(251,248,185,182);label(82,176,'岩面凹處');
      label(535,202,'沿岸水面');
      disk(state.selected===1?91:255,state.selected===1?230:260,8,ochre);
    },
    lake() {
      fill([[0,140],[141,174],[283,241],[419,304],[580,315],[800,240],[800,h],[0,h]],'#938b70');
      const high=state.selected===0;
      fill(high?[[212,202],[800,202],[800,h],[452,335],[285,285]]:
        [[375,271],[800,271],[800,h],[504,353],[413,310]],water);
      sight(210,202,789,202,'#ccdaa7');sight(371,271,793,271,'#ccdaa7');
      label(590,192,'較高水線');label(580,265,'較低水線');
    },
    wetland() {
      rect(0,222,w,179,water);
      fill([[0,222],[194,203],[362,237],[459,275],[337,312],[0,342]],'#92866b');
      for(let i=0;i<6;i++){
        const x=38+64*i,y=254+3*i;
        line([[x-10,y-40],[x,y],[x+15,y-31]],light,4);
      }
      if(state.selected===0) sight(30,273,436,286,ochre);
      label(79,313,'淺岸');label(552,317,'開放水面');
    },
    rock() {
      fill([[31,114],[188,90],[307,142],[413,114],[571,149],[769,99],[769,319],[31,319]],'#a19b7f');
      for(let i=0;i<3;i++) line([[45,152+i*52],[183,137+i*53],[311,187+i*48],[468,152+i*58],[617,172+i*57],[758,139+i*55]],i===state.selected?white:'#565d56',5);
      for(let i=0;i<7;i++){
        const x=176+64*i,y=190+Math.sin(i)*22;
        disk(x,y,7,i<4?ochre:ink);
      }
      label(59,360,'岩層與構造線索');
    },
    harbor() {
      rect(0,201,w,199,water);rect(0,266,333,61,'#bcab85');rect(0,327,w,73,'#748372');
      fill([[391,254],[570,254],[538,283],[425,283]],'#d6ba80');
      rect(462,210,62,42,white);for(let i=0;i<5;i++)line([[385+72*i,315],[432+68*i,315]],'#79a9a7',3);
      line([[86,295],[207,295],[299,295]],white,4);
      label(91,363,'碼頭');label(577,357,'水道');
      disk(state.selected===1?542:302,state.selected===1?324:294,9,ochre);
    },
    rail() {
      rect(0,276,w,124,'#687869');rect(461,134,228,131,'#ab8b6b');
      fill([[446,143],[576,84],[712,143]],ink);
      const branches=[137,219,314];
      for(const y of branches) {
        line([[55,249],[313,249],[484,y],[743,y]],'#c4c5a7',7);
        line([[55,268],[313,268],[484,y+19],[743,y+19]],'#c4c5a7',7);
      }
      disk(324,258,42,'#4e6461');line([[290,258],[357,258]],ochre,7);
      disk(state.selected===1?646:373,state.selected===1?323:247,10,ochre);
      label(77,353,'進車線');label(616,374,'站區');
    },
    light() {
      const focus=state.selected===1?378:486;
      disk(139,190,24,'#ffda8a');rect(focus,150,21,78,'#263d3c');rect(660,95,25,190,'#d2d6b1');
      fill([[143,190],[658,97],[658,286]],'#bfb48562');
      sight(142,190,658,107,ochre);sight(142,190,658,280,ochre);
      rect(661,149,18,state.selected===1?81:51,'#4b695e');
      label(91,311,'光源');label(focus-65,319,'觀察物');label(665,316,'幕面');
    },
    machine() {
      for(const [x,r] of [[285,91],[470,61]]){
        for(let i=0;i<12;i++){
          const a=i*Math.PI/6;
          disk(x+(r+4)*Math.cos(a),201+(r+4)*Math.sin(a),10, x===285?ochre: light);
        }
        disk(x,201,r,x===285?ochre:light);disk(x,201,r*.24,ink);
      }
      label(221,344,'輸入');label(434,344,'輸出');sight(354,201,403,201,white);
    },
    sky() {
      for(const [x,y,r] of [[115,74,3],[210,116,4],[363,64,4],[527,84,6],[658,61,3],[742,166,3],[583,163,3],[327,129,3]])disk(x,y,r,white);
      rect(0,302,800,98,ink);
      ctx.beginPath();ctx.arc(398,280,108,Math.PI,2*Math.PI);ctx.fillStyle='#879d92';ctx.fill();
      rect(290,271,216,72,'#879d92');
      const angle=(state.angle??(state.selected===1?-45:0))*Math.PI/180;
      const x=398+101*Math.sin(angle),y=277-101*Math.cos(angle);
      line([[398,277],[x,y]],ink,20);
      sight(398,277,527,84,'#e8c77e');label(544,93,'星位');
      if(state.route==='observatory'&&state.position>=3)label(50,334,'圓頂開口 '+state.angle+'°');
    }
  };

  if(state.route==='hospital'&&[0,1].includes(state.position)){
    group.rail();
  }else if(state.route==='hospital'&&(state.branch==='outdoor'&&state.position===3||state.position===6)){
    const blood=state.oxygen?'#e59b86':'#94bad1';
    disk(281,197,67,'#a67a72');disk(521,197,76,'#acc6b2');
    line(state.oxygen?[[512,108],[432,89],[330,114]]:[[321,110],[430,90],[522,111]],blood,9);
    label(253,204,'心');label(491,203,'肺');
    label(270,332,state.oxygen?'肺 → 左心':'右心 → 肺',white,30);
  }else{
    group[place.view]();
  }
}
