import { useEffect, useState } from 'react';

export type Phase = 'closed' | 'opening' | 'open';

/** Steps a sealed invitation from closed to open. `length` is how long its opening animation runs, in ms. */
export function useOpening(startClosed: boolean, length: number) {
  const [phase, setPhase] = useState<Phase>(startClosed ? 'closed' : 'open');
  useEffect(() => {
    if (phase !== 'opening') return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(() => setPhase('open'), calm ? 0 : length);
    return () => window.clearTimeout(timer);
  }, [phase, length]);
  return [phase, setPhase] as const;
}
