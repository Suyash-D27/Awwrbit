import { useEffect, useState } from 'react';

export function useTheme() {
  const resolve = () => {
    const explicit = document.documentElement.dataset.theme;
    return explicit === 'light' || explicit === 'dark' ? explicit
      : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  };
  const [theme, setTheme] = useState(resolve);
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)');
    const root = document.documentElement;
    const update = () => {
      const next = resolve();
      document.documentElement.dataset.resolvedTheme = next;
      setTheme(next);
    };
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const systemChange = () => {
      if (root.dataset.themeSource === 'system') root.dataset.theme = media.matches ? 'dark' : 'light';
      update();
    };
    const storageChange = (event) => {
      if (event.key !== 'theme' && event.key !== null) return;
      const explicit = event.newValue === 'light' || event.newValue === 'dark';
      root.dataset.themeSource = explicit ? 'explicit' : 'system';
      root.dataset.theme = explicit ? event.newValue : media.matches ? 'dark' : 'light';
      update();
    };
    media.addEventListener('change', systemChange);
    window.addEventListener('storage', storageChange);
    systemChange();
    const ready = requestAnimationFrame(() => root.dataset.themeReady = 'true');
    return () => {
      cancelAnimationFrame(ready);
      observer.disconnect(); media.removeEventListener('change', systemChange);
      window.removeEventListener('storage', storageChange);
    };
  }, []);
  return theme;
}

export function toggleTheme() {
  const root = document.documentElement;
  const next = root.dataset.resolvedTheme === 'dark' ? 'light' : 'dark';
  root.dataset.themeSource = 'explicit';
  root.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch { /* Private storage can be unavailable. */ }
}
