import {
  AmbientLight, DirectionalLight, Group, OrthographicCamera, Scene, WebGLRenderer
} from './vendor/three.module.js';
import { GLTFLoader } from './vendor/loaders/GLTFLoader.js';
import { createSoftwareRenderer } from './galaxy-software-renderer.js';

export function createSolarRenderer(onChange) {
  const canvas = document.createElement('canvas');
  const attributes = {alpha:true, antialias:true, powerPreference:'low-power'};
  let renderer;
  try {
    const context = canvas.getContext('webgl2', attributes);
    if (context) renderer = new WebGLRenderer({canvas,context,...attributes});
  } catch {
    // A driver can expose a context without supporting renderer initialization.
  }
  const software = renderer ? null : createSoftwareRenderer();
  const loader = new GLTFLoader();
  const scene = new Scene();
  const camera = new OrthographicCamera(0, 1, 0, -1, 1, 4200);
  camera.position.z = 2000;
  const key = new DirectionalLight(0xffffff, 2.2);
  key.position.set(-450, 600, 900);
  scene.add(new AmbientLight(0xffffff, .72), key);
  const models = new Map();
  let available = true;
  let size = '';

  canvas.addEventListener('webglcontextlost', () => {
    available = false;
    onChange();
  });

  function load(id, path = './assets/space/' + id + '.glb') {
    return loader.loadAsync(new URL(path, import.meta.url).href)
      .then(({scene: body}) => {
        if (software) {
          models.set(id, software.prepare(body));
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
    for (const {id, x, y, d, radius, spin=0} of bodies) {
      const model = models.get(id);
      if (!model) continue;
      model.visible = true;
      // NASA normalizes the solid body to a radius of about 500 units.
      // Saturn's ring meshes extend past that radius.
      model.scale.setScalar(radius / 500);
      model.position.set(x, -y, d * 150);
      model.rotation.set(-pitch, -yaw, 0);
      model.children[0].rotation.y=-spin;
    }
    renderer.render(scene, camera);
    target.drawImage(renderer.domElement, 0, 0, width, height);
  }

  return {load, has, render, get unavailable() { return !available; }};
}
