export function createLogger(limit = 200) {
  const entries = [];
  const listeners = new Set();
  function push(entry) {
    entries.unshift(entry);
    if (entries.length > limit) entries.length = limit;
    for (const fn of listeners) fn(entry, entries);
  }
  function on(fn) { listeners.add(fn); return () => listeners.delete(fn); }
  function clear() { entries.length = 0; for (const fn of listeners) fn(null, entries); }
  return { entries, push, on, clear };
}

export function nowTime() {
  const d = new Date();
  return d.toLocaleTimeString('de-DE', { hour12: false }) + '.' + String(d.getMilliseconds()).padStart(3, '0');
}

export function hexBytes(bytes) {
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join(' ');
}