export const DEMO_PREFIX = 'scope-public-demo-v1:';

// Every app preference and record is isolated from other apps on this origin.
// Reset only removes this demo's keys, including when persistent storage is blocked.
export function createDemoStorage(storage, prefix = DEMO_PREFIX) {
  const memory = new Map();
  return {
    getItem(key) {
      if (memory.has(key)) return memory.get(key);
      try { return storage?.getItem(prefix + key) ?? memory.get(key) ?? null; }
      catch { return memory.get(key) ?? null; }
    },
    setItem(key, value) {
      memory.set(key, String(value));
      try {
        if (storage) {
          storage.setItem(prefix + key, String(value));
          // Read successful writes from storage so other windows' edits stay visible.
          memory.delete(key);
        }
      } catch { /* In-memory session. */ }
    },
    removeItem(key) {
      memory.set(key, null);
      try { if (storage) { storage.removeItem(prefix + key); memory.delete(key); } } catch { /* In-memory session. */ }
    },
    clear() {
      memory.clear();
      try {
        for (const key of Object.keys(storage || {})) if (key.startsWith(prefix)) storage.removeItem(key);
      } catch { /* In-memory session. */ }
    },
  };
}
