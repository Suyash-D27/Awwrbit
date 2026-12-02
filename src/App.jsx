import Hero from './components/Hero/Hero';
import Services from './components/Services/Services';
import SiteBackground from './components/SiteBackground/SiteBackground';
import SiteCursor from './components/SiteCursor/SiteCursor';
import { useTheme, toggleTheme } from './theme';
import LightReveal from './components/LightReveal/LightReveal';

export default function App() {
    const theme = useTheme();
    return <div className="site-shell">
      <SiteBackground /><LightReveal theme={theme} /><SiteCursor />
      <header className="site-header">
        <button className="theme-toggle" type="button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
          <svg key={theme} viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {theme === 'dark' ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></> : <path d="M20.5 13A8.5 8.5 0 0 1 11 3.5 8.5 8.5 0 1 0 20.5 13Z" />}
          </svg>
        </button>
      </header>
      <Hero /><Services />
    </div>;
}
