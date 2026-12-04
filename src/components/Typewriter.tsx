import { useEffect, useRef, useState } from 'react';

const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Types text out. `done` flips true when complete; call `complete()` to finish instantly. */
export function useTypewriter(text: string, cps = 48) {
  const [n, setN] = useState(reduced() ? text.length : 0);
  const raf = useRef(0);
  useEffect(() => {
    if (reduced()) { setN(text.length); return; }
    setN(0);
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min(text.length, Math.floor(((t - t0) / 1000) * cps));
      setN(k);
      if (k < text.length) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [text, cps]);
  return { shown: text.slice(0, n), done: n >= text.length, complete: () => { cancelAnimationFrame(raf.current); setN(text.length); } };
}
