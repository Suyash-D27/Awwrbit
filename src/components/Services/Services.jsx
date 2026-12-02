import { useCallback, useEffect, useRef, useState } from 'react';
import './Services.css';

const services = [
  { id: 'website-design', number: '01', title: 'Website Design & Development', shortName: 'Web Design', description: 'Websites built to impress and perform.', illustration: 'browser' },
  { id: 'website-redesign', number: '02', title: 'Website Redesign', shortName: 'Redesign', description: 'Transform outdated websites into modern experiences.', illustration: 'redesign' },
  { id: 'brand-identity', number: '03', title: 'Logo & Brand Identity', shortName: 'Brand Identity', description: 'Creating identities that people remember.', illustration: 'identity' },
  { id: 'logo-animation', number: '04', title: 'Logo Animation', shortName: 'Animation', description: 'Bringing brand identities to life.', illustration: 'animation' },
  { id: 'ui-ux', number: '05', title: 'UI/UX Design', shortName: 'UI/UX Design', description: 'Designing experiences users love.', illustration: 'uiux' },
  { id: 'creative-design', number: '06', title: 'Digital Creative Design', shortName: 'Creative Design', description: 'Visuals that make your brand stand out.', illustration: 'creative' },
];

function IllustrationFrame({ ink, label, children }) {
  return (
    <svg viewBox="0 0 400 400" role="img" aria-label={label}>
      <g fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </g>
    </svg>
  );
}

function BrowserIllustration({ ink }) {
  return (
    <IllustrationFrame ink={ink} label="Website layout with code editor">
      <rect x="48" y="72" width="304" height="248" rx="16" />
      <path d="M48 112h304" />
      <circle cx="72" cy="92" r="3" /><circle cx="88" cy="92" r="3" /><circle cx="104" cy="92" r="3" />
      <rect x="72" y="136" width="144" height="160" rx="8" />
      <path d="m112 192-20 24 20 24m64-48 20 24-20 24m-22-58-20 68" stroke="#5B4BE0" />
      <rect x="240" y="136" width="88" height="64" rx="8" />
      <path d="M240 224h88m-88 24h64m-64 24h40" />
    </IllustrationFrame>
  );
}

function RedesignIllustration({ ink }) {
  return (
    <IllustrationFrame ink={ink} label="Old and new website layouts with refresh arrows">
      <rect x="48" y="104" width="128" height="192" rx="12" />
      <path d="M48 140h128M72 164h80m-80 24h56m-56 24h80m-80 48h64" />
      <rect x="224" y="104" width="128" height="192" rx="12" />
      <path d="M224 140h128" />
      <rect x="248" y="164" width="80" height="48" rx="6" />
      <path d="M248 236h80m-80 24h56" />
      <path d="M112 80c44-40 132-40 176 0m-24-2 24 2-4-24M288 320c-44 40-132 40-176 0m24 2-24-2 4 24" stroke="#5B4BE0" />
    </IllustrationFrame>
  );
}

function IdentityIllustration({ ink }) {
  return (
    <IllustrationFrame ink={ink} label="Diamond brand monogram and three swatches">
      <path d="m200 48 112 112-112 112L88 160Z" />
      <path d="m160 196 40-80 40 80m-64-24h48" stroke="#5B4BE0" />
      <path d="M64 120V72h48m176 0h48v48M64 200v48h32m208 0h32v-48" />
      <rect x="112" y="304" width="40" height="40" rx="8" />
      <rect x="180" y="304" width="40" height="40" rx="8" />
      <rect x="248" y="304" width="40" height="40" rx="8" />
    </IllustrationFrame>
  );
}

function AnimationIllustration({ ink }) {
  return (
    <IllustrationFrame ink={ink} label="Motion design player and keyframe timeline">
      <rect x="72" y="72" width="256" height="216" rx="16" />
      <path d="M72 112h256M96 92h4m16 0h4m16 0h4" />
      <circle cx="200" cy="196" r="56" />
      <path d="m188 172 36 24-36 24Z" stroke="#5B4BE0" fill="#5B4BE0" />
      <path d="M48 160h8m-8 24h8m-8 24h8M344 176h8m-8 24h8M88 328h224" />
      <circle cx="112" cy="328" r="8" fill={ink} />
      <circle cx="200" cy="328" r="8" fill={ink} />
      <circle cx="288" cy="328" r="8" fill={ink} />
    </IllustrationFrame>
  );
}

function UiUxIllustration({ ink }) {
  return (
    <IllustrationFrame ink={ink} label="Desktop interface connected to a mobile wireframe">
      <rect x="48" y="72" width="208" height="176" rx="12" />
      <path d="M48 108h208M72 132h72m-72 24h48" />
      <rect x="72" y="180" width="88" height="40" rx="6" />
      <path d="m184 140 48 40-24 4-12 24Z" fill="#5B4BE0" stroke="#5B4BE0" />
      <rect x="280" y="168" width="72" height="160" rx="12" />
      <path d="M300 188h32M296 216h40m-40 24h24M308 308h16M152 272v32h104m-12-12 12 12-12 12" />
    </IllustrationFrame>
  );
}

function CreativeIllustration({ ink }) {
  return (
    <IllustrationFrame ink={ink} label="Pen nib with editable vector nodes">
      <path d="m200 96 64 112-64 80-64-80Z" />
      <path d="M200 96v96m0 32v64" />
      <circle cx="200" cy="208" r="16" stroke="#5B4BE0" fill="#5B4BE0" />
      <path d="M80 208C80 64 320 64 320 208M80 208v88m240-88v88M80 320h240" />
      <rect x="68" y="196" width="24" height="24" rx="4" />
      <rect x="308" y="196" width="24" height="24" rx="4" />
      <circle cx="80" cy="320" r="8" /><circle cx="320" cy="320" r="8" />
      <path d="m312 56 6 18 18 6-18 6-6 18-6-18-18-6 18-6Z" />
    </IllustrationFrame>
  );
}

const illustrations = { browser: BrowserIllustration, redesign: RedesignIllustration, identity: IdentityIllustration, animation: AnimationIllustration, uiux: UiUxIllustration, creative: CreativeIllustration };
services.forEach((service) => { service.Illustration = illustrations[service.illustration]; });

function easeOutCubic(value) { return 1 - (1 - value) ** 3; }

function elementPoints(element, step = 3) {
  const tag = element.tagName.toLowerCase();
  if (typeof element.getTotalLength === 'function') {
    const length = element.getTotalLength();
    const points = [];
    for (let distance = 0; distance <= length; distance += step) points.push(element.getPointAtLength(distance));
    return points;
  }
  if (tag === 'line') {
    const x1 = Number(element.getAttribute('x1') || 0); const y1 = Number(element.getAttribute('y1') || 0);
    const x2 = Number(element.getAttribute('x2') || 0); const y2 = Number(element.getAttribute('y2') || 0); const length = Math.hypot(x2 - x1, y2 - y1);
    return Array.from({ length: Math.max(2, Math.ceil(length / step)) }, (_, index) => { const t = index / Math.max(1, Math.ceil(length / step) - 1); return { x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t }; });
  }
  if (tag === 'circle' || tag === 'ellipse') {
    const cx = Number(element.getAttribute('cx') || 0); const cy = Number(element.getAttribute('cy') || 0); const rx = Number(element.getAttribute(tag === 'circle' ? 'r' : 'rx') || 0); const ry = Number(element.getAttribute(tag === 'circle' ? 'r' : 'ry') || 0); const count = Math.max(16, Math.ceil((2 * Math.PI * Math.max(rx, ry)) / step));
    return Array.from({ length: count }, (_, index) => { const angle = (index / count) * Math.PI * 2; return { x: cx + Math.cos(angle) * rx, y: cy + Math.sin(angle) * ry }; });
  }
  if (tag === 'rect') {
    const x = Number(element.getAttribute('x') || 0); const y = Number(element.getAttribute('y') || 0); const width = Number(element.getAttribute('width') || 0); const height = Number(element.getAttribute('height') || 0); const perimeter = 2 * (width + height); const count = Math.max(8, Math.ceil(perimeter / step));
    return Array.from({ length: count }, (_, index) => { let distance = (index / count) * perimeter; if (distance < width) return { x: x + distance, y }; distance -= width; if (distance < height) return { x: x + width, y: y + distance }; distance -= height; if (distance < width) return { x: x + width - distance, y: y + height }; return { x, y: y + height - (distance - width) }; });
  }
  if (tag === 'polyline' || tag === 'polygon') {
    const values = (element.getAttribute('points') || '').trim().split(/[ ,]+/).map(Number); const points = [];
    for (let index = 0; index < values.length - 2; index += 2) { const x1 = values[index]; const y1 = values[index + 1]; const x2 = values[index + 2]; const y2 = values[index + 3]; const count = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / step)); for (let point = 0; point < count; point += 1) { const t = point / count; points.push({ x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t }); } }
    return points;
  }
  return [];
}

function sampleIllustration(svg, ink) {
  const elements = [...svg.querySelectorAll('path, line, rect, circle, polyline, polygon, ellipse')].filter((element) => !element.hasAttribute('data-nosample'));
  const raw = [];
  elements.forEach((element) => {
    const style = getComputedStyle(element); const stroke = style.stroke && style.stroke !== 'none' ? style.stroke : null; const fill = style.fill && style.fill !== 'none' ? style.fill : null; const color = fill && fill.includes('91, 75, 224') ? '#5B4BE0' : (stroke || (fill ? ink : null));
    if (!color) return;
    elementPoints(element).forEach((point) => raw.push({ x: point.x, y: point.y, color }));
    if (fill && typeof element.isPointInFill === 'function') { const bounds = element.getBBox(); for (let attempt = 0; attempt < 180 && raw.length < 6000; attempt += 1) { const point = { x: bounds.x + Math.random() * bounds.width, y: bounds.y + Math.random() * bounds.height }; if (element.isPointInFill(new DOMPoint(point.x, point.y))) raw.push({ ...point, color }); } }
  });
  const scale = Math.max(1, svg.getBoundingClientRect().width) / 400;
  const points = raw.map((point) => ({ x: point.x * scale + (Math.random() - .5) * 2, y: point.y * scale + (Math.random() - .5) * 2, color: point.color }));
  return points.length > 6000 ? points.sort(() => Math.random() - .5).slice(0, 6000) : points;
}

export default function Services() {
  const [active, setActive] = useState(0);
  const [copyIndex, setCopyIndex] = useState(0);
  const [phase, setPhase] = useState('idle');
  const [ink, setInk] = useState('#111');
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const illustrationRefs = useRef([]);
  const canvasRef = useRef(null);
  const hoverCanvasRef = useRef(null);
  const timerRef = useRef(null);
  const rafRef = useRef(null);
  const pausedRef = useRef(false);
  const activeRef = useRef(0);
  const animatingRef = useRef(false);
  const transitionRef = useRef(null);
  const touchStartRef = useRef(null);
  const wheelLockRef = useRef(false);
  const particlesRef = useRef([]);
  const particleSets = useRef([]);
  const reducedMotionRef = useRef(false);

  useEffect(() => { activeRef.current = active; }, [active]);

  // Keep this local interaction separate from the service-transition canvas.
  useEffect(() => {
    if (phase !== 'idle') return undefined;
    const stage = stageRef.current;
    const canvas = hoverCanvasRef.current;
    const context = canvas.getContext('2d');
    let frame = 0;
    let last = 0;
    let strength = 0;
    let inside = false;
    let x = 0;
    let y = 0;
    const render = (now) => {
      const dt = Math.min(50, now - (last || now));
      last = now;
      strength += ((inside ? 1 : 0) - strength) * (1 - Math.exp(-dt / 100));
      const size = stage.getBoundingClientRect().width;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pixels = Math.round(size * dpr);
      if (canvas.width !== pixels || canvas.height !== pixels) {
        canvas.width = pixels;
        canvas.height = pixels;
      }
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, size, size);
      const radius = Math.min(48, size * .12);
      const illustration = illustrationRefs.current[active];
      const mask = 'radial-gradient(circle at ' + x + 'px ' + y + 'px, rgba(0,0,0,' + (1 - strength) + ') 0px, rgba(0,0,0,' + (1 - strength) + ') ' + radius * .55 + 'px, black ' + radius + 'px)';
      illustration.style.maskImage = mask;
      illustration.style.webkitMaskImage = mask;
      const points = particleSets.current[active] || [];
      points.forEach((point, index) => {
        const dx = point.x - x;
        const dy = point.y - y;
        const distance = Math.hypot(dx, dy);
        if (distance >= radius) return;
        const influence = Math.min(1, (radius - distance) / (radius * .45)) * strength;
        const angle = distance > .1 ? Math.atan2(dy, dx) : index * 2.399;
        const drift = influence * (12 + (index % 13));
        const noise = Math.sin(now / 240 + index * 1.7) * influence * 3;
        context.globalAlpha = influence * .85;
        context.fillStyle = point.color;
        context.fillRect(point.x + Math.cos(angle) * drift + noise, point.y + Math.sin(angle) * drift - noise, 1.7, 1.7);
      });
      context.globalAlpha = 1;
      if (inside || strength > .01) frame = requestAnimationFrame(render);
      else {
        illustration.style.maskImage = '';
        illustration.style.webkitMaskImage = '';
        context.clearRect(0, 0, size, size);
        frame = 0;
      }
    };
    const move = (event) => {
      if (event.pointerType === 'touch' || reducedMotionRef.current) return;
      const bounds = stage.getBoundingClientRect();
      x = event.clientX - bounds.left;
      y = event.clientY - bounds.top;
      inside = true;
      if (!frame) { last = 0; frame = requestAnimationFrame(render); }
    };
    const leave = () => { inside = false; };
    stage.addEventListener('pointermove', move);
    stage.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(frame);
      stage.removeEventListener('pointermove', move);
      stage.removeEventListener('pointerleave', leave);
      illustrationRefs.current.forEach((node) => {
        if (node) { node.style.maskImage = ''; node.style.webkitMaskImage = ''; }
      });
      context.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [active, phase]);

  useEffect(() => {
    const section = sectionRef.current;
    const refreshInk = () => setInk(getComputedStyle(section).getPropertyValue('--ink').trim() || '#111');
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = media.matches;
    refreshInk();
    window.addEventListener('resize', refreshInk);
      const updateMotion = (event) => { reducedMotionRef.current = event.matches; };
      media.addEventListener('change', updateMotion);
      const observer = new MutationObserver(refreshInk);
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-resolved-theme', 'data-palette'] });
      return () => {
        window.removeEventListener('resize', refreshInk);
        media.removeEventListener('change', updateMotion);
        observer.disconnect();
      };
  }, []);

  useEffect(() => {
    let resizeTimer;
    const sampleAll = () => {
      const sets = services.map((service, index) => {
        const svg = illustrationRefs.current[index]?.querySelector('svg');
        return svg ? sampleIllustration(svg, ink) : [];
      });
      const targetCount = Math.min(6000, Math.max(600, ...sets.map((set) => set.length)));
      particleSets.current = sets.map((set) => Array.from({ length: targetCount }, (_, index) => set[index % Math.max(1, set.length)] || { x: 0, y: 0, color: ink }));
    };
    const scheduleSample = () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(sampleAll, 120); };
    const frame = requestAnimationFrame(sampleAll);
    window.addEventListener('resize', scheduleSample);
    return () => { cancelAnimationFrame(frame); clearTimeout(resizeTimer); window.removeEventListener('resize', scheduleSample); };
  }, [ink]);

  const drawParticles = useCallback((particles, progress, mode) => {
    const canvas = canvasRef.current;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const context = canvas.getContext('2d');
    if (canvas.width !== particles.size * dpr || canvas.height !== particles.size * dpr) {
      canvas.width = particles.size * dpr;
      canvas.height = particles.size * dpr;
    }
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, particles.size, particles.size);
    const eased = easeOutCubic(progress);
    particles.items.forEach((particle) => {
      const x = mode === 'scatter' ? particle.x + particle.vx * eased : particle.sx + (particle.target.x - particle.sx) * eased;
      const y = mode === 'scatter' ? particle.y + particle.vy * eased : particle.sy + (particle.target.y - particle.sy) * eased;
      context.globalAlpha = mode === 'scatter' ? 1 - progress * 0.8 : Math.min(1, progress * 1.4);
      context.fillStyle = mode === 'scatter' || progress < 0.5 ? particle.color : particle.target.color;
      context.fillRect(x, y, 1.7, 1.7);
    });
    context.globalAlpha = 1;
  }, []);

  const scheduleTimer = useCallback(() => {
    clearTimeout(timerRef.current);
    if (pausedRef.current || document.visibilityState !== 'visible' || activeRef.current === services.length - 1) return;
    timerRef.current = setTimeout(() => {
      transitionRef.current?.((activeRef.current + 1) % services.length);
    }, 5000);
  }, []);

  const transitionTo = useCallback((nextIndex) => {
    const currentIndex = activeRef.current;
    if (animatingRef.current || nextIndex === currentIndex) return;
    const outgoing = particleSets.current[currentIndex];
    const incoming = particleSets.current[nextIndex];
    if (!outgoing || !incoming || outgoing.length === 0 || incoming.length === 0) return;

    animatingRef.current = true;
    // Reveal the incoming copy immediately; the illustration keeps its own timing.
    setCopyIndex(nextIndex);
    clearTimeout(timerRef.current);
    cancelAnimationFrame(rafRef.current);
    if (reducedMotionRef.current) {
      setPhase('scatter');
      timerRef.current = setTimeout(() => {
        activeRef.current = nextIndex;
        setActive(nextIndex);
        setPhase('idle');
        animatingRef.current = false;
        scheduleTimer();
      }, 180);
      return;
    }
    const size = Math.max(1, Math.floor(stageRef.current.getBoundingClientRect().width));
    particlesRef.current = {
      size,
      items: outgoing.map((particle, index) => ({
        ...particle,
        sx: particle.x,
        sy: particle.y,
        vx: (Math.random() - 0.5) * 90,
        vy: (Math.random() - 0.5) * 90,
        target: incoming[index],
      })),
    };
    setPhase('scatter');
    const scatterStart = performance.now();
    const scatter = (now) => {
      const progress = Math.min(1, (now - scatterStart) / 600);
      drawParticles(particlesRef.current, progress, 'scatter');
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(scatter);
        return;
      }
      activeRef.current = nextIndex;
      setActive(nextIndex);
      setPhase('form');
      particlesRef.current.items.forEach((particle) => {
        particle.sx = particle.x + particle.vx;
        particle.sy = particle.y + particle.vy;
      });
      const formStart = performance.now();
      const form = (time) => {
        const progress = Math.min(1, (time - formStart) / 800);
        drawParticles(particlesRef.current, progress, 'form');
        if (progress < 1) {
          rafRef.current = requestAnimationFrame(form);
          return;
        }
        const context = canvasRef.current.getContext('2d');
        context.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        setPhase('idle');
        animatingRef.current = false;
        scheduleTimer();
      };
      rafRef.current = requestAnimationFrame(form);
    };
    rafRef.current = requestAnimationFrame(scatter);
  }, [drawParticles, scheduleTimer]);

  useEffect(() => { transitionRef.current = transitionTo; }, [transitionTo]);

  useEffect(() => {
    scheduleTimer();
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') clearTimeout(timerRef.current);
      else scheduleTimer();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [scheduleTimer]);

  useEffect(() => () => { clearTimeout(timerRef.current); cancelAnimationFrame(rafRef.current); }, []);

  const goRelative = (direction) => transitionTo((activeRef.current + direction + services.length) % services.length);
  const goByScroll = (direction) => {
    const nextIndex = activeRef.current + direction;
    if (nextIndex < 0 || nextIndex >= services.length) return;
    transitionTo(nextIndex);
  };
  const handleKeyDown = (event) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') { event.preventDefault(); goRelative(1); }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') { event.preventDefault(); goRelative(-1); }
  };
  const handleWheel = (event) => {
    if (Math.abs(event.deltaY) < 20 || wheelLockRef.current || animatingRef.current) return;
    wheelLockRef.current = true;
    goByScroll(event.deltaY > 0 ? 1 : -1);
    window.setTimeout(() => { wheelLockRef.current = false; }, 1500);
  };

  return <section ref={sectionRef} className={`services-section services-section--${phase}`} aria-labelledby="services-title" tabIndex="-1" onKeyDown={handleKeyDown} onWheel={handleWheel}>
    <div className="services-copy">
      <p className="services-label reveal-text reveal-text--muted">(02) What we do</p>
      <div className="services-live" aria-live="polite"><div key={copyIndex} className="services-copy-enter"><h2 id="services-title" className="reveal-text">{services[copyIndex].title}</h2><p className="reveal-text reveal-text--muted">{services[copyIndex].description}</p></div></div>
      <div className="services-tabs-footer">
        <div className="services-tabs" role="tablist" aria-label="Services">
          {services.map((service, index) => <button key={service.id} type="button" role="tab" aria-selected={index === active} onClick={() => transitionTo(index)} disabled={animatingRef.current}><span className="services-tab-line"><i key={`${active}-${index}`} /></span><span className="services-tab-number reveal-text reveal-text--muted">{service.number}</span><span className="reveal-text">{service.shortName}</span></button>)}
        </div>
        <div className="services-navigation" aria-label="Service navigation">
          <button type="button" aria-label="Previous service" onClick={() => goRelative(-1)} disabled={phase !== 'idle'}>←</button>
          <button type="button" aria-label="Next service" onClick={() => goRelative(1)} disabled={phase !== 'idle'}>→</button>
        </div>
      </div>
    </div>
    <div ref={stageRef} className="services-stage" onMouseEnter={() => { pausedRef.current = true; clearTimeout(timerRef.current); }} onMouseLeave={() => { pausedRef.current = false; if (!animatingRef.current) scheduleTimer(); }} onTouchStart={(event) => { touchStartRef.current = event.touches[0].clientX; }} onTouchEnd={(event) => { const start = touchStartRef.current; touchStartRef.current = null; if (start == null) return; const delta = event.changedTouches[0].clientX - start; if (Math.abs(delta) > 40) goByScroll(delta < 0 ? 1 : -1); }}>
      {services.map((service, index) => { const Illustration = service.Illustration; return <div key={service.id} ref={(node) => { illustrationRefs.current[index] = node; }} className={`services-illustration ${index === active ? 'services-illustration--active' : 'services-illustration--hidden'}`} aria-hidden={index !== active}><Illustration ink={ink} /></div>; })}
      <canvas ref={canvasRef} className="services-particles" aria-hidden="true" />
      <canvas ref={hoverCanvasRef} className="services-hover-particles" aria-hidden="true" />
    </div>
  </section>;
}


