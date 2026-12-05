import { useCallback, useEffect, useRef } from 'react';
import { useIntroProgress } from '../../hooks/useIntroProgress';
import { INTRO_PHASES, particleEngine } from '../../particles/engine';
import './BrandIntro.css';

export const BRAND_NAME = 'Awwrbit';
export const BRAND_DESCRIPTION = 'We create digital experiences that connect, inspire, and move brands forward.';

export const BRAND_SCROLL_RANGES = {
  dock: [0, 0.35],
};

const REVEAL_MOVE_MS = 900;

function clamp01(value) {
  return Math.max(0, Math.min(1, value));
}

function rangeProgress(value, start, end) {
  return clamp01((value - start) / (end - start));
}

function easeInOutCubic(value) {
  return value < 0.5
    ? 4 * value * value * value
    : 1 - ((-2 * value + 2) ** 3) / 2;
}

export default function BrandIntro({ revealComplete, onCompleteChange }) {
  const sectionRef = useRef(null);
  const stickyRef = useRef(null);
  const rightTargetRef = useRef(null);
  const headingRef = useRef(null);
  const descriptionRef = useRef(null);

  const revealCompleteRef = useRef(revealComplete);
  const revealEaseRef = useRef(revealComplete ? 1 : 0);
  const revealFrameRef = useRef(null);
  const revealAnimationRef = useRef(0);
  const reducedMotionRef = useRef(
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const metricsRef = useRef({
    vw: 1,
    vh: 1,
    rightCenterX: 0,
    rightCenterY: 0,
    rightScale: 0.4,
    navCenterX: 0,
    navCenterY: 0,
    navScale: 0.05,
  });

  const refreshTargetMetrics = useCallback(() => {
    const sticky = stickyRef.current;
    const rightTarget = rightTargetRef.current;
    const navSlot = document.querySelector('.navbar-logo-slot');
    const logoNav = document.querySelector('.logo-nav');
    if (!sticky || !rightTarget || !navSlot) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const stickyRect = sticky.getBoundingClientRect();
    const rightRect = rightTarget.getBoundingClientRect();
    const navRect = navSlot.getBoundingClientRect();
    const isNavOpen = logoNav?.classList.contains('logo-nav--open');

    metricsRef.current = {
      vw,
      vh,
      rightCenterX: (rightRect.left - stickyRect.left) + rightRect.width / 2,
      rightCenterY: (rightRect.top - stickyRect.top) + rightRect.height / 2,
      rightScale: Math.min(rightRect.width / vw, rightRect.height / vh),
      navCenterX: isNavOpen ? vw / 2 : navRect.left + navRect.width / 2,
      navCenterY: navRect.top + navRect.height / 2,
      navScale: Math.max(0.05, Math.min(navRect.width / vw, navRect.height / vh)),
    };
  }, []);

  const applyFrame = useCallback((smoothed, _raw, now) => {
    const heading = headingRef.current;
    const description = descriptionRef.current;
    const canvas = document.querySelector('.hero-canvas');
    const reduced = reducedMotionRef.current;
    const targetReveal = revealCompleteRef.current ? 1 : 0;
    if (reduced) {
      revealEaseRef.current = targetReveal;
    } else {
      const previous = revealFrameRef.current ?? now;
      const dt = Math.min(0.1, Math.max(0, now - previous) / 1000);
      const blend = 1 - Math.exp(-dt / (REVEAL_MOVE_MS / 1000));
      revealEaseRef.current += (targetReveal - revealEaseRef.current) * blend;
    }
    revealFrameRef.current = now;
    const revealEase = easeInOutCubic(clamp01(revealEaseRef.current));
    const isRevealed = revealEaseRef.current > 0.001 || targetReveal === 1;
    document.documentElement.classList.toggle('brand-story-active', isRevealed);

    if (heading && description) {
      if (!isRevealed) {
        heading.style.opacity = '0';
        heading.style.clipPath = 'inset(0 0 100% 0)';
        description.style.opacity = '0';
      } else if (reduced) {
        const fadeOut = rangeProgress(smoothed, 0.7, 0.95);
        const opacity = 1 - fadeOut;
        heading.style.opacity = opacity.toFixed(4);
        description.style.opacity = opacity.toFixed(4);
        heading.style.transform = 'translate3d(0px, 0px, 0)';
        description.style.transform = 'translate3d(0px, 0px, 0)';
        heading.style.clipPath = 'none';
      } else {
        const dissolve = rangeProgress(
          smoothed,
          INTRO_PHASES.DISSOLVE_START,
          INTRO_PHASES.DISSOLVE_END
        );
        const opacity = revealEase * (1 - dissolve);

        heading.style.opacity = opacity.toFixed(4);
        heading.style.transform = 'translate3d(0px, 0px, 0)';
        heading.style.clipPath = `inset(0 0 ${(100 - revealEase * 100).toFixed(2)}% 0)`;
        description.style.opacity = opacity.toFixed(4);
        description.style.transform = 'translate3d(0px, 0px, 0)';
      }
    }

    if (canvas) {
      if (!isRevealed) {
        canvas.style.transform = '';
        document.documentElement.classList.remove('brand-logo-docked');
      } else {
        const m = metricsRef.current;
        const dockProgress = easeInOutCubic(
          rangeProgress(smoothed, BRAND_SCROLL_RANGES.dock[0], BRAND_SCROLL_RANGES.dock[1])
        );
        document.documentElement.classList.toggle('brand-logo-docked', dockProgress >= 0.98 && revealEase >= 0.98);
        const targetCenterX = m.rightCenterX + (m.navCenterX - m.rightCenterX) * dockProgress;
        const targetCenterY = m.rightCenterY + (m.navCenterY - m.rightCenterY) * dockProgress;
        const targetTx = targetCenterX - m.vw / 2;
        const targetTy = targetCenterY - m.vh / 2;
        const targetScale = m.rightScale + (m.navScale - m.rightScale) * dockProgress;

        const tx = targetTx * revealEase;
        const ty = targetTy * revealEase;
        const scale = 1 + (targetScale - 1) * revealEase;

        canvas.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      }
    }
  }, []);

  const { isComplete, getProgress } = useIntroProgress({
    sectionRef,
    stickyRef,
    headingRef,
    descriptionRef,
    onFrame: applyFrame,
  });

  const animateReveal = useCallback((target) => {
    cancelAnimationFrame(revealAnimationRef.current);
    const tick = (now) => {
      const { smoothed } = getProgress();
      applyFrame(smoothed, smoothed, now);
      if (Math.abs(revealEaseRef.current - target) > 0.001) {
        revealAnimationRef.current = requestAnimationFrame(tick);
      } else {
        revealEaseRef.current = target;
        applyFrame(smoothed, smoothed, now);
      }
    };
    revealAnimationRef.current = requestAnimationFrame(tick);
  }, [applyFrame, getProgress]);

  useEffect(() => {
    onCompleteChange?.(isComplete);
  }, [isComplete, onCompleteChange]);

  useEffect(() => {
    revealCompleteRef.current = revealComplete;
    if (revealComplete) {
      document.documentElement.classList.add('brand-story-active');
      refreshTargetMetrics();
      animateReveal(1);
    } else {
      animateReveal(0);
    }
    return () => cancelAnimationFrame(revealAnimationRef.current);
  }, [revealComplete, animateReveal, refreshTargetMetrics]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => {
      reducedMotionRef.current = media.matches;
      particleEngine.setReducedMotion(media.matches);
    };
    updateMotion();
    media.addEventListener('change', updateMotion);

    refreshTargetMetrics();
    Promise.resolve(document.fonts?.ready).then(refreshTargetMetrics);

    const resizeObserver = new ResizeObserver(refreshTargetMetrics);
    if (stickyRef.current) resizeObserver.observe(stickyRef.current);
    window.addEventListener('resize', refreshTargetMetrics);

    return () => {
      cancelAnimationFrame(revealAnimationRef.current);
      media.removeEventListener('change', updateMotion);
      resizeObserver.disconnect();
      window.removeEventListener('resize', refreshTargetMetrics);
    };
  }, [refreshTargetMetrics]);

  return (
    <section
      ref={sectionRef}
      className={`brand-intro ${revealComplete ? 'brand-intro--ready' : ''}`}
      aria-labelledby="brand-intro-heading"
    >
      <div ref={stickyRef} className="brand-intro__sticky">
        <div className="brand-intro__copy">
          <h1 ref={headingRef} id="brand-intro-heading" style={{ opacity: 0 }}>
            {BRAND_NAME}
          </h1>
          <p ref={descriptionRef} style={{ opacity: 0 }}>
            {BRAND_DESCRIPTION}
          </p>
        </div>
        <div ref={rightTargetRef} className="brand-intro__logo-target" aria-hidden="true" />
      </div>
    </section>
  );
}
