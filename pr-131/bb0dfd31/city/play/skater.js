import * as T from '../../vendor/three.module.js';

// A low-poly articulated rider, in metres. Local +X is the nose of the
// board, +Z the rider's right. Every wheel and joint has its own pose.
export function skater(instanced=false){
  const root=new T.Group(),deck=new T.Group(),torso=new T.Group(),head=new T.Group();
  root.add(deck,torso);torso.add(head);
  const ink=0x19293e,blue=0x0c6483,light=0x29aba1,black=0x101823,sole=0xffefd0;
  const saffron=0xffaa2a,red=0xe05633,skin=0xc67d4e,hair=0x382535;
  const axis=new T.Vector3(0,1,0),delta=new T.Vector3(),mid=new T.Vector3();
  const sphere=new T.SphereGeometry(1,10,7);
  const rod=new T.CylinderGeometry(1,1,1,9);
  const cube=new T.BoxGeometry();
  const materials=new Map(),batches=new Map();
  function mesh(parent,g,color,x,y,z,a,b,c){
    let n;
    if(instanced){
      n=new T.Object3D();
      if(!batches.has(g))batches.set(g,[]);
      batches.get(g).push({joint:n,color});
    }else{
      if(!materials.has(color))materials.set(color,new T.MeshLambertMaterial({color,flatShading:true}));
      n=new T.Mesh(g,materials.get(color));
      n.userData.localGeometry=true;
    }
    n.position.set(x,y,z);n.scale.set(a,b,c);
    parent.add(n);
    return n;
  }
  const egg=(group,c,...p)=>mesh(group,sphere,c,...p);
  const bar=(group,c,...p)=>mesh(group,cube,c,...p);
  function link(c,width){
    const n=mesh(root,rod,c,0,0,0,width,1,width);
    return (p,q)=>{
      delta.subVectors(q,p);n.scale.y=delta.length();
      n.position.copy(p).lerp(q,.5);
      n.quaternion.setFromUnitVectors(axis,delta.normalize());
    };
  }
  const V=(...p)=>new T.Vector3(...p);
  const wheels=[];
  const shadow=new T.Mesh(new T.CircleGeometry(1,20),new T.MeshBasicMaterial({
    color:0x101e2c,opacity:.41,depthWrite:false,transparent:true
  }));
  shadow.rotation.x=-Math.PI/2;shadow.position.set(.02,.054,.076);
  shadow.scale.set(.535,.219,1);shadow.userData.localGeometry=true;root.add(shadow);
  deck.position.y=.139;
  bar(deck,saffron,0,0,0,.72,.04,.257);
  bar(deck,ink,0,.026,0,.72,.014,.258);
  for(const d of [-1,1]){
    egg(deck,red,d*.343,.021,0,.116,.025,.13).rotation.z=d*.27;
    egg(deck,ink,d*.343,.038,0,.108,.022,.126).rotation.z=d*.27;
    bar(deck,ink,.279*d,-.04,0,.069,.067,.151);
    bar(deck,sole,.279*d,-.052,0,.027,.027,.248);
    for(const z of [-1,1]){
      const roller=new T.Group();deck.add(roller);
      roller.position.set(.279*d,-.051,.11*z);
      mesh(roller,rod,sole,0,0,0,.053,.046,.053).rotation.x=Math.PI/2;
      mesh(roller,rod,red,0,0,.022*z,.027,.012,.027).rotation.x=Math.PI/2;
      bar(roller,ink,0,.014,.028*z,.018,.022,.009);
      wheels.push(roller);
    }
  }
  // Bib, shoulder yoke, hood, belt and helmet. Leave the knee and elbow
  // pads as separate pieces so their axes follow the limbs.
  egg(torso,ink,0,.008,0,.198,.124,.128);
  egg(torso,blue,0,.255,0,.215,.318,.149);
  mesh(torso,rod,light,0,.201,0,.193,.045,.133);
  egg(torso,light,0,.442,.003,.251,.127,.144);
  egg(torso,ink,0,.469,-.089,.169,.111,.119);
  egg(torso,blue,0,.45,-.118,.158,.101,.104);
  bar(torso,sole,-.193,.337,.053,.036,.166,.048).rotation.z=.068;
  egg(torso,skin,0,.557,.03,.082,.129,.078);
  head.position.set(.01,.693,.034);
  egg(head,skin,.015,-.024,0,.13,.146,.122);
  egg(head,hair,-.038,.003,0,.133,.143,.139);
  egg(head,skin,.143,-.039,0,.022,.027,.022);
  egg(head,saffron,-.013,.081,0,.184,.149,.164);
  egg(head,saffron,.101,.081,0,.112,.038,.154);
  egg(head,ink,-.021,.05,0,.185,.046,.165);
  for(const d of [-1,1]){
    egg(head,ink,-.027,.21,d*.051,.073,.011,.014);
    egg(head,saffron,-.013,.02,d*.124,.059,.091,.034);
    egg(head,ink,.008,.014,.151*d,.024,.027,.01);
    bar(head,ink,.019,-.066,d*.114,.025,.129,.023).rotation.z=.355;
    egg(head,ink,.1,.003,.076*d,.026,.025,.018);
  }
  // A two-link knee solver keeps both soles on the deck at rest. The
  // trailing sole reaches the ground to kick and to slow the wheels.
  function leg(d){
    const shoe=new T.Group();root.add(shoe);
    egg(shoe,sole,0,-.034,0,.157,.037,.072);
    egg(shoe,ink,-.013,.003,0,.136,.055,.069);
    egg(shoe,red,-.079,.027,0,.072,.071,.065);
    for(const x of [0,.037,.074])bar(shoe,sole,x,.047,0,.014,.014,.096);
    const hip=V(),knee=V(),ankle=V(),dir=V(),front=V();
    const thigh=link(ink,.097),shin=link(blue,.066),sock=link(sole,.062);
    const pad=egg(root,black,0,0,0,.105,.103,.103);
    const rim=egg(root,steel,0,0,0,.093,.083,.072);
    return (kick,lean,brake)=>{
      const swing=d<0?kick:0,down=d<0?brake:0;
      const stride=Math.sin(Math.PI*swing),unload=Math.max(down,stride);
      shoe.position.set(d*.241+stride*(.361-swing*.783)-down*.126,.246-.147*unload+.026*Math.sin(swing*Math.PI*2),
        .045+unload*.274);
      shoe.rotation.y=-(1.286-.988*unload);
      shoe.rotation.z=.161*stride*Math.sin(2*Math.PI*swing);
      hip.copy(torso.position);hip.x+=.106*d;
      ankle.copy(shoe.position);ankle.y+=.043;
      dir.subVectors(ankle,hip);const len=dir.length();dir.normalize();
      front.set(d*.33+.84*unload,0,1-.46*unload);
      front.addScaledVector(dir,-front.dot(dir)).normalize();
      knee.copy(hip).lerp(ankle,.51).addScaledVector(front,Math.sqrt(Math.max(.002,.405**2-len*len*.25)));
      knee.z+=lean*.027;
      thigh(hip,knee);shin(knee,ankle);
      sock(ankle,mid.copy(ankle).lerp(knee,.24));
      pad.position.copy(knee);rim.position.copy(knee).addScaledVector(front,.047);
    };
  }
  function arm(d){
    const shoulder=V(),elbow=V(),wrist=V();
    const sleeve=link(saffron,.072),forearm=link(sole,.052),brace=link(black,.057);
    const cap=egg(root,saffron,0,0,0,.088,.099,.082);
    const joint=egg(root,black,0,0,0,.076,.081,.072);
    const glove=egg(root,ink,0,0,0,.063,.074,.066);
    return (kick,lean,brake)=>{
      shoulder.set(d*.204,.444,0).applyQuaternion(torso.quaternion).add(torso.position);
      cap.position.copy(shoulder);
      delta.set(.212*d+kick*.09,-.257+brake*.128-d*lean*.285,-d*.21+lean*.24).setLength(.305);
      elbow.copy(shoulder).add(delta);joint.position.copy(elbow);
      delta.set(.229*d,-.174+brake*.099-d*lean*.458,.121-.116*d+d*lean*.19).setLength(.292);
      wrist.copy(elbow).add(delta);glove.position.copy(wrist);
      sleeve(shoulder,elbow);forearm(elbow,wrist);
      brace(wrist,mid.copy(wrist).lerp(elbow,.39));
    };
  }
  const steel=0x40566a;
  const legs=[leg(-1),leg(1)],arms=[arm(-1),arm(1)];
  // Eighty moving pieces become three opaque draws and a contact
  // shadow. Keep the bones in board space, independent of world origin.
  const output=instanced?new T.Group():root,skins=[];
  let extra=0;
  if(instanced){
    output.add(shadow);
    const material=new T.MeshLambertMaterial({flatShading:true});
    for(const [shape,links] of batches){
      const skin=new T.InstancedMesh(shape,material,links.length);
      links.forEach(({color},i)=>skin.setColorAt(i,new T.Color(color)));
      skin.instanceMatrix.setUsage(T.DynamicDrawUsage);
      skin.frustumCulled=false;
      extra+=2*(skin.instanceMatrix.array.byteLength+skin.instanceColor.array.byteLength);
      skins.push({skin,links});
      output.add(skin);
    }
  }
  function pose(state){
    const {speed,lean,kick,roll}=state;
    const cycle=kick>0?1-kick/.68:0,effort=Math.sin(cycle*Math.PI);
    const brake=state.foot||0;
    const tuck=Math.min(.137,.016*speed+brake*.081+effort*.069);
    deck.rotation.x=lean*.39;
    for(const roller of wheels)roller.rotation.z=-roll/.053;
    torso.position.set(.014+.069*effort-.058*brake,.947-tuck,lean*.281);
    torso.rotation.set(.03+lean*.55,.883,-.134-.16*effort-.133*brake,'YXZ');
    head.rotation.set(.039,-.887,-.108,'YXZ');
    for(const leg of legs)leg(cycle,lean,brake);
    for(const arm of arms)arm(effort,lean,brake);
    if(instanced){
      root.updateMatrixWorld(true);
      for(const {skin,links} of skins){
        for(let i=0;i<links.length;i++)skin.setMatrixAt(i,links[i].joint.matrixWorld);
        skin.instanceMatrix.needsUpdate=true;
      }
    }
  }
  return {root:output,pose,extra,release(){for(const {skin} of skins)skin.dispose();}};
}
