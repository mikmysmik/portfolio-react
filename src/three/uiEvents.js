// Small in-app event channel for interactions between the independently mounted
// React roots. Subscribers always receive a cleanup function.
const listeners = new Map();

export function subscribeUIEvent(name, callback) {
  if (!listeners.has(name)) listeners.set(name, new Set());
  const callbacks = listeners.get(name);
  callbacks.add(callback);
  return () => {
    callbacks.delete(callback);
    if (callbacks.size === 0) listeners.delete(name);
  };
}

export function emitUIEvent(name, detail) {
  listeners.get(name)?.forEach((callback) => callback(detail));
}
