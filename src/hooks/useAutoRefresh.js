// /src/hooks/useAutoRefresh.js
import { useEffect, useRef } from 'react';

function useAutoRefresh(callback, interval = 30000, enabled = true) {
  const savedCallback = useRef(() => {});

  // Always keep latest callback
  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  // Timer lifecycle
  useEffect(() => {
    if (!enabled) return;

    const tick = () => {
      try {
        savedCallback.current && savedCallback.current();
      } catch {
        // swallow errors to keep interval alive
      }
    };

    // run once immediately
    tick();

    const id = setInterval(tick, interval);
    return () => clearInterval(id);
  }, [interval, enabled]);
}

export default useAutoRefresh;
export { useAutoRefresh };
