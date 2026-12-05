import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createAwwrbitLogo } from '../../utils/awwrbitLogo';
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

/* ================= RENDERER / SCENE ================= */
const canvas = canvasRef.current;
// Keep the displayed light image stable while the shared scene renders its dark copy.
const renderCanvas = document.createElement('canvas');
const presentation = canvas.getContext('2d');
const renderer = new THREE.WebGLRenderer({ canvas: renderCanvas, antialias: true, alpha: true });
renderer.setClearColor(0x000000, 0);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;

const FOV = 30;
const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 100);
const logoScene = createAwwrbitLogo(renderer);
const { scene, key, starMat, balls, ep3, tAt, center, size, BEHIND, applyLogoTheme, updateStar } = logoScene;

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
const MOUSE_EASE     = 0.045; // 0..1, lower = floatier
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
function updateMouse(event) {
  const rect = bg.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  mouse.x = x;
  mouse.y = y;
  mouse.nx = Math.max(-1, Math.min(1, (x / rect.width) * 2 - 1));
  mouse.ny = Math.max(-1, Math.min(1, (y / rect.height) * 2 - 1));
  mouse.px = x;
  mouse.py = y;
  mouse.inside = true;
}
function resetMouse() {
  mouse.nx = 0;
  mouse.ny = 0;
  mouse.px = -999;
  mouse.py = -999;
  mouse.inside = false;
}
window.addEventListener('pointermove', updateMouse, { passive: true });
window.addEventListener('pointerleave', resetMouse);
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
    s.px += (x - s.px) * Math.min(1, dt * 9); s.py += (y - s.py) * Math.min(1, dt * 9);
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
  updateStar(now);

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
      window.removeEventListener('pointermove', updateMouse);
      window.removeEventListener('pointerleave', resetMouse);
      delete canvas.renderThemeCopy;
      logoScene.dispose();
      renderer.dispose();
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



