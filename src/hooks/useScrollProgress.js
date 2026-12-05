import { useEffect, useRef, useState } from 'react';

export function useScrollProgress(sectionRef) {
  const frameRef = useRef(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const read = () => {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = requestAnimationFrame(() => {
        const section = sectionRef.current;
        if (!section) return;
        const rect = section.getBoundingClientRect();
        const max = Math.max(1, section.offsetHeight - window.innerHeight);
        const start = window.scrollY + rect.top;
        setProgress(Math.max(0, Math.min(1, (window.scrollY - start) / max)));
      });
    };
    read();
    window.addEventListener('scroll', read, { passive: true });
    window.addEventListener('resize', read);
    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener('scroll', read);
      window.removeEventListener('resize', read);
    };
  }, [sectionRef]);

  return progress;
}
