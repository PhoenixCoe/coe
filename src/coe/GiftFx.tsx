'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { STAR } from '@/ui/Mark';
import { countUp, launchConfetti, launchRipple } from '@/lib/coe/confetti';

export type GiftKind = 'once' | 'daily' | 'inf';
const KIND: Record<GiftKind, { tab: string; sub: string }> = {
  once: { tab: 'Token drop', sub: 'tokens, one time' },
  daily: { tab: 'Daily boost', sub: 'tokens every day' },
  inf: { tab: '∞ mode', sub: 'no limits' },
};
const Star = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="406 8 780 780" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" clipRule="evenodd" d={STAR} /></svg>
);

/** True when the person has Animations on Off, or their device asks for reduced motion: the gift is then shown as plain text, with no box to open. */
export const motionStill = () => {
  try { return document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
};
/** Blinks the "left today" line in the sidebar, and the amount in the banner, once the reveal closes, so you can see where the tokens went. Only what is on screen blinks, so on a phone with the sidebar shut it is the banner. */
export function markTokens() {
  const onScreen = (e: Element | null): e is Element => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.right > 0 && r.left < window.innerWidth && r.bottom > 0 && r.top < window.innerHeight; };
  [document.querySelector('.cx-me-t small'), document.querySelector('.gift-bn p b')].filter(onScreen).forEach((el) => {
    el.classList.remove('gift-hit'); void (el as HTMLElement).offsetWidth; el.classList.add('gift-hit');
    window.setTimeout(() => el.classList.remove('gift-hit'), 1400);
  });
}

/**
 * The little celebration when tokens are given. A gift box drops and bounces, shakes, winds up and pops; flat confetti flies and a ripple of dots spreads out,
 * and the card comes out of the box and springs to full size with how much, and for how long. Press Awesome when you are ready: the button is there as soon as the numbers have counted.
 * The box is drawn bigger on bigger screens. Focus moves into it, Tab stays inside it, and Skip, Esc or Awesome closes it. With Animations off, or a device that asks for reduced motion, it is just the card.
 * The same one is in Coe Mini, with the same timing.
 */
export function GiftCelebration({ kind, amount, chip, onClose }: { kind: GiftKind; amount: number; chip: string; onClose: () => void }) {
  const motion = typeof document === 'undefined' ? 'full' : document.documentElement.dataset.motion || 'full';
  const still = typeof document !== 'undefined' && motionStill(), slow = motion === 'calm' ? 1.5 : 1;
  const [stage, setStage] = useState(still ? 4 : 0);   // 0 drop, 1 shake, 2 wind-up, 3 pop and the card comes out, 4 the time and the button
  const [leaving, setLeaving] = useState(false);
  const [gs] = useState(() => (typeof window === 'undefined' ? 1 : Math.max(1, Math.min(1.7, (Math.min(window.innerWidth, window.innerHeight) * 0.3) / 160))));   // how much bigger than 160 px the box is drawn
  const root = useRef<HTMLDivElement>(null), skip = useRef<HTMLButtonElement>(null), go = useRef<HTMLButtonElement>(null);
  const fx = useRef<HTMLCanvasElement>(null), rp = useRef<HTMLCanvasElement>(null), orb = useRef<HTMLSpanElement>(null), amt = useRef<HTMLSpanElement>(null), popped = stage >= 3;
  const closing = useRef(false), done = useRef(onClose); done.current = onClose;
  const leave = () => {
    if (closing.current) return; closing.current = true;
    if (still) { done.current(); return; }
    setLeaving(true); window.setTimeout(() => done.current(), 220 * slow);
  };
  useEffect(() => {
    if (still) return;
    const ids: number[] = [], at = (f: () => void, ms: number) => { ids.push(window.setTimeout(f, ms * slow)); };
    at(() => setStage(1), 650); at(() => setStage(2), 1100); at(() => setStage(3), 1220); at(() => setStage(4), 1900);
    return () => ids.forEach((x) => window.clearTimeout(x));
  }, [still, slow]);
  useEffect(() => {   // the burst of confetti and the ripple of dots, once, when the box pops
    if (still || !popped || !fx.current || !rp.current) return;
    const stopRipple = launchRipple(rp.current, { at: [0.5, 0.46], grid: orb.current, slow }), stopConfetti = launchConfetti(fx.current, { at: [0.5, 0.46], count: motion === 'calm' ? 56 : 90, slow, star: STAR });
    return () => { stopRipple(); stopConfetti(); };
  }, [popped, still, motion, slow]);
  useEffect(() => {   // the number counts up as the card comes out (written straight into the page, so nothing re-renders while it counts)
    const el = amt.current; if (!popped || kind === 'inf' || !el) return;
    if (still) { el.textContent = `+${amount.toLocaleString('en-GB')}`; return; }
    el.textContent = '+0';
    return countUp(el, amount, 0.9 * slow);
  }, [popped, still, kind, amount, slow]);
  useEffect(() => {   // focus goes into the reveal, stays in it, and goes back to the chat when it closes
    const before = document.activeElement as HTMLElement | null;
    (skip.current || root.current)?.focus({ preventScroll: true });
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); leave(); return; }
      if (e.key !== 'Tab' || !root.current) return;
      const f = Array.from(root.current.querySelectorAll<HTMLElement>('button')); if (!f.length) return;
      const i = f.indexOf(document.activeElement as HTMLElement);
      e.preventDefault(); f[e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : (i === f.length - 1 ? 0 : i + 1)].focus({ preventScroll: true });
    };
    window.addEventListener('keydown', k, true);
    return () => {
      window.removeEventListener('keydown', k, true);
      const back = before && document.contains(before) && before !== document.body ? before : document.querySelector<HTMLElement>('.cx-ta');
      back?.focus({ preventScroll: true });
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { if (stage >= 4) go.current?.focus({ preventScroll: true }); }, [stage]);
  const d = KIND[kind];
  return (
    <div ref={root} className={`gfx${leaving ? ' out' : ''}`} role="dialog" aria-modal="true" aria-label="You have been given tokens" tabIndex={-1} style={{ '--k': slow, '--gs': gs } as CSSProperties}>
      <span ref={orb} className="gfx-orb" aria-hidden="true"><i /><i /><i /><i /><i /></span>
      {!still && <canvas ref={rp} className="gfx-rp" aria-hidden="true" />}
      <button ref={skip} type="button" className="gfx-skip" onClick={leave}>Skip</button>
      {stage < 4 && !still && (
        <div className={`gfx-stage${stage >= 3 ? ' give' : ''}`} aria-hidden="true">
          <div className={`gfx-crate${stage === 1 ? ' shake' : ''}${stage === 2 ? ' wind' : ''}${stage >= 3 ? ' pop' : ''}`}><div className="gfx-box" /><div className="gfx-lid"><i><Star size={42} /></i></div></div>
        </div>
      )}
      {!still && <canvas ref={fx} className="gfx-fx" aria-hidden="true" />}
      {stage >= 3 && (
        <div className="gfx-card">
          <span className="sr">{kind === 'inf' ? 'No limits on tokens, searches, pictures or voice' : `${amount.toLocaleString('en-GB')} ${d.sub}`}. {chip}.</span>
          <span className="gfx-tab d" aria-hidden="true">{d.tab}</span>
          <span ref={amt} className={`gfx-amt d${kind === 'inf' ? ' inf' : ''}`} aria-hidden="true">{kind === 'inf' ? '∞' : null}</span>
          <span className="gfx-sub d" aria-hidden="true">{d.sub}</span>
          {stage >= 4 && <span className="gfx-chip d" aria-hidden="true">{chip}</span>}
          {stage >= 4 && <button ref={go} type="button" className="btn gfx-go" onClick={leave}>Awesome</button>}
        </div>
      )}
    </div>
  );
}
