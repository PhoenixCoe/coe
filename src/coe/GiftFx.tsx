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

/** The little celebration when tokens are given: a crate drops and bounces, shakes, winds up and pops, flat confetti flies, and a card says how much and for how long. Skip, Esc or Awesome! closes it. The same one is in Coe Mini. */
export function GiftCelebration({ kind, amount, chip, onClose }: { kind: GiftKind; amount: number; chip: string; onClose: () => void }) {
  const motion = typeof document === 'undefined' ? 'full' : document.documentElement.dataset.motion || 'full';
  const still = motion === 'off', slow = motion === 'calm' ? 1.5 : 1;
  const [stage, setStage] = useState(still ? 5 : 0);   // 0 drop, 1 shake, 2 wind-up, 3 pop, 4 card, 5 time and button
  const fx = useRef<HTMLCanvasElement>(null), rp = useRef<HTMLCanvasElement>(null), orb = useRef<HTMLSpanElement>(null), amt = useRef<HTMLSpanElement>(null), popped = stage >= 3, carded = stage >= 4;
  useEffect(() => {
    if (still) return;
    const ids: number[] = [], at = (f: () => void, ms: number) => { ids.push(window.setTimeout(f, ms * slow)); };
    at(() => setStage(1), 1000); at(() => setStage(2), 1550); at(() => setStage(3), 1700); at(() => setStage(4), 2150); at(() => setStage(5), 3600);
    return () => ids.forEach((x) => window.clearTimeout(x));
  }, [still, slow]);
  useEffect(() => {   // the burst of confetti and the ripple of dots, once, when the crate pops
    if (still || !popped || !fx.current || !rp.current) return;
    const stopRipple = launchRipple(rp.current, { at: [0.5, 0.46], grid: orb.current, slow }), stopConfetti = launchConfetti(fx.current, { at: [0.5, 0.46], count: motion === 'calm' ? 56 : 90, slow, star: STAR });
    return () => { stopRipple(); stopConfetti(); };
  }, [popped, still, motion, slow]);
  useEffect(() => {   // the number counts up when the card lands (written straight into the page, so nothing re-renders while it counts)
    const el = amt.current; if (!carded || kind === 'inf' || !el) return;
    if (still) { el.textContent = `+${amount.toLocaleString('en-GB')}`; return; }
    el.textContent = '+0';
    return countUp(el, amount, 1.1 * slow);
  }, [carded, still, kind, amount, slow]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  const d = KIND[kind];
  return (
    <div className="gfx" role="dialog" aria-modal="true" aria-label="You have been given tokens" style={{ '--k': slow } as CSSProperties}>
      <span ref={orb} className="gfx-orb" aria-hidden="true"><i /><i /><i /><i /><i /></span>
      {!still && <canvas ref={rp} className="gfx-rp" aria-hidden="true" />}
      <button type="button" className="gfx-skip" onClick={onClose}>Skip</button>
      {stage < 4 && (
        <div className="gfx-stage" aria-hidden="true">
          <div className={`gfx-pulse${stage >= 3 ? ' go' : ''}`} /><div className={`gfx-pulse b${stage >= 3 ? ' go' : ''}`} />
          <div className={`gfx-crate${stage === 1 ? ' shake' : ''}${stage === 2 ? ' wind' : ''}${stage >= 3 ? ' pop' : ''}`}><div className="gfx-box" /><div className="gfx-lid"><i><Star size={42} /></i></div></div>
        </div>
      )}
      {!still && <canvas ref={fx} className="gfx-fx" aria-hidden="true" />}
      {stage >= 4 && (
        <div className="gfx-card">
          <span className="gfx-tab d">{d.tab}</span>
          <span ref={amt} className={`gfx-amt d${kind === 'inf' ? ' inf' : ''}`}>{kind === 'inf' ? '∞' : null}</span>
          <span className="gfx-sub d">{d.sub}</span>
          {stage >= 5 && <span className="gfx-chip d">{chip}</span>}
          {stage >= 5 && <button type="button" className="btn gfx-go" onClick={onClose}>Awesome!</button>}
        </div>
      )}
    </div>
  );
}
