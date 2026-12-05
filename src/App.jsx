import { useEffect, useRef, useState } from 'react';
import Hero from './components/Hero/Hero';
import BrandIntro from './components/BrandIntro/BrandIntro';
import Services from './components/Services/Services';
import Team from './components/Team/Team';
import Testimonials from './components/Testimonials/Testimonials';
import SiteBackground from './components/SiteBackground/SiteBackground';
import SiteCursor from './components/SiteCursor/SiteCursor';
import LightReveal from './components/LightReveal/LightReveal';
import DebugOverlay from './components/DebugOverlay/DebugOverlay';
import NavbarLogo from './components/NavbarLogo/NavbarLogo';
import { useTheme, toggleTheme } from './theme';
import { particleEngine } from './particles/engine';

export default function App() {
  const theme = useTheme();
  const [navOpen, setNavOpen] = useState(false);
  const [docked, setDocked] = useState(false);
  const [revealComplete, setRevealComplete] = useState(false);
  const [introComplete, setIntroComplete] = useState(false);
  const particleCanvasRef = useRef(null);
  const navRef = useRef(null);

  useEffect(() => {
    const complete = () => setRevealComplete(true);
    const reverse = () => setRevealComplete(false);
    window.addEventListener('hero:revealcomplete', complete);
    window.addEventListener('hero:revealreverse', reverse);
    return () => {
      window.removeEventListener('hero:revealcomplete', complete);
      window.removeEventListener('hero:revealreverse', reverse);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const syncDocked = () => {
      const isDocked = root.classList.contains('brand-logo-docked');
      setDocked(isDocked);
      if (!isDocked) {
        setNavOpen(false);
      }
    };
    syncDocked();
    const observer = new MutationObserver(syncDocked);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!navOpen) return undefined;
    const handlePointerDown = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setNavOpen(false);
      }
    };
    window.addEventListener('pointerdown', handlePointerDown);
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, [navOpen]);

  useEffect(() => {
    particleEngine.init(particleCanvasRef.current);
    return () => particleEngine.destroy();
  }, []);

  return (
    <LightReveal theme={theme}>
    <div className="site-shell">
      <SiteBackground />
      <SiteCursor />
      <canvas ref={particleCanvasRef} className="brand-particle-canvas" aria-hidden="true" />
      <header className="site-header">
        <nav ref={navRef} className={`logo-nav ${navOpen ? 'logo-nav--open' : ''}`} aria-label="Main navigation"
          onPointerEnter={event => { if (event.pointerType !== 'touch') setNavOpen(true); }}
          onPointerLeave={() => setNavOpen(false)}
          onFocus={() => setNavOpen(true)}
          onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setNavOpen(false); }}
          onKeyDown={event => { if (event.key === 'Escape') { setNavOpen(false); event.currentTarget.querySelector('button').focus(); } }}>
          <span className="logo-nav__glass" aria-hidden="true" />
          <span className="logo-nav__shine" aria-hidden="true" />
          <div className="navbar-logo-slot">
            <NavbarLogo active={docked} />
            <button type="button" aria-label="Awwrbit navigation" aria-expanded={navOpen} aria-controls="logo-nav-links"
              onClick={() => setNavOpen(open => !open)} />
          </div>
          <div className="logo-nav-links" id="logo-nav-links" inert={!navOpen}>
            <a href="#scroller" onClick={() => setNavOpen(false)}>Home</a>
            <a href="#services" onClick={() => setNavOpen(false)}>Services</a>
            <a href="#team-scroll-track" onClick={() => setNavOpen(false)}>Team</a>
            <a href="#testimonials" onClick={() => setNavOpen(false)}>Testimonials</a>
          </div>
        </nav>
        <button
          className="theme-toggle"
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          <svg key={theme} viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {theme === 'dark' ? (
              <>
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
              </>
            ) : (
              <path d="M20.5 13A8.5 8.5 0 0 1 11 3.5 8.5 8.5 0 1 0 20.5 13Z" />
            )}
          </svg>
        </button>
      </header>
      <Hero />
      <BrandIntro revealComplete={revealComplete} onCompleteChange={setIntroComplete} />
      <Services introComplete={introComplete} />
      <Team />
      <Testimonials />
      <DebugOverlay />
    </div>
    </LightReveal>
  );
}
