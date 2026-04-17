import { useEffect, useRef } from 'react';

function usePolling(callback, interval = 5000, enabled = true) {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!enabled) return undefined;

    const tick = () => {
      if (document.visibilityState === 'visible') savedCallback.current();
    };

    tick();
    const id = window.setInterval(tick, interval);

    return () => window.clearInterval(id);
  }, [interval, enabled]);
}

export default usePolling;
