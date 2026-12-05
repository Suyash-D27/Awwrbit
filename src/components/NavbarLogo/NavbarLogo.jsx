import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createAwwrbitLogo } from '../../utils/awwrbitLogo';

const FOV = 30;
const FIT_MARGIN = 1.16;
const IDLE_SPEED = 0.06;

/** Renders the interactive 3D Awwrbit logo directly inside the glass navbar slot. */
export default function NavbarLogo({ active = false }) {
  const canvasRef = useRef(null);
  const activeRef = useRef(active);
  const loopControlRef = useRef(null);

  useEffect(() => {
    activeRef.current = active;
    loopControlRef.current?.sync(active);
  }, [active]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const renderCanvas = document.createElement('canvas');
    const presentation = canvas.getContext('2d');
    const renderer = new THREE.WebGLRenderer({ canvas: renderCanvas, antialias: true, alpha: true });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;

    const logoScene = createAwwrbitLogo(renderer);
    const { scene, starMat, balls, ep3, tAt, center, size, BEHIND, applyLogoTheme, updateStar } = logoScene;
    applyLogoTheme();

    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 100);
    let fitDistance = 10;

    function resize() {
      const w = Math.max(1, canvas.clientWidth);
      const h = Math.max(1, canvas.clientHeight);
      renderer.setSize(w, h, false);
      canvas.width = renderCanvas.width;
      canvas.height = renderCanvas.height;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const tanH = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
      const distH = (size.y / 2) / tanH;
      const distW = (size.x / 2) / (tanH * camera.aspect);
      fitDistance = Math.max(distH, distW) * FIT_MARGIN + BEHIND;
      camera.position.set(center.x, center.y, center.z + fitDistance);
      camera.lookAt(center);
    }

    canvas.renderThemeCopy = (context) => {
      const intensity = starMat.emissiveIntensity;
      applyLogoTheme(false);
      starMat.emissiveIntensity = intensity;
      renderer.render(scene, camera);
      context.drawImage(renderCanvas, 0, 0);
      applyLogoTheme();
      starMat.emissiveIntensity = intensity;
    };

    const observer = new MutationObserver(() => {
      applyLogoTheme();
      drawFrame(performance.now(), 0);
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-resolved-theme'] });

    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = reducedQuery.matches;
    const onReducedChange = () => { reduced = reducedQuery.matches; };
    reducedQuery.addEventListener('change', onReducedChange);

    let idle = 0;
    let last = performance.now();
    let frameId = 0;

    function drawFrame(now, dt) {
      if (!reduced) {
        idle += dt * IDLE_SPEED;
      }
      balls.forEach((b) => {
        b.mesh.position.copy(ep3(tAt(b.s0 + idle)));
      });
      updateStar(now);
      renderer.render(scene, camera);
      presentation.globalCompositeOperation = 'copy';
      presentation.drawImage(renderCanvas, 0, 0);
    }

    function tick(now) {
      frameId = 0;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      drawFrame(now, dt);
      if (activeRef.current) {
        frameId = requestAnimationFrame(tick);
      }
    }

    function sync(isActive) {
      if (isActive && !frameId) {
        last = performance.now();
        frameId = requestAnimationFrame(tick);
      } else if (!isActive && frameId) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      }
    }

    loopControlRef.current = { sync };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      drawFrame(performance.now(), 0);
    });
    resizeObserver.observe(canvas);

    resize();
    drawFrame(performance.now(), 0);
    sync(activeRef.current);

    return () => {
      loopControlRef.current = null;
      if (frameId) cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      observer.disconnect();
      reducedQuery.removeEventListener('change', onReducedChange);
      delete canvas.renderThemeCopy;
      logoScene.dispose();
      renderer.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} className="navbar-logo-canvas" aria-hidden="true" />;
}
