import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import './Hero.css';

export default function Hero() {
  const scrollerRef = useRef(null);
  const canvasRef = useRef(null);
  const bgRef = useRef(null);
  const hintRef = useRef(null);
  const lightHintRef = useRef(null);

  useEffect(() => {
    const animationFrame = { current: 0 };
    let disposed = false;
/* ================= SETTINGS (same meaning as in the Blender script) ================= */
const S = 0.01, DEPTH = 0.05, BEVEL = 0.004;
const RING_MAX = 0.040, RING_MIN = 0.002, FADE_DIST = 150, RING_SEGMENTS = 720, WEAVE = 0.15;
const DIRECTION = 1;

/* ================= SCROLL / CAMERA SETTINGS ================= */
const HERO_BALL      = 1;     // which sphere the camera starts on (0 or 1)
const START_DISTANCE = 1.5;   // camera distance at start (smaller = more zoomed in)
const REVOLUTIONS    = 1;     // how many full laps the spheres make during the whole scroll
const FOLLOW_LAP     = 0.25;  // camera follows the sphere for only this fraction of ONE lap (0.25 = quarter, 0.5 = half)
const FOLLOW_END     = Math.min(1, FOLLOW_LAP / REVOLUTIONS); // (derived) share of the scroll spent following  // 0..1 - camera stays locked on the sphere until this much of the scroll is done
const FOLLOW_PULLBACK = 0.6;  // how much the camera drifts back while following (0 = none)
const IDLE_SPEED     = 0.06;  // laps per second once the logo is fully revealed
const FIT_MARGIN     = 1.12;  // empty space around the final logo
const SMOOTHING      = 0.08;  // 0..1, higher = snappier scroll response

const DATA = {"spheres":[[-69.0,-217.0,12.0],[240.5,258.0,12.5]],"star":[[[369.0,108.1],[365.7,96.0],[361.0,88.0],[356.0,83.1],[352.0,80.4],[336.9,75.1],[349.0,76.0],[356.0,73.7],[358.9,71.0],[360.7,68.0],[362.1,58.9],[366.3,69.0],[369.1,73.0],[373.0,76.9],[379.0,80.7],[392.1,85.0],[378.0,85.1],[372.1,88.1],[370.3,91.0],[369.1,95.0]]],"groups":[[[[188.8,28.6],[186.0,28.9],[173.0,25.7],[149.0,17.7],[135.0,10.7],[121.1,0.0],[114.2,-10.0],[111.1,-20.0],[109.0,-38.0],[109.0,-44.0],[108.0,-49.0],[108.4,-57.7],[110.0,-58.7],[113.0,-58.2],[115.9,-56.0],[117.7,-53.0],[119.9,-40.0],[121.0,-25.0],[122.3,-17.0],[125.2,-10.0],[130.0,-3.0],[137.0,3.9],[150.0,12.8],[164.0,18.7],[186.0,24.3],[188.7,26.1],[189.2,27.9]]],[[[363.0,50.6],[360.0,50.2],[357.3,48.0],[355.3,44.0],[354.3,40.0],[348.9,0.0],[346.7,-12.0],[347.3,-13.4],[349.0,-12.9],[352.0,-10.0],[355.7,-5.0],[358.3,1.0],[360.7,10.0],[365.0,41.0],[364.9,48.0]]],[[[111.1,3.3],[99.0,-2.3],[92.0,-8.0],[83.1,-17.0],[58.0,-47.0],[53.0,-51.6],[48.0,-51.9],[45.0,-50.0],[20.9,-17.0],[18.0,-15.1],[15.0,-15.1],[13.0,-16.1],[9.1,-20.0],[-18.0,-53.0],[-25.0,-59.7],[-27.0,-60.7],[-29.0,-60.7],[-32.0,-58.9],[-34.9,-56.0],[-46.7,-39.0],[-73.3,4.0],[-90.3,29.0],[-102.0,43.0],[-115.0,54.7],[-122.0,59.7],[-134.0,65.7],[-148.0,70.7],[-167.0,74.0],[-194.0,74.0],[-223.0,69.9],[-258.0,61.7],[-272.0,57.7],[-316.0,42.7],[-349.0,29.7],[-376.0,17.8],[-412.0,-0.2],[-430.0,-10.3],[-454.0,-25.3],[-472.0,-38.3],[-485.0,-49.1],[-497.0,-61.0],[-505.7,-72.0],[-509.7,-81.0],[-510.9,-88.0],[-508.3,-93.9],[-503.0,-97.8],[-494.0,-100.9],[-484.0,-102.0],[-476.0,-102.0],[-471.0,-101.0],[-455.0,-99.9],[-431.9,-96.0],[-457.0,-95.9],[-466.0,-93.7],[-471.0,-91.7],[-477.7,-87.0],[-479.9,-82.0],[-479.7,-75.0],[-474.7,-64.0],[-466.9,-54.0],[-454.0,-41.1],[-434.0,-25.3],[-418.0,-14.3],[-391.0,1.7],[-362.0,15.7],[-344.0,21.7],[-326.0,25.0],[-299.0,24.9],[-284.0,21.7],[-274.0,17.8],[-264.0,11.7],[-258.1,6.0],[-254.3,0.0],[-254.4,-7.0],[-256.0,-8.6],[-260.0,-9.9],[-279.0,-11.1],[-302.0,-15.3],[-321.0,-21.3],[-340.0,-30.2],[-353.0,-38.3],[-359.0,-43.0],[-368.0,-52.0],[-376.1,-63.0],[-391.0,-78.9],[-403.0,-87.7],[-411.1,-91.9],[-390.0,-88.9],[-312.0,-72.7],[-289.0,-64.7],[-275.0,-57.8],[-265.0,-51.7],[-252.1,-41.9],[-251.0,-44.0],[-251.9,-65.0],[-250.9,-66.9],[-249.0,-67.9],[-245.0,-66.8],[-241.8,-64.0],[-237.3,-53.0],[-233.1,-32.0],[-233.0,-26.0],[-232.0,-21.0],[-234.3,-7.0],[-238.3,1.0],[-244.0,8.0],[-251.0,13.7],[-258.0,17.8],[-267.0,21.7],[-285.0,26.9],[-298.0,29.0],[-314.0,30.1],[-320.0,31.1],[-321.4,32.1],[-321.4,32.9],[-302.0,41.7],[-279.0,49.7],[-253.0,56.7],[-231.0,60.9],[-213.0,63.0],[-189.0,63.0],[-168.0,59.7],[-151.0,54.7],[-142.0,50.8],[-131.0,44.7],[-118.0,34.9],[-108.0,26.0],[-96.1,13.0],[-75.3,-14.0],[-55.1,-43.0],[-53.7,-46.0],[-53.4,-48.0],[-54.3,-51.0],[-59.0,-58.0],[-63.0,-60.9],[-67.0,-60.2],[-70.0,-58.0],[-88.0,-40.0],[-101.0,-25.0],[-110.0,-16.0],[-113.0,-13.8],[-116.0,-13.1],[-118.0,-14.1],[-121.9,-18.0],[-150.1,-53.0],[-155.0,-56.6],[-159.0,-56.7],[-162.0,-54.9],[-170.0,-47.0],[-181.0,-34.0],[-204.0,-9.0],[-214.0,-1.3],[-229.1,6.6],[-222.0,0.0],[-200.1,-25.0],[-163.9,-69.0],[-162.0,-70.7],[-159.0,-71.9],[-156.0,-71.7],[-153.3,-69.9],[-125.9,-34.0],[-120.0,-28.3],[-115.0,-26.1],[-112.0,-26.8],[-106.0,-31.0],[-70.7,-70.7],[-65.0,-74.9],[-61.0,-74.9],[-58.3,-73.0],[-53.3,-63.0],[-51.7,-55.0],[-49.9,-52.9],[-46.3,-56.0],[-34.0,-73.9],[-30.0,-75.0],[-26.0,-73.7],[-2.9,-44.0],[7.3,-32.1],[12.0,-28.8],[15.0,-28.0],[19.0,-29.3],[22.9,-33.0],[44.3,-64.9],[47.0,-66.7],[49.0,-66.7],[52.9,-64.0],[91.1,-15.0],[104.0,-2.0]],[[-250.4,-19.0],[-250.3,-31.0],[-253.3,-38.0],[-257.1,-43.0],[-261.0,-46.7],[-271.0,-53.7],[-287.0,-61.8],[-298.0,-65.7],[-319.0,-70.0],[-336.0,-69.7],[-340.0,-68.7],[-344.0,-66.7],[-347.6,-63.0],[-347.7,-57.0],[-344.7,-51.0],[-340.0,-45.0],[-327.0,-34.3],[-315.0,-27.2],[-306.0,-23.3],[-294.0,-19.3],[-280.0,-16.1],[-271.0,-15.0],[-257.0,-15.0],[-253.0,-16.3]]],[[[210.3,79.0],[208.3,75.0],[205.1,60.0],[204.0,43.0],[198.0,-9.0],[198.0,-20.0],[199.3,-26.0],[202.3,-31.0],[206.0,-34.7],[210.0,-37.2],[217.0,-39.7],[225.0,-41.0],[231.0,-41.0],[241.0,-39.9],[257.0,-36.7],[268.0,-33.7],[289.0,-25.7],[302.0,-18.7],[316.0,-8.0],[321.7,-1.0],[326.2,6.0],[328.7,13.0],[330.0,19.0],[329.7,30.0],[326.7,37.0],[321.0,42.7],[315.0,45.7],[306.0,48.0],[293.0,48.0],[285.0,46.9],[271.0,43.7],[254.0,37.7],[242.0,31.7],[231.0,24.7],[213.0,9.1],[211.1,8.6],[210.1,10.0],[210.0,12.0],[216.0,64.0],[216.0,76.0],[215.2,79.0],[213.9,80.6],[212.0,80.6]],[[316.2,28.0],[317.9,22.0],[317.9,14.0],[314.8,5.0],[309.7,-3.0],[297.0,-15.7],[286.0,-22.7],[278.0,-26.8],[264.0,-31.7],[253.0,-33.9],[234.0,-34.0],[227.0,-32.7],[220.0,-29.7],[215.0,-26.0],[211.2,-21.0],[209.1,-15.0],[209.0,-4.0],[210.0,0.0],[212.3,4.0],[217.0,10.0],[224.0,16.7],[240.0,27.7],[250.0,32.8],[267.0,38.7],[277.0,40.9],[295.0,41.0],[302.0,39.3],[308.0,36.7],[314.0,31.0]]],[[[586.1,66.9],[584.0,68.7],[576.0,72.8],[566.0,76.7],[552.0,79.9],[529.0,83.0],[484.0,83.0],[479.0,82.0],[473.0,82.0],[433.0,76.9],[410.0,72.9],[396.0,69.7],[392.8,67.0],[391.1,61.0],[384.1,12.0],[383.0,-3.0],[385.3,-14.0],[391.0,-23.0],[398.0,-28.7],[410.0,-33.7],[427.0,-37.0],[445.0,-38.0],[450.0,-37.0],[459.0,-37.0],[485.0,-32.9],[498.0,-29.7],[522.0,-21.7],[540.1,-13.2],[530.0,-17.7],[508.0,-24.7],[482.0,-29.9],[475.0,-30.0],[470.0,-31.0],[449.0,-31.0],[434.0,-28.9],[422.0,-25.7],[415.0,-22.6],[407.0,-17.7],[403.3,-14.0],[398.3,-6.0],[396.1,2.0],[396.1,12.0],[401.1,49.0],[403.0,58.0],[405.3,62.0],[408.0,64.9],[418.0,70.7],[443.0,75.9],[480.0,81.0],[487.0,81.0],[492.0,82.0],[531.0,82.0],[549.0,79.9],[564.0,76.7],[576.0,72.7]]]],"ellipse":[72.38,16.09,375.78,178.07,30.3]};

/* ================= RENDERER / SCENE ================= */
const canvas = canvasRef.current;
// Keep the displayed light image stable while the shared scene renders its dark copy.
const renderCanvas = document.createElement('canvas');
const presentation = canvas.getContext('2d');
const renderer = new THREE.WebGLRenderer({ canvas: renderCanvas, antialias: true, alpha: true });
renderer.setClearColor(0x000000, 0);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; // reflections for the metal

const FOV = 30;
const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 100);

const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(3, 5, 8); scene.add(key);
const fill = new THREE.DirectionalLight(0xaabbff, 0.7); fill.position.set(-6, -2, 6); scene.add(fill);

const mat = new THREE.MeshStandardMaterial({ color: 0xdcdee6, metalness: 1.0, roughness: 0.18, side: THREE.DoubleSide });
// Brighter lettering without changing the orbit, spheres or background.
const letteringMat = new THREE.MeshPhysicalMaterial({
  color: 0xf5f7ff,
  metalness: 1.0,
  roughness: 0.16,
  clearcoat: 1.0,
  clearcoatRoughness: 0.12,
  envMapIntensity: 2.0,
  emissive: 0xdce5ff,
  emissiveIntensity: 0.38,
  side: THREE.DoubleSide,
});

/* ================= LETTERS (polygons -> extruded shapes with holes) ================= */
function pointInPoly(pt, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
const area = p => Math.abs(p.reduce((a, [x, y], i) => { const [x2, y2] = p[(i + 1) % p.length]; return a + (x * y2 - x2 * y); }, 0) / 2);

const logo = new THREE.Group();
scene.add(logo);

function makeShape(polys, material = mat) {
  const sorted = polys.slice().sort((a, b) => area(b) - area(a));
  const outer = sorted[0];
  const shape = new THREE.Shape(outer.map(([x, y]) => new THREE.Vector2(x * S, y * S)));
  for (const p of sorted.slice(1)) {
    if (pointInPoly(p[0], outer)) shape.holes.push(new THREE.Path(p.map(([x, y]) => new THREE.Vector2(x * S, y * S))));
  }
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: DEPTH, bevelEnabled: true, bevelThickness: BEVEL, bevelSize: BEVEL, bevelSegments: 2, curveSegments: 1
  });
  const mesh = new THREE.Mesh(geo, material);
  logo.add(mesh);   // front faces the camera (+z), orbit sits behind (-z)
  return mesh;
}
DATA.groups.forEach(g => makeShape(g, letteringMat));

/* ================= SHINY STAR ================= */
const STAR_GLOW   = 0.4;   // glow strength (0 = off, 2 = very bright)
const STAR_SIZE   = 1.1;   // size of the glow / light rays, in logo units
const TWINKLE     = 0.3;   // how much the star pulses (0 = steady)

const starMat = new THREE.MeshStandardMaterial({
  color: 0xffffff, metalness: 1.0, roughness: 0.04,
  emissive: 0xffffff, emissiveIntensity: 1.6, side: THREE.DoubleSide
});
let starGlow = null, starMesh = null;
if (DATA.star.length) {
  starMesh = makeShape(DATA.star, starMat);

  // glow texture: soft halo only, drawn once on a canvas
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const halo = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  halo.addColorStop(0, 'rgba(255,255,255,1)');
  halo.addColorStop(0.12, 'rgba(235,242,255,0.75)');
  halo.addColorStop(0.35, 'rgba(180,200,255,0.18)');
  halo.addColorStop(1, 'rgba(180,200,255,0)');
  g.fillStyle = halo; g.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  starGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: tex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false
  }));
  // centre of the star
  const xs = DATA.star[0].map(p => p[0]), ys = DATA.star[0].map(p => p[1]);
  const sx = (Math.min(...xs) + Math.max(...xs)) / 2 * S, sy = (Math.min(...ys) + Math.max(...ys)) / 2 * S;
  starGlow.position.set(sx, sy, DEPTH + BEVEL + 0.06);
  scene.add(starGlow);
}

const applyLogoTheme = (isLight = document.documentElement.dataset.resolvedTheme === 'light') => {
  if (isLight) {
    mat.color.setHex(0x111111);
    mat.metalness = 1;
    mat.roughness = 0.23;
    letteringMat.color.setHex(0x080808);
    letteringMat.metalness = 1;
    letteringMat.roughness = 0.16;
    letteringMat.clearcoat = 1;
    letteringMat.clearcoatRoughness = 0.12;
    letteringMat.emissive.setHex(0x222222);
    letteringMat.emissiveIntensity = 0.12;
    letteringMat.envMapIntensity = 2.2;
    starMat.color.setHex(0x080808);
    starMat.metalness = 1;
    starMat.roughness = 0.12;
    starMat.emissive.setHex(0x303030);
  } else {
    mat.color.setHex(0xdcdee6);
    mat.metalness = 1;
    mat.roughness = 0.18;
    letteringMat.color.setHex(0xf5f7ff);
    letteringMat.metalness = 1;
    letteringMat.roughness = 0.16;
    letteringMat.clearcoat = 1;
    letteringMat.clearcoatRoughness = 0.12;
    letteringMat.emissive.setHex(0xdce5ff);
    letteringMat.emissiveIntensity = 0.38;
    letteringMat.envMapIntensity = 2;
    starMat.color.setHex(0xffffff);
    starMat.metalness = 1;
    starMat.roughness = 0.04;
    starMat.emissive.setHex(0xffffff);
  }
};
applyLogoTheme();
// The second presentation shares this scene, camera and animation pose.
canvas.renderThemeCopy = context => {
  const intensity = starMat.emissiveIntensity;
  applyLogoTheme(false);
  starMat.emissiveIntensity = intensity;
  renderer.render(scene, camera);
  context.drawImage(renderCanvas, 0, 0);
  applyLogoTheme();
  starMat.emissiveIntensity = intensity;
};
const logoThemeObserver = new MutationObserver(() => applyLogoTheme());
logoThemeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-resolved-theme'] });

/* ================= ORBIT ================= */
const [EX, EY, A, B, PHI_DEG] = DATA.ellipse;
const PHI = PHI_DEG * Math.PI / 180;
const BALL_R = Math.max(...DATA.spheres.map(s => s[2])) * S;
const BEHIND = DEPTH + Math.max(RING_MAX, BALL_R) + 0.02;

function ep3(t) {
  const x = EX + A * Math.cos(t) * Math.cos(PHI) - B * Math.sin(t) * Math.sin(PHI);
  const y = EY + A * Math.cos(t) * Math.sin(PHI) + B * Math.sin(t) * Math.cos(PHI);
  const depth = BEHIND + WEAVE * (0.5 - 0.5 * Math.sin(t));
  return new THREE.Vector3(x * S, y * S, -depth);
}

// distance from text (image px) -> ring thickness
const SEGS = [];
for (const g of [...DATA.groups, DATA.star]) for (const poly of g)
  for (let j = 0; j < poly.length; j++) SEGS.push([poly[j], poly[(j + 1) % poly.length]]);
function distToText(px, py) {
  let best = 1e18;
  for (const [[ax, ay], [bx, by]] of SEGS) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
    const u = L2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L2));
    const d2 = (px - ax - u * dx) ** 2 + (py - ay - u * dy) ** 2;
    if (d2 < best) best = d2;
  }
  return Math.sqrt(best);
}
function taper(d) {
  let u = Math.max(0, Math.min(1, d / FADE_DIST));
  u = u * u * (3 - 2 * u);
  return RING_MIN + (RING_MAX - RING_MIN) * u;
}

// tapered tube
(function buildRing() {
  const N = RING_SEGMENTS, R = 12;
  const P = [], Rad = [];
  for (let k = 0; k < N; k++) {
    const p = ep3(2 * Math.PI * k / N);
    P.push(p); Rad.push(taper(distToText(p.x / S, p.y / S)));
  }
  const pos = new Float32Array(N * R * 3), idx = [];
  const Z = new THREE.Vector3(0, 0, 1);
  for (let k = 0; k < N; k++) {
    const T = P[(k + 1) % N].clone().sub(P[(k - 1 + N) % N]).normalize();
    const Nn = new THREE.Vector3().crossVectors(T, Z).normalize();
    const Bn = new THREE.Vector3().crossVectors(T, Nn).normalize();
    for (let j = 0; j < R; j++) {
      const a = 2 * Math.PI * j / R;
      const v = P[k].clone().addScaledVector(Nn, Math.cos(a) * Rad[k]).addScaledVector(Bn, Math.sin(a) * Rad[k]);
      pos.set([v.x, v.y, v.z], (k * R + j) * 3);
    }
  }
  for (let k = 0; k < N; k++) for (let j = 0; j < R; j++) {
    const a = k * R + j, b = ((k + 1) % N) * R + j, c = ((k + 1) % N) * R + (j + 1) % R, d = k * R + (j + 1) % R;
    idx.push(a, b, c, a, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  scene.add(new THREE.Mesh(g, mat));
})();

// arc-length table so the balls move at constant speed
const NT = 4000, ts = [], pts = [], cum = [0];
for (let k = 0; k <= NT; k++) { const t = 2 * Math.PI * k / NT; ts.push(t); pts.push(ep3(t)); }
for (let k = 1; k <= NT; k++) cum.push(cum[k - 1] + Math.hypot(pts[k].x - pts[k - 1].x, pts[k].y - pts[k - 1].y));
const TOTAL = cum[NT];
function tAt(s) {
  const target = (((s % 1) + 1) % 1) * TOTAL;
  let lo = 1, hi = NT;
  while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < target) lo = m + 1; else hi = m; }
  const k = lo, seg = cum[k] - cum[k - 1], f = seg === 0 ? 0 : (target - cum[k - 1]) / seg;
  return ts[k - 1] + (ts[k] - ts[k - 1]) * f;
}
function sOfPoint(px, py) {
  let bk = 0, bd = 1e18;
  for (let k = 0; k < NT; k++) { const d = (pts[k].x - px) ** 2 + (pts[k].y - py) ** 2; if (d < bd) { bd = d; bk = k; } }
  return cum[bk] / TOTAL;
}

const balls = DATA.spheres.map(([x, y, r]) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r * S, 64, 32), mat);
  scene.add(m);
  return { mesh: m, s0: sOfPoint(x * S, y * S) };
});

/* ================= FRAMING ================= */
const box = new THREE.Box3().setFromObject(logo);
for (let k = 0; k < NT; k += 20) box.expandByPoint(pts[k]);
box.expandByScalar(BALL_R);
const center = box.getCenter(new THREE.Vector3());
const size = box.getSize(new THREE.Vector3());
let fitDistance = 10;

function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false);
  canvas.width = renderCanvas.width;
  canvas.height = renderCanvas.height;
  camera.aspect = w / h; camera.updateProjectionMatrix();
  const tanH = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  const distH = (size.y / 2) / tanH;
  const distW = (size.x / 2) / (tanH * camera.aspect);
  fitDistance = Math.max(distH, distW) * FIT_MARGIN + BEHIND;
}
window.addEventListener('resize', resize); resize();


/* ================= SPACE BACKGROUND + MOUSE SETTINGS (tweak freely) ================= */
const STAR_DENSITY   = 2400;  // pxÃ‚Â² of screen per star (smaller = more stars)
const PARALLAX_PX    = 24;    // how far the nearest stars slide with the mouse
const NEBULA_PARALLAX= 7;     // nebula slides far less, so it feels distant
const STAR_PUSH_R    = 130;   // radius (px) around the cursor that disturbs stars
const STAR_PUSH      = 16;    // how far stars are pushed away by the cursor
const CAM_YAW        = 0.20;  // camera orbit left/right with the mouse (radians)
const CAM_PITCH      = 0.11;  // camera orbit up/down with the mouse (radians)
const MOUSE_EASE     = 0.07;  // 0..1, lower = floatier
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

const bg = bgRef.current, bctx = bg.getContext('2d');
let BW = 1, BH = 1, DPR = 1, nebula = null, stars = [];

function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash(x, y) { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967295; }
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y) { let s = 0, a = .5; for (let i = 0; i < 5; i++) { s += a * vnoise(x, y); x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; a *= .5; } return s; }

// soft navy/teal gas clouds, painted once at low-res and scaled up
function buildNebula() {
  const gw = 300, gh = Math.max(2, Math.round(gw * BH / BW)), asp = BW / BH;
  const c = document.createElement('canvas'); c.width = gw; c.height = gh;
  const g = c.getContext('2d'), img = g.createImageData(gw, gh);
  const blobs = [[.82,.20,.15,.9],[.98,.58,.22,1.1],[.62,.07,.11,.5],[.07,.38,.20,.35],[.55,.98,.24,.35],[.28,.78,.18,.22]];
  const lo = [3,6,14], mid = [18,42,78], hi = [66,116,164];
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
    const nx = x / gw, ny = y / gh;
    let m = 0;
    for (const [bx, by, s, a] of blobs) { const dx = (nx - bx) * asp, dy = ny - by; m += a * Math.exp(-(dx * dx + dy * dy) / (2 * s * s)); }
    let t = Math.min(1, m * (.2 + 1.3 * Math.pow(fbm(nx * asp * 3.4 + 5, ny * 3.4), 1.6)));
    const r2 = (nx - .5) ** 2 + (ny - .5) ** 2, vig = 1 - .55 * r2 * 2;
    const A = t < .5 ? lo : mid, B = t < .5 ? mid : hi, k = t < .5 ? t * 2 : (t - .5) * 2, i = (y * gw + x) * 4;
    for (let q = 0; q < 3; q++) img.data[i + q] = (A[q] + (B[q] - A[q]) * k) * vig;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  nebula = c;
}

const TINTS = [[255,255,255,.58],[190,210,255,.2],[150,228,240,.06],[255,226,190,.08],[170,255,205,.04],[120,160,255,.04]];
const glowSprite = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(.2, 'rgba(255,255,255,.25)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c;
})();
function buildStars() {
  const R = rng(7), n = Math.round(BW * BH / STAR_DENSITY);
  stars = [];
  for (let i = 0; i < n; i++) {
    const d = .12 + .88 * Math.pow(R(), 1.4);            // depth: 1 = near (moves most, bigger)
    let q = R(), tint = TINTS[0], acc = 0;
    for (const t of TINTS) { acc += t[3]; if (q <= acc) { tint = t; break; } }
    stars.push({
      x: -.04 + 1.08 * R(), y: -.04 + 1.08 * R(), d,
      r: .45 + d * 1.0 + (R() < .04 ? 1.1 : 0),
      a: .22 + .6 * d * R() + .18, sp: .4 + 2.2 * R(), ph: R() * 6.28,
      col: `rgb(${tint[0]},${tint[1]},${tint[2]})`, px: null, py: 0
    });
  }
}
function resizeBg() {
  DPR = Math.min(devicePixelRatio, 2);
  BW = bg.clientWidth; BH = bg.clientHeight;
  bg.width = BW * DPR; bg.height = BH * DPR;
  buildNebula(); buildStars();
}

/* ---- mouse state (shared by background, camera, lights and cursor) ---- */
const mouse = { x: 0, y: 0, nx: 0, ny: 0, sx: 0, sy: 0, px: -999, py: -999, inside: false };
function drawBackground(now, dt, p) {
  const k = REDUCED ? 0 : 1;
  bctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  bctx.globalAlpha = 1;
  bctx.fillStyle = '#02050c'; bctx.fillRect(0, 0, BW, BH);
  const pad = 30;
  bctx.imageSmoothingEnabled = true; bctx.imageSmoothingQuality = 'high';
  bctx.drawImage(nebula, -pad - mouse.sx * NEBULA_PARALLAX * k, -pad - mouse.sy * NEBULA_PARALLAX * k, BW + pad * 2, BH + pad * 2);

  const t = now / 1000, cx = BW / 2, cy = BH / 2;
  for (const s of stars) {
    const zoom = 1 + p * .25 * s.d;                                   // slow push-in while scrolling
    let x = cx + (s.x * BW - cx - mouse.sx * PARALLAX_PX * s.d * k) * zoom;
    let y = cy + (s.y * BH - cy - mouse.sy * PARALLAX_PX * s.d * k) * zoom;
    let near = 0;
    if (!REDUCED) {                                                     // cursor nudges nearby stars aside and lights them up
      const dx = x - mouse.px, dy = y - mouse.py, dist = Math.hypot(dx, dy);
      if (dist < STAR_PUSH_R && dist > .01) {
        near = 1 - dist / STAR_PUSH_R; const f = near * near * STAR_PUSH * (.4 + s.d);
        x += dx / dist * f; y += dy / dist * f;
      }
    }
    // ease towards the pushed position so stars glide back after the cursor leaves
    if (s.px === null) { s.px = x; s.py = y; }
    s.px += (x - s.px) * Math.min(1, dt * 14); s.py += (y - s.py) * Math.min(1, dt * 14);
    const tw = .78 + .22 * Math.sin(t * s.sp + s.ph);
    const a = Math.min(1, s.a * tw + near * .5), r = s.r * (1 + near * .6);
    bctx.fillStyle = s.col;
    if (r > 1.25) { bctx.globalAlpha = a * .45; bctx.drawImage(glowSprite, s.px - r * 4, s.py - r * 4, r * 8, r * 8); }
    bctx.globalAlpha = a;
    bctx.beginPath(); bctx.arc(s.px, s.py, r, 0, 6.2832); bctx.fill();
  }
  bctx.globalAlpha = 1;
}

window.addEventListener('resize', resizeBg); resizeBg();

/* ================= SCROLL-DRIVEN ANIMATION ================= */
const scroller = scrollerRef.current;
const hint = hintRef.current;
let scrollerMax = Math.max(1, scroller.offsetHeight - innerHeight);
function updateScrollerMetrics() {
  scrollerMax = Math.max(1, scroller.offsetHeight - innerHeight);
  readScroll();
}
window.addEventListener('resize', updateScrollerMetrics);

let target = 0, progress = 0, idle = 0, last = performance.now();
function readScroll() {
  target = Math.max(0, Math.min(1, scrollY / scrollerMax));
}
window.addEventListener('scroll', readScroll, { passive: true }); readScroll();
progress = target;

const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

const focus = new THREE.Vector3();
let revealCompleteSent = progress >= 0.99;
if (revealCompleteSent) {
  window.dispatchEvent(new CustomEvent('hero:revealcomplete'));
}
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  progress += (target - progress) * (1 - Math.pow(1 - SMOOTHING, dt * 60));
  if (Math.abs(target - progress) < 0.0005) progress = target;
  const p = progress;
  if (!revealCompleteSent && p >= 0.99) {
    revealCompleteSent = true;
    window.dispatchEvent(new CustomEvent('hero:revealcomplete'));
  } else if (revealCompleteSent && p < 0.97) {
    revealCompleteSent = false;
    window.dispatchEvent(new CustomEvent('hero:revealreverse'));
  }
  const me = 1 - Math.pow(1 - MOUSE_EASE, dt * 60);
  mouse.sx += (mouse.nx - mouse.sx) * me; mouse.sy += (mouse.ny - mouse.sy) * me;
  const f = Math.min(1, p / FOLLOW_END);                                  // 0..1 during the follow phase
  const e = easeInOut(Math.max(0, (p - FOLLOW_END) / (1 - FOLLOW_END)));  // 0..1 during the zoom-out phase

  idle += dt * IDLE_SPEED * smooth(0.97, 1.0, p);   // keep orbiting once fully zoomed out

  // spheres move at a steady pace the whole way, so the follow shot feels continuous
  balls.forEach(b => {
    const s = b.s0 + DIRECTION * (p * REVOLUTIONS + idle);
    b.mesh.position.copy(ep3(tAt(s)));
  });

  // camera: locked on the hero sphere (slowly drifting back), then glides to the logo centre while zooming out
  focus.copy(balls[HERO_BALL].mesh.position).lerp(center, e);
  const followDist = START_DISTANCE * (1 + FOLLOW_PULLBACK * f);
  const dist = THREE.MathUtils.lerp(followDist, fitDistance, e);
  const sway = (1 - e) * 0.35;                      // slight angle for depth/parallax
  // camera orbits the focus point a little with the mouse, so the metal logo and the ring behind it shift in 3D
  const k = REDUCED ? 0 : 1;
  const off = new THREE.Vector3(sway, sway * 0.4, dist)
    .applyEuler(new THREE.Euler(mouse.sy * CAM_PITCH * k, -mouse.sx * CAM_YAW * k, 0, 'YXZ'));
  camera.position.copy(focus).add(off);
  camera.lookAt(focus);
  key.position.set(3 + mouse.sx * 7 * k, 5 - mouse.sy * 5 * k, 8);   // highlight follows the pointer across the metal

  // star twinkle
  if (starGlow) {
    const tw = 0.5 + 0.5 * Math.sin(now * 0.003);                  // slow pulse 0..1
    const flick = 0.5 + 0.5 * Math.sin(now * 0.011 + 1.7);          // quick shimmer
    const k = 1 - TWINKLE + TWINKLE * (0.7 * tw + 0.3 * flick);
    starGlow.scale.setScalar(STAR_SIZE * (0.8 + 0.4 * k));
    starGlow.material.opacity = Math.min(1, STAR_GLOW * (0.55 + 0.45 * k));
    starMat.emissiveIntensity = 0.8 + 0.8 * k;
  }

  hint.style.opacity = Math.max(0, 0.7 - p * 8);
  lightHintRef.current.style.opacity = Math.max(0, 0.85 - p * 10);
  drawBackground(now, dt, p);
  renderer.render(scene, camera);
  presentation.globalCompositeOperation = 'copy';
  presentation.drawImage(renderCanvas, 0, 0);
  animationFrame.current = requestAnimationFrame(frame);
}
animationFrame.current = requestAnimationFrame(frame);

    return () => {
      disposed = true;
      cancelAnimationFrame(animationFrame.current);
      logoThemeObserver.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('resize', resizeBg);
      window.removeEventListener('resize', updateScrollerMetrics);
      window.removeEventListener('scroll', readScroll);
      delete canvas.renderThemeCopy;
      renderer.dispose();
      letteringMat.dispose();
      pmrem.dispose();
    };
  }, []);

  return (
    <div id="scroller" ref={scrollerRef} className="hero-scroller">
      <div id="stage" className="hero-stage">
        <canvas id="bg" ref={bgRef} className="hero-background" />
        <canvas id="c" ref={canvasRef} className="hero-canvas" />
        <div id="hint" ref={hintRef} className="hero-hint">Scroll</div>
      </div>
      <div ref={lightHintRef} className="hero-hint hero-hint--light reveal-text" aria-hidden="true">Scroll</div>
    </div>
  );
}



