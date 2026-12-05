import { useEffect, useRef, useState } from 'react';
import { particleEngine } from '../particles/engine';

export function useIntroProgress({ sectionRef, stickyRef, headingRef, descriptionRef, onFrame }) {
  const onFrameRef = useRef(onFrame);
  onFrameRef.current = onFrame;
  const [isComplete, setIsComplete] = useState(false);
  const completeRef = useRef(false);

  useEffect(() => {
    const section = sectionRef.current;
    const sticky = stickyRef.current;
    const heading = headingRef.current;
    const description = descriptionRef.current;
    if (!section || !sticky || !heading || !description) return undefined;

    particleEngine.registerIntroElements({
      section,
      sticky,
      heading,
      description,
    });

    const resizeObserver = new ResizeObserver(() => {
      particleEngine.refreshIntroLayout();
    });
    resizeObserver.observe(section);

    const unsubscribe = particleEngine.subscribeFrame((smoothed, raw, now) => {
      const nextComplete = smoothed >= 0.999;
      if (nextComplete !== completeRef.current) {
        completeRef.current = nextComplete;
        setIsComplete(nextComplete);
      }
      onFrameRef.current?.(smoothed, raw, now);
    });

    // Run once immediately so initial reload position renders on frame 0
    const initial = particleEngine.getProgress();
    const initComplete = initial.smoothed >= 0.999;
    completeRef.current = initComplete;
    setIsComplete(initComplete);
    onFrameRef.current?.(initial.smoothed, initial.raw, performance.now());

    return () => {
      unsubscribe();
      resizeObserver.disconnect();
    };
  }, [sectionRef, stickyRef, headingRef, descriptionRef]);

  return {
    isComplete,
    getProgress: () => particleEngine.getProgress(),
  };
}
