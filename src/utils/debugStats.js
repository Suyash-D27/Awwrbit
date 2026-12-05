const isDebugEnabled = () =>
  typeof window !== 'undefined' &&
  new URLSearchParams(window.location.search).has('debug') &&
  new URLSearchParams(window.location.search).get('debug') === '1';

const state = {
  enabled: false,
  rawProgress: 0,
  smoothedProgress: 0,
  phase: 'HERO',
  particleCount: 0,
  activeRafs: new Set(),
  scrollListeners: 0,
  resizeListeners: 0,
  subscribers: new Set(),
};

let patched = false;

export function initDebugInstrumentation() {
  state.enabled = isDebugEnabled();
  if (!state.enabled || patched || typeof window === 'undefined') return;
  patched = true;

  const origAdd = EventTarget.prototype.addEventListener;
  const origRemove = EventTarget.prototype.removeEventListener;
  const trackedListeners = new WeakMap();

  EventTarget.prototype.addEventListener = function (type, listener, options) {
    if (type === 'scroll' || type === 'resize') {
      let map = trackedListeners.get(this);
      if (!map) {
        map = new Map();
        trackedListeners.set(this, map);
      }
      const key = `${type}:${Boolean(typeof options === 'object' ? options?.capture : options)}`;
      let set = map.get(key);
      if (!set) {
        set = new Set();
        map.set(key, set);
      }
      if (!set.has(listener)) {
        set.add(listener);
        if (type === 'scroll') state.scrollListeners += 1;
        if (type === 'resize') state.resizeListeners += 1;
        notifyDebug();
      }
    }
    return origAdd.call(this, type, listener, options);
  };

  EventTarget.prototype.removeEventListener = function (type, listener, options) {
    if (type === 'scroll' || type === 'resize') {
      const map = trackedListeners.get(this);
      const key = `${type}:${Boolean(typeof options === 'object' ? options?.capture : options)}`;
      const set = map?.get(key);
      if (set?.has(listener)) {
        set.delete(listener);
        if (type === 'scroll') state.scrollListeners = Math.max(0, state.scrollListeners - 1);
        if (type === 'resize') state.resizeListeners = Math.max(0, state.resizeListeners - 1);
        notifyDebug();
      }
    }
    return origRemove.call(this, type, listener, options);
  };

  const origRAF = window.requestAnimationFrame.bind(window);
  const origCancelRAF = window.cancelAnimationFrame.bind(window);

  window.requestAnimationFrame = function (cb) {
    const id = origRAF((ts) => {
      state.activeRafs.delete(id);
      cb(ts);
    });
    state.activeRafs.add(id);
    return id;
  };

  window.cancelAnimationFrame = function (id) {
    state.activeRafs.delete(id);
    return origCancelRAF(id);
  };
}

export function updateDebugStats(partial) {
  if (!state.enabled) return;
  Object.assign(state, partial);
  notifyDebug();
}

function notifyDebug() {
  state.subscribers.forEach((fn) => fn(getDebugSnapshot()));
}

export function getDebugSnapshot() {
  return {
    enabled: state.enabled,
    rawProgress: state.rawProgress,
    smoothedProgress: state.smoothedProgress,
    phase: state.phase,
    particleCount: state.particleCount,
    activeRafCount: state.activeRafs.size,
    listenerCount: state.scrollListeners + state.resizeListeners,
    scrollListeners: state.scrollListeners,
    resizeListeners: state.resizeListeners,
  };
}

export function subscribeDebug(fn) {
  state.subscribers.add(fn);
  fn(getDebugSnapshot());
  return () => state.subscribers.delete(fn);
}
