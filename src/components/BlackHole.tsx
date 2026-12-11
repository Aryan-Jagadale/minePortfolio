import { useEffect, useRef, useState } from 'react';
import { createBlackHole, type BlackHoleHandle } from '../scripts/blackhole';

// Decorative hero background. Mounted as an Astro island only on non-phone screens
// (see client:media in Hero.astro), so phones never download or run any of this.
export default function BlackHole() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handle = useRef<BlackHoleHandle | null>(null);
  const [ready, setReady] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const h = createBlackHole(canvas);
    handle.current = h;
    setReduceMotion(h.reduceMotion);
    setReady(true);
    return () => h.destroy();
  }, []);

  const toggle = () => {
    const next = !paused;
    setPaused(next);
    handle.current?.setPaused(next);
  };

  return (
    <>
      <canvas ref={canvasRef} className="blackhole" aria-hidden="true" />
      {/* Rendered only after hydration (so it is never a dead button) and not for reduced-motion users,
          for whom the scene is already a single still frame. */}
      {ready && !reduceMotion && (
        <button type="button" className="bh-toggle" onClick={toggle}>
          {paused ? 'Play animation' : 'Pause animation'}
        </button>
      )}
    </>
  );
}
