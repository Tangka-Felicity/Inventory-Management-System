import { useEffect, useCallback, useState } from 'react';

// Simple offline queue using localStorage. Each operation is an object { id, type, payload, ts }
const OUTBOX_KEY = 'outbox_ops_v1';

function readOutbox() {
  try { return JSON.parse(window.localStorage.getItem(OUTBOX_KEY) || '[]'); } catch { return []; }
}

function writeOutbox(arr) { window.localStorage.setItem(OUTBOX_KEY, JSON.stringify(arr)); }

export function useSync({ onStart, onProcess, onConflict } = {}) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pending, setPending] = useState(() => readOutbox().length);

  useEffect(() => {
    const onOnline = () => { setIsOnline(true); };
    const onOffline = () => { setIsOnline(false); };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const processNow = useCallback(async () => {
    const outbox = readOutbox();
    if (outbox.length === 0) return;
    if (onStart) onStart();
    for (const op of outbox) {
      try {
        // POST to mock server
        const res = await fetch('/api/sync', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(op)
        });
        // otherwise consider op processed
      } catch (e) {
        console.warn('sync failed', e);
        return; // leave remaining ops for later
      }
    }
    // cleared
    writeOutbox([]);
    setPending(0);
    if (onProcess) onProcess();
  }, [onStart, onProcess, onConflict]);

  useEffect(() => {
    if (isOnline) processNow();
  }, [isOnline, processNow]);

  const enqueue = useCallback((op) => {
    const outbox = readOutbox();
    const entry = { id: Date.now() + Math.random(), ts: new Date().toISOString(), ...op };
    outbox.push(entry);
    writeOutbox(outbox);
    setPending(outbox.length);
    return entry.id;
  }, []);

  const removeById = useCallback((id) => {
    const outbox = readOutbox().filter(o => o.id !== id);
    writeOutbox(outbox);
    setPending(outbox.length);
  }, []);

  return { isOnline, pending, enqueue, processNow, removeById };
}

export default useSync;
