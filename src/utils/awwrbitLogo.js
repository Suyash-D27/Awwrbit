import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const LOGO_SETTINGS = {
  S: 0.01,
  DEPTH: 0.05,
  BEVEL: 0.004,
  RING_MAX: 0.040,
  RING_MIN: 0.002,
  FADE_DIST: 150,
  RING_SEGMENTS: 720,
  WEAVE: 0.15,
  STAR_GLOW: 0.4,
  STAR_SIZE: 1.1,
  TWINKLE: 0.3,
};

export const LOGO_DATA = {
  spheres: [[-69.0, -217.0, 12.0], [240.5, 258.0, 12.5]],
  star: [[[369.0, 108.1], [365.7, 96.0], [361.0, 88.0], [356.0, 83.1], [352.0, 80.4], [336.9, 75.1], [349.0, 76.0], [356.0, 73.7], [358.9, 71.0], [360.7, 68.0], [362.1, 58.9], [366.3, 69.0], [369.1, 73.0], [373.0, 76.9], [379.0, 80.7], [392.1, 85.0], [378.0, 85.1], [372.1, 88.1], [370.3, 91.0], [369.1, 95.0]]],
  groups: [
    [[[188.8, 28.6], [186.0, 28.9], [173.0, 25.7], [149.0, 17.7], [135.0, 10.7], [121.1, 0.0], [114.2, -10.0], [111.1, -20.0], [109.0, -38.0], [109.0, -44.0], [108.0, -49.0], [108.4, -57.7], [110.0, -58.7], [113.0, -58.2], [115.9, -56.0], [117.7, -53.0], [119.9, -40.0], [121.0, -25.0], [122.3, -17.0], [125.2, -10.0], [130.0, -3.0], [137.0, 3.9], [150.0, 12.8], [164.0, 18.7], [186.0, 24.3], [188.7, 26.1], [189.2, 27.9]]],
    [[[363.0, 50.6], [360.0, 50.2], [357.3, 48.0], [355.3, 44.0], [354.3, 40.0], [348.9, 0.0], [346.7, -12.0], [347.3, -13.4], [349.0, -12.9], [352.0, -10.0], [355.7, -5.0], [358.3, 1.0], [360.7, 10.0], [365.0, 41.0], [364.9, 48.0]]],
    [
      [[111.1, 3.3], [99.0, -2.3], [92.0, -8.0], [83.1, -17.0], [58.0, -47.0], [53.0, -51.6], [48.0, -51.9], [45.0, -50.0], [20.9, -17.0], [18.0, -15.1], [15.0, -15.1], [13.0, -16.1], [9.1, -20.0], [-18.0, -53.0], [-25.0, -59.7], [-27.0, -60.7], [-29.0, -60.7], [-32.0, -58.9], [-34.9, -56.0], [-46.7, -39.0], [-73.3, 4.0], [-90.3, 29.0], [-102.0, 43.0], [-115.0, 54.7], [-122.0, 59.7], [-134.0, 65.7], [-148.0, 70.7], [-167.0, 74.0], [-194.0, 74.0], [-223.0, 69.9], [-258.0, 61.7], [-272.0, 57.7], [-316.0, 42.7], [-349.0, 29.7], [-376.0, 17.8], [-412.0, -0.2], [-430.0, -10.3], [-454.0, -25.3], [-472.0, -38.3], [-485.0, -49.1], [-497.0, -61.0], [-505.7, -72.0], [-509.7, -81.0], [-510.9, -88.0], [-508.3, -93.9], [-503.0, -97.8], [-494.0, -100.9], [-484.0, -102.0], [-476.0, -102.0], [-471.0, -101.0], [-455.0, -99.9], [-431.9, -96.0], [-457.0, -95.9], [-466.0, -93.7], [-471.0, -91.7], [-477.7, -87.0], [-479.9, -82.0], [-479.7, -75.0], [-474.7, -64.0], [-466.9, -54.0], [-454.0, -41.1], [-434.0, -25.3], [-418.0, -14.3], [-391.0, 1.7], [-362.0, 15.7], [-344.0, 21.7], [-326.0, 25.0], [-299.0, 24.9], [-284.0, 21.7], [-274.0, 17.8], [-264.0, 11.7], [-258.1, 6.0], [-254.3, 0.0], [-254.4, -7.0], [-256.0, -8.6], [-260.0, -9.9], [-279.0, -11.1], [-302.0, -15.3], [-321.0, -21.3], [-340.0, -30.2], [-353.0, -38.3], [-359.0, -43.0], [-368.0, -52.0], [-376.1, -63.0], [-391.0, -78.9], [-403.0, -87.7], [-411.1, -91.9], [-390.0, -88.9], [-312.0, -72.7], [-289.0, -64.7], [-275.0, -57.8], [-265.0, -51.7], [-252.1, -41.9], [-251.0, -44.0], [-251.9, -65.0], [-250.9, -66.9], [-249.0, -67.9], [-245.0, -66.8], [-241.8, -64.0], [-237.3, -53.0], [-233.1, -32.0], [-233.0, -26.0], [-232.0, -21.0], [-234.3, -7.0], [-238.3, 1.0], [-244.0, 8.0], [-251.0, 13.7], [-258.0, 17.8], [-267.0, 21.7], [-285.0, 26.9], [-298.0, 29.0], [-314.0, 30.1], [-320.0, 31.1], [-321.4, 32.1], [-321.4, 32.9], [-302.0, 41.7], [-279.0, 49.7], [-253.0, 56.7], [-231.0, 60.9], [-213.0, 63.0], [-189.0, 63.0], [-168.0, 59.7], [-151.0, 54.7], [-142.0, 50.8], [-131.0, 44.7], [-118.0, 34.9], [-108.0, 26.0], [-96.1, 13.0], [-75.3, -14.0], [-55.1, -43.0], [-53.7, -46.0], [-53.4, -48.0], [-54.3, -51.0], [-59.0, -58.0], [-63.0, -60.9], [-67.0, -60.2], [-70.0, -58.0], [-88.0, -40.0], [-101.0, -25.0], [-110.0, -16.0], [-113.0, -13.8], [-116.0, -13.1], [-118.0, -14.1], [-121.9, -18.0], [-150.1, -53.0], [-155.0, -56.6], [-159.0, -56.7], [-162.0, -54.9], [-170.0, -47.0], [-181.0, -34.0], [-204.0, -9.0], [-214.0, -1.3], [-229.1, 6.6], [-222.0, 0.0], [-200.1, -25.0], [-163.9, -69.0], [-162.0, -70.7], [-159.0, -71.9], [-156.0, -71.7], [-153.3, -69.9], [-125.9, -34.0], [-120.0, -28.3], [-115.0, -26.1], [-112.0, -26.8], [-106.0, -31.0], [-70.7, -70.7], [-65.0, -74.9], [-61.0, -74.9], [-58.3, -73.0], [-53.3, -63.0], [-51.7, -55.0], [-49.9, -52.9], [-46.3, -56.0], [-34.0, -73.9], [-30.0, -75.0], [-26.0, -73.7], [-2.9, -44.0], [7.3, -32.1], [12.0, -28.8], [15.0, -28.0], [19.0, -29.3], [22.9, -33.0], [44.3, -64.9], [47.0, -66.7], [49.0, -66.7], [52.9, -64.0], [91.1, -15.0], [104.0, -2.0]],
      [[-250.4, -19.0], [-250.3, -31.0], [-253.3, -38.0], [-257.1, -43.0], [-261.0, -46.7], [-271.0, -53.7], [-287.0, -61.8], [-298.0, -65.7], [-319.0, -70.0], [-336.0, -69.7], [-340.0, -68.7], [-344.0, -66.7], [-347.6, -63.0], [-347.7, -57.0], [-344.7, -51.0], [-340.0, -45.0], [-327.0, -34.3], [-315.0, -27.2], [-306.0, -23.3], [-294.0, -19.3], [-280.0, -16.1], [-271.0, -15.0], [-257.0, -15.0], [-253.0, -16.3]],
    ],
    [
      [[210.3, 79.0], [208.3, 75.0], [205.1, 60.0], [204.0, 43.0], [198.0, -9.0], [198.0, -20.0], [199.3, -26.0], [202.3, -31.0], [206.0, -34.7], [210.0, -37.2], [217.0, -39.7], [225.0, -41.0], [231.0, -41.0], [241.0, -39.9], [257.0, -36.7], [268.0, -33.7], [289.0, -25.7], [302.0, -18.7], [316.0, -8.0], [321.7, -1.0], [326.2, 6.0], [328.7, 13.0], [330.0, 19.0], [329.7, 30.0], [326.7, 37.0], [321.0, 42.7], [315.0, 45.7], [306.0, 48.0], [293.0, 48.0], [285.0, 46.9], [271.0, 43.7], [254.0, 37.7], [242.0, 31.7], [231.0, 24.7], [213.0, 9.1], [211.1, 8.6], [210.1, 10.0], [210.0, 12.0], [216.0, 64.0], [216.0, 76.0], [215.2, 79.0], [213.9, 80.6], [212.0, 80.6]],
      [[316.2, 28.0], [317.9, 22.0], [317.9, 14.0], [314.8, 5.0], [309.7, -3.0], [297.0, -15.7], [286.0, -22.7], [278.0, -26.8], [264.0, -31.7], [253.0, -33.9], [234.0, -34.0], [227.0, -32.7], [220.0, -29.7], [215.0, -26.0], [211.2, -21.0], [209.1, -15.0], [209.0, -4.0], [210.0, 0.0], [212.3, 4.0], [217.0, 10.0], [224.0, 16.7], [240.0, 27.7], [250.0, 32.8], [267.0, 38.7], [277.0, 40.9], [295.0, 41.0], [302.0, 39.3], [308.0, 36.7], [314.0, 31.0]],
    ],
    [[[586.1, 66.9], [584.0, 68.7], [576.0, 72.8], [566.0, 76.7], [552.0, 79.9], [529.0, 83.0], [484.0, 83.0], [479.0, 82.0], [473.0, 82.0], [433.0, 76.9], [410.0, 72.9], [396.0, 69.7], [392.8, 67.0], [391.1, 61.0], [384.1, 12.0], [383.0, -3.0], [385.3, -14.0], [391.0, -23.0], [398.0, -28.7], [410.0, -33.7], [427.0, -37.0], [445.0, -38.0], [450.0, -37.0], [459.0, -37.0], [485.0, -32.9], [498.0, -29.7], [522.0, -21.7], [540.1, -13.2], [530.0, -17.7], [508.0, -24.7], [482.0, -29.9], [475.0, -30.0], [470.0, -31.0], [449.0, -31.0], [434.0, -28.9], [422.0, -25.7], [415.0, -22.6], [407.0, -17.7], [403.3, -14.0], [398.3, -6.0], [396.1, 2.0], [396.1, 12.0], [401.1, 49.0], [403.0, 58.0], [405.3, 62.0], [408.0, 64.9], [418.0, 70.7], [443.0, 75.9], [480.0, 81.0], [487.0, 81.0], [492.0, 82.0], [531.0, 82.0], [549.0, 79.9], [564.0, 76.7], [576.0, 72.7]]],
  ],
  ellipse: [72.38, 16.09, 375.78, 178.07, 30.3],
};

function pointInPoly(pt, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function area(p) {
  return Math.abs(p.reduce((a, [x, y], i) => {
    const [x2, y2] = p[(i + 1) % p.length];
    return a + (x * y2 - x2 * y);
  }, 0) / 2);
}

/** Builds the 3D Awwrbit logo, tapered orbit ring, twinkling star, and orbiting spheres. */
export function createAwwrbitLogo(renderer) {
  const {
    S, DEPTH, BEVEL, RING_MAX, RING_MIN, FADE_DIST, RING_SEGMENTS, WEAVE,
    STAR_GLOW, STAR_SIZE, TWINKLE,
  } = LOGO_SETTINGS;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(3, 5, 8);
  scene.add(key);

  const fill = new THREE.DirectionalLight(0xaabbff, 0.7);
  fill.position.set(-6, -2, 6);
  scene.add(fill);

  const mat = new THREE.MeshStandardMaterial({
    color: 0xdcdee6,
    metalness: 1.0,
    roughness: 0.18,
    side: THREE.DoubleSide,
  });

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

  const starMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    metalness: 1.0,
    roughness: 0.04,
    emissive: 0xffffff,
    emissiveIntensity: 1.6,
    side: THREE.DoubleSide,
  });

  const geometries = [];
  const logo = new THREE.Group();
  scene.add(logo);

  function makeShape(polys, material = mat) {
    const sorted = polys.slice().sort((a, b) => area(b) - area(a));
    const outer = sorted[0];
    const shape = new THREE.Shape(outer.map(([x, y]) => new THREE.Vector2(x * S, y * S)));
    for (const p of sorted.slice(1)) {
      if (pointInPoly(p[0], outer)) {
        shape.holes.push(new THREE.Path(p.map(([x, y]) => new THREE.Vector2(x * S, y * S))));
      }
    }
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: DEPTH,
      bevelEnabled: true,
      bevelThickness: BEVEL,
      bevelSize: BEVEL,
      bevelSegments: 2,
      curveSegments: 1,
    });
    geometries.push(geo);
    const mesh = new THREE.Mesh(geo, material);
    logo.add(mesh);
    return mesh;
  }

  LOGO_DATA.groups.forEach((g) => makeShape(g, letteringMat));

  let starGlow = null;
  let glowTex = null;
  if (LOGO_DATA.star.length) {
    makeShape(LOGO_DATA.star, starMat);
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d');
    const halo = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    halo.addColorStop(0, 'rgba(255,255,255,1)');
    halo.addColorStop(0.12, 'rgba(235,242,255,0.75)');
    halo.addColorStop(0.35, 'rgba(180,200,255,0.18)');
    halo.addColorStop(1, 'rgba(180,200,255,0)');
    g.fillStyle = halo;
    g.fillRect(0, 0, 256, 256);
    glowTex = new THREE.CanvasTexture(c);
    starGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      toneMapped: false,
    }));
    const xs = LOGO_DATA.star[0].map((p) => p[0]);
    const ys = LOGO_DATA.star[0].map((p) => p[1]);
    const sx = ((Math.min(...xs) + Math.max(...xs)) / 2) * S;
    const sy = ((Math.min(...ys) + Math.max(...ys)) / 2) * S;
    starGlow.position.set(sx, sy, DEPTH + BEVEL + 0.06);
    scene.add(starGlow);
  }

  const [EX, EY, A, B, PHI_DEG] = LOGO_DATA.ellipse;
  const PHI = (PHI_DEG * Math.PI) / 180;
  const BALL_R = Math.max(...LOGO_DATA.spheres.map((s) => s[2])) * S;
  const BEHIND = DEPTH + Math.max(RING_MAX, BALL_R) + 0.02;

  function ep3(t) {
    const x = EX + A * Math.cos(t) * Math.cos(PHI) - B * Math.sin(t) * Math.sin(PHI);
    const y = EY + A * Math.cos(t) * Math.sin(PHI) + B * Math.sin(t) * Math.cos(PHI);
    const depth = BEHIND + WEAVE * (0.5 - 0.5 * Math.sin(t));
    return new THREE.Vector3(x * S, y * S, -depth);
  }

  const SEGS = [];
  for (const g of [...LOGO_DATA.groups, LOGO_DATA.star]) {
    for (const poly of g) {
      for (let j = 0; j < poly.length; j++) SEGS.push([poly[j], poly[(j + 1) % poly.length]]);
    }
  }

  function distToText(px, py) {
    let best = 1e18;
    for (const [[ax, ay], [bx, by]] of SEGS) {
      const dx = bx - ax;
      const dy = by - ay;
      const L2 = dx * dx + dy * dy;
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

  (function buildRing() {
    const N = RING_SEGMENTS;
    const R = 12;
    const P = [];
    const Rad = [];
    for (let k = 0; k < N; k++) {
      const p = ep3((2 * Math.PI * k) / N);
      P.push(p);
      Rad.push(taper(distToText(p.x / S, p.y / S)));
    }
    const pos = new Float32Array(N * R * 3);
    const idx = [];
    const Z = new THREE.Vector3(0, 0, 1);
    for (let k = 0; k < N; k++) {
      const T = P[(k + 1) % N].clone().sub(P[(k - 1 + N) % N]).normalize();
      const Nn = new THREE.Vector3().crossVectors(T, Z).normalize();
      const Bn = new THREE.Vector3().crossVectors(T, Nn).normalize();
      for (let j = 0; j < R; j++) {
        const a = (2 * Math.PI * j) / R;
        const v = P[k].clone().addScaledVector(Nn, Math.cos(a) * Rad[k]).addScaledVector(Bn, Math.sin(a) * Rad[k]);
        pos.set([v.x, v.y, v.z], (k * R + j) * 3);
      }
    }
    for (let k = 0; k < N; k++) {
      for (let j = 0; j < R; j++) {
        const a = k * R + j;
        const b = ((k + 1) % N) * R + j;
        const c = ((k + 1) % N) * R + ((j + 1) % R);
        const d = k * R + ((j + 1) % R);
        idx.push(a, b, c, a, c, d);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    geometries.push(g);
    scene.add(new THREE.Mesh(g, mat));
  })();

  const NT = 4000;
  const ts = [];
  const pts = [];
  const cum = [0];
  for (let k = 0; k <= NT; k++) {
    const t = (2 * Math.PI * k) / NT;
    ts.push(t);
    pts.push(ep3(t));
  }
  for (let k = 1; k <= NT; k++) {
    cum.push(cum[k - 1] + Math.hypot(pts[k].x - pts[k - 1].x, pts[k].y - pts[k - 1].y));
  }
  const TOTAL = cum[NT];

  function tAt(s) {
    const target = (((s % 1) + 1) % 1) * TOTAL;
    let lo = 1;
    let hi = NT;
    while (lo < hi) {
      const m = (lo + hi) >> 1;
      if (cum[m] < target) lo = m + 1;
      else hi = m;
    }
    const k = lo;
    const seg = cum[k] - cum[k - 1];
    const f = seg === 0 ? 0 : (target - cum[k - 1]) / seg;
    return ts[k - 1] + (ts[k] - ts[k - 1]) * f;
  }

  function sOfPoint(px, py) {
    let bk = 0;
    let bd = 1e18;
    for (let k = 0; k < NT; k++) {
      const d = (pts[k].x - px) ** 2 + (pts[k].y - py) ** 2;
      if (d < bd) {
        bd = d;
        bk = k;
      }
    }
    return cum[bk] / TOTAL;
  }

  const balls = LOGO_DATA.spheres.map(([x, y, r]) => {
    const sphereGeo = new THREE.SphereGeometry(r * S, 64, 32);
    geometries.push(sphereGeo);
    const m = new THREE.Mesh(sphereGeo, mat);
    scene.add(m);
    return { mesh: m, s0: sOfPoint(x * S, y * S) };
  });

  const box = new THREE.Box3().setFromObject(logo);
  for (let k = 0; k < NT; k += 20) box.expandByPoint(pts[k]);
  box.expandByScalar(BALL_R);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());

  function applyLogoTheme(isLight = document.documentElement.dataset.resolvedTheme === 'light') {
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
  }

  function updateStar(now) {
    if (!starGlow) return;
    const tw = 0.5 + 0.5 * Math.sin(now * 0.003);
    const flick = 0.5 + 0.5 * Math.sin(now * 0.011 + 1.7);
    const k = 1 - TWINKLE + TWINKLE * (0.7 * tw + 0.3 * flick);
    starGlow.scale.setScalar(STAR_SIZE * (0.8 + 0.4 * k));
    starGlow.material.opacity = Math.min(1, STAR_GLOW * (0.55 + 0.45 * k));
    starMat.emissiveIntensity = 0.8 + 0.8 * k;
  }

  function dispose() {
    geometries.forEach((g) => g.dispose());
    mat.dispose();
    letteringMat.dispose();
    starMat.dispose();
    starGlow?.material.dispose();
    glowTex?.dispose();
    envTex.dispose();
    pmrem.dispose();
  }

  return {
    scene,
    key,
    fill,
    mat,
    letteringMat,
    starMat,
    starGlow,
    balls,
    ep3,
    tAt,
    center,
    size,
    BEHIND,
    applyLogoTheme,
    updateStar,
    dispose,
  };
}
