// Lensed accretion-disc animation ("Gargantua"-style approximation, not a physics simulation).
// Framework-free: the React island only mounts a <canvas> and calls createBlackHole().
// Ported from the approved mockup; the numbers are the ones that were reviewed on desktop and tablet.

interface Particle { r: number; a: number; f: number; w: number }
interface Star { x: number; y: number; s: number; f: number }
type Layer = [HTMLCanvasElement, CanvasRenderingContext2D];

export interface BlackHoleHandle {
  /** True when the visitor asked for reduced motion: the scene is drawn once and never animates. */
  reduceMotion: boolean;
  setPaused(paused: boolean): void;
  destroy(): void;
}

const BG = '#0e1013';
const TILT = 0.1;
const ROT = -0.14;
// disc temperature, outer -> inner (deep orange -> white-hot)
const HEAT: ReadonlyArray<readonly [number, number, number]> = [
  [205, 92, 40], [228, 130, 52], [242, 170, 70], [250, 205, 120], [255, 230, 175], [255, 246, 228],
];
const ALPHA = [0.06, 0.15, 0.3, 0.52] as const;

export function createBlackHole(canvas: HTMLCanvasElement): BlackHoleHandle {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { reduceMotion: true, setPaused() {}, destroy() {} };

  let W = 0, H = 0, dpr = 1, cx = 0, cy = 0, R = 0, hz = 0, rin = 0;
  let parts: Particle[] = [];
  let stars: Star[] = [];
  let layerA: HTMLCanvasElement | null = null;
  let layerB: HTMLCanvasElement | null = null;
  let running = false, visible = true, enabled = true, userPaused = false, destroyed = false;
  let last = 0;
  const bins: number[][] = Array.from({ length: HEAT.length * ALPHA.length }, () => []);

  // Phones (portrait and landscape) get no black hole at all.
  const noHole = () => innerWidth <= 720 || innerHeight <= 480;

  function mk(): Layer {
    const c = document.createElement('canvas');
    c.width = W * dpr;
    c.height = H * dpr;
    const g = c.getContext('2d')!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    return [c, g];
  }

  function buildLayers() {
    // Layer A (static): soft halo + glow along the bent arc + the black hole itself.
    let g: CanvasRenderingContext2D;
    [layerA, g] = mk();
    const halo = g.createRadialGradient(cx, cy, hz, cx, cy, R * 1.15);
    halo.addColorStop(0, 'rgba(255,214,150,0.16)');
    halo.addColorStop(0.45, 'rgba(242,170,70,0.05)');
    halo.addColorStop(1, 'rgba(242,170,70,0)');
    g.fillStyle = halo;
    g.beginPath();
    g.arc(cx, cy, R * 1.15, 0, 7);
    g.fill();
    g.save();
    g.translate(cx, cy);
    g.rotate(ROT);
    for (let k = 0; k < 12; k++) {
      // stacked strokes = cheap soft blur
      const lg = g.createLinearGradient(-hz * 2, 0, hz * 2, 0);
      lg.addColorStop(0, 'rgba(255,236,190,0.05)');
      lg.addColorStop(1, 'rgba(255,170,70,0.012)');
      g.strokeStyle = lg;
      g.lineWidth = hz * (0.12 + k * 0.1);
      g.beginPath();
      g.arc(0, 0, hz * 1.34, 0, 7);
      g.stroke();
    }
    g.restore();
    g.fillStyle = '#000';
    g.beginPath();
    g.arc(cx, cy, hz, 0, 7);
    g.fill();

    // Layer B (static): glow of the thin front band that crosses *in front of* the hole.
    [layerB, g] = mk();
    g.save();
    g.translate(cx, cy);
    g.rotate(ROT);
    const bands: ReadonlyArray<readonly [number, number, number]> = [
      [0.07, 0.3, 1], [0.022, 0.55, 0.8], [0.008, 0.9, 0.55],
    ];
    for (const [sy, a, w] of bands) {
      g.save();
      g.scale(1, sy);
      g.translate(-R * 0.1, 0);
      const rg = g.createRadialGradient(0, 0, 0, 0, 0, R * 1.05 * w);
      rg.addColorStop(0, `rgba(255,244,222,${a})`);
      rg.addColorStop(0.3, `rgba(250,190,100,${a * 0.38})`);
      rg.addColorStop(1, 'rgba(240,150,60,0)');
      g.fillStyle = rg;
      g.fillRect(-R * 1.3, (-R * 1.3) / sy * 0.05 - 400, R * 2.6, 800);
      g.restore();
    }
    g.restore();
  }

  const textBox = (el: Element) => {
    const rg = document.createRange();
    rg.selectNodeContents(el);
    return rg.getBoundingClientRect();
  };

  function resize() {
    enabled = !noHole();
    if (!enabled) { stop(); return; }
    dpr = Math.min(devicePixelRatio || 1, 2);
    const box = canvas.getBoundingClientRect();
    W = box.width;
    H = box.height;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

    const h1 = document.querySelector('.hero h1');
    const role = document.querySelector('.hero .role');
    const summary = document.querySelector('.hero .summary');
    if (!h1 || !role || !summary) { enabled = false; return; }

    if (W < 1024) {
      // Tablet: hole sits top-right, level with the name; keep clear of the name/title line.
      const headRight = Math.max(textBox(h1).right, textBox(role).right) - box.left;
      const free = W - headRight;
      R = Math.max(150, Math.min(H * 0.4, free * 0.72));
      cx = Math.min(W - R * 0.85, headRight + free * 0.5);
      const hb = h1.getBoundingClientRect();
      cy = (hb.top + hb.bottom) / 2 - box.top + 18;
    } else {
      // Desktop: free space right of the hero text column, centred on the headline band.
      const textRight = summary.getBoundingClientRect().right - box.left;
      const free = W - textRight;
      R = Math.max(190, Math.min(H * 0.52, free * 0.62));
      cx = Math.min(W - R * 0.92, textRight + free * 0.5);
      cy = H * 0.44;
    }
    hz = R * 0.135;
    rin = hz * 1.6;
    const wide = W >= 1024;
    parts = Array.from({ length: wide ? 3200 : 2200 }, () => {
      const r = rin + (R - rin) * Math.pow(Math.random(), 2.0);
      return { r, a: Math.random() * 6.283, f: Math.random() * 6.283, w: 26 / Math.pow(r, 1.5) };
    });
    stars = Array.from({ length: wide ? 90 : 60 }, () => ({
      x: Math.random() * W, y: Math.random() * H, s: Math.random() * 1.2 + 0.3, f: Math.random() * 6.283,
    }));
    buildLayers();
  }

  // Orbit angle -> screen point, including the light bent over the top (back half of the disc).
  function pos(r: number, a: number, out: [number, number]) {
    const c = Math.cos(a), sn = Math.sin(a), x = r * c;
    let y: number;
    if (sn > 0) {
      y = sn * r * TILT;
    } else {
      const rho = hz * 1.18 + (r - rin) * 0.28;
      y = Math.abs(x) < rho ? -Math.sqrt(rho * rho - x * x) : sn * r * TILT;
    }
    out[0] = cx + x * Math.cos(ROT) - y * Math.sin(ROT);
    out[1] = cy + x * Math.sin(ROT) + y * Math.cos(ROT);
  }

  const p0: [number, number] = [0, 0];
  const p1: [number, number] = [0, 0];

  function draw(dt: number, t: number) {
    const c = ctx!;
    c.fillStyle = BG;
    c.fillRect(0, 0, W, H);
    for (const st of stars) {
      c.fillStyle = `rgba(255,255,255,${0.12 + 0.18 * (0.5 + 0.5 * Math.sin(t * 0.0012 + st.f))})`;
      c.fillRect(st.x, st.y, st.s, st.s);
    }
    if (layerA) c.drawImage(layerA, 0, 0, W, H);
    c.globalCompositeOperation = 'lighter';
    if (layerB) c.drawImage(layerB, 0, 0, W, H);

    for (const b of bins) b.length = 0;
    for (const p of parts) {
      p.a += p.w * 60 * dt;
      const x = p.r * Math.cos(p.a);
      const heat = Math.pow(Math.max(0, 1 - (p.r - rin) / (R - rin)), 1.25);
      const dop = 0.14 + 0.86 * Math.pow((1 - x / p.r) / 2, 1.4); // Doppler beaming: left side brighter
      const flick = 0.88 + 0.12 * Math.sin(t * 0.002 + p.f);
      const I = (0.1 + heat * 0.62) * dop * flick;
      const ab = I < 0.09 ? 0 : I < 0.2 ? 1 : I < 0.36 ? 2 : 3;
      const hb = Math.min(HEAT.length - 1, Math.floor(heat * HEAT.length));
      pos(p.r, p.a, p1);
      pos(p.r, p.a - p.w * 3.2, p0); // short trailing streak along the orbit
      bins[hb * ALPHA.length + ab]!.push(p0[0], p0[1], p1[0], p1[1]);
    }
    for (let hb = 0; hb < HEAT.length; hb++) {
      const [r, g, b] = HEAT[HEAT.length - 1 - hb]!;
      for (let ab = 0; ab < ALPHA.length; ab++) {
        const seg = bins[hb * ALPHA.length + ab]!;
        if (!seg.length) continue;
        c.strokeStyle = `rgba(${r},${g},${b},${ALPHA[ab]})`;
        c.lineWidth = 0.8 + hb * 0.14;
        c.lineCap = 'round';
        c.beginPath();
        for (let i = 0; i < seg.length; i += 4) {
          c.moveTo(seg[i]!, seg[i + 1]!);
          c.lineTo(seg[i + 2]!, seg[i + 3]! + 0.01);
        }
        c.stroke();
      }
    }
    // photon rings
    c.globalCompositeOperation = 'source-over';
    const gr = c.createLinearGradient(cx - hz, cy, cx + hz, cy);
    gr.addColorStop(0, 'rgba(255,250,238,0.98)');
    gr.addColorStop(1, 'rgba(255,214,150,0.38)');
    c.shadowColor = 'rgba(255,200,110,0.85)';
    c.shadowBlur = 16;
    c.lineWidth = 1.3;
    c.strokeStyle = gr;
    c.beginPath();
    c.arc(cx, cy, hz * 1.03, 0, 7);
    c.stroke();
    c.shadowBlur = 0;
    c.lineWidth = 0.8;
    c.strokeStyle = 'rgba(255,225,170,0.22)';
    c.beginPath();
    c.arc(cx, cy, hz * 1.13, 0, 7);
    c.stroke();
    // First frame is on the canvas: let CSS fade it in (see .blackhole[data-ready]).
    if (!canvas.hasAttribute('data-ready')) canvas.setAttribute('data-ready', '');
  }

  function loop(t: number) {
    if (!running) return;
    const dt = Math.min((t - last) / 1000, 0.05);
    last = t;
    draw(dt, t);
    requestAnimationFrame(loop);
  }
  function start() {
    if (running || reduce || !enabled || userPaused || destroyed) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(loop);
  }
  function stop() { running = false; }

  function refit() {
    if (destroyed) return;
    resize();
    if (!enabled) return;
    if (reduce || userPaused) draw(0, 0);
    else start();
  }

  // --- wiring -----------------------------------------------------------------------------------
  let resizeTimer: ReturnType<typeof setTimeout> | undefined;
  const onResize = () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(refit, 150); };
  const onVisibility = () => { if (document.hidden) stop(); else if (visible) start(); };
  const io = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting;
    if (visible && !document.hidden) start(); else stop();
  });

  refit();
  document.fonts?.ready.then(refit); // text widths change when the web font finishes loading
  addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', onVisibility);
  io.observe(canvas);

  return {
    reduceMotion: reduce,
    setPaused(p: boolean) {
      userPaused = p;
      if (p) stop();
      else if (visible && !document.hidden) start();
    },
    destroy() {
      destroyed = true;
      stop();
      clearTimeout(resizeTimer);
      removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      io.disconnect();
    },
  };
}
