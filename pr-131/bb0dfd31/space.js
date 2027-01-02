import {phaseFrom,withPhase} from './phase-observation.js';
import {dockPhaseComparison,describePhaseControls,phoneOverviewScale} from './phase-comparison.js';
import {illumination,phaseName,lockedRotation,drawPhaseDisk} from './phase-math.js';
import {watchRenderHealth} from './render-health.js';
const $=s=>document.querySelector(s), angleInput=$('#position');
let angle=phaseFrom(new URL(location.href)),playing=false,last=0,moon,earth,renderer,scene,camera,controls,closeView=false;
const viewport=$('#viewport');
const orbitPreview=$('#orbit-preview');
const orbitMoon=$('#orbit-preview-moon');
const modelStatus=$('#loading');
angleInput.value = angle;
dockPhaseComparison($('#phase-compare'),$('#phase-mobile-slot'),matchMedia('(max-width:600px)'));
const presets=[...document.querySelectorAll('[data-angle]')];
const topics={maria:['沒有海水的海','月面深色區域稱為「月海」，是古老熔岩形成的平原。明暗交界隨月相移動，月海本身卻留在同一個位置。這是光照與地形的不同。','full-moon.jpg','滿月與地球大氣；國際太空站實拍，NASA，2019。','https://science.nasa.gov/moon/composition/'],ice:['極區的黑暗角落','月球沒有我們熟悉的河流與海洋，但部分極區撞擊坑內有水冰的證據。太陽長期照不到的地方非常寒冷，有利於保存水冰。並不是整個月球背面都沒有陽光。','moon-water.jpg','NASA 月球水冰資料圖；科學可視化，不是一般彩色實拍。','https://science.nasa.gov/moon/moon-water-and-ices/'],earth:['如果地球只有十公分','月球直徑約 2.73 公分，卻要放在約 3 公尺外，才接近地月平均距離的比例。畫面把兩者拉近，讓你更容易操作；平均中心距離約 384,400 公里。','earth-moon.jpg','NASA / Galileo，1992 年；多波段影像合成，顏色與對比經增強。月球在前景，不可用畫面間距量測地月距離。','https://science.nasa.gov/resource/the-earth-moon-system/'],apollo:['在月面留下足跡','1969 年，阿波羅 11 號將人類帶到月球。照片裡的國旗有水平桿支撐，皺褶不代表有風吹動。仔細看影像，也能把直覺與證據分開。','apollo-flag.jpg','NASA / Apollo 11，Aldrin 與國旗；Armstrong 攝，1969。','https://www.nasa.gov/image-article/apollo-11-moonwalk/']};
let origin;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)$('#play').click();last=0});
document.querySelectorAll('[data-topic]').forEach(b=>b.onclick=()=>{origin=b;const t=topics[b.dataset.topic];$('#title').textContent=t[0];$('#body').textContent=t[1];$('#photo').src='assets/'+t[2];$('#photo').alt=t[3];$('#credit').textContent=t[3];$('#source').href=t[4];$('#detail').showModal()});
$('#close').onclick=()=>$('#detail').close();$('#detail').addEventListener('close',()=>origin?.focus());
function updatePhase() {
  const radians = angle * Math.PI / 180;
  const lit = illumination(angle);
  const name = phaseName(angle);
  const percent = Math.round(lit * 100);
  orbitMoon.setAttribute('transform', `translate(${202 + 77 * Math.cos(radians)} ${138 - 77 * Math.sin(radians)})`);
  orbitPreview.setAttribute('aria-label', `從北方俯視的地月軌道示意。太陽方向在右，目前為${name}。`);
  $('#fraction').textContent = `可見月面受光約 ${percent}%`;
  $('#phase-name').textContent = name;
  $('#explain').textContent = lit < .02
    ? '月球位於地球朝向太陽的一側，受光面大多背向我們。'
    : name === '滿月' ? '地球看見月球幾乎完整的受光面，因此是滿月。'
    : lit > .98 ? '受光面幾乎朝向地球，月相已接近滿月。'
    : '月球的一半被太陽照亮；我們從地球看過去，只看見其中一部分。';
  describePhaseControls(angleInput, presets, angle, name, percent);
  const ctx = $('#phase').getContext('2d');
  if (ctx) drawPhaseDisk(ctx, radians);
  if (!moon) return;
  const previousPosition = moon.position.clone();
  moon.position.set(7 * Math.cos(radians), 0, -7 * Math.sin(radians));
  moon.rotation.y = lockedRotation(angle);
  if (closeView) {
    camera.position.add(moon.position.clone().sub(previousPosition));
    controls.target.copy(moon.position);
    controls.update();
  }
}

function checkpoint() {
  const next = withPhase(new URL(location.href), angle);
  if (next) {try {history.replaceState(history.state, '', next)} catch {}}
}
function setPlaying(value) {
  playing=value;
  last=0;
  $('#play').textContent=value?'Ⅱ 暫停變化':'▶ 看一個月的變化';
  $('#play').setAttribute('aria-pressed',String(value));
}
function selectAngle(degree) {
  if (playing) setPlaying(false);
  angle=degree; angleInput.value=degree; updatePhase();
}
angleInput.oninput=()=>selectAngle(+angleInput.value);
angleInput.addEventListener('change',checkpoint);
document.querySelectorAll('[data-angle]').forEach(b=>b.onclick=()=>{selectAngle(+b.dataset.angle);checkpoint()});
$('#play').onclick=()=>{setPlaying(!playing);if(!playing)checkpoint()};
// The Moon route builder reads location in a document capture handler. Save a
// live playback frame before that handler builds the outgoing return link.
for (const event of ['pointerdown','focusin','click','contextmenu']) {
  window.addEventListener(event,e=>{
    const link=e.target.closest?.('a[href]');
    if (link && link.origin===location.origin) checkpoint();
  },true);
}
function reset() {
  closeView = false;
  const scale = matchMedia('(max-width:600px)').matches
    ? phoneOverviewScale(viewport.clientWidth, viewport.clientHeight) : 1;
  camera.position.set(0, 12 * scale, 19 * scale);
  controls.target.set(0, 0, 0);
  if (!renderer.domElement.hidden) $('#mode').textContent = '3D 軌道視角';
  controls.update();
}

let health, creationError = '';
function show2D(reason) {
  if (renderer) renderer.domElement.hidden = true;
  if (controls) controls.enabled = false;
  orbitPreview.removeAttribute('hidden');
  viewport.removeAttribute('data-model');
  $('#mode').textContent = '平面軌道圖';
  modelStatus.textContent = reason === 'context-lost'
    ? '3D 暫時中斷。可繼續用平面軌道圖比較月相。'
    : '3D 無法載入。可以用平面軌道圖、月相按鈕與滑桿繼續操作。';
  document.querySelectorAll('.tools button').forEach(button => button.disabled = true);
}

function show3D() {
  orbitPreview.setAttribute('hidden', '');
  viewport.setAttribute('data-model', '3d');
  renderer.domElement.hidden = false;
  controls.enabled = true;
  $('#mode').textContent = closeView ? '月球近看 · 展示角度' : '3D 軌道視角';
  modelStatus.textContent = '拖曳可旋轉，滾輪或雙指可縮放，也可以用下方按鈕切換視角。';
  document.querySelectorAll('.tools button').forEach(button => button.disabled = false);
}

async function start3D() {
  modelStatus.textContent = '3D 載入中。可先在平面軌道圖比較月相。';
  try {
    const [THREE, {OrbitControls}] = await Promise.all([import('three'), import('./vendor/OrbitControls.js')]);
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(42, 1, .1, 250);
    const canvas = document.createElement('canvas');
    canvas.hidden = true;
    canvas.addEventListener('webglcontextcreationerror', event => creationError = event.statusMessage || '');
    renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true});
    health = watchRenderHealth(canvas, {
      isLost: () => renderer.getContext().isContextLost(),
      onUnavailable: show2D,
      onRestored: () => { modelStatus.textContent = '3D 正在恢復。平面軌道圖仍可使用。'; }
    });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    viewport.append(canvas);
    controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.minDistance = 3;
    controls.maxDistance = 42;
    controls.enablePan = false;
    controls.enabled = false;
    reset();

    scene.add(new THREE.AmbientLight(0xffffff, .12));
    const sunlight = new THREE.DirectionalLight(0xffefd0, 3);
    sunlight.position.set(100, 0, 0);
    scene.add(sunlight);

    const loader = new THREE.TextureLoader();
    function sphere(radius, color, src) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 48, 32),
        new THREE.MeshStandardMaterial({color, roughness: 1})
      );
      scene.add(mesh);
      loader.load(src, texture => {
        texture.colorSpace = THREE.SRGBColorSpace;
        mesh.material.map = texture;
        mesh.material.color.set(0xffffff);
        mesh.material.needsUpdate = true;
      });
      return mesh;
    }
    earth = sphere(1.5, 0x356d9e, 'assets/earth-color.jpg');
    moon = sphere(.65, 0xc6c3b8, 'assets/moon-color.jpg');
    const orbit = new THREE.EllipseCurve(0, 0, 7, 7, 0, Math.PI * 2).getPoints(180)
      .map(point => new THREE.Vector3(point.x, 0, point.y));
    scene.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(orbit), new THREE.LineBasicMaterial({
      color: 0x536681, transparent: true, opacity: .65
    })));

    const stars = [];
    for (let i = 0; i < 700; i++) {
      const azimuth = i * 2.399963, latitude = 1 - 2 * i / 700;
      const radius = Math.sqrt(1 - latitude * latitude);
      stars.push(85 * radius * Math.cos(azimuth), 85 * latitude, 85 * radius * Math.sin(azimuth));
    }
    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(stars, 3));
    scene.add(new THREE.Points(starGeometry, new THREE.PointsMaterial({color: 0xa9bad8, size: .12})));

    function label(text, y) {
      const image = document.createElement('canvas');
      image.width = 256;
      image.height = 64;
      const ctx = image.getContext('2d');
      ctx.font = '28px sans-serif';
      ctx.fillStyle = '#dfe8f8';
      ctx.textAlign = 'center';
      ctx.fillText(text, 128, 44);
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: new THREE.CanvasTexture(image), depthTest: false
      }));
      sprite.scale.set(3, .75, 1);
      sprite.position.set(0, y, 0);
      return sprite;
    }
    earth.add(label('地球', 2.2));
    moon.add(label('月球 · 點我', 1.3));
    const sunMarker = new THREE.Mesh(new THREE.SphereGeometry(1.7, 24, 16), new THREE.MeshBasicMaterial({color: 0xffca65}));
    sunMarker.position.set(11, 0, 0);
    sunMarker.add(label('太陽方向', 2.5));
    scene.add(sunMarker);

    function fitModel() {
      const width = viewport.clientWidth, height = viewport.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }
    new ResizeObserver(fitModel).observe(viewport);
    fitModel();
    $('#near').onclick = () => {
      if (playing) $('#play').click();
      closeView = true;
      controls.target.copy(moon.position);
      camera.position.copy(moon.position).add(new THREE.Vector3(1, 2, 4));
      controls.update();
      $('#mode').textContent = '月球近看 · 展示角度';
    };
    $('#orbit').onclick = reset;
    $('#reset').onclick = reset;
    $('#rotate').onclick = () => {
      const offset = camera.position.clone().sub(controls.target)
        .applyAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 4);
      camera.position.copy(controls.target).add(offset);
      controls.update();
    };
    let down;
    canvas.addEventListener('pointerdown', event => down = [event.clientX, event.clientY]);
    canvas.addEventListener('pointerup', event => {
      if (!down || Math.hypot(event.clientX - down[0], event.clientY - down[1]) > 6) return;
      const bounds = canvas.getBoundingClientRect();
      const point = new THREE.Vector2(
        (event.clientX - bounds.left) / bounds.width * 2 - 1,
        1 - (event.clientY - bounds.top) / bounds.height * 2
      );
      const ray = new THREE.Raycaster();
      ray.setFromCamera(point, camera);
      if (ray.intersectObject(moon).length) $('#near').click();
      else if (ray.intersectObject(earth).length) $('[data-topic=earth]').click();
    });
    updatePhase();
    health.ready();
  } catch (error) {
    console.warn('Moon 3D initialization failed', {creationError, error: String(error)});
    if (health) health.fail();
    else show2D('initialization-failed');
  }
}

updatePhase();
start3D();
function tick(time) {
  if (playing && last) {
    angle = (angle + Math.min(time - last, 100) * .009) % 360;
    angleInput.value = angle;
    updatePhase();
  }
  last = time;
  if (health?.canRender()) {
    try {
      controls.update();
      renderer.render(scene, camera);
      // Keep the plane visible until a full model frame has actually rendered.
      if (renderer.domElement.hidden && health.canRender()) show3D();
    } catch (error) {
      console.warn('Moon 3D render failed', String(error));
      health.fail('render-failed');
    }
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
