import { useEffect, useRef } from 'react';

export function useAnimationLoop(callback: (dt: number) => void, active: boolean) {
  const cbRef   = useRef(callback);
  const rafRef  = useRef(0);
  const prevRef = useRef<number | null>(null);

  cbRef.current = callback;

  useEffect(() => {
    if (!active) {
      cancelAnimationFrame(rafRef.current);
      prevRef.current = null;
      return;
    }

    function loop(now: number) {
      const dt = prevRef.current !== null
        ? Math.min((now - prevRef.current) / 1000, 0.05)
        : 0.016;
      prevRef.current = now;
      cbRef.current(dt);
      rafRef.current = requestAnimationFrame(loop);
    }

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafRef.current);
      prevRef.current = null;
    };
  }, [active]);
}
