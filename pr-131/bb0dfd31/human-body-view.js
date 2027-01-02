import * as THREE from 'three';
import { GLTFLoader } from './vendor/loaders/GLTFLoader.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { BLOOD_ROUTE, ORGANS, SYSTEMS } from './human-body-data.js';
import { fullCamera, torsoCamera, organAppearance } from './human-body-state.js';
import { forEachBoundCorner, frameOrgan } from './human-body-framing.js';

const base = 'assets/human/';
const startAxis = new THREE.Vector3(0, 1, 0);
const frameTarget = ({step, organ}) => BLOOD_ROUTE[step]?.view ?? organ;

function makeFlow(entry) {
  const path = new THREE.CatmullRomCurve3(entry.points.map(point => new THREE.Vector3(...point)));
  const material = new THREE.MeshBasicMaterial({
    color: entry.color, transparent: true, opacity: .88, depthTest: false, depthWrite: false
  });
  const line = new THREE.Mesh(new THREE.TubeGeometry(path, 72, .0027, 6, false), material);
  const group = new THREE.Group();
  line.renderOrder = 10;
  group.add(line);
  const count = Math.max(2, Math.round(path.getLength() / .19));
  const head = new THREE.ConeGeometry(.008, .019, 9);
  for (let i = 1; i <= count; i++) {
    const at = i / (count + 1);
    const arrow = new THREE.Mesh(head, material);
    arrow.position.copy(path.getPointAt(at));
    arrow.quaternion.setFromUnitVectors(startAxis, path.getTangentAt(at).normalize());
    arrow.renderOrder = 11;
    group.add(arrow);
  }
  const tracer = new THREE.Mesh(new THREE.SphereGeometry(.009, 12, 10),
    new THREE.MeshBasicMaterial({color: entry.color, transparent:true, depthTest: false, depthWrite: false}));
  tracer.visible = false;
  tracer.renderOrder = 13;
  group.add(tracer);
  return {group, path, material, tracer};
}

// Plain body page and the island use the same model. A temporary exhibit can
// cancel downloads and account for geometry without taking ownership of it.
export async function createBodyView(container, marker, onPick, onCamera, onFailure, {signal, onResources, frames, light} = {}) {
  signal?.throwIfAborted();
  const webglCanvas = document.createElement('canvas');
  const options = {alpha:true, antialias:true, powerPreference:'low-power'};
  const context = webglCanvas.getContext('webgl2', options);
  let renderer;
  if (context) {
    renderer = new THREE.WebGLRenderer({...options, canvas:webglCanvas, context});
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
  } else {
    const {HumanCanvasRenderer} = await import('./human-canvas-renderer.js');
    signal?.throwIfAborted();
    renderer = new HumanCanvasRenderer();
  }
  container.dataset.renderer = context ? 'webgl' : 'canvas';
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  container.append(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, .025, 14);
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.rotateSpeed = .65;
  controls.minDistance = .26;
  controls.maxDistance = 5.3;
  controls.minPolarAngle = .13;
  controls.maxPolarAngle = Math.PI - .13;
  scene.add(new THREE.HemisphereLight(0xffeee0, 0x516b7e, 2.1));
  const key = new THREE.DirectionalLight(0xffdbc3, 2.35);
  key.position.set(-2, 3, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xb6e5ff, 1.7);
  rim.position.set(1.8, 1.6, -2.5);
  scene.add(rim);

  const loader = new GLTFLoader();
  const parts = new Map();
  const boundsByPart = new Map();
  const models = new Map();
  const flow = BLOOD_ROUTE.map(makeFlow);
  for (const ray of flow) scene.add(ray.group);
  let state = {system: 'all', organ: null, step: null};
  let framedBounds = null;
  let viewportHeight = 0;
  let frame = 0;
  let destroyed = false;
  let pendingBytes = 0;

  function report() {
    if (!onResources || destroyed) return;
    // The alternate canvas renderer owns five RGBA-sized buffers and
    // four float components per projected vertex, including cached meshes.
    let scratch = pendingBytes;
    if (!context) {
      scratch += canvas.width * canvas.height * 20;
      scene.traverse(object => {
        if (object.isMesh) scratch += object.geometry.attributes.position.count * 16;
      });
    }
    onResources(scene, !context, scratch);
  }

  function getCamera() { return [...camera.position.toArray(), ...controls.target.toArray()]; }

  function setCamera(view) {
    framedBounds = null;
    camera.position.fromArray(view);
    controls.target.fromArray(view, 3);
    controls.update();
    schedule();
  }

  function updateMarker() {
    const bounds = boundsByPart.get(state.organ);
    if (!bounds || !parts.get(state.organ)?.visible) {
      marker.hidden = true;
      return;
    }
    const center = bounds.getCenter(new THREE.Vector3()).project(camera);
    if (center.z < -1 || center.z > 1 || Math.abs(center.x) > .96 || Math.abs(center.y) > .96) {
      marker.hidden = true;
      return;
    }
    const {clientWidth: width, clientHeight: height} = container;
    const xAt = x => (x + 1) * width / 2;
    const yAt = y => (1 - y) * height / 2;
    let left = xAt(center.x), right = left, top = yAt(center.y), bottom = top;
    forEachBoundCorner(bounds, point => {
      point.project(camera);
      if (point.z < -1 || point.z > 1) return;
      left = Math.min(left, xAt(point.x));
      right = Math.max(right, xAt(point.x));
      top = Math.min(top, yAt(point.y));
      bottom = Math.max(bottom, yAt(point.y));
    });

    const label = ORGANS[state.organ].name;
    if (marker.textContent !== label) marker.textContent = label;
    marker.hidden = false;
    const {offsetWidth: labelWidth, offsetHeight: labelHeight} = marker;
    const {clamp, lerp} = THREE.MathUtils;
    const inset = 10, gap = 15, toolbarBottom = 60;
    const centerX = xAt(center.x), centerY = yAt(center.y);
    const candidates = [
      {room:width - inset - right - gap - labelWidth, x:right + gap, y:centerY - labelHeight / 2, tipX:lerp(centerX,right,.56), tipY:centerY},
      {room:left - gap - labelWidth - inset, x:left - gap - labelWidth, y:centerY - labelHeight / 2, tipX:lerp(centerX,left,.56), tipY:centerY},
      {room:height - inset - bottom - gap - labelHeight, x:centerX - labelWidth / 2, y:bottom + gap, tipX:centerX, tipY:lerp(centerY,bottom,.56)},
      {room:top - gap - labelHeight - toolbarBottom, x:centerX - labelWidth / 2, y:top - gap - labelHeight, tipX:centerX, tipY:lerp(centerY,top,.56)}
    ];
    const placement = candidates.slice(0,2).sort((a,b) => b.room - a.room).find(item => item.room >= 0) ||
      candidates.slice(2).sort((a,b) => b.room - a.room).find(item => item.room >= 0);
    if (!placement || width < labelWidth + inset * 2 || height < toolbarBottom + labelHeight + inset) {
      marker.hidden = true;
      return;
    }

    const labelX = clamp(placement.x, inset, width - labelWidth - inset);
    const labelY = clamp(placement.y, toolbarBottom, height - labelHeight - inset);
    const startX = clamp(placement.tipX - labelX, 1, labelWidth - 1);
    const startY = clamp(placement.tipY - labelY, 1, labelHeight - 1);
    const dx = placement.tipX - labelX - startX;
    const dy = placement.tipY - labelY - startY;
    marker.style.left = labelX + 'px';
    marker.style.top = labelY + 'px';
    marker.style.setProperty('--leader-x', startX + 'px');
    marker.style.setProperty('--leader-y', startY + 'px');
    marker.style.setProperty('--leader-length', Math.hypot(dx,dy) + 'px');
    marker.style.setProperty('--leader-angle', Math.atan2(dy,dx) + 'rad');
  }

  function render(time) {
    frame = 0;
    if (destroyed) return;
    if (frames?.skip(time)) return schedule();
    if (context && light) {
      const ratio = Math.min(devicePixelRatio, 1.65) * (light() ? .68 : 1);
      if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio);
    }
    renderer.render(scene, camera);
    frames?.paint();
    updateMarker();
  }

  function schedule() {
    if (!destroyed && !frame) frame = requestAnimationFrame(render);
  }

  function resize() {
    const {clientWidth: width, clientHeight: height} = container;
    if (destroyed || !width || !height) return;
    const changed = camera.aspect !== width / height || viewportHeight !== height;
    viewportHeight = height;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    if (changed && onResources) {
      try { report(); } catch { dispose(); onFailure(); return; }
    }
    if (changed && focusBounds(framedBounds)) onCamera();
    schedule();
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  controls.addEventListener('change', () => { renderer.invalidate?.(); schedule(); });
  function manualCameraChanged() {
    framedBounds = null;
    onCamera();
  }
  controls.addEventListener('end', manualCameraChanged);
  // Page scroll remains available over the model. Use the buttons, Ctrl+wheel, or pinch to zoom.
  canvas.addEventListener('wheel', event => {
    if (!event.ctrlKey) event.stopImmediatePropagation();
  }, {capture: true, passive: true});

  let down;
  canvas.addEventListener('pointerdown', event => {
    down = event.isPrimary && event.button === 0 ? [event.pointerId, event.clientX, event.clientY] : null;
  });
  canvas.addEventListener('pointercancel', () => { down = null; });
  canvas.addEventListener('pointerup', event => {
    if (!down || down[0] !== event.pointerId) return;
    const move = Math.hypot(event.clientX - down[1], event.clientY - down[2]);
    down = null;
    if (move > 7) return;
    const bounds = canvas.getBoundingClientRect();
    const position = new THREE.Vector2((event.clientX - bounds.left) / bounds.width * 2 - 1,
      (bounds.bottom - event.clientY) / bounds.height * 2 - 1);
    const ray = new THREE.Raycaster();
    ray.setFromCamera(position, camera);
    const targets = SYSTEMS[state.system].parts.map(id => parts.get(id)).filter(mesh => mesh?.visible);
    const hits = ray.intersectObjects(targets, false);
    const focused = state.step === null && hits.find(hit => hit.object.name === state.organ);
    const pick = (focused || hits[0])?.object;
    if (pick) onPick(pick.name);
  });

  function tuneParts() {
    for (const [id, mesh] of parts) {
      if (id === 'body') continue;
      const {visible, selected, opacity, foreground} = organAppearance(state, id);
      mesh.visible = visible;
      mesh.material.opacity = opacity;
      // Keep the selection at full opacity and draw it after the translucent surroundings.
      // Three compiles OPAQUE into the shader. Switching from the full body
      // to a cutaway must use the same shader as reopening the cutaway.
      const transparent = opacity < 1 || foreground;
      if (mesh.material.transparent !== transparent) {
        mesh.material.transparent = transparent;
        mesh.material.needsUpdate = true;
      }
      mesh.material.depthWrite = opacity === 1;
      mesh.material.emissive.setHex(selected ? 0xffb29b : 0x000000);
      mesh.material.emissiveIntensity = selected ? .35 : 0;
      mesh.renderOrder = selected ? 4 : 0;
    }
    flow.forEach((ray, index) => {
      ray.group.visible = state.system === 'circulation' && (state.step === null || state.step === index);
      ray.material.opacity = state.step === null && state.organ ? .22 : .92;
      ray.tracer.visible = false;
    });
    renderer.invalidate?.();
    schedule();
  }

  async function source(file) {
    if (!signal) return loader.loadAsync(base + file);
    const response = await fetch(base + file, {signal});
    if (!response.ok) throw new Error('Unable to load ' + file);
    const bytes = await response.arrayBuffer();
    signal.throwIfAborted();
    pendingBytes += bytes.byteLength;
    report();
    // Keep the input in the meter until its decoded geometry is registered.
    return {scene:(await loader.parseAsync(bytes, base)).scene, size:bytes.byteLength};
  }

  function load(file) {
    if (models.has(file)) return models.get(file);
    const promise = source(file).then(gltf => {
      if (destroyed) { release(gltf.scene); return; }
      gltf.scene.traverse(mesh => {
        if (!mesh.isMesh) return;
        if (!Object.hasOwn(ORGANS, mesh.name) && mesh.name !== 'body') return;
        const isBody = mesh.name === 'body';
        const material = new THREE.MeshStandardMaterial({
          color: isBody ? 0x899fa4 : ORGANS[mesh.name].color,
          roughness: isBody ? .68 : .49, metalness: .03,
          transparent: isBody, opacity: isBody ? .13 : 1, depthWrite: !isBody
        });
        mesh.material = material;
        boundsByPart.set(mesh.name, new THREE.Box3().setFromObject(mesh));
        parts.set(mesh.name, mesh);
      });
      scene.add(gltf.scene);
      report();
      if (gltf.size) { pendingBytes -= gltf.size; report(); }
      tuneParts();
    });
    models.set(file, promise);
    return promise;
  }

  function focusBounds(bounds) {
    if (!bounds || !viewportHeight) return false;
    setCamera(frameOrgan(bounds, camera, controls.target, viewportHeight, controls.maxDistance));
    framedBounds = bounds;
    return true;
  }

  function focusBloodChest() {
    const heart = boundsByPart.get('heart');
    const lungs = boundsByPart.get('lungs');
    if (!heart || !lungs) return false;
    setCamera(torsoCamera);
    return focusBounds(heart.clone().union(lungs));
  }

  function zoom(factor) {
    const move = camera.position.clone().sub(controls.target);
    move.setLength(THREE.MathUtils.clamp(move.length() * factor, controls.minDistance, controls.maxDistance));
    camera.position.copy(controls.target).add(move);
    controls.update();
    schedule();
    manualCameraChanged();
  }

  function rotate(azimuth, polar) {
    const offset = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    offset.theta += azimuth;
    offset.phi = THREE.MathUtils.clamp(offset.phi + polar, controls.minPolarAngle, controls.maxPolarAngle);
    camera.position.setFromSpherical(offset).add(controls.target);
    controls.update();
    schedule();
    manualCameraChanged();
  }

  function keydown(event) {
    const direction = {
      ArrowLeft: [-.19, 0], ArrowRight: [.19, 0], ArrowUp: [0, -.16], ArrowDown: [0, .16]
    }[event.key];
    if (direction) {
      event.preventDefault();
      rotate(...direction);
    } else if (event.key === '+' || event.key === '-') {
      event.preventDefault();
      zoom(event.key === '+' ? .8 : 1.25);
    }
  }
  container.addEventListener('keydown', keydown);

  function release(root) {
    // Arrows share one geometry. Disposing the renderer alone does not
    // dispose application buffers or unlink meshes from late GLB loads.
    const owned = new Set();
    root.traverse(item => {
      if (!item.isMesh) return;
      owned.add(item.geometry);
      for (const material of [item.material].flat()) {
        owned.add(material);
        if (material.map) owned.add(material.map);
      }
    });
    for (const resource of owned) resource.dispose();
    root.clear();
  }
  function dispose() {
    if (destroyed) return;
    destroyed = true;
    signal?.removeEventListener('abort', dispose);
    if (frames) window.removeEventListener('island-display', schedule);
    container.removeEventListener('keydown', keydown);
    canvas.removeEventListener('webglcontextlost', lost);
    cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    controls.dispose();
    release(scene);
    models.clear(); parts.clear(); boundsByPart.clear();
    renderer.dispose();
    if (context && !context.isContextLost()) renderer.forceContextLoss?.();
    canvas.width = canvas.height = 1;
    canvas.remove();
    marker.hidden = true;
    onResources?.(null);
  }
  function lost(event) {
    event.preventDefault();
    dispose();
    onFailure();
  }
  signal?.addEventListener('abort', dispose, {once:true});
  if (frames) window.addEventListener('island-display', schedule);
  canvas.addEventListener('webglcontextlost', lost, {once:true});
  setCamera(fullCamera);
  resize();

  try {
    signal?.throwIfAborted();
    await load('model-outline.glb');
    signal?.throwIfAborted();
  } catch (error) {
    dispose();
    throw error;
  }

  return {
    getCamera, setCamera, focusBloodChest, zoom, resize, dispose,
    focusOrgan: id => focusBounds(boundsByPart.get(id)),
    preset(view) { setCamera(view === 'torso' ? torsoCamera : fullCamera); onCamera(); },
    loadSystem: system => Promise.all(Object.values(SYSTEMS)
      .filter(group => group.model && (system === 'all' || group === SYSTEMS[system]))
      .map(group => load(group.model))),
    select(change) {
      if (frameTarget(state) !== frameTarget(change)) framedBounds = null;
      state = change;
      tuneParts();
    },
    follow(step, progress) {
      const ray = flow[step];
      ray.tracer.visible = true;
      ray.tracer.position.copy(ray.path.getPointAt(progress));
      schedule();
    }
  };
}
