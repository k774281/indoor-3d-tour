// 場景：鏡頭、背景、拖曳轉動、和原圖比對。花本身在 subject.js。
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { info, buildSubject, eye, target, picture, wind } from './subject.js';

const query = new URLSearchParams(location.search), $ = (id) => document.getElementById(id);
const canvas = $('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: query.has('clean') });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.NoToneMapping;          // 顏色照原圖，不加電影感
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(14, 1, .02, 20);
const controls = new OrbitControls(camera, canvas);
Object.assign(controls, { enableDamping: true, dampingFactor: .07, enablePan: false, minDistance: .45, maxDistance: 2.6 });

function home() {
  controls.enableDamping = false; controls.update();                    // 先把拖曳剩下的慣性用掉，不然會偏一點
  camera.position.copy(eye); controls.target.copy(target); controls.update();
  controls.enableDamping = true;
}

// 視角寬窄跟著畫面走，鏡頭位置不動，所以手機上看的外形也和原圖一致
function resize() {
  const w = innerWidth, h = innerHeight, wide = .375, tall = .44;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.max(tall, wide / camera.aspect) / 2 / eye.z));
  camera.updateProjectionMatrix();
  if (back) cover(back, w / h);
  if (!$('compare').hidden) layout();
}

// ---------- 背景：原圖背景的明暗色調，鋪滿畫面 ----------
let back = null;
function cover(t, screen) {
  const k = screen / (t.image.width / t.image.height);
  t.repeat.set(Math.min(1, k), Math.min(1, 1 / k)); t.offset.set((1 - t.repeat.x) / 2, (1 - t.repeat.y) / 2);
}

// ---------- 和原圖比對 ----------
function layout() {
  const { frame: [x0, y0, x1, y1] } = picture;
  const at = (px, py) => { const v = new THREE.Vector3(picture.x(px), picture.y(py), 0).project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
  const [l, t] = at(x0, y0), [r, b] = at(x1, y1), cut = $('split').value / 100;
  const img = $('original').firstElementChild;
  Object.assign($('original').style, { left: `${l}px`, top: `${t}px`, width: `${(r - l) * cut}px`, height: `${b - t}px` });
  Object.assign(img.style, { width: `${r - l}px`, height: `${b - t}px`, left: 0, top: 0 });
  Object.assign($('line').style, { left: `${l + (r - l) * cut - 1}px`, top: `${t}px`, height: `${b - t}px` });
  Object.assign($('split').style, { left: `${l - 17}px`, top: `${t}px`, width: `${r - l + 34}px`, height: `${b - t}px` });
  const [a, c] = document.querySelectorAll('.tag');
  Object.assign(a.style, { left: `${Math.max(l, 0) + 8}px`, top: `${t + 8}px` });
  Object.assign(c.style, { right: `${Math.max(innerWidth - r, 0) + 8}px`, top: `${t + 8}px` });
}
function compare(on) {
  if (on) { trip = null; home(); camera.updateMatrixWorld(); }
  controls.enabled = !on;
  $('compare').hidden = !on; $('toggle').setAttribute('aria-pressed', on);
  if (on) layout();
}
$('split').addEventListener('input', layout);
$('toggle').addEventListener('click', () => compare($('compare').hidden));

// ---------- 回到原圖角度：繞著花轉回去 ----------
let trip = null;
$('front').addEventListener('click', () => {
  if (!$('compare').hidden) return compare(false);
  const from = new THREE.Spherical().setFromVector3(camera.position.clone().sub(target)), to = new THREE.Spherical().setFromVector3(eye.clone().sub(target));
  trip = { from, to, start: performance.now(), ms: matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 900 };
});
controls.addEventListener('start', () => { trip = null; });

// ---------- 微風：開場從原圖的樣子慢慢吹起來；比對時停下來，外形才會和原圖重疊 ----------
const calm = matchMedia('(prefers-reduced-motion: reduce)');            // 裝置設定「減少動態效果」時不吹
const frozen = query.has('wind') ? Number(query.get('wind')) : null;     // 檢查用：?wind=8 停在第 8 秒
let last = null, strength = 0;
function blow(now) {
  const dt = Math.min(.1, Math.max(0, (now - (last ?? now)) / 1000)); last = now;
  if (frozen !== null) { wind.time.value = frozen; wind.power.value = 1; return; }
  const on = $('compare').hidden && !calm.matches && !query.has('clean');
  strength = THREE.MathUtils.clamp(strength + (on ? dt / 1.6 : -dt / .4), 0, 1);
  wind.time.value += dt; wind.power.value = strength * strength * (3 - 2 * strength);
}

function frame(now) {
  blow(now);
  if (trip) {
    const x = Math.min(1, Math.max(0, (now - trip.start) / trip.ms)), e = x * x * (3 - 2 * x), s = new THREE.Spherical();
    for (const k of ['radius', 'phi', 'theta']) s[k] = THREE.MathUtils.lerp(trip.from[k], trip.to[k], e);
    camera.position.setFromSpherical(s).add(target); camera.lookAt(target);
    if (x === 1) { trip = null; home(); }
  } else if (controls.enabled) {
    const r = camera.position.distanceTo(controls.target);                 // 最低只能到土面上方 1.2 公分
    controls.maxPolarAngle = Math.acos(THREE.MathUtils.clamp((.012 - controls.target.y) / r, -1, 1));
    controls.update();
  }
  if (camera.position.y < .012) { camera.position.y = .012; camera.lookAt(controls.target); }   // 不鑽到土裡
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

function report(subject) {
  const f = (v) => v.toFixed(3), box = new THREE.Box3(), size = new THREE.Vector3(), whole = new THREE.Box3();
  const lines = Object.entries(subject.parts).map(([name, part]) => {
    box.setFromObject(part).getSize(size); if (name !== 'base') whole.union(box);
    return `${name} ${f(size.x)} x ${f(size.y)} x ${f(size.z)}`;
  });
  whole.getSize(size);
  console.log(`subject ready: ${info.name}, ${f(size.x)} x ${f(size.y)} x ${f(size.z)} m`);
  console.log(`parts: ${lines.join(' | ')}`);
}

try {
  home(); resize(); addEventListener('resize', resize);
  const [subject, sky] = await Promise.all([buildSubject(renderer), new THREE.TextureLoader().loadAsync('backdrop.jpg')]);
  sky.colorSpace = THREE.SRGBColorSpace; back = sky; scene.background = sky; cover(sky, innerWidth / innerHeight);
  scene.add(subject.root);
  if (query.has('clean')) $('bar').hidden = true, $('bar').style.display = 'none';
  if (query.has('only')) { subject.parts.base.visible = false; scene.background = new THREE.Color(query.get('only') === 'mask' ? '#00ffff' : '#33321a'); }
  if (query.has('az') || query.has('el')) {           // 檢查用：?az=90&el=20 從指定角度看
    const r = Number(query.get('r') ?? eye.distanceTo(target)), a = THREE.MathUtils.degToRad(Number(query.get('az') ?? 0)), l = THREE.MathUtils.degToRad(Number(query.get('el') ?? 0));
    camera.position.set(Math.sin(a) * Math.cos(l), Math.sin(l), Math.cos(a) * Math.cos(l)).multiplyScalar(r).add(target); controls.update();
  }
  if (query.has('compare')) compare(true);
  if (query.has('probe')) window.probe = () => camera.position.toArray();     // 檢查用
  report(subject);
  requestAnimationFrame((t) => { frame(t); console.log('scene ready'); window.ready = true; });
} catch (error) {
  console.error(error); $('error').hidden = false;
}
