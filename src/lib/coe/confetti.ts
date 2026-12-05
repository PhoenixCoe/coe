/**
 * Flat confetti for the gift reveal, drawn on one canvas. Each piece gets a launch speed that fades with air drag, a slow fall, a side-to-side
 * flutter and a tumble that turns it edge-on, and it fades out at the end. Time is measured in real seconds, so it looks the same at 60 and
 * 120 frames a second, and a hidden tab cannot make pieces jump. Coe Mini (gift.js) has the same numbers.
 */
const COL = ['#337957', '#B49A57', '#E9D58E', '#F2E4CE', '#6FB894', '#FBF6EC'];
const DRAG = 5.6;                       // per second: how fast the first burst slows (about 0.91 a frame at 60 fps)
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

type Piece = { shape: 'sq' | 'rc' | 'st'; w: number; col: string; x: number; y: number; vx: number; vy: number; fall: number; sway: number; wob: number; wobSpeed: number; rot: number; spin: number; age: number; life: number; wait: number };

/** Starts a burst from (at[0], at[1]) as a share of the canvas size. `slow` is 1, or 1.5 when Animations is on Calm. Returns a function that stops it and clears the canvas. */
export function launchConfetti(canvas: HTMLCanvasElement, opts: { at: [number, number]; lift?: number; count: number; slow: number; star: string }): () => void {
  const ctx = canvas.getContext('2d'); if (!ctx) return () => undefined;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  let W = 0, H = 0;
  const size = () => { W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size(); window.addEventListener('resize', size);
  const star = opts.star ? new Path2D(opts.star) : null;
  const ox = opts.at[0] * W, oy = opts.at[1] * H - (opts.lift ?? 30);
  const pieces: Piece[] = Array.from({ length: opts.count }, (_, i) => {
    const shape = (['sq', 'sq', 'rc', 'st'] as const)[i % 4], a = -Math.PI / 2 + rnd(-1.25, 1.25), sp = rnd(900, 2300);
    return { shape, w: shape === 'st' ? rnd(18, 30) : rnd(10, 17), col: shape === 'st' ? COL[i % COL.length] : COL[(i * 5) % COL.length], x: ox + rnd(-40, 40), y: oy + rnd(-8, 8), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, fall: rnd(150, 260), sway: rnd(20, 60), wob: rnd(0, 6.28), wobSpeed: rnd(4, 9), rot: rnd(0, 6.28), spin: rnd(-7, 7), age: 0, life: rnd(2.4, 3.4), wait: rnd(0, 0.09) };
  });
  let raf = 0, last = performance.now(), stopped = false;
  const draw = (p: Piece) => {
    const flip = Math.max(0.12, Math.abs(Math.cos(p.wob)));   // paper turning edge-on
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, flip); ctx.fillStyle = p.col;
    if (p.shape === 'st') { if (star) { const s = p.w / 780; ctx.scale(s, s); ctx.translate(-796, -398); ctx.fill(star, 'evenodd'); } }
    else if (p.shape === 'rc') ctx.fillRect(-3, -9, 6, 18);
    else ctx.fillRect(-p.w / 2, -p.w / 2, p.w, p.w);
    ctx.restore();
  };
  const tick = (now: number) => {
    if (stopped) return;
    const dt = Math.min(0.05, (now - last) / 1000) / opts.slow; last = now;
    ctx.clearRect(0, 0, W, H);
    const drag = Math.exp(-DRAG * dt); let alive = 0;
    for (const p of pieces) {
      if (p.age >= p.life) continue;
      if (p.wait > 0) { p.wait -= dt; alive++; continue; }
      p.age += dt; p.vx *= drag; p.vy *= drag; p.wob += p.wobSpeed * dt; p.rot += p.spin * dt;
      p.x += (p.vx + p.sway * Math.cos(p.wob)) * dt; p.y += (p.vy + p.fall * Math.min(1, p.age / 0.6)) * dt;
      if (p.y > H + 40) { p.age = p.life; continue; }
      alive++;
      const fade = p.age > p.life * 0.7 ? 1 - (p.age - p.life * 0.7) / (p.life * 0.3) : 1;
      ctx.globalAlpha = Math.max(0, fade); draw(p);
    }
    ctx.globalAlpha = 1;
    if (alive) raf = requestAnimationFrame(tick); else ctx.clearRect(0, 0, W, H);
  };
  raf = requestAnimationFrame(tick);
  return () => { stopped = true; cancelAnimationFrame(raf); window.removeEventListener('resize', size); ctx.clearRect(0, 0, W, H); };
}

/**
 * Two waves of halftone dots (gold, then green) spreading from the crate through the same 14 px dot grid as the glow behind it, so the dots line up.
 * A dot swells as a wave passes over it and shrinks after, and each wave gets weaker as it travels. `grid` is the glow's element. Real seconds, like the confetti.
 * Coe Mini (gift.js) has the same numbers. Returns a function that stops it.
 */
export function launchRipple(canvas: HTMLCanvasElement, opts: { at: [number, number]; grid: HTMLElement | null; slow: number }): () => void {
  const ctx = canvas.getContext('2d'); if (!ctx) return () => undefined;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  let W = 0, H = 0;
  const size = () => { W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size(); window.addEventListener('resize', size);
  const PITCH = 14, BAND = 46, T = 1.5, R = Math.min(640, Math.hypot(W, H) / 2);   // dot spacing, how thick the swell is, seconds a wave lasts, how far it reaches
  const box = canvas.getBoundingClientRect(), g = opts.grid ? opts.grid.getBoundingClientRect() : null;
  const gx = g ? g.left - box.left : 0, gy = g ? g.top - box.top : 0, cx = opts.at[0] * W, cy = opts.at[1] * H;
  const waves = [{ delay: 0, col: '#E9D58E' }, { delay: 0.2, col: '#6FB894' }];
  const t0 = performance.now(); let raf = 0, stopped = false;
  const tick = (now: number) => {
    if (stopped) return;
    const t = (now - t0) / 1000 / opts.slow; ctx.clearRect(0, 0, W, H); let live = false;
    for (const w of waves) {
      const age = t - w.delay; if (age < 0) { live = true; continue; } if (age >= T) continue; live = true;
      const u = age / T, r = R * (1 - Math.pow(1 - u, 2.2)), amp = Math.pow(1 - u, 1.4), hi = r + BAND * 2.2, lo = r - BAND * 2.2;
      const i0 = Math.max(0, Math.floor((cx - hi - gx - 7) / PITCH)), i1 = Math.ceil((cx + hi - gx - 7) / PITCH), j0 = Math.max(0, Math.floor((cy - hi - gy - 7) / PITCH)), j1 = Math.ceil((cy + hi - gy - 7) / PITCH);
      ctx.fillStyle = w.col; ctx.globalAlpha = 0.35 + 0.65 * amp; ctx.beginPath();
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const x = gx + 7 + i * PITCH, y = gy + 7 + j * PITCH; if (x < -8 || y < -8 || x > W + 8 || y > H + 8) continue;
        const d = Math.hypot(x - cx, y - cy); if (d < lo || d > hi) continue;
        const rad = Math.exp(-(((d - r) / BAND) ** 2)) * amp * 5.2; if (rad < 0.7) continue;
        ctx.moveTo(x + rad, y); ctx.arc(x, y, rad, 0, 6.2832);
      }
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (live) raf = requestAnimationFrame(tick); else ctx.clearRect(0, 0, W, H);
  };
  raf = requestAnimationFrame(tick);
  return () => { stopped = true; cancelAnimationFrame(raf); window.removeEventListener('resize', size); ctx.clearRect(0, 0, W, H); };
}

/** Counts a number up with an ease-out, writing straight into the element (no re-render per frame). Returns a function that stops it. */
export function countUp(el: HTMLElement, to: number, seconds: number, done?: () => void): () => void {
  const t0 = performance.now(); let raf = 0, stopped = false;
  const step = (now: number) => {
    if (stopped) return;
    const t = Math.max(0, Math.min(1, (now - t0) / (seconds * 1000))), e = 1 - Math.pow(1 - t, 3);
    el.textContent = '+' + Math.round(to * e).toLocaleString('en-GB');
    if (t < 1) raf = requestAnimationFrame(step); else if (done) done();
  };
  raf = requestAnimationFrame(step);
  return () => { stopped = true; cancelAnimationFrame(raf); };
}
