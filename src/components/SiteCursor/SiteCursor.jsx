import { useEffect, useRef } from 'react';
import './SiteCursor.css';

export default function SiteCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    const dot = dotRef.current; const ring = ringRef.current;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) return undefined;
    document.body.classList.add('site-cursor-enabled');
    let x = -100; let y = -100; let ringX = x; let ringY = y; let frame;
    const move = (event) => { x = event.clientX; y = event.clientY; dot.style.opacity = '1'; ring.style.opacity = '1'; };
    const leave = () => { dot.style.opacity = '0'; ring.style.opacity = '0'; };
    const down = () => ring.classList.add('down');
    const up = () => ring.classList.remove('down');
    const render = () => {
      ringX += (x - ringX) * .16; ringY += (y - ringY) * .16;
      dot.style.transform = `translate3d(${x}px,${y}px,0)`;
      ring.style.transform = `translate3d(${ringX}px,${ringY}px,0)`;
      frame = requestAnimationFrame(render);
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    window.addEventListener('pointerdown', down); window.addEventListener('pointerup', up);
    frame = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(frame); document.body.classList.remove('site-cursor-enabled');
      window.removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', leave);
      window.removeEventListener('pointerdown', down); window.removeEventListener('pointerup', up);
    };
  }, []);

  return <><div ref={ringRef} className="site-cursor-ring"><i /></div><div ref={dotRef} className="site-cursor-dot" /></>;
}
