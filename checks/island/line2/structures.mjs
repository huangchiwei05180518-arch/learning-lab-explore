// Standalone comparison of the actual near models. No camera changes in user walks.
import * as T from './vendor/three.module.js';
import {batchMeshes} from './city/world.js';
import {addWaymarks} from './city/architecture/waymarks.js';
export async function parts(mode){
  const list=[];
  let owner,site,route,duty,equipment,cams,origin=[0,0,0],options={},decorate;
  if(mode==='school'||mode==='library'){
    const school=mode==='school';
    owner=mode;
    site=(await import('./city/architecture/sites.js'))[mode];
    // The installed block composes the original school / library with its
    // local entry program. Export the same facade the visitor actually sees.
    const {blocks}=await import('./city/architecture/blocks.js');
    const wing=await blocks.find(b=>b.site===site).load();
    const shell=[];
    for(const _ of wing.build(shell)){}
    // Match createBlocks when the room is active. The street proxies for
    // book spines, the catalogue, and the cart occupy the same space.
    list.push(...shell.filter(m=>!wing.interior||!m.userData.fromStreet));
    // On main the teaching equipment and staff load separately at the
    // threshold. Include the same child in the model photos and export.
    if(wing.interior){
      const inside=await wing.interior.load();
      for(const _ of inside.build(list)){}
    }
    const plan=await import('./city/architecture/learning-plan.js');
    route=wing.walks;duty=wing.duty;
    equipment=plan[mode+'Equipment'];
    options.furniture=school?{desks:plan.desks,benches:plan.benches}:{shelves:plan.shelves};
    const gate=school?0:-3.68;
    cams={
      front:[[.084,2.809,-13.436],[0,2.437,.478],36],
      west:[[-12.936,5.169,-8.326],[0,2.433,2.811],38],
      east:[[14.165,5.748,-8.431],[.268,2.684,2.21],38],
      rear:[[3.742,4.22,19.988],[.17,2.318,6.038],39],
      roof:[[7.47,13.846,-6.84],[0,2.222,2.277],51],
      porch:[[gate+.441,1.663,-4.381],[gate,3.476,.741],67],
      door:[[gate,1.674,-1.592],[gate,1.846,2.137],78]
    };
    Object.assign(cams,school?{
      wind:[[2.843,3.442,-2.918],[2.676,3.692,1.792],50],
      air:[[2.813,1.648,2.585],[2.871,3.451,3.992],78],
      class:[[.247,1.718,1.414],[-3.556,1.638,5.897],76],
      desk:[[1.18,1.602,4.833],[3.716,1.687,1.802],79],
      glass:[[-1.952,1.724,1.742],[-3.361,1.694,-1.315],82]
    }:{
      desk:[[-3.757,1.774,1.269],[-.214,1.507,3.46],83],
      lamp:[[2.167,1.713,2.815],[4.242,1.827,.429],79],
      atrium:[[-1.857,1.632,3.836],[1.937,3.302,1.941],81],
      glass:[[4.15,1.72,1.15],[4.32,1.85,-.74],82],
      books:[[3.962,1.611,2.464],[1.763,1.725,5.21],75]
    });
  }
  if(mode==='camp'){
    const {districtMeshes}=await import('./city/district-world.js');
    const {districtById}=await import('./city/districts.js');
    const camp=await import('./city/camp-exhibition.js');
    site=districtById.get('camp-visitor');
    list.push(...districtMeshes(site));
    options.halls=camp.campRooms;
    options.zOrigin=camp.campOrigin??67;
    if(camp.campGuide)route=[camp.campGuide(camp.campRooms)];
    options.collision='city/camp-exhibition.js';
    decorate=group=>{
      const plates=[];addWaymarks(plates,site.id,'far');
      for(const m of plates)group.add(m);
    };
    cams={
      front:[[1,4.918,47.657],[1,1.675,67.991],42],
      west:[[-18.56,6.736,61.11],[-4.45,2.589,71.55],48],
      east:[[22.73,7.663,59.48],[7.117,2.413,72.489],44],
      rear:[[-4.13,7.379,94.195],[1,2.131,73.486],48],
      roof:[[-4.41,25.41,58.61],[1.0,1.68,70.43],47],
      porch:[[-5.77,1.76,62.385],[-5.77,2.085,68.557],61],
      door:[[-5.77,1.76,67.463],[-5.77,1.895,71.128],77],
      eastgate:[[7.77,1.76,61.52],[7.77,2.194,68.54],56],
      westhall:[[-4.79,1.76,69.137],[-7.49,1.625,72.702],81],
      easthall:[[7.045,1.76,69.401],[9.081,1.795,72.612],82],
      structure:[[-5.72,1.76,69.493],[-5.723,3.231,71.486],88],
      window:[[7.77,1.76,71.068],[7.842,1.83,74.171],79],
      exit:[[-5.77,1.76,71.366],[-5.77,1.976,67.381],79],
      garden:[[7.128,1.76,72.959],[9.593,1.666,74.66],78]
    };
  }
  if(mode==='grid'||mode==='wafer'){
    const grid=mode==='grid';
    site=(await import('./city/architecture/sites.js'))[grid?'gridHall':'waferLab'];
    const wing=await import('./city/architecture/'+(grid?'power':'wafer')+'-studio.js');
    for(const _ of wing.build(list)){}
    owner=mode;route=wing.walks;duty=wing.duty;
    const [x,n]=site.origin;
    const a=grid?1:-1,c=grid?14.29:-14.45,door=grid?3.56:-8;
    options.exhibits=site.extension?.items||[];
    options.collision='city/architecture/gallery-plan.js';
    cams={
      front:[[x,4.664,33.914],[x,3.761,46.553],41],
      west:[[x-12.87,6.792,38.846],[x,3.781,47.96],46],
      east:[[x+12.011,7.128,37.561],[x,3.671,47.334],46],
      rear:[[x+a*1.853,9.647,67.957],[x+a*2.291,2.553,51.457],43],
      roof:[[x+a*9.262,24.295,40.475],[x+a*1.688,1.581,52.992],52],
      porch:[[x+.61,1.763,41.818],[x,3.159,45.836],58],
      door:[[x+.414,1.757,44.513],[x,1.953,47.661],83],
      course:[[x,1.762,46.314],[x+a*2.476,1.736,48.669],79],
      hall:[[x+1.69,1.712,48.232],[x-.652,1.571,46.284],84],
      indoor:[[x-.267,1.758,47.622],[door,1.87,50.834],79],
      exit:[[door,1.72,49.772],[door,1.86,52.484],82],
      turn:[[door,1.763,52.158],[c,1.657,52.431],72],
      entrance:[[c-a*.837,1.761,50.388],[c,2.319,54.662],63],
      side:[[c-a*1.046,1.776,54.926],[c+a*.28,1.74,57.855],86],
      end:[[c-a*.438,1.762,59.211],[c,1.666,62.507],79],
      back:[[c,1.762,58.537],[c,1.847,54.612],74]
    };
    if(!site.extension)for(const key of ['exit','turn','entrance','side','end','back'])delete cams[key];
  }
  if(mode==='fire'||mode==='apron'){
    owner=mode;
    site=(await import('./city/architecture/sites.js')).fire;
    const wing=await import('./city/architecture/firehouse.js');
    const plan=await import('./city/architecture/fire-plan.js');
    for(const _ of wing.firehouse(list)){}
    route=(await import('./city/architecture/visits.js')).walks.filter(t=>t.id==='fire-station');
    duty=plan.turnoutSequence;options.units=plan.units;options.ports=plan.pumpPorts;
    options.collision='city/architecture/fire-plan.js';
    decorate=model=>model.traverse(m=>{
      if(m.userData.motion==='shutter')m.visible=plan.rollDoors.get(m.userData.bay)<.999;
    });
    cams={
      front:[[-27.481,6.871,56.518],[-27.177,6.092,35.617],51],
      west:[[-48.163,7.128,44.13],[-28.096,6.442,34.171],57],
      east:[[-6.087,8.571,45.536],[-27.471,6.661,33.871],49],
      rear:[[-31.765,6.893,11.956],[-27.641,6.14,32.351],58],
      roof:[[-29.559,30.983,37.381],[-27.425,1.634,33.675],44],
      porch:[[-27.448,1.76,44.551],[-27.274,4.073,37.657],62],
      door:[[-24,1.76,40.983],[-24,2.367,37.673],73],
      line:[[-30.683,2.688,44.621],[-29.482,1.476,37.811],57,false],
      tracks:[[-24.082,7.674,44.785],[-28.125,.433,36.963],56,false],
      doors:[[-32.511,1.71,41.079],[-28.311,2.597,37.345],62,false],
      engine:[[-26.442,1.537,39.244],[-26.355,1.297,35.351],55,false],
      ambulance:[[-28.591,1.367,39.447],[-29.297,1.291,35.778],56,false],
      ladder:[[-33.606,1.41,39.667],[-32.576,1.365,35.677],54,false],
      pump:[[-24.372,1.734,33.641],[-25.261,1.487,33.511],86],
      tools:[[-30.958,1.76,32.629],[-31.746,1.539,34.328],84],
      rearRig:[[-27.861,1.76,31.724],[-29.431,1.246,33.447],79],
      window:[[-23.755,1.76,36.255],[-21.769,1.643,37.664],71],
      upper:[[-33.482,5.535,30.303],[-32.612,5.28,33.136],82]
    };
    if(mode==='apron'){
      const {fireEngine}=await import('./city/architecture/fire-engine.js');
      const {street}=await import('./city/architecture/sites.js');
      owner='fire';
      cams={};options.poses={};
      const rigs=plan.units.map(u=>fireEngine(u));
      const deck=new T.Group();
      const floor=([l,r,n,f],h,color)=>{
        const mesh=new T.Mesh(new T.BoxGeometry(r-l,.12,f-n),new T.MeshBasicMaterial({color}));
        mesh.position.set((l+r)/2,h-.06,(n+f)/2);
        deck.add(mesh);
      };
      floor(street.road[0],.0545,0x666e71);
      for(const side of street.sidewalks.slice(0,2))floor(side,.0875,0xbcb4a1);
      floor(site.apron,.098,0x6b6c69);
      for(const [i,u] of plan.units.entries()){
        const d=u.id==='ladder'?-1:1;
        for(const [stage,t] of [['threshold',-.312],['corner',.562],['profile',1.134],['shape',1.134]]){
          const key=u.id+'-'+stage,side=stage==='shape',start=t<0;
          const at=plan.pullOut(u,t,d);
          options.poses[key]={i,t,d,...at};
          cams[key]=[[at.x+d*(start?2.448:side?-.98:3.711),start?2.31:side?1.711:3.459,at.z+(side?5.674:4.743)],
            [at.x,1.261,at.z],side?36:41,side];
        }
      }
      const mark=decorate;
      decorate=model=>{
        mark(model);
        model.add(deck);
        for(const [i,u] of plan.units.entries()){
          const original=model.getObjectByName(u.id);
          if(!original)throw Error(u.id);
          original.parent.remove(original);
          const {root}=rigs[i];
          root.traverse(m=>{if(m.userData.streetSign)m.layers.set(1);});
          model.add(root);
        }
        model.userData.viewPose=name=>{
          const {i,t,d}=options.poses[name];
          for(const [j,u] of plan.units.entries()){
            const rig=rigs[j];
            const drive=i===j;
            const at=plan.pullOut(u,drive?t:-1,d);
            rig.setPose({...at,y:drive&&t>0?.0545:.115});
            rig.steering(drive&&t>0&&t<1?d*Math.atan(2.718*u.scale/3.33):0);
            rig.lights(drive&&t<1);
          }
        };
      };
    }
  }
  if(mode==='gym'){
    const room=await import('./city/architecture/gym.js');
    const {gym}=await import('./city/architecture/sites.js');
    const {stand}=await import('./city/sports-integration.mjs');
    owner=mode;site=gym;route=room.walks;duty=room.duty;
    options.stand=stand;
    options.collision='city/sports-integration.mjs';
    const shell=[];
    for(const _ of room.build(shell)){}
    list.push(...shell.filter(m=>!m.userData.fromStreet));
    const inside=await room.interior.load();
    for(const _ of inside.build(list)){}
    cams={
      front:[[2.34,8.163,100.51],[0,7.33,12.7],44],
      west:[[-75.889,17.995,63.427],[-.82,7.002,3.563],42],
      east:[[76.028,19.283,53.964],[0,7.111,2.773],43],
      rear:[[2.57,13.317,-98.21],[0,7.33,-6.843],42],
      roof:[[39.587,88.661,41.484],[0,7.135,2.178],53],
      porch:[[-17.465,3.246,53.442],[-2.67,7.558,27.883],53],
      door:[[.095,1.687,38.398],[0,4.739,29.106],73],
      skyview:[[4.347,2.244,39.437],[3.909,10.814,29.612],69],
      appointment:[[-6.807,1.61,27.713],[-7.663,1.253,24.85],68],
      aisle:[[-10.46,1.66,16.501],[-10.483,1.782,1.18],77],
      seating:[[-6.05,2.523,-5.681],[-13.791,.913,0],71],
      stairs:[[-10.46,1.632,0],[-14.23,1.527,0],79],
      view:[[-15.015,2.834,3.924],[0,2.82,-.919],78],
      track:[[0,6.21,18.66],[6.132,7.011,1.085],83],
      span:[[24.395,1.75,10.766],[25.8,7.38,-7.905],79],
      glass:[[26.395,1.75,10.798],[37.22,3.65,10.546],73],
      pool:[[24.5,1.638,8.514],[24.5,2.428,-16.828],84],
      court:[[-4.822,1.69,9.73],[0,5.694,-9.417],81],
      exit:[[0,1.7,26.789],[0,2.897,31.667],74]
    };
  }
  if(mode==='police'||mode==='patrol'||mode==='verandah'){
    owner='civic';
    site=(await import('./city/architecture/sites.js')).civic;
    const police=await import('./city/architecture/civic.js');
    const plan=await import('./city/architecture/civic-plan.js');
    if(mode==='verandah'){
      const {blocks}=await import('./city/architecture/blocks.js');
      const {builder}=await import('./city/district-world.js?v=island-streets-1');
      blocks.find(b=>b.id===owner).preview(builder(list));
    }else for(const _ of police.build(list)){}
    route=police.walks;duty=plan.dutyAnchors;options.vehicle=plan.carHome;
    options.collision='city/architecture/civic-plan.js';
    cams={
      front:[[-38.759,6.823,54.637],[-39.885,5.854,34.728],53],
      west:[[-57.282,6.766,43.563],[-39.883,5.368,33.431],57],
      east:[[-24.396,7.486,45.197],[-39.626,6.459,34.153],59],
      rear:[[-42.634,8.42,13.627],[-39.058,5.881,31.984],56],
      roof:[[-39.75,24.532,37.566],[-39.263,1.27,32.715],43],
      porch:[[-38.147,1.76,45.071],[-38.169,4.261,37.15],65],
      door:[[-38.213,1.79,40.164],[-38.17,2.573,37],76],
      arch:[[-42.574,2.221,41.409],[-38.521,3.362,37.393],65,false],
      street:[[-35.295,1.76,42.234],[-39.878,3.371,37.33],66,false],
      forecourt:[[-40.742,6.625,44.016],[-39.898,.151,36.477],61,false],
      waiting:[[-38.563,1.76,36.373],[-35.307,1.244,34.059],78],
      counter:[[-37.439,1.76,36.011],[-39.211,1.536,33.273],77],
      clerk:[[-39.895,1.695,32.691],[-38.279,1.439,37.392],72],
      window:[[-37.85,1.76,35.064],[-36.14,1.71,37.326],65],
      duty:[[-37.641,1.76,30.956],[-36.52,1.548,29.651],86],
      exit:[[-40.531,1.76,30.093],[-42.414,1.418,30.667],76],
      bay:[[-42.869,1.76,40.696],[-42.893,1.895,35.288],65,false],
      car:[[-41.231,1.632,38.176],[-43.126,1.037,34.891],63,false],
      tail:[[-42.015,1.79,31.041],[-43.089,1.367,34.741],58,false]
    };
    if(mode==='verandah'){
      const {front,west,east,roof,porch,arch,street}=cams;
      cams={front,west,east,roof,porch,arch,street,
        eastWalk:[[-31.86,1.76,42.886],[-38.17,2.914,38.42],69,false],
        westWalk:[[-44.417,1.76,42.886],[-38.17,2.914,38.42],69,false],
        shield:[[-38.17,2.529,43.001],[-38.17,4.954,38.55],45,false]};
    }
    if(mode==='patrol'){
      const {civicCar}=await import('./city/architecture/civic-car.js');
      const rig=civicCar();cams={};options.poses={};
      for(const [key,t] of [['door',-.497],['turn',.496],['street',1.054],['shape',1.054],['rear',1.054]]){
        const pose=plan.civicDeparture(t),{x,z}=pose;
        const side=key==='shape',back=key==='rear';
        options.poses[key]={t,...pose};
        cams[key]=[[x+(back?-3.546:side?-.366:2.844),side?1.355:2.227,z+(side?4.703:3.631)],
           [x,1.039,z],side?35:39,side];
      }
      decorate=model=>{
        const m=model.getObjectByName('community-service');
        m.parent.remove(m);rig.root.traverse(a=>{if(a.userData.architecture==='signs')a.layers.set(1);});
        model.add(rig.root);
        const deck=new T.Mesh(new T.BoxGeometry(25,.173,10),new T.MeshBasicMaterial({color:0x667072}));
        deck.position.set(-38,-.017,42.562);model.add(deck);
        model.userData.viewPose=name=>{
          const p=options.poses[name];
          rig.setPose({...p,y:p.t<0?.094:.07});rig.steering(p.t>0&&p.t<1?.604:0);rig.lights(p.t<1);
        };
      };
    }
  }
  if(mode==='market'){
    const shop=await import('./city/architecture/market.js');
    const {marketSite}=await import('./city/architecture/sites.js');
    const {marketScreens,buildNeighborhoodMarket}=await import('./city/neighborhood-market.js');
    const {buildRainCourt}=await import('./city/rain-court.js');
    const {builder}=await import('./city/district-world.js');
    const b=builder(list);
    function surface(pos,color,words=false){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();
      const m=new T.Mesh(g,new T.MeshLambertMaterial({color,side:T.DoubleSide}));
      if(words){m.layers.set(1);m.userData.streetSign=true;}
      list.push(m);
    }
    buildNeighborhoodMarket(b,surface,(p,c)=>surface(p,c,true));
    buildRainCourt(b,surface);
    for(const _ of shop.build(list)){}
    site=marketSite;owner='market';route=shop.walks;duty=shop.marketDuty;
    options.screens=marketScreens;options.collision='city/neighborhood-market.js';
    cams={
      front:[[12.996,2.391,44.655],[12.85,2.104,36.002],39],
      west:[[5.277,4.457,39.826],[12.81,2.026,34.081],38],
      east:[[19.712,5.183,38.736],[12.863,2.036,34.409],41],
      rear:[[12.759,3.996,24.918],[12.85,2.129,34.428],36],
      roof:[[15.898,10.848,36.138],[12.863,1.414,34.148],54],
      porch:[[12.821,1.617,40.257],[12.85,2.761,37.379],62],
      door:[[12.764,1.721,38.452],[12.82,2.314,34.12],74],
      canopy:[[12.852,1.751,36.257],[12.85,3.871,34.325],85],
      cross:[[12.955,1.679,34.386],[12.857,4.353,34.211],78],
      westPanel:[[13.27,1.587,34.728],[11.774,3.177,34.637],78],
      eastPanel:[[12.494,1.643,35.289],[14.127,3.083,34.624],82],
      greens:[[13.291,1.615,34.245],[11.845,1.213,33.995],74],
      fruit:[[12.443,1.659,34.107],[13.855,1.264,33.965],79],
      court:[[12.813,1.784,33.488],[12.825,1.153,30.638],67],
      passage:[[12.744,1.714,31.289],[12.851,2.331,34.683],83],
      marker:[[12.801,1.659,33.137],[12.825,.35,35.647],71]
    };
  }
  if(mode==='clinic'){
    owner=mode;
    site=(await import('./city/architecture/sites.js')).clinic;
    const wing=await import('./city/architecture/clinic.js');
    for(const _ of wing.build(list)){}
    // The opaque door and the exterior stay on the street. Include
    // the room normally streamed at the sill in the model handoff.
    if(wing.interior){
      const inside=await wing.interior.load();
      for(const _ of inside.build(list)){}
    }
    const clinic=await import('./city/hospital-lobby.js');
    route=wing.walks;duty=wing.duty;equipment=clinic.clinicPoints;
    options.exhibits=site.gallery?.items||[];
    options.collision='city/hospital-lobby.js';
    cams={
      front:[[.09,4.01,15.187],[0,4.661,-2.57],44],
      west:[[-12.67,5.114,9.87],[0,4.479,-3.575],46],
      east:[[11.057,6.672,10.997],[0,4.183,-3.053],48],
      rear:[[3.166,6.879,-21.68],[.035,4.25,-2.218],42],
      roof:[[1.989,29.93,6.476],[.406,.927,-11.691],61],
      porch:[[.17,1.765,6.129],[.014,3.284,-1.079],67],
      door:[[0,1.755,1.568],[0,1.708,-2.961],81],
      ward:[[-1.866,1.756,-3.106],[-3.283,1.335,-5.586],73],
      lobby:[[-1.29,1.731,-1.067],[-3.651,1.441,-2.395],82],
      window:[[3.556,1.744,-.731],[3.628,1.864,1.733],81],
      opening:[[.107,1.75,-3.858],[0,1.837,-7.038],76],
      cross:[[-6.196,1.764,-16.35],[.82,2.212,-15.887],69]
    };
    if(site.gallery)Object.assign(cams,{
      terrace:[[0,1.775,-7.293],[.423,1.481,-14.286],84],
      pond:[[-.345,1.781,-8.282],[-3.117,1.126,-11.736],78],
      gate:[[.4,1.762,-15.458],[0,1.905,-19.237],72],
      hall:[[.707,1.765,-19.129],[-.577,1.69,-22.726],84],
      part:[[.934,1.762,-22.124],[-1.25,1.725,-23.147],84],
      exit:[[0,1.762,-19.328],[0,1.863,-14.662],79]
    });
  }
  if(mode==='book-void'){
    const {mall}=await import('./city/architecture/mall.js');
    site=(await import('./city/architecture/sites.js')).mall;
    for(const _ of mall(list)){}
    owner='mall';
    route=(await import('./city/architecture/visits.js')).walks.filter(w=>w.id==='shopping-centre');
    const {x,z,tip}=site.well;
    const west=x-1.15,aisle=z-.41;
    cams={
      front:[[-12,2.226,42.034],[-12,3.476,37.144],65],
      window:[[-12.312,1.76,34.912],[-13.84,2.2,35.077],74],
      sign:[[-11.836,1.76,33.075],[-13.911,2.246,35.077],76],
      test:[[west,1.76,aisle],[west,tip,aisle-.001],71],
      fromCafe:[[x-.61,1.76,z-.279],[west-.39,4.56,aisle],86],
      roof:[[x-.41,1.77,z-.712],[x,tip,z],64,true]
    };
  }
  if(mode==='air'){
    const {airfield}=await import('./city/architecture/sites.js');
    const {blocks}=await import('./city/architecture/blocks.js');
    const port=await blocks.find(b=>b.site===airfield).load();
    const core=await import('./city/airport-landside.js?v=city-airport-landside-1');
    site=airfield;owner=site.id;route=port.walks;duty=port.duty;
    options.apron=core.apron;options.vehicles=core.vehicles;options.water=core.rainBasin;
    options.collision='city/airport-landside.js';
    const arrival=[];
    for(const _ of port.build(arrival)){}
    list.push(...arrival.filter(m=>!m.userData.fromStreet));
    const workshop=await port.interior.load();
    for(const _ of workshop.build(list)){}
    cams={
      front:[[-36.364,4.978,51.043],[-37.545,3.852,63.739],45],
      west:[[-55.656,8.931,50.15],[-37.32,2.657,66.63],43],
      east:[[-19.931,7.633,54.952],[-37.17,2.788,66.73],44],
      rear:[[-32.63,5.793,92.39],[-37.289,2.479,72.145],42],
      roof:[[-35.512,22.432,62.831],[-37.52,3.114,67.723],59],
      porch:[[-37.534,1.71,58.793],[-37.383,2.858,63.59],68],
      door:[[-37.511,1.659,61.607],[-37.49,2.364,65.611],82],
      checkin:[[-37.45,1.674,64.232],[-40.655,1.656,68.362],73],
      fall:[[-36.746,1.531,63.956],[-38.698,2.121,65.519],79],
      up:[[-38.179,1.667,64.244],[-38.581,4.283,65.696],78],
      pool:[[-37.584,1.701,65.122],[-38.836,.665,65.541],76],
      seats:[[-36.959,1.481,67.571],[-37.762,1.932,65.377],78],
      glass:[[-34.205,1.525,66.428],[-26.945,1.673,68.738],68],
      passage:[[-35.686,1.692,69.263],[-35.942,1.563,71.788],69],
      entry:[[-36.7,1.68,73.799],[-34.681,1.496,74.366],71],
      claim:[[-38.113,1.633,74.272],[-39.93,1.246,71.433],73],
      approach:[[-37.682,1.686,71.851],[-38.595,2.075,75.785],71],
      exit:[[-37.634,1.688,66.469],[-37.52,1.899,62.929],76],
      apron:[[-15.923,10.148,41.541],[-31.869,2.218,66.954],53],
      bridge:[[-22.16,6.257,53.351],[-24.81,1.762,59.689],55],
      interior:[[-24.851,1.666,57.038],[-24.804,1.533,61.372],76],
      bin:[[-24.679,1.616,59.414],[-26.186,2.037,60.68],75],
      tug:[[-31.416,1.481,66.186],[-30.808,.783,64.291],69],
      fleet:[[-45.42,2.418,55.686],[-40.323,.928,58.249],47],
      wing:[[-33.441,2.072,65.849],[-25.678,1.64,70.645],49],
      airTurn:[[-36.559,1.725,74.231],[-39.564,1.798,75.821],72],
      airDoor:[[-39.559,1.733,73.819],[-39.592,1.958,76.853],69],
      airThrough:[[-39.828,1.724,76.274],[-39.414,1.728,81.883],78],
      airRib:[[-40.849,1.76,78.053],[-38.103,1.526,78.049],67],
      airFan:[[-40.849,1.76,81.1365],[-38.103,1.556,81.1365],67],
      airCeiling:[[-40.38,1.713,76.856],[-39.541,3.212,80.146],77],
      airReturn:[[-39.584,1.76,82.042],[-39.592,1.647,75.823],72],
      airSite:[[-49.673,6.127,88.313],[-38.858,2.06,76.177],51],
      airBack:[[-39.942,2.056,92.239],[-39.547,1.742,82.825],47],
      windowLeft:[[-24.706,1.76,59.264],[-27.042,1.627,59.988],49],
      windowRight:[[-24.721,1.76,59.984],[-22.55,1.604,59.988],49],
      fullSection:[[-31.557,2.606,57.514],[-24.901,1.762,59.959],52],
      fan:[[-27.534,.866,67.965],[-27.29,.81,69.36],46],
      tip:[[-32.108,2.811,73.668],[-28.87,1.72,72.056],56],
      windshield:[[-23.666,1.938,64.265],[-25.526,1.446,66.3],52],
      plane:[[-16.32,4.612,60.288],[-25.647,1.499,70.558],41],
      nose:[[-25.333,1.87,63.071],[-25.573,1.429,66.74],74],
      engine:[[-29.626,1.18,65.859],[-27.915,1.211,68.984],48],
      profile:[[-18.944,2.424,70.692],[-25.599,1.604,70.667],61],
      tail:[[-27.073,4.276,86.091],[-25.412,2.026,70.412],36],
      ground:[[-12.81,14.51,79.35],[-27.945,1.874,69.804],51]
    };
  }
  if(mode==='fleet'){
    const {parkedCar,scooter,tug,trolley}=await import('./city/architecture/ground-service.js');
    const {vehicles}=await import('./city/airport-landside.js?v=city-airport-landside-1');
    const {walks,duty:markers}=await import('./city/architecture/terminal.js');
    const group=[parkedCar(),scooter(),tug(),trolley()];
    list.push(...group.map(t=>t.root));
    site={id:'aviation-terminal',vehicles};route=walks;duty=markers;
    options.collision='city/airport-landside.js';
    options.anchors=group.map(r=>[r.root.name,r.root.children.filter(m=>m.name&&m.name!=='contact').map(m=>[m.name,m.position.toArray()])]);
    const bay=({x,z},a,b,fov)=>{
      const at=([u,y,v])=>[x+u,y,z+v];
      return [at(a),at(b),fov];
    };
    cams={
      front:bay(vehicles.car,[-3.011,1.948,-4.48],[0.01,0.882,-0.437],36),
      rear:bay(vehicles.car,[3.494,1.913,4.28],[0.0,0.774,0.334],31),
      car:bay(vehicles.car,[4.609,1.346,-0.61],[-0.023,0.773,0.025],35),
      hood:bay(vehicles.car,[-0.456,1.317,-4.362],[0.0,0.816,-1.64],39),
      windscreen:bay(vehicles.car,[2.032,1.629,-2.584],[0.067,1.234,-0.554],34),
      kerb:bay(vehicles.car,[-6.018,2.77,-3.413],[-0.81,0.784,-0.056],38),
      scooter:bay(vehicles.scooter,[-2.769,1.317,-1.365],[-0.054,0.734,-0.06],36),
      profile:bay(vehicles.scooter,[-2.974,0.966,0.274],[-0.015,0.716,-0.04],34),
      shield:bay(vehicles.scooter,[-0.891,1.027,-2.58],[-0.04,0.842,-0.351],33),
      tug:[[-27.309,2.076,67.474],[-30.543,.914,64.18],35],
      roof:[[-30.71,6.234,65.511],[-30.764,.413,64.18],38],
      cart:[[-31.367,1.354,69.136],[-30.816,.931,64.143],37],
      trailer:[[-33.943,1.484,65.981],[-31.854,.536,64.213],42],
      lock:[[-31.55,.626,65.341],[-31.531,.339,64.184],32],
      cab:[[-28.969,1.551,66.124],[-30.281,1.146,64.219],42],
      service:[[-33.822,1.979,60.945],[-30.739,.975,64.192],39]
    };
  }
  if(mode==='pier'){
    const {harbour}=await import('./city/architecture/sites.js');
    const {blocks}=await import('./city/architecture/blocks.js');
    const port=await blocks.find(b=>b.site===harbour).load();
    const service=await import('./city/passenger-service.js?v=city-passenger-service-1');
    const {pierPlane}=await import('./city/passenger-pier.js?v=city-passenger-service-1');
    site=harbour;owner=site.id;route=port.walks;duty=port.duty;
    options.collision=['city/passenger-service.js','city/passenger-pier.js'];
    options.deck=pierPlane;
    options.hallPosts=service.hallPosts;
    options.seats=service.benches;
    options.berth=service.ferryPose;
    equipment=[service.ferryCounter,service.passageChart,service.helm];
    for(const _ of port.build(list)){}
    cams={
      shore:[[87.503,2.718,68.102],[92.48,2.268,59.063],43],
      front:[[92.315,2.681,70.519],[92.219,2.047,61.634],42],
      west:[[80.122,2.485,60.877],[91.945,1.972,58.224],42],
      east:[[103.281,2.779,59.87],[93.519,1.873,58.160],43],
      rear:[[92.543,2.165,45.623],[92.28,2.054,55.266],39],
      roof:[[90.171,15.457,58.618],[92.427,1.854,58.352],44],
      walkway:[[96.455,1.78,65.168],[91.745,1.954,57.951],56],
      arch:[[92.558,1.811,63.858],[92.341,3.386,61.207],55],
      badge:[[98.162,2.603,60.419],[95.821,2.951,60.301],44],
      arcade:[[93.912,1.713,60.072],[90.394,2.532,55.801],72],
      overhead:[[90.858,1.72,58.94],[92.121,3.936,57.773],85],
      waiting:[[90.713,1.841,60.355],[94.733,1.179,60.112],62],
      clearing:[[92.338,1.89,59.727],[92.353,1.783,54.023],68],
      westRing:[[90.348,.883,55.197],[89.956,.53,54.70],50],
      eastRing:[[94.192,.883,55.197],[94.584,.53,54.70],50],
      leftBay:[[91.629,1.907,56.77],[89.948,1.925,54.58],55,true],
      rightBay:[[93.413,1.907,56.77],[94.497,1.925,54.58],55,true],
      window:[[91.535,1.946,56.729],[89.878,2.182,54.564],65],
      desk:[[92.521,1.811,57.722],[89.891,1.599,56.876],66],
      helm:[[92.926,1.879,57.746],[94.914,1.658,56.843],73],
      edge:[[95.706,1.894,60.662],[99.804,1.957,60.307],65],
      canopy:[[100.231,2.547,60.406],[94.53,2.556,59.24],51],
      hall:[[104.277,4.884,62.658],[91.97,2.232,58.028],39],
      jetty:[[109.482,3.611,73.067],[110.795,.968,58.064],42],
      coast:[[104.217,14.387,81.225],[105,1.327,58.868],47],
      bow:[[107.513,1.781,58.782],[113.567,2.145,55.828],46],
      profile:[[116.863,2.497,66.642],[117.247,2.188,55.759],43],
      wheelhouse:[[110.343,2.654,59.246],[114.908,3.14,55.753],36],
      sea:[[123.86,1.382,47.119],[118.038,2.091,55.618],49],
      vesselSide:[[118.151,2.895,44.286],[117.192,2.184,55.764],42],
      vesselWest:[[105.322,2.616,55.633],[115.411,2.281,55.764],38],
      vesselEast:[[128.843,2.671,55.764],[118.771,2.344,55.764],42],
      vesselTop:[[117.444,13.376,55.868],[117.382,1.744,55.767],41],
      vesselPort:[[109.648,4.51,49.277],[116.926,2.172,55.694],43],
      water:[[121.818,.648,49.566],[118.518,1.984,55.018],43],
      between:[[112.479,1.931,55.717],[118.909,1.83,55.723],77,true],
      seatsShip:[[114.517,2.084,55.771],[118.936,1.829,55.539],80,true],
      sideShip:[[117.176,2.084,55.394],[115.677,1.989,58.741],77,true],
      through:[[117.559,2.017,59.002],[117.631,2.024,55.741],61,true],
      wheelFront:[[118.281,3.66,56.205],[122.119,3.549,56.205],79,true],
      promenade:[[114.4,3.287,57.327],[119.38,3.122,57.127],76,true],
      stair:[[112.294,2.743,53.118],[113.225,1.739,54.814],56],
      gateEnd:[[110.375,1.691,55.668],[112.721,1.574,55.766],59],
      mast:[[118.713,7.51,59.755],[117.442,3.025,55.693],54]
    };
  }
  if(mode==='farm'){
    const garden=await import('./city/architecture/farm.js');
    const plan=await import('./city/architecture/farm-plan.js');
    site=(await import('./city/architecture/sites.js')).farm;
    owner=site.id;route=garden.walks;duty=garden.duty;
    for(const _ of garden.build(list)){}
    equipment=plan.tables;
    options.plants=plan.plants;options.carrier=plan.cartPose;
    options.collision=['city/architecture/farm-plan.js'];
    cams={
      front:[[.405,2.5,13.751],[.27,1.779,-.131],40],
      stand:[[-6.12,2.486,10.48],[.425,1.824,.208],42],
      west:[[-11.731,2.66,.075],[0,1.813,-.116],39],
      east:[[12.164,2.705,1.127],[1.738,1.743,-.344],44],
      rear:[[.176,2.72,-14.026],[.16,1.748,-3.211],41],
      roof:[[.356,13.53,.442],[.353,.168,-.105],52],
      crown:[[6.369,7.337,7.501],[0,2.974,0],43],
      edge:[[.212,2.305,6.352],[-1.122,2.669,2.422],57],
      crest:[[-2.495,3.317,5.293],[.535,2.924,2.716],33],
      westBed:[[-1.6,1.793,2.891],[-1.6,1.533,-2.487],69],
      eastBed:[[1.6,1.79,-2.91],[1.6,1.58,2.678],66],
      lattice:[[-1.604,1.852,.42],[-2.087,3.695,.126],74],
      between:[[1.58,1.777,1.312],[-2.169,2.373,-.271],74],
      detail:[[-1.515,1.329,1.335],[-.283,1.203,1.109],55],
      bench:[[-5.593,1.836,-2.813],[-2.773,1.042,-4.141],49],
      cistern:[[-1.552,1.706,-3.115],[-1.342,1.182,-4.368],57],
      harvest:[[2.552,1.759,-2.619],[2.913,1.147,-4.588],65],
      fleet:[[7.924,1.706,2.789],[4.978,.963,-.518],43],
      bonnet:[[5.141,1.031,2.639],[5.121,1.025,-.01],43],
      cartSide:[[8.44,1.248,-.395],[5.069,1.037,-.38],41],
      load:[[6.716,1.92,-2.92],[5.116,.933,-.397],42],
      back:[[5.142,1.236,-3.429],[5.132,1.016,-1.096],47],
      cab:[[6.538,1.522,.914],[4.999,1.044,.138],56],
      driver:[[5.131,1.598,-.42],[5.115,1.483,.94],72,true],
      windscreen:[[5.237,1.427,1.507],[5.15,1.338,-.071],59,true]
    };
  }
  if(mode==='sky'){
    const wing=await import('./city/architecture/sky-studio.js');
    const plan=await import('./city/architecture/sky-plan.js');
    site=(await import('./city/architecture/sites.js')).skyDeck;owner=site.id;
    route=wing.walks;duty=wing.duty;
    equipment=[plan.telescope,plan.log,plan.orrery];
    for(const _ of wing.build(list)){}
    const [x,z]=site.instrument,[sunX,sunZ]=plan.orrery.position;
    cams={
      west:[[-14.816,3.664,.457],[0,2.017,-.11],36],
      north:[[1.013,3.516,-13.677],[.151,2.294,-.03],39],
      east:[[14.81,3.165,-.24],[0,2.29,.1],36],
      south:[[1.462,3.225,14.814],[.016,2.362,-.064],37],
      front:[[-9.305,3.361,9.713],[.312,2.168,-.356],38],
      rear:[[10.902,3.327,-8.349],[.268,2.379,.21],42],
      roof:[[4.122,15.971,2.977],[0,1.101,0],39],
      dome:[[7.557,3.479,-3.519],[x,3.054,z],52],
      opening:[[1.965,3.665,-5.281],[x,3.064,z],55],
      axis:[[1.906,1.366,1.936],[x,2.37,-.551],77],
      rim:[[2.175,6.375,2.625],[x,3.16,z],60],
      clock:[[-6.739,3.371,-1.658],[-4.02,3.304,-1.59],57],
      mast:[[-1.481,3.765,.444],[-4.01,3.287,-1.621],48],
      inside:[[x+.467,1.752,z+.399],[x+.533,4.513,z],91],
      objective:[[1.976,1.784,-3.528],[x,2.938,z-.697],56],
      pier:[[3.893,1.836,-.156],[x,1.991,z],88],
      arc:[[-4.918,1.751,.395],[0,2.176,0],68],
      desk:[[-1.202,1.751,-.733],[-2.242,1.32,-2.33],70],
      planets:[[sunX+.124,1.897,sunZ+2.223],[sunX,1.246,sunZ-.027],63]
    };
  }
  if(mode==='transfer'){
    const wing=await import('./city/architecture/spaceport.js');
    const plan=await import('./city/architecture/port-plan.js');
    site=(await import('./city/architecture/sites.js')).spaceCentre;owner=site.id;
    route=wing.walks;duty=wing.duty;
    equipment=plan.devices.map(([unit])=>unit);
    for(const _ of wing.build(list)){}
    const [w,e,n,b]=site.hall;
    decorate=model=>{
      const panels=[];
      model.traverse(m=>{if(m.userData.roofPanel)panels.push(m);});
      model.userData.viewPose=name=>{for(const p of panels)p.visible=name!=='plan';};
    };
    cams={
      west:[[-22.177,4.821,-.387],[w,3.563,0],42,false],
      front:[[-23.048,8.781,24.788],[0,6.81,-.429],36,false],
      skyline:[[-5.545,7.984,-28.56],[0,6.844,-.278],36,false],
      east:[[22.006,7.081,-17.421],[0,6.711,.021],40,false],
      rear:[[-16.27,5.845,-11.359],[-6.616,3.675,-.219],42,false],
      roof:[[-5.101,18.423,.823],[-5.686,1.74,0],42,false],
      plan:[[.013,24.183,.076],[0,1.74,0],46,true],
      pad:[[2.623,4.081,.086],[e,3.461,-.04],91,false],
      south:[[.208,5.831,11.821],[-5.411,3.26,0],42,false],
      gate:[[-15.711,3.499,.121],[w,3.305,.018],77,false],
      orbit:[[-13.95,5.776,-1.329],[w,5.73,-.073],43,false],
      crane:[[-9.218,2.232,.087],[-5.575,4.566,-.368],66,false],
      ceiling:[[-5.811,1.663,.085],[-5.988,6.296,-.32],83,false],
      inside:[[-9.863,1.59,-.069],[-1.449,2.122,.106],73,false],
      console:[[-5.615,1.615,.753],[-5.855,1.581,-3.628],63,false],
      suit:[[-7.725,1.7,1.192],[-7.614,1.179,4.314],60,false],
      capsule:[[-3.598,1.346,.332],[-3.999,1.213,4.109],55,false],
      stairs:[[1.19,2.275,-2.62],[-2.785,2.161,-1.497],74,false],
      padView:[[1.31,4.193,9.835],[5.928,6.665,-1.08],77,false]
    };
    if(site.gallery){
      const g=site.gallery;
      const [l,r,n,w]=g.floor,x=-g.x,y=1.797,z=-(g.front+g.end)*.5;
      Object.assign(cams,{
        north:[[-8.652,5.744,n-9.336],[x,2.641,z],40,false],
        wing:[[-14.161,5.21,z-2.761],[x,2.583,z],39,false],
        window:[[3.949,2.572,z-.579],[x,1.979,z],52,false],
        seam:[[x,1.756,-1.237],[x,1.514,-7.711],70,false],
        aisle:[[x,1.732,w-.637],[x-.431,1.514,n+.225],79,false],
        returnView:[[x+.517,y,n+.622],[x-.695,1.745,w+.313],77,false],
        last:[[x,y,n+2.704],[x,1.625,n],72,false],
        pendant:[[x+.714,1.43,w-.679],[x-.434,3.432,z],78,false],
        footprint:[[x+.073,11.695,z+.317],[x,1.392,z],Math.atan((w-n+.5)/19)*360/Math.PI,false]
      });
      for(const [i,t] of g.items.entries()){
        const aim=[-t.x,1.429,-t.z];
        cams['piece'+i]=[[x+1.549,1.577,-t.z],aim,47,false];
        cams['detail'+i]=[[x+1.256,1.67,-t.z+.185],aim,35,false];
        cams['aspect'+i]=[[x+.913,1.979,-t.z+.985],aim,46,false];
      }
    }
  }
  if(mode==='curb'||mode==='approach'){
    const simplified=mode==='approach';
    site=(await import('./city/architecture/sites.js')).busLine;
    const {stops,canopies}=await import('./city/architecture/shuttle-plan.js');
    const {stopFurniture,dispatch,restArea}=await import('./city/architecture/shuttle-stop.js');
    const {walks,duty:ports}=await import('./city/architecture/shuttle-studio.js');
    const {studio}=await import('./city/architecture/studio.js');
    route=walks;duty=ports;
    options.canopies=canopies;
    if(simplified){
      const {blocks}=await import('./city/architecture/blocks.js');
      const {builder}=await import('./city/district-world.js?v=island-streets-1');
      blocks.find(b=>b.site===site).preview(builder(list));
    }
    options.collision='city/architecture/shuttle-plan.js';
    cams={};
    for(const stop of stops){
      const {id,i}=stop;
      if(!simplified){
        const kit=studio(list,0,0,0,44);
        stopFurniture(kit,stop);
        if(!i)dispatch(kit);
        kit.finish();
      }
      const [x,y,z,w,d]=canopies[i],direction=i===2?-1:1;
      const point=(a,b,c)=>[x+a*direction,b,z+direction*c];
      const far=i?7.278:9.127;
      const add=(key,eye,target,fov)=>{cams[id+'-'+key]=[point(...eye),point(...target),fov,false];};
      add('front',[.066,2.073,i?far:5.048],[0,i===2?1.74:1.985,0],i?38:61);
      add('left',[-far*.672,2.683,far*.694],[0,i===2?1.76:1.952,0],42);
      add('right',[far*.654,2.097,far*.713],[0,i===2?1.76:1.942,0],44);
      add('back',[.907,2.387,-far],[0,1.788,0],35);
      add('side',[far*.837,2.193,.483],[0,1.921,0],43);
      add('roof',[-far*.459,far*.885,far*.443],[0,2.387,0],38);
      add('rim',[w*.455,1.68,1.684],[.183,y+.121,0],68);
      const [a,,c]=stop.map.mount();
      cams[id+'-map']=[[a,1.714,c+2.143*direction],[a,1.678,c],55,false];
      const [u,,v]=stop.pole.mount();
      cams[id+'-signal']=[[u+.413*direction,1.774,v+1.871*direction],[u,1.688,v],57,false];
    }
    if(!simplified){
      const waiting=studio(list,0,0,0,44);
      restArea(waiting);waiting.finish();
    }
    cams.desk=[[-49.607,1.677,44.594],[-50.016,1.279,42.483],68,false];
    cams.junction=[[-51.588,4.357,46.697],[-48.511,1.688,45.376],83,false];
  }
  if(mode==='island-rail'||mode==='tube'){
    // Inspect the actual service rigs. Use the same scale, lens, eye height
    // and platform side for the two bodies. Only their longitudinal axes differ.
    const tube=mode==='tube',parts=[];
    let stops;
    if(tube){
      const {trainModel}=await import('./city/architecture/metro-train.js');
      for(const _ of trainModel(parts)){}
      stops=(await import('./city/architecture/metro-plan.js')).platforms;
    }else{
      const {build}=await import('./city/architecture/station-studio.js');
      for(const _ of build(parts)){}
      stops=(await import('./city/station-line.js')).islandPlatforms;
    }
    const train=parts.find(q=>q.name===(tube?'metro-coach':'island-coach'));
    list.push(train);
    const set=(name='open')=>{
      const reverse=name.startsWith('reverse');
      const from=stops[0],to=stops.find(stop=>stop.id===from.next)||stops[1];
      const state={z:(reverse?to:from).z,destination:(reverse?from:to).id,open:name.startsWith('shut')?0:1};
      train.rig.sync(state);
      train.rotation.set(0,0,0);
      train.position.set(0,0,0);
      train.updateMatrixWorld(true);
    };
    decorate=model=>{
      model.userData.viewPose=set;
      set();
    };
    const orient=([x,y,z])=>tube?[-z,y,x]:[x,y,z];
    const view=(eye,target,fov)=>[orient(eye),orient(target),fov,false];
    cams={
      front:view([9.57,1.733,.043],[0,1.406,0],39),
      threeQuarter:view([8.397,3.459,7.623],[.272,1.283,.091],39),
      side:view([0,1.716,11.834],[0,1.414,0],39),
      shutSide:view([0,1.716,11.834],[0,1.414,0],39),
      reverseSide:view([0,1.716,11.834],[0,1.414,0],39),
      rear:view([-9.183,1.712,-.042],[0,1.402,0],39),
      reverseCorner:view([-8.291,3.377,-7.683],[-.192,1.221,-.073],39),
      roof:view([-3.872,9.122,5.852],[0,1.463,0],41),
      boarding:view([-.372,1.631,4.021],[.012,1.479,0],58),
      shutBoarding:view([-.372,1.631,4.021],[.012,1.479,0],58),
      bogies:view([3.004,.536,2.987],[2.905,.498,.183],47),
      cabin:view([-.036,1.719,0],[3.314,1.416,0],82),
      reverseCabin:view([.032,1.719,.002],[-3.314,1.416,0],82),
      doors:view([.141,1.543,-.324],[.004,1.427,1.172],88),
      shutDoors:view([.141,1.543,-.324],[.004,1.427,1.172],88),
      seats:view([.041,1.613,-.241],[1.836,1.044,.581],72)
    };
    options.platform=tube?'-x':'+z';
  }
  if(mode==='coach'){
    const {makeShuttle}=await import('./city/architecture/shuttle-coach.js');
    const {shuttlePose,shuttleEnvelope,shuttleStops}=await import('./city/shuttle.js?v=city-shuttle-1');
    const rig=makeShuttle();
    list.push(rig);
    options.envelope=shuttleEnvelope;
    options.destinations=shuttleStops;
    const set=(name='open')=>{
      const closed=name.startsWith('shut'),reverse=name.startsWith('reverse');
      const pose=shuttlePose(reverse?1:0,0);
      rig.rig.sync({pose,platform:reverse?1:0,destination:reverse?2:1,open:closed?0:1});
      rig.rotation.set(0,0,0);
      rig.position.set(0,0,0);
      rig.updateMatrixWorld(true);
    };
    decorate=model=>{
      model.userData.viewPose=set;
      set();
    };
    cams={
      front:[[.014,1.437,5.368],[0,1.179,.149],39,false],
      rear:[[-.044,1.448,-5.373],[0,1.171,-.112],39,false],
      left:[[-3.909,1.718,3.687],[0,1.17,.018],39,false],
      right:[[3.711,1.671,3.901],[0,1.207,.011],39,false],
      side:[[4.62,1.762,.006],[0,1.179,0],38,false],
      shutSide:[[4.62,1.762,.006],[0,1.179,0],38,false],
      reverseSide:[[-4.62,1.762,.006],[0,1.179,0],38,false],
      reverseFront:[[-3.937,1.783,-3.494],[0,1.217,.029],39,false],
      roof:[[2.48,5.732,-2.754],[.028,1.487,.023],36,false],
      corner:[[2.816,1.369,2.369],[.41,1.511,.751],57,false],
      sill:[[1.961,.613,-.31],[.539,.376,.048],53,false],
      wheel:[[1.792,.462,1.254],[.568,.359,.832],47,false],
      cabin:[[.014,1.529,0],[.014,1.439,1.088],86,false],
      reverseCabin:[[0,1.529,0],[0,1.439,-1.088],86,false],
      doors:[[0,1.529,0],[.69,1.431,-.117],97,false],
      shutDoors:[[0,1.529,0],[.69,1.431,-.117],97,false],
      aisle:[[1.735,1.402,-.476],[.075,1.258,.243],63,false],
      seat:[[.46,1.649,-.228],[-.174,.882,.839],71,false],
      handrail:[[-.263,1.482,.206],[.47,1.858,-.67],60,false]
    };
  }
  if(mode==='rail-treads'){
    const {build}=await import('./city/architecture/station-studio.js');
    const {islandPlatforms,railFrame}=await import('./city/station-line.js');
    const {stationSite}=await import('./city/architecture/sites.js');
    const {bend,radius}=stationSite;
    for(const _ of build(list)){}
    const train=list.find(q=>q.name==='island-coach');
    const path=options.distanceByView={};
    cams={};
    const take=(name,distance,eye,aim,fov)=>{
      path[name]=distance;
      const [x,z,yaw]=railFrame(distance),a=Math.cos(yaw),b=Math.sin(yaw);
      const inFrame=([u,h,v])=>[x+u*a+v*b,h,z-u*b+v*a];
      cams[name]=[inFrame(eye),inFrame(aim),fov,false];
    };
    const mid=bend+radius*Math.PI/4;
    for(const [name,d] of [['straight',bend-6.62],['enter',bend],['curve',mid]]){
      take(name+'Bearing',d,[1.662,.292,2.446],[1.689,.342,.721],39);
      take(name+'Opposite',d,[1.644,.264,-2.396],[1.691,.35,-.721],39);
      if(name==='straight')take(name+'Side',d,[4.617,5.711,9.458],[.5,1.268,0],43);
      else take(name+'Side',d,[.034,1.611,11.824],[0,1.356,0],39);
    }
    take('branch',mid,[.061,13.944,.148],[.031,0,0],44);
    take('track',mid,[8.975,3.547,6.114],[1.533,1.154,.135],48);
    take('return',mid,[-9.731,3.588,6.712],[-1.88,1.047,.106],47);
    decorate=model=>{
      const show=name=>train.rig.sync({z:path[name],open:0,destination:islandPlatforms[2].id});
      model.userData.viewPose=show;
      show('curveSide');
    };
  }
  if(mode==='metro-entry'){
    const {platforms}=await import('./city/architecture/metro-plan.js');
    const {buildMetroStation,buildMetroGround}=await import('./city/metro.js');
    const {builder}=await import('./city/district-world.js');
    site=(await import('./city/architecture/sites.js')).metroLine;
    const b=builder(list);
    buildMetroGround(b);
    cams={};
    options.collision='city/architecture/metro-plan.js';
    options.openings=platforms.map(p=>p.stair.opening);
    addWaymarks(list,site.id,'far');
    for(const p of platforms){
      buildMetroStation(b,p);
      const t=p.stair,key=p.id.slice(6),l=t.end-t.top;
      const point=(u,h,v)=>{
        const [x,z]=t.point(t.top+u,t.axis?v:-v);
        return [x,h-site.datum,z];
      };
      const take=(name,eye,at,fov)=>cams[key+'-'+name]=[point(...eye),point(...at),fov,false];
      take('front',[-6.392,1.708,0],[.71,1.57,0],44);
      take('pavement',[-4.492,1.688,3.341],[1.87,1.49,0],47);
      take('avenue',[-4.492,1.688,-3.341],[1.87,1.49,0],47);
      take('side',[l/2,2.26,7.526],[l/2,1.631,0],39);
      take('roof',[l+2.465,6.138,3.372],[l/2,1.789,0],54);
      take('back',[l+5.2,1.732,1.484],[l-.153,1.736,0],46);
      take('stair',[-1.253,1.731,0],[l*.55,-1.269,0],76);
      take('climb',[l-.21,-2.223,.017],[0,.986,0],59);
    }
  }
  if(!cams)throw Error('Unknown comparison '+mode);
  const model=batchMeshes(list);
  if(owner){
    const plates=[];addWaymarks(plates,owner,'near');
    for(const m of plates)model.add(m);
  }
  model.traverse(m=>{
    if(!m.isMesh)return;
    if(m.userData.active||m.userData.architecture==='light')m.visible=false;
    if(m.userData.streetSign)m.layers.set(1);
  });
  decorate?.(model);
  model.updateMatrixWorld(true);
  const record={id:mode,site,origin,modelUnits:'metre',cameras:cams,guideInWorld:route,fixtures:equipment,duty,...options};
  return {model,cams,record};
}
export async function shoot(mode){
  const {model,cams,record}=await parts(mode);
  const scene=new T.Scene();
  scene.background=new T.Color(0xd4e8e7);
  const carpet=new T.Mesh(new T.PlaneGeometry(500,500),new T.MeshBasicMaterial({color:0xeed9b8}));
  carpet.rotation.x=-Math.PI*.5;carpet.position.y=mode==='fleet'?.049:-.017;
  if(mode==='metro-entry'){
    // The normal flat photographic backdrop would seal the two stairwells.
    const edge=([l,r,n,f])=>new T.Path().moveTo(l,-n).lineTo(l,-f).lineTo(r,-f).lineTo(r,-n).closePath();
    const street=new T.Shape(edge([-50,95,-65,99]).getPoints());
    street.holes=record.openings.map(edge);
    carpet.geometry.dispose();
    carpet.geometry=new T.ShapeGeometry(street);
    carpet.position.y=.098-record.site.datum;
  }
  if(mode==='pier'){
    // Use the same land height as the walking visitor. The ocean is
    // already in the pier model. Keep this backdrop out of the GLB.
    const {walkingHeight}=await import('./city/terrain.js?v=city-seabed-2');
    carpet.position.y=-.58;
    const land=new T.PlaneGeometry(53,37,150,100).rotateX(-Math.PI/2).translate(105,0,60);
    const a=land.attributes.position;
    for(let i=0;i<a.count;i++)a.setY(i,walkingHeight(a.getX(i),a.getZ(i))-.009);
    scene.add(new T.Mesh(land,carpet.material));
  }
  scene.add(carpet,model,new T.HemisphereLight(0xfff8de,0xecd7ae,2.11));
  const key=new T.DirectionalLight(0xfff6e5,1.76);
  key.position.set(-8,18,-10);scene.add(key);
  const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  renderer.setSize(1120,720);
  const camera=new T.PerspectiveCamera(40,1120/720,.031,450);
  window.drawFrame=name=>{
    model.userData.viewPose?.(name);
    const [eye,look,fov,inside]=cams[name];
    camera.fov=fov;camera.position.set(...eye);camera.lookAt(...look);
    if(inside===true||(![false].includes(inside)&&!['front','west','east','rear','roof','porch','door'].includes(name)))camera.layers.disable(1);
    else camera.layers.enable(1);
    camera.updateProjectionMatrix();
    renderer.render(scene,camera);
    return renderer.domElement.toDataURL('image/png').split(',')[1];
  };
  return record;
}
