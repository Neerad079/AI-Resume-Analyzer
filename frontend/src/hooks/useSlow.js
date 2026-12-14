import { useEffect, useState } from 'react';

// True once something has been going on for longer than you'd expect. The server sleeps when nobody
// uses it and needs about a minute to wake, so a long wait gets an explanation instead of silence.
export function useSlow(waiting, after = 4000) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!waiting) return undefined;
    const timer = setTimeout(() => setSlow(true), after);
    return () => { clearTimeout(timer); setSlow(false); };
  }, [waiting, after]);
  return slow;
}
export const WAKING = 'Still waiting for the server. If nobody has used HireIQ for a while, it takes about a minute to wake up.';
