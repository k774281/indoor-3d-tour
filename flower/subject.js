// 這朵花的一切都在這個檔案：大小、每片往前往後彎多少、底下的土。
// 外形（flower.json）和顏色（flower.webp）由 make/ 裡的程式從原圖描出來。
import * as THREE from 'three';

export const info = { name: '插畫裡的蘭花' };

// ---------- 尺寸 ----------
const HEIGHT = 0.35;                       // 花苞頂到土面 35 公分（估計值，寫在 subject.md）
const PX = HEIGHT / 228;                   // 原圖 1 像素是幾公尺
const CENTRE_X = 627, GROUND_Y = 603.5;    // 原圖上的中線與土面
export const eye = new THREE.Vector3(0, 0.178, 1.6);      // 原圖的視點：從這裡看，外形和原圖重疊
export const target = new THREE.Vector3(0, 0.168, 0);
export const picture = {                   // 原圖像素 → 公尺，比對時用
  x: (px) => (px - CENTRE_X) * PX, y: (py) => (GROUND_Y - py) * PX, frame: [523, 367, 716, 618],     // original.png 就是原圖的這一塊
};

// 原圖只有一個角度，前後深度看不到，下面是推測值（單位：原圖像素）。
// 花的前後彎曲參考 refs/angles/ 的側面圖與背面圖（AI 依原圖生成，不是真的照片）；正面一律照原圖。
// at 根部的前後位置；out 尖端往前（正）或往後（負）多少；pow 越大越靠尖端才彎；
// from 從哪裡開始彎；cup 兩側翹起；tilt 整片側轉；hump 中段隆起
const DEPTH = {
  L_petal_left:  { at: 16, out: 10, pow: 1.3, cup: 1.6, tilt: -.35 },
  L_petal_top:   { at: 16, out: 9, pow: 1.4, cup: 1.8, tilt: .3 },
  L_petal_right: { at: 16.4, out: 17, pow: 1.2, cup: 1.6, tilt: .35 },
  L_sepal_left:  { at: 14.6, out: -4, pow: 1.2, cup: 1, tilt: .3 },
  L_sepal_low:   { at: 15, out: 4, pow: 1.2, cup: 1, tilt: .3 },
  L_bract:       { at: 4, out: -5, pow: 1, cup: 1, tilt: .5 },
  L_lip:         { at: 17, out: 27, pow: .7, hump: 5, bend: 1, ruffle: 1.5 },
  R_petal_top:   { at: 13, out: 9, pow: 1.4, cup: 1.8, tilt: -.3 },
  R_petal_right: { at: 13, out: 10, pow: 1.3, cup: 1.6, tilt: .35 },
  R_petal_left:  { at: 13.4, out: 17, pow: 1.2, cup: 1.4, tilt: -.3 },
  R_sepal_right: { at: 11.6, out: -4, pow: 1.2, cup: 1, tilt: -.3 },
  R_sepal_low:   { at: 12, out: 4, pow: 1.2, cup: 1, tilt: .3 },
  R_lip:         { at: 14, out: 27, pow: .7, hump: 5, bend: 1, ruffle: 1.5 },
  L_core:        { at: 18.4, out: 0, pow: 1, cup: -1.6, tilt: 0 },
  R_core:        { at: 15.4, out: 0, pow: 1, cup: -1.6, tilt: 0 },
  bud:           { at: .4, out: 6, pow: 1.4 },
  stem_mid:      { at: 0, out: 0, pow: 1 },
  stem_left:     { at: -2, out: 14, pow: 6 },
  stem_right:    { at: -9, out: 18, pow: 5 },
  pedicel:       { at: -.9, out: 9.9, pow: 2.2 },
  leaf_L1: { at: 1.5, out: -44, pow: 1.4, from: .28 },  leaf_L2: { at: 3.2, out: 30, pow: 1.4 },
  leaf_L3: { at: 4.4, out: 58, pow: 1.3 },   leaf_L4: { at: 1, out: -52, pow: 1.3, from: .2 },
  leaf_L5: { at: .5, out: 24, pow: 1.3, from: .15 },    leaf_L6: { at: 2, out: 26, pow: 1.4 },
  leaf_L7: { at: 2.7, out: 50, pow: 1.3 },   leaf_L8: { at: -3, out: -20, pow: 1.4 },
  leaf_L9: { at: -4, out: -34, pow: 1.3 },   leaf_L10: { at: -5, out: -14, pow: 1.3 },
  leaf_L11: { at: -6.5, out: -20, pow: 1.2 },
  leaf_R1: { at: 1.4, out: 9, pow: 1.4, from: .36 },     leaf_R2: { at: -.4, out: -46, pow: 1.4, from: .48 },
  leaf_R3: { at: -2.2, out: 38, pow: 1.3, from: .42 },  leaf_R4: { at: -3.6, out: 62, pow: 1.25, from: .18 },
  leaf_R5: { at: -4.8, out: 38, pow: 1.2, from: .15 },  leaf_R6: { at: 3.4, out: -36, pow: 1.3, from: .5 },
  leaf_R7: { at: -12, out: -24, pow: 1.4 },   leaf_R8: { at: -5.4, out: -18, pow: 1.3 },
  leaf_R9: { at: -4.4, out: 8, pow: 1.3 },
};
const GROUPS = [
  ['flowerLeft', /^L_/], ['flowerRight', /^R_/], ['bud', /^bud$/], ['stems', /^(stem_|pedicel)/],
  ['leavesLeft', /^leaf_L/], ['leavesRight', /^leaf_R/],
];

// ---------- 微風：只在畫的時候移動，外形資料不變；power 是 0 時和定案的樣子完全一樣 ----------
export const wind = { time: { value: 0 }, power: { value: 0 } };       // 秒；0 無風、1 微風
const BREEZE = {
  stem: .0085,                             // 花苞的高度大約往旁邊晃幾公尺，越往下越少，土面是 0
  nod: .06,                                // 花和花苞自己點頭、轉動的角度（弧度）
  leaf: .062, petal: .04, lip: .055, bract: .06,       // 葉尖、花瓣尖、唇瓣尖擺動的角度（弧度）
};
const breezeShader = `
uniform float windTime, windPower;
attribute vec3 hinge, axis;                // 這一片的根部、繞著哪個方向擺
attribute vec4 bend;                       // 擺多少、時間差、快慢、是不是跟著花一起點頭
float gust(float t) {                      // 一陣一陣的，弱的時候幾乎停下來
  return .1 + .9 * smoothstep(.12, .92, .5 + .3 * sin(t * .47 + .2) + .2 * sin(t * .29 - .6));
}
vec3 turn(vec3 v, vec3 k, float a) { return v * cos(a) + cross(k, v) * sin(a) + k * dot(k, v) * (1.0 - cos(a)); }
vec3 nodding(vec3 v) {
  float t = windTime - hinge.x * 5.0, a = bend.w * windPower * gust(t) * ${BREEZE.nod.toFixed(4)}, p = hinge.x * 31.0;
  v = turn(v, vec3(0.0, 0.0, 1.0), a * (-.35 + .75 * sin(t * 2.05 + p)));
  v = turn(v, vec3(0.0, 1.0, 0.0), a * 1.2 * sin(t * 1.43 + p * 1.7));
  return turn(v, vec3(1.0, 0.0, 0.0), a * (.3 + .8 * sin(t * 2.6 + p * .6)));
}
vec3 breeze(vec3 p) {
  float t = windTime - hinge.x * 5.0, g = gust(t);
  vec3 v = turn(p - hinge, axis, windPower * bend.x * (g * .35 + (.18 + .82 * g) * (.72 * sin(t * bend.z + bend.y) + .28 * sin(t * bend.z * 2.3 + bend.y * 1.9))));
  // 整株一起晃：同一個高度、同一個位置的東西移動量相同，所以莖、花、花苞的接點不會分開
  vec3 at = mix(p, hinge, bend.w);
  float w = windTime - at.x * 4.0, h = windPower * gust(w) * ${BREEZE.stem.toFixed(4)} * pow(max(at.y, 0.0) / ${HEIGHT.toFixed(4)}, 1.7), q = at.x * 8.0;
  vec3 lean = vec3(.4 + .6 * sin(w * 1.75 - q), 0.0, .45 * sin(w * 1.32 - q + 1.1)) * h;
  return hinge + nodding(v) + lean;
}
`;
function breezy(material, name, edit) {
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { windTime: wind.time, windPower: wind.power });
    s.vertexShader = breezeShader + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  transformed = breeze(position);');
    edit?.(s);
  };
  material.customProgramCacheKey = () => name;
  return material;
}

// 每一片從哪裡開始擺、往哪個方向擺
const HEARTS = { L: [590.7, 451.6, 16], R: [667.6, 425, 13] };         // 兩朵花的花心
function addBreeze(geometry, part, number) {
  const { ns, nt } = part, p = geometry.attributes.position, count = p.count, middle = Math.floor(nt / 2);
  const point = (i) => new THREE.Vector3().fromBufferAttribute(p, i * nt + middle);
  const flower = /^[LR]_(?!bract)/.test(part.name), stem = part.kind === 'stem', bud = part.kind === 'bud', leaf = part.kind === 'leaf';
  const root = flower ? new THREE.Vector3(...place(...HEARTS[part.name[0]])) : point(0), way = point(ns - 1).sub(root), length = way.length();
  const axis = new THREE.Vector3(0, 0, -1);
  if (leaf) { const k = way.x < 0 ? 1 : -1; axis.set(-way.z * k, 0, way.x * k).normalize(); }          // 葉尖上下擺
  else if (!stem && !bud) axis.crossVectors(way.normalize(), new THREE.Vector3(0, 0, 1)).add(new THREE.Vector3(0, 0, -.4)).normalize();      // 主要是前後顫動
  const amount = stem || bud || /_core$/.test(part.name) ? 0 : leaf ? BREEZE.leaf : part.kind === 'lip' ? BREEZE.lip : flower ? BREEZE.petal : BREEZE.bract;
  const speed = leaf ? 2.9 - Math.min(1.3, length * 8) + (number * .37 % .4) : part.kind === 'lip' ? 2.3 : 3.1 + (number * .53 % .7);       // 長的慢、短的快
  const from = leaf ? (DEPTH[part.name].from ?? 0) * .8 : 0, bend = [], hinge = [], axes = [];
  for (let i = 0; i < count; i++) {
    const s = Math.floor(i / nt) / (ns - 1), k = Math.max(0, (s - from) / (1 - from));
    bend.push(amount * k ** 1.4, number * 2.4, speed, flower || bud ? 1 : 0); hinge.push(root.x, root.y, root.z); axes.push(axis.x, axis.y, axis.z);
  }
  geometry.setAttribute('bend', new THREE.Float32BufferAttribute(bend, 4));
  geometry.setAttribute('hinge', new THREE.Float32BufferAttribute(hinge, 3));
  geometry.setAttribute('axis', new THREE.Float32BufferAttribute(axes, 3));
}

// ---------- 材質：直接顯示原圖的顏色，不受燈光影響 ----------
function sheetMaterial(map) {              // 花瓣、葉子：背面稍微暗一點
  const m = new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide, toneMapped: false });
  return breezy(m, 'sheet', (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>',
      '#include <map_fragment>\n  if (!gl_FrontFacing) diffuseColor.rgb *= vec3(.89, .90, .87);');
  });
}
function roundMaterial(map) {              // 花莖、花苞：圓的，從哪邊看都是同樣的筆觸和描邊
  const m = new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide, toneMapped: false });
  return breezy(m, 'round', (s) => {
    s.vertexShader = 'attribute vec3 along;\nattribute vec2 across;\n' + s.vertexShader.replace('#include <project_vertex>', `
      vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);
      vec3 toEye = normalize(-mvPosition.xyz);
      vec3 sideways = normalize(cross(normalize((modelViewMatrix * vec4(nodding(along), 0.0)).xyz), toEye));
      mvPosition.xyz += sideways * across.x + toEye * across.y;
      gl_Position = projectionMatrix * mvPosition;`);
  });
}

// 沿著視線前後移動：從原圖的視點看過去，外形完全不變
function place(px, py, z) {
  const depth = z * PX, k = 1 - depth / eye.z;
  return [eye.x + (picture.x(px) - eye.x) * k, eye.y + (picture.y(py) - eye.y) * k, depth];
}

function depthAt(part, s, t, half) {
  const d = DEPTH[part.name], u = t * 2 - 1;
  let z = d.at + d.out * (Math.max(0, s - (d.from ?? 0)) / (1 - (d.from ?? 0))) ** d.pow;
  if (part.kind === 'lip') {
    // 唇瓣：先往前伸，再往下翻；兩側往後包，外圈有波浪
    z += d.hump * Math.sin(Math.PI * Math.min(1, s * .95) ** .85) + d.bend * s ** 3;
    z -= (4 * Math.sin(Math.PI * (.15 + .7 * s)) + 12 * s ** 1.5) * u * u;        // 兩側往後包，從旁邊看才有寬度
    z += d.ruffle * Math.sin(t * Math.PI * 13) * s ** 5;
  } else if (part.kind === 'leaf') {
    const f = (d.from ?? 0) * .8, k = Math.max(0, (s - f) / (1 - f));
    const mid = Math.sin(Math.PI * Math.min(1, k * .96 + .02)) ** .8 * Math.min(1, k * 4);   // 根部疊在一起，先不側轉
    z += Math.abs(u) * half * .55 * mid;                           // 中間凹下去的葉脈
    z += u * half * (d.out > 0 ? .75 : -.75) * mid;                // 側轉，從旁邊看也有寬度
  } else {
    const mid = Math.sin(Math.PI * Math.min(1, s * .98 + .02));
    z += (d.cup * u * u + d.tilt * u * half) * mid;
  }
  return z;
}

function grid(part) {
  const { ns, nt, xy, uv: [u0, v0, u1, v1] } = part;
  const at = (i, j) => [xy[(i * nt + j) * 2], xy[(i * nt + j) * 2 + 1]];
  const round = part.kind === 'stem' || part.kind === 'bud';
  const position = [], uv = [], along = [], across = [], index = [];
  const middle = (i) => { const a = at(i, 0), b = at(i, nt - 1); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  for (let i = 0; i < ns; i++) {
    const s = i / (ns - 1), a = at(i, 0), b = at(i, nt - 1), half = Math.hypot(a[0] - b[0], a[1] - b[1]) / 2;
    const m = middle(i), z0 = round ? DEPTH[part.name].at + DEPTH[part.name].out * s ** DEPTH[part.name].pow : 0;
    let dir;
    if (round) {
      const lo = middle(Math.max(0, i - 1)), hi = middle(Math.min(ns - 1, i + 1));
      dir = new THREE.Vector3(hi[0] - lo[0], lo[1] - hi[1], 0).normalize();
    }
    for (let j = 0; j < nt; j++) {
      const t = j / (nt - 1), p = at(i, j);
      uv.push(u0 + (u1 - u0) * t, v0 + (v1 - v0) * s);
      if (round) {
        position.push(...place(m[0], m[1], z0));
        along.push(dir.x, dir.y, dir.z);
        const side = (p[0] - m[0]) * dir.y - (m[1] - p[1]) * dir.x;
        const e = Math.min(1, Math.abs(t * 2 - 1));
        across.push(side * PX * (1 - z0 * PX / eye.z), half * Math.sqrt(1 - e * e) * PX * .9);
      } else position.push(...place(p[0], p[1], depthAt(part, s, t, half)));
    }
  }
  // 讓「正面」朝向原圖的視點
  const o = Math.floor(ns / 2), c = Math.floor(nt / 2), p = at(o, c), q = at(o + 1, c), r = at(o, c + 1);
  const flip = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) > 0;
  for (let i = 0; i < ns - 1; i++) for (let j = 0; j < nt - 1; j++) {
    const a = i * nt + j, b = a + nt, d = a + 1, e = b + 1;
    index.push(...(flip ? [a, d, b, d, e, b] : [a, b, d, d, b, e]));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  if (round) {
    g.setAttribute('along', new THREE.Float32BufferAttribute(along, 3));
    g.setAttribute('across', new THREE.Float32BufferAttribute(across, 2));
  }
  g.setIndex(index);
  return { geometry: g, round };
}

// ---------- 花背面的綠色花托：只有朝後的一面，從正面完全看不到 ----------
const CUPS = { flowerLeft: [590.7, 451.6, 15.2], flowerRight: [667.6, 425, 12.2] };        // 花心在原圖的位置、前後位置
function cupTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 10, 128, 128, 126);
  g.addColorStop(0, '#d3cc4c'); g.addColorStop(.6, '#b3ae2c'); g.addColorStop(1, '#85831a');       // 取自原圖花莖
  x.fillStyle = g; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#6f6c12'; x.lineWidth = 5; x.lineCap = 'round';
  for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283; x.beginPath(); x.moveTo(128 + Math.cos(a) * 34, 128 + Math.sin(a) * 34); x.lineTo(128 + Math.cos(a) * 104, 128 + Math.sin(a) * 104); x.stroke(); }
  x.strokeStyle = '#3d3706'; x.lineWidth = 28; x.beginPath(); x.arc(128, 128, 124, 0, 7); x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function buildCup(name, [cx, cy, z], material) {
  const R = 5.2, rings = 6, seg = 32, pos = [], uv = [], idx = [];
  for (let i = 0; i <= rings; i++) for (let j = 0; j <= seg; j++) {
    const r = i / rings, a = j / seg * Math.PI * 2;
    pos.push(...place(cx + Math.cos(a) * r * R, cy + Math.sin(a) * r * R, z - 3.4 * (1 - r * r))); uv.push(.5 + Math.cos(a) * r * .5, .5 - Math.sin(a) * r * .5);
  }
  for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  if (g.attributes.normal.getZ(0) > 0) { for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]]; g.setIndex(idx); }   // 朝後
  addBreeze(g, { name: `${name === 'flowerLeft' ? 'L' : 'R'}_core`, kind: 'cup', ns: rings + 1, nt: seg + 1 }, 0);         // 跟著花一起動
  const cup = new THREE.Mesh(g, material); cup.frustumCulled = false; return cup;
}

// ---------- 底下的土與青苔（原圖是一整片花壇，這塊小土堆是另外加的） ----------
function random(seed) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }

function soilTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 1024;
  const x = c.getContext('2d'), r = random(7), tones = ['#2f2716', '#4a3b25', '#5b4a30', '#3a301c', '#6b5537', '#443a1d'];
  x.fillStyle = '#3b301d'; x.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) {
    const a = r() * 6.28, d = Math.sqrt(r()) * 512, len = 12 + r() * 34, w = r() * 6.28;
    x.strokeStyle = tones[Math.floor(r() * tones.length)]; x.globalAlpha = .35 + r() * .4; x.lineWidth = 2 + r() * 5; x.lineCap = 'round';
    x.beginPath(); x.moveTo(512 + Math.cos(a) * d, 512 + Math.sin(a) * d);
    x.quadraticCurveTo(512 + Math.cos(a) * d + Math.cos(w) * len * .5 + r() * 8, 512 + Math.sin(a) * d + Math.sin(w) * len * .5 + r() * 8,
      512 + Math.cos(a) * d + Math.cos(w) * len, 512 + Math.sin(a) * d + Math.sin(w) * len); x.stroke();
  }
  x.globalAlpha = 1;
  for (const [u, w] of [[.42, .13], [.49, .1], [.59, .13]]) {       // 每叢根部的陰影
    const g = x.createRadialGradient(u * 1024, 512, 0, u * 1024, 512, w * 1024);
    g.addColorStop(0, '#161305d0'); g.addColorStop(1, '#16130500'); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

const BASE = { rx: 0.15, rz: 0.115, h: 0.02 };
const soilY = (x, z) => { const d = (x / BASE.rx) ** 2 + (z / BASE.rz) ** 2; return -.0035 - BASE.h * d ** 1.4; };

function buildBase(mossMap, mossInfo) {
  const group = new THREE.Group(), rings = 14, seg = 72, pos = [], uv = [], idx = [];
  for (let i = 0; i <= rings; i++) for (let j = 0; j <= seg; j++) {
    const r = i / rings, a = j / seg * Math.PI * 2, x = Math.cos(a) * r * BASE.rx, z = Math.sin(a) * r * BASE.rz;
    pos.push(x, soilY(x, z), z); uv.push(.5 + Math.cos(a) * r * .49, .5 - Math.sin(a) * r * .49);
  }
  for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  group.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: soilTexture(), toneMapped: false, side: THREE.DoubleSide })));

  // 青苔：從原圖剪下的兩叢，每一種是一個物件（InstancedMesh），永遠面向鏡頭
  const r = random(23), spots = [[], []];
  const put = (x, z, kind, scale) => spots[kind].push([x, z, scale * (r() < .5 ? -1 : 1), scale * (.85 + r() * .3), .74 + r() * .26]);
  for (let i = 0; i < 44; i++) { const a = i / 44 * 6.283 + r() * .1, k = .9 + r() * .1; put(Math.cos(a) * BASE.rx * k, Math.sin(a) * BASE.rz * k, i % 3 ? 0 : 1, i % 3 ? .55 + r() * .3 : .9 + r() * .5); }
  for (const [x, z, kind, scale] of [[-.07, .03, 0, .8], [-.045, .043, 0, .6], [-.02, .034, 1, 1.1], [.008, .046, 1, 1.3], [.05, .05, 0, .6], [.09, .02, 0, .7], [.075, .034, 1, 1.1], [-.1, -.01, 1, 1.2],
    [-.04, -.04, 0, .7], [.03, -.05, 0, .65], [.075, -.035, 1, 1.2], [-.085, -.03, 0, .6], [.005, .016, 1, .8], [-.012, .017, 1, .7]]) put(x, z, kind, scale);
  const mat = new THREE.MeshBasicMaterial({ map: mossMap, alphaTest: .25, alphaToCoverage: true, toneMapped: false, side: THREE.DoubleSide });
  mat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `
      vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
      mvPosition.xy += position.xy * vec2(instanceMatrix[0].x, instanceMatrix[1].y);
      gl_Position = projectionMatrix * mvPosition;`);
  };
  const m = new THREE.Matrix4(), tone = new THREE.Color();
  mossInfo.forEach(({ w, h, uv: [u0, v0, u1, v1] }, kind) => {
    const plane = new THREE.PlaneGeometry(w * PX, h * PX).translate(0, h * PX * .22, 0);
    plane.setAttribute('uv', new THREE.Float32BufferAttribute([u0, v1, u1, v1, u0, v0, u1, v0], 2));
    const moss = new THREE.InstancedMesh(plane, mat, spots[kind].length);
    spots[kind].forEach(([x, z, sx, sy, light], i) => {
      m.makeScale(sx, sy, 1).setPosition(x, soilY(x, z), z); moss.setMatrixAt(i, m); moss.setColorAt(i, tone.setScalar(light));
    });
    moss.frustumCulled = false; group.add(moss);
  });
  return group;
}

// ---------- 組起來 ----------
export async function buildSubject(renderer) {
  const [{ parts: list, moss }, map, mossMap] = await Promise.all([
    fetch('flower.json').then((r) => { if (!r.ok) throw new Error(`flower.json ${r.status}`); return r.json(); }),
    new THREE.TextureLoader().loadAsync('flower.webp'),
    new THREE.TextureLoader().loadAsync('moss.webp'),
  ]);
  map.colorSpace = mossMap.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const sheet = sheetMaterial(map), solid = roundMaterial(map);
  const root = new THREE.Group(), parts = {};
  for (const [name] of GROUPS) root.add(parts[name] = Object.assign(new THREE.Group(), { name }));
  for (const [number, part] of list.entries()) {
    const { geometry, round } = grid(part), mesh = new THREE.Mesh(geometry, round ? solid : sheet);
    addBreeze(geometry, part, number);
    mesh.name = part.name; mesh.frustumCulled = false;
    parts[GROUPS.find(([, test]) => test.test(part.name))[0]].add(mesh);
  }
  const green = breezy(new THREE.MeshBasicMaterial({ map: cupTexture(), toneMapped: false }), 'cup');
  for (const [name, spot] of Object.entries(CUPS)) parts[name].add(buildCup(name, spot, green));
  root.add(parts.base = Object.assign(buildBase(mossMap, moss), { name: 'base' }));
  return { root, parts };
}
