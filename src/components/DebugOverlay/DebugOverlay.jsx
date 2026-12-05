import { useEffect, useState } from 'react';
import { getDebugSnapshot, subscribeDebug } from '../../utils/debugStats';

export default function DebugOverlay() {
  const [stats, setStats] = useState(getDebugSnapshot);

  useEffect(() => {
    if (!stats.enabled) return undefined;
    const unsub = subscribeDebug(setStats);
    const interval = window.setInterval(() => {
      setStats(getDebugSnapshot());
    }, 100);
    return () => {
      unsub();
      window.clearInterval(interval);
    };
  }, [stats.enabled]);

  if (!stats.enabled) return null;

  return (
    <aside
      style={{
        position: 'fixed',
        bottom: 12,
        right: 12,
        zIndex: 9999,
        padding: '10px 14px',
        borderRadius: 8,
        background: 'rgba(10, 12, 20, 0.88)',
        color: '#e6ecff',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
        fontSize: 12,
        lineHeight: 1.5,
        border: '1px solid rgba(255, 255, 255, 0.16)',
        pointerEvents: 'none',
        minWidth: 230,
      }}
      aria-label="Scroll debug overlay"
    >
      <div><strong>DEBUG (?debug=1)</strong></div>
      <div>raw progress: {stats.rawProgress.toFixed(4)}</div>
      <div>smoothed progress: {stats.smoothedProgress.toFixed(4)}</div>
      <div>phase: {stats.phase}</div>
      <div>particles: {stats.particleCount}</div>
      <div>active rAFs: {stats.activeRafCount}</div>
      <div>
        listeners (scroll+resize): {stats.listenerCount} ({stats.scrollListeners}s + {stats.resizeListeners}r)
      </div>
    </aside>
  );
}
