import {
  AmbientLight, DirectionalLight, Group, Matrix4, OrthographicCamera, Scene, WebGLRenderer
} from './vendor/three.module.js';
import { createSoftwareRenderer } from './galaxy-software-renderer.js';

export function createSolarRenderer(onChange,{study=false}={}) {
  const canvas = document.createElement('canvas');
  if(study)canvas.className='city-solar-buffer';
  const attributes = {alpha:true, antialias:true, powerPreference:'low-power'};
  let renderer;
  try {
    const context = canvas.getContext('webgl2', attributes);
    if (context) renderer = new WebGLRenderer({canvas,context,...attributes});
  } catch {
    // A driver can expose a context without supporting renderer initialization.
  }
  const software = renderer ? null : createSoftwareRenderer();
  let loader,orbit,coarse,full;
  const scene = new Scene();
  const camera = new OrthographicCamera(0, 1, 0, -1, 1, 4200);
  camera.position.z = 2000;
  const key = new DirectionalLight(0xffffff, 2.2);
  key.position.set(-450, 600, 900);
  scene.add(new AmbientLight(0xffffff, .72), key);
  const models = new Map(), sources = new Map();
  const attitude = new Matrix4();
  let available = true, disposed = false;
  let size = '';

  canvas.addEventListener('webglcontextlost', () => {
    available = false;
    if (!disposed) onChange();
  });

  function load(id, path = './assets/space/' + id + '.glb', signal, small=false) {
    // Standalone lessons retain their full GLBs. The island shares a sphere
    // and only fetches visible surfaces, cancelling on exit.
    let request;
    if(study){
      orbit??=import('./city/orbit-lod.js').then(m=>m.orbitModels(!!software));
      request=orbit.then(load=>disposed?null:load(id,signal,small));
    }else{
      loader??=import('./vendor/loaders/GLTFLoader.js').then(m=>new m.GLTFLoader());
      request=loader.then(l=>disposed?null:l.loadAsync(new URL(path,import.meta.url).href));
    }
    return request
      .then(asset => {
        if (!asset) return;
        const body=asset.scene;
        if (disposed) { release(body); return; }
        if(small){
          sources.set(id,body);
          coarse??=asset.smallSphere();full=body.children[0].geometry;
        }
        if (software) {
          models.set(id, software.prepare(body));
          if(study)scene.add(body);
          onChange();
          return;
        }
        const model = new Group();
        model.add(body);
        model.visible = false;
        models.set(id, model);
        scene.add(model);
        onChange();
      });
  }

  // Replace just the globe's map. No second set of meshes, no duplicate
  // CPU raster after a close-up, and no uploads after leaving the exhibit.
  async function sharpen(id,signal){
    const body=sources.get(id);
    if(!body||disposed)return;
    const {materialMap}=await import('./city/orbit-lod.js');
    if(disposed||signal.aborted)return;
    const next=await materialMap(id,signal);
    if(disposed||signal.aborted){
      next.dispose();next.image.close?.();return;
    }
    const material=body.children[0].material;
    const key=material.emissiveMap?'emissiveMap':'map',old=material[key];
    material[key]=next;
    if(software)models.set(id,software.prepare(body));
    old.dispose();old.image.close?.();sources.delete(id);
    onChange();
  }

  function has(id) {
    return available && models.has(id);
  }

  function render(target, bodies, {width, height, ratio, pitch, yaw}) {
    if (!available || !bodies.some(body => has(body.id))) return;
    if (software) {
      for (const body of [...bodies].sort((a,b) => a.d-b.d)) {
        const meshes = models.get(body.id);
        if (meshes) software.drawBody(target,{...body,meshes},{width,height,ratio,pitch,yaw});
      }
      return;
    }
    const dimensions = [width, height, ratio].join('/');
    if (size !== dimensions) {
      size = dimensions;
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
      camera.right = width;
      camera.bottom = -height;
      camera.updateProjectionMatrix();
    }
    for (const model of models.values()) model.visible = false;
    for (const {id, x, y, d, radius, spin=0,basis} of bodies) {
      const model = models.get(id);
      if (!model) continue;
      model.visible = true;
      // NASA normalizes the solid body to a radius of about 500 units.
      // Saturn's ring meshes extend past that radius.
      model.scale.setScalar(radius / 500);
      model.position.set(x, -y, d * 150);
      if(basis){
        const [a,b,c]=basis;
        model.setRotationFromMatrix(attitude.set(
          a[0],b[0],c[0],0, a[1],b[1],c[1],0, a[2],b[2],c[2],0, 0,0,0,1));
      }else model.rotation.set(-pitch, -yaw, 0);
      // A supplied basis already includes the sidereal spin. Applying
      // the legacy child rotation too would cancel the globe's rotation.
      model.children[0].rotation.y=basis?0:-spin;
      if(coarse&&basis)model.children[0].children[0].geometry=radius<24?coarse:full;
    }
    renderer.render(scene, camera);
    if(coarse)for(const body of models.values())body.children[0].children[0].geometry=full;
    target.drawImage(renderer.domElement, 0, 0, width, height);
  }

  function release(group) {
    const textures=new Set(),geometries=new Set();
    group.traverse(node=>{
      if(node.geometry)geometries.add(node.geometry);
      for(const material of [node.material].flat()){
        if(!material)continue;
        for(const item of Object.values(material))if(item?.isTexture)textures.add(item);
        material.dispose();
      }
    });
    for(const geometry of geometries)geometry.dispose();
    for(const texture of textures){texture.dispose();texture.image?.close?.();}
  }
  function dispose(){
    if(disposed)return;
    available=false;disposed=true;
    release(scene);coarse?.dispose();
    scene.clear();models.clear();sources.clear();
    renderer?.dispose();renderer?.forceContextLoss();
    canvas.width=canvas.height=1;
  }
  return {load, sharpen, has, render, dispose, get root(){return scene;}, get cpuOnly(){return !!software;},get unavailable() { return !available; }};
}
