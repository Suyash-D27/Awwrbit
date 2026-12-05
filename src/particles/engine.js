import { updateDebugStats } from '../utils/debugStats';

export const PARTICLE_LIMIT_DESKTOP = 9000;
export const PARTICLE_LIMIT_MOBILE = 4500;
export const DPR_DESKTOP = 2;
export const DPR_MOBILE = 1.5;

export const INTRO_PHASES = {
  HOLD_START: 0.0,
  HOLD_END: 0.12,
  DISSOLVE_START: 0.12,
  DISSOLVE_END: 0.28,
  FALL_START: 0.2,
  FALL_END: 0.6,
  MERGE_START: 0.5,
  MERGE_END: 0.92,
  HANDOFF_START: 0.92,
  HANDOFF_END: 1.0,
};

const MAX_FALL_DELAY = 0.18;
const MAX_MERGE_DELAY = 0.144;
const SMOOTH_FACTOR = 0.12;
const REVERSE_SMOOTH_FACTOR = 0.28;
const SNAP_EPSILON = 0.0005;

function clamp01(value) {
  return Math.max(0, Math.min(1, value));
}

function easeInQuad(t) {
  return t * t;
}

function easeOutSine(t) {
  return Math.sin((t * Math.PI) / 2);
}

function easeOutCubic(t) {
  return 1 - (1 - t) ** 3;
}

function seededRandom(seed) {
  let s = (seed + 1) | 0;
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function parseColorToRgb(colorStr, fallback = [245, 247, 255]) {
  if (!colorStr) return fallback;
  const trimmed = colorStr.trim();
  if (trimmed.startsWith('#')) {
    let hex = trimmed.slice(1);
    if (hex.length === 3) {
      hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    }
    const num = parseInt(hex, 16);
    if (!Number.isNaN(num)) {
      return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
    }
  }
  const match = trimmed.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (match) {
    return [Number(match[1]), Number(match[2]), Number(match[3])];
  }
  return fallback;
}

function lerpRgbString(a, b, t) {
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const bl = Math.round(a[2] + (b[2] - a[2]) * t);
  return `rgb(${r},${g},${bl})`;
}

// Canvas & viewport state
let canvas = null;
let context = null;
let frameId = 0;
let width = 1;
let height = 1;
let dpr = 1;
let initialized = false;

// Visibility & reduced motion
let introVisible = false;
let servicesVisible = false;
let reducedMotion = false;
let observer = null;
let themeObserver = null;

// Cached theme colors
let inkColor = '#f5f7ff';
let inkRgb = [245, 247, 255];
let accentColor = '#5b4be0';
let accentRgb = [91, 75, 224];
let headingColor = '#f5f7ff';
let headingRgb = [245, 247, 255];

// Intro scroll metrics & progress state (single source of truth)
let introSection = null;
let introSticky = null;
let headingEl = null;
let descriptionEl = null;
let sectionTop = 0;
let sectionHeight = 1;
let maxIntroScroll = 1;
let viewportHeight = 1;
let rawProgress = 0;
let smoothedProgress = 0;
let progressInitialized = false;
const frameListeners = new Set();

// Normalized particle sets
let headingSet = [];
let rawHeadingPoints = [];
let rawService0Points = [];
let normalizedService0 = [];
let particleSeeds = [];
let stagePageRect = { pageLeft: 0, pageTop: 0, width: 0, height: 0 };

// Services illustration transition state (shared engine & canvas)
let illustrationSets = [];
let illustrationItems = [];
let illustrationMode = 'idle';
let illustrationStart = 0;
let servicesStageEl = null;

function refreshThemeColors() {
  if (typeof document === 'undefined') return;
  const rootStyle = getComputedStyle(document.documentElement);
  const isLight = document.documentElement.dataset.resolvedTheme === 'light';
  const rootInk = rootStyle.getPropertyValue('--ink').trim();
  const rootAccent = rootStyle.getPropertyValue('--accent').trim();

  inkColor = rootInk || (isLight ? '#1E1B16' : '#f2f0ec');
  inkRgb = parseColorToRgb(inkColor, isLight ? [30, 27, 22] : [242, 240, 236]);
  accentColor = rootAccent || '#5b4be0';
  accentRgb = parseColorToRgb(accentColor, [91, 75, 224]);
  headingColor = isLight ? inkColor : '#f4f6ff';
  headingRgb = parseColorToRgb(headingColor, isLight ? [30, 27, 22] : [244, 246, 255]);
}

function getPhaseName(p) {
  if (introSection && window.scrollY < sectionTop - 2) return 'HERO';
  if (p <= INTRO_PHASES.HOLD_END) return 'HOLD';
  if (p < INTRO_PHASES.FALL_START) return 'DISSOLVE';
  if (p < INTRO_PHASES.MERGE_START) return 'FALL';
  if (p < INTRO_PHASES.HANDOFF_START) return 'MERGE';
  if (p < INTRO_PHASES.HANDOFF_END) return 'HANDOFF';
  return 'SERVICES';
}

function wrapLines(ctx, text, maxWidth) {
  const words = text.trim().split(/\s+/);
  const lines = [];
  let current = '';
  for (let i = 0; i < words.length; i += 1) {
    const test = current ? `${current} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = words[i];
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function sampleTextElement(element, stickyEl, step) {
  if (!element || !stickyEl) return [];
  const stickyRect = stickyEl.getBoundingClientRect();
  // Use offsetLeft/offsetTop relative to stickyEl so any transient transform on element is ignored.
  let offsetX = 0;
  let offsetY = 0;
  let node = element;
  while (node && node !== stickyEl) {
    offsetX += node.offsetLeft;
    offsetY += node.offsetTop;
    node = node.offsetParent;
  }

  const elWidth = Math.max(1, Math.ceil(element.offsetWidth));
  const elHeight = Math.max(1, Math.ceil(element.offsetHeight));
  const offscreen = document.createElement('canvas');
  offscreen.width = elWidth;
  offscreen.height = elHeight;
  const off = offscreen.getContext('2d', { willReadFrequently: true });
  const style = getComputedStyle(element);

  off.clearRect(0, 0, elWidth, elHeight);
  off.fillStyle = '#ffffff';
  off.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  if ('letterSpacing' in off && style.letterSpacing && style.letterSpacing !== 'normal') {
    off.letterSpacing = style.letterSpacing;
  }
  off.textBaseline = 'top';
  const align = style.textAlign === 'center' ? 'center' : style.textAlign === 'right' ? 'right' : 'left';
  off.textAlign = align;

  const fontSize = parseFloat(style.fontSize) || 16;
  const parsedLineHeight = parseFloat(style.lineHeight);
  const lineHeight = Number.isNaN(parsedLineHeight) ? fontSize * 1.2 : parsedLineHeight;
  const lines = wrapLines(off, element.textContent || '', elWidth);
  const drawX = align === 'center' ? elWidth / 2 : align === 'right' ? elWidth : 0;

  lines.forEach((line, idx) => {
    off.fillText(line, drawX, idx * lineHeight);
  });

  const pixels = off.getImageData(0, 0, elWidth, elHeight).data;
  const points = [];
  // Convert sticky-local coordinates into viewport coordinates (sticky is top:0, left:0 when active)
  const baseX = stickyRect.left + offsetX;
  const baseY = offsetY;

  for (let y = 0; y < elHeight; y += step) {
    for (let x = 0; x < elWidth; x += step) {
      if (pixels[(y * elWidth + x) * 4 + 3] > 128) {
        points.push({ x: baseX + x, y: baseY + y });
      }
    }
  }
  return points;
}

function rebuildNormalizedSets() {
  const mobile = width <= 900;
  const limit = mobile ? PARTICLE_LIMIT_MOBILE : PARTICLE_LIMIT_DESKTOP;
  const baseCount = Math.max(rawHeadingPoints.length, rawService0Points.length);
  const N = Math.min(limit, baseCount);

  if (N === 0) {
    headingSet = [];
    normalizedService0 = [];
    particleSeeds = [];
    return;
  }

  headingSet = rawHeadingPoints.length
    ? Array.from({ length: N }, (_, i) => {
        const srcIdx = Math.floor((i * rawHeadingPoints.length) / N);
        const pt = rawHeadingPoints[srcIdx];
        const dupJitter = rawHeadingPoints.length < N ? (seededRandom(i * 7 + 3) - 0.5) * 1.5 : 0;
        return { x: pt.x + dupJitter, y: pt.y + dupJitter };
      })
    : [];

  normalizedService0 = rawService0Points.length
    ? Array.from({ length: N }, (_, i) => {
        const srcIdx = Math.floor((i * rawService0Points.length) / N);
        const pt = rawService0Points[srcIdx];
        const dupJitter = rawService0Points.length < N ? (seededRandom(i * 7 + 5) - 0.5) * 1.5 : 0;
        return {
          x: pt.x + dupJitter,
          y: pt.y + dupJitter,
          isAccent: pt.color === '#5B4BE0' || pt.color === accentColor,
          color: pt.color,
        };
      })
    : [];

  particleSeeds = Array.from({ length: N }, (_, i) => {
    const r1 = seededRandom(i * 4 + 1);
    const r2 = seededRandom(i * 4 + 2);
    const r3 = seededRandom(i * 4 + 3);
    const r4 = seededRandom(i * 4 + 4);
    return {
      delay: r1 * MAX_FALL_DELAY,
      mergeDelay: r1 * MAX_MERGE_DELAY,
      drift: (r2 - 0.5) * 44,
      fallDistance: height * (0.22 + r3 * 0.28),
      noisePhase: r4 * Math.PI * 2,
    };
  });
}

function sampleHeadingAndDescription() {
  if (!headingEl || !descriptionEl || !introSticky) return;
  const mobile = width <= 900;
  const step = mobile ? 4 : 3;
  const hPts = sampleTextElement(headingEl, introSticky, step);
  const dPts = sampleTextElement(descriptionEl, introSticky, step);
  rawHeadingPoints = [...hPts, ...dPts];
  rebuildNormalizedSets();
}

function refreshIntroMetrics() {
  if (!introSection) return;
  const rect = introSection.getBoundingClientRect();
  sectionTop = rect.top + window.scrollY;
  sectionHeight = introSection.offsetHeight;
  viewportHeight = window.innerHeight;
  const servicesSection = servicesStageEl?.closest('.services-section');
  if (servicesSection) {
    const servicesTop = servicesSection.getBoundingClientRect().top + window.scrollY;
    maxIntroScroll = Math.max(1, servicesTop - sectionTop);
  } else {
    maxIntroScroll = Math.max(1, sectionHeight);
  }
}

function refreshServicesStageMetrics() {
  if (!servicesStageEl) return;
  const rect = servicesStageEl.getBoundingClientRect();
  stagePageRect = {
    pageLeft: rect.left + window.scrollX,
    pageTop: rect.top + window.scrollY,
    width: rect.width,
    height: rect.height,
  };
}

function computeRawProgress() {
  if (!introSection) return 0;
  return clamp01((window.scrollY - sectionTop) / maxIntroScroll);
}

function resizeCanvas() {
  if (!canvas || !context) return;
  width = window.innerWidth;
  height = window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, width <= 900 ? DPR_MOBILE : DPR_DESKTOP);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  refreshIntroMetrics();
  refreshServicesStageMetrics();
  sampleHeadingAndDescription();
}

function drawIntroParticles(p) {
  if (!context || reducedMotion) return;
  if (p <= INTRO_PHASES.HOLD_END || p >= INTRO_PHASES.HANDOFF_END) return;
  if (!headingSet.length) return;

  const dissolve = clamp01(
    (p - INTRO_PHASES.DISSOLVE_START) / (INTRO_PHASES.DISSOLVE_END - INTRO_PHASES.DISSOLVE_START)
  );
  const handoff = easeOutCubic(clamp01(
    (p - INTRO_PHASES.HANDOFF_START) / (INTRO_PHASES.HANDOFF_END - INTRO_PHASES.HANDOFF_START)
  ));
  const alpha = p < INTRO_PHASES.DISSOLVE_END ? dissolve : 1 - handoff;
  if (alpha <= 0.001) return;

  const mergeGlobal = clamp01(
    (p - INTRO_PHASES.MERGE_START) / (INTRO_PHASES.MERGE_END - INTRO_PHASES.MERGE_START)
  );
  const noiseStrength = dissolve * (1 - mergeGlobal);
  const scrollX = window.scrollX;
  const scrollY = window.scrollY;
  const targetOffsetX = stagePageRect.pageLeft - scrollX;
  const targetOffsetY = stagePageRect.pageTop - scrollY;
  const hasTargets = normalizedService0.length === headingSet.length;

  context.globalAlpha = alpha;
  if (p <= INTRO_PHASES.MERGE_START || !hasTargets) {
    context.fillStyle = headingColor;
  }

  const fallSpan = INTRO_PHASES.FALL_END - INTRO_PHASES.FALL_START - MAX_FALL_DELAY;
  const mergeSpan = INTRO_PHASES.MERGE_END - INTRO_PHASES.MERGE_START - MAX_MERGE_DELAY;

  for (let i = 0; i < headingSet.length; i += 1) {
    const start = headingSet[i];
    const seed = particleSeeds[i];

    const t = clamp01((p - INTRO_PHASES.FALL_START - seed.delay) / fallSpan);
    const nx = Math.sin(p * 18 + seed.noisePhase) * 4 * noiseStrength;
    const ny = Math.cos(p * 15 + seed.noisePhase * 1.3) * 4 * noiseStrength;

    const fallX = start.x + seed.drift * easeOutSine(t) + nx;
    const fallY = start.y + easeInQuad(t) * seed.fallDistance + ny;

    let x = fallX;
    let y = fallY;

    if (p > INTRO_PHASES.MERGE_START && hasTargets) {
      const target = normalizedService0[i];
      const m = clamp01((p - INTRO_PHASES.MERGE_START - seed.mergeDelay) / mergeSpan);
      const em = easeOutCubic(m);
      const tx = targetOffsetX + target.x;
      const ty = targetOffsetY + target.y;
      x = fallX + (tx - fallX) * em;
      y = fallY + (ty - fallY) * em;

      if (m >= 0.999) {
        context.fillStyle = target.isAccent ? accentColor : inkColor;
      } else if (m <= 0.001) {
        context.fillStyle = headingColor;
      } else {
        // Quantize color mix to 16 steps to avoid per-particle string churn
        const q = Math.round(m * 16) / 16;
        context.fillStyle = lerpRgbString(headingRgb, target.isAccent ? accentRgb : inkRgb, q);
      }
    }

    context.fillRect(x, y, 1.7, 1.7);
  }
  context.globalAlpha = 1;
}

function drawServiceTransition(now) {
  if (!context || illustrationMode === 'idle') return false;
  refreshServicesStageMetrics();
  const duration = illustrationMode === 'scatter' ? 600 : 800;
  const progress = clamp01((now - illustrationStart) / duration);
  const eased = easeOutCubic(progress);
  const offsetX = stagePageRect.pageLeft - window.scrollX;
  const offsetY = stagePageRect.pageTop - window.scrollY;

  for (let i = 0; i < illustrationItems.length; i += 1) {
    const particle = illustrationItems[i];
    let x;
    let y;
    if (illustrationMode === 'scatter') {
      x = offsetX + particle.x + particle.vx * eased;
      y = offsetY + particle.y + particle.vy * eased;
    } else {
      x = offsetX + particle.sx + (particle.target.x - particle.sx) * eased;
      y = offsetY + particle.sy + (particle.target.y - particle.sy) * eased;
    }
    context.globalAlpha = illustrationMode === 'scatter' ? 1 - progress * 0.8 : Math.min(1, progress * 1.4);
    context.fillStyle = particle.target?.color || particle.color || inkColor;
    context.fillRect(x, y, 1.7, 1.7);
  }
  context.globalAlpha = 1;

  if (progress >= 1) {
    if (illustrationMode === 'scatter') {
      for (let i = 0; i < illustrationItems.length; i += 1) {
        const particle = illustrationItems[i];
        particle.sx = particle.x + particle.vx;
        particle.sy = particle.y + particle.vy;
      }
      illustrationMode = 'form';
      illustrationStart = now;
    } else {
      illustrationMode = 'idle';
      illustrationItems = [];
      context.clearRect(0, 0, width, height);
    }
  }
  return true;
}

function shouldRunLoop() {
  return introVisible || servicesVisible || illustrationMode !== 'idle';
}

function startLoop() {
  if (!initialized || frameId || !shouldRunLoop()) return;
  frameId = requestAnimationFrame(tick);
}

function stopLoop() {
  if (frameId) {
    cancelAnimationFrame(frameId);
    frameId = 0;
  }
  if (context) {
    context.clearRect(0, 0, width, height);
  }
}

function tick(now) {
  frameId = 0;
  if (!initialized || !shouldRunLoop()) return;

  rawProgress = computeRawProgress();
  if (!progressInitialized) {
    smoothedProgress = rawProgress;
    progressInitialized = true;
  } else {
    const smoothing = rawProgress < smoothedProgress ? REVERSE_SMOOTH_FACTOR : SMOOTH_FACTOR;
    smoothedProgress += (rawProgress - smoothedProgress) * smoothing;
    if (Math.abs(rawProgress - smoothedProgress) < SNAP_EPSILON) {
      smoothedProgress = rawProgress;
    }
  }

  frameListeners.forEach((fn) => fn(smoothedProgress, rawProgress, now));

  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  context.clearRect(0, 0, width, height);

  if (illustrationMode !== 'idle') {
    drawServiceTransition(now);
  } else {
    drawIntroParticles(smoothedProgress);
  }

  updateDebugStats({
    rawProgress,
    smoothedProgress,
    phase: getPhaseName(smoothedProgress),
    particleCount: illustrationMode !== 'idle' ? illustrationItems.length : headingSet.length,
  });

  if (shouldRunLoop()) {
    frameId = requestAnimationFrame(tick);
  }
}

function onScroll() {
  rawProgress = computeRawProgress();
  if (shouldRunLoop() && !frameId) {
    startLoop();
  }
}

function onFocusOrPageShow() {
  refreshIntroMetrics();
  refreshServicesStageMetrics();
  rawProgress = computeRawProgress();
  smoothedProgress = rawProgress;
  progressInitialized = true;
  if (shouldRunLoop() && !frameId) {
    startLoop();
  }
}

export const particleEngine = {
  init(node) {
    if (!node) return;
    if (initialized && canvas === node) return;
    if (initialized) this.destroy();

    canvas = node;
    context = canvas.getContext('2d');
    initialized = true;
    reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    refreshThemeColors();
    resizeCanvas();

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('focus', onFocusOrPageShow);
    window.addEventListener('pageshow', onFocusOrPageShow);

    themeObserver = new MutationObserver(() => {
      refreshThemeColors();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-resolved-theme', 'data-palette'],
    });

    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.target === introSection) {
            introVisible = entry.isIntersecting;
          } else if (entry.target === servicesStageEl || entry.target?.classList?.contains('services-section')) {
            servicesVisible = entry.isIntersecting;
          }
        });
        if (shouldRunLoop()) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { rootMargin: '250px 0px' }
    );

    if (introSection) observer.observe(introSection);
    if (servicesStageEl) observer.observe(servicesStageEl);
  },

  destroy() {
    stopLoop();
    observer?.disconnect();
    observer = null;
    themeObserver?.disconnect();
    themeObserver = null;
    window.removeEventListener('resize', resizeCanvas);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('focus', onFocusOrPageShow);
    window.removeEventListener('pageshow', onFocusOrPageShow);
    initialized = false;
    canvas = null;
    context = null;
    introVisible = false;
    servicesVisible = false;
    progressInitialized = false;
  },

  registerIntroElements({ section, sticky, heading, description }) {
    introSection = section;
    introSticky = sticky;
    headingEl = heading;
    descriptionEl = description;
    if (observer && introSection) {
      observer.observe(introSection);
    }
    refreshIntroMetrics();
    rawProgress = computeRawProgress();
    if (!progressInitialized) {
      smoothedProgress = rawProgress;
      progressInitialized = true;
    }
    Promise.resolve(document.fonts?.ready).then(() => {
      if (!initialized) return;
      refreshIntroMetrics();
      sampleHeadingAndDescription();
    });
  },

  refreshIntroLayout() {
    refreshIntroMetrics();
    sampleHeadingAndDescription();
  },

  setReducedMotion(value) {
    reducedMotion = Boolean(value);
  },

  subscribeFrame(fn) {
    frameListeners.add(fn);
    return () => frameListeners.delete(fn);
  },

  getIllustrationPhase() { return illustrationMode; },

  cancelIllustrationTransition() {
    illustrationMode = 'idle';
    illustrationItems = [];
    if (context) context.clearRect(0, 0, width, height);
  },

  getProgress() {
    return { raw: rawProgress, smoothed: smoothedProgress };
  },

  setServicesStage(stageEl) {
    servicesStageEl = stageEl;
    if (observer && servicesStageEl) {
      observer.observe(servicesStageEl);
    }
    refreshServicesStageMetrics();
    refreshIntroMetrics();
  },

  setFirstServiceTargets(points, stageEl) {
    if (stageEl) servicesStageEl = stageEl;
    refreshServicesStageMetrics();
    refreshIntroMetrics();
    rawService0Points = points.map((pt) => ({ ...pt }));
    rebuildNormalizedSets();
  },

  setIllustrationTargets(index, points) {
    illustrationSets[index] = points.map((pt) => ({ ...pt }));
  },

  transitionIllustrations(currentIndex, nextIndex) {
    const outgoing = illustrationSets[currentIndex];
    const incoming = illustrationSets[nextIndex];
    if (!outgoing?.length || !incoming?.length) return false;
    refreshServicesStageMetrics();
    illustrationItems = outgoing.map((particle, index) => ({
      ...particle,
      sx: particle.x,
      sy: particle.y,
      vx: (seededRandom(index * 13 + 7) - 0.5) * 90,
      vy: (seededRandom(index * 13 + 11) - 0.5) * 90,
      target: incoming[index],
    }));
    illustrationMode = 'scatter';
    illustrationStart = performance.now();
    servicesVisible = true;
    startLoop();
    return true;
  },
};
