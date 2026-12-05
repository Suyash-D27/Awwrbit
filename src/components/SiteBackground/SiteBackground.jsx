import { useEffect, useRef } from 'react';
import '../Hero/Hero.css';

function hash(x, y) {
  let value = Math.imul(x, 374761393) ^ Math.imul(y, 668265263);
  value = Math.imul(value ^ (value >>> 13), 1274126177);
  return ((value ^ (value >>> 16)) >>> 0) / 4294967295;
}

function noise(x, y) {
  const x0 = Math.floor(x); const y0 = Math.floor(y);
  const fx = x - x0; const fy = y - y0;
  const ux = fx * fx * (3 - 2 * fx); const uy = fy * fy * (3 - 2 * fy);
  const a = hash(x0, y0); const b = hash(x0 + 1, y0); const c = hash(x0, y0 + 1); const d = hash(x0 + 1, y0 + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fractalNoise(x, y) {
  let value = 0; let amplitude = .5;
  for (let index = 0; index < 5; index += 1) {
    value += amplitude * noise(x, y);
    x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; amplitude *= .5;
  }
  return value;
}

export default function SiteBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 1; let height = 1; let dpr = 1; let nebula; let stars = []; let frame; let mouseX = 0; let mouseY = 0; let targetX = 0; let targetY = 0;
    const start = performance.now();
    const colors = [[255, 255, 255, .58], [190, 210, 255, .2], [150, 228, 240, .06], [255, 226, 190, .08]];
    const random = (seed) => { let value = seed; return () => { value = (value * 1664525 + 1013904223) >>> 0; return value / 4294967296; }; };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2); width = canvas.clientWidth; height = canvas.clientHeight;
      canvas.width = width * dpr; canvas.height = height * dpr;
      const small = document.createElement('canvas'); const smallWidth = 300; const smallHeight = Math.max(2, Math.round(smallWidth * height / width));
      small.width = smallWidth; small.height = smallHeight;
      const nebulaContext = small.getContext('2d'); const image = nebulaContext.createImageData(smallWidth, smallHeight);
      const blobs = [[.82, .2, .15, .9], [.98, .58, .22, 1.1], [.62, .07, .11, .5], [.07, .38, .2, .35], [.55, .98, .24, .35]];
      for (let y = 0; y < smallHeight; y += 1) for (let x = 0; x < smallWidth; x += 1) {
        const nx = x / smallWidth; const ny = y / smallHeight; let amount = 0;
        blobs.forEach(([bx, by, size, alpha]) => { const dx = (nx - bx) * width / height; const dy = ny - by; amount += alpha * Math.exp(-(dx * dx + dy * dy) / (2 * size * size)); });
        const value = Math.min(1, amount * (.2 + 1.3 * fractalNoise(nx * 3.4 + 5, ny * 3.4) ** 1.6));
        const low = [3, 6, 14]; const high = [18, 42, 78]; const index = (y * smallWidth + x) * 4;
        for (let channel = 0; channel < 3; channel += 1) image.data[index + channel] = low[channel] + (high[channel] - low[channel]) * value;
        image.data[index + 3] = 255;
      }
      nebulaContext.putImageData(image, 0, 0); nebula = small;
      const randomValue = random(7); const count = Math.round(width * height / 2400);
      stars = Array.from({ length: count }, () => { const depth = .12 + .88 * randomValue() ** 1.4; const tint = colors[Math.floor(randomValue() * colors.length)]; return { x: randomValue(), y: randomValue(), depth, radius: .45 + depth * 1.1, alpha: .22 + .6 * depth * randomValue() + .18, speed: .4 + 2.2 * randomValue(), phase: randomValue() * 6.28, color: `rgb(${tint[0]},${tint[1]},${tint[2]})` }; });
    };
    const draw = (time) => {
      mouseX += (targetX - mouseX) * .045; mouseY += (targetY - mouseY) * .045;
      context.setTransform(dpr, 0, 0, dpr, 0, 0); context.fillStyle = '#02050c'; context.fillRect(0, 0, width, height); context.drawImage(nebula, -mouseX * 7, -mouseY * 7, width + 14, height + 14);
      const seconds = (time - start) / 1000;
      stars.forEach((star) => { const x = star.x * width - mouseX * 24 * star.depth; const y = star.y * height - mouseY * 24 * star.depth; const twinkle = .78 + .22 * Math.sin(seconds * star.speed + star.phase); context.globalAlpha = star.alpha * twinkle; context.fillStyle = star.color; context.beginPath(); context.arc(x, y, star.radius, 0, Math.PI * 2); context.fill(); });
      context.globalAlpha = 1; frame = requestAnimationFrame(draw);
    };
    const move = (event) => {
      targetX = Math.max(-1, Math.min(1, (event.clientX / window.innerWidth) * 2 - 1));
      targetY = Math.max(-1, Math.min(1, (event.clientY / window.innerHeight) * 2 - 1));
    };
    const leave = () => { targetX = 0; targetY = 0; };
    resize(); frame = requestAnimationFrame(draw); window.addEventListener('resize', resize);
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerleave', leave);
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-background site-background" aria-hidden="true" />;
}
