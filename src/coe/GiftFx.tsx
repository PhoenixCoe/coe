'use client';
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { STAR } from '@/ui/Mark';

export type GiftKind = 'once' | 'daily' | 'inf';
const KIND: Record<GiftKind, { tab: string; sub: string }> = {
  once: { tab: 'Token drop', sub: 'tokens, one time' },
  daily: { tab: 'Daily boost', sub: 'tokens every day' },
  inf: { tab: '∞ mode', sub: 'no limits' },
};
const COL = ['#337957', '#B49A57', '#E9D58E', '#F2E4CE', '#6FB894', '#FBF6EC'];
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
type Bit = { shape: 'sq' | 'rc' | 'st'; w: number; c: string; bg: string; dx: number; up: number; down: number; r1: number; r2: number; t: number };
function makeBits(count: number): Bit[] {
  const wide = typeof window === 'undefined' ? 800 : window.innerWidth;
  return Array.from({ length: count }, (_, i) => {
    const shape = (['sq', 'sq', 'rc', 'st'] as const)[i % 4], side = Math.random() < 0.5 ? -1 : 1;
    return { shape, w: shape === 'st' ? rnd(18, 30) : rnd(10, 17), c: COL[i % COL.length], bg: COL[(i * 5) % COL.length], dx: side * rnd(40, Math.min(wide * 0.45, 420)), up: -rnd(140, 300), down: rnd(260, 430), r1: rnd(-200, 200), r2: rnd(-420, 420), t: rnd(1.5, 2.4) };
  });
}
const Star = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="406 8 780 780" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" clipRule="evenodd" d={STAR} /></svg>
);

/** The little celebration when tokens are given: a crate drops, shakes and pops, flat confetti flies, and a card says how much and for how long. Skip, Esc or Awesome! closes it. The same one is in Coe Mini. */
export function GiftCelebration({ kind, amount, chip, onClose }: { kind: GiftKind; amount: number; chip: string; onClose: () => void }) {
  const motion = typeof document === 'undefined' ? 'full' : document.documentElement.dataset.motion || 'full';
  const still = motion === 'off', slow = motion === 'calm' ? 1.5 : 1;
  const [stage, setStage] = useState(still ? 4 : 0);   // 0 drop, 1 shake, 2 pop, 3 card, 4 time and button
  const [shown, setShown] = useState(still ? amount : 0);
  const bits = useMemo(() => makeBits(64), []);
  useEffect(() => {
    if (still) return;
    const ids: number[] = [], at = (f: () => void, ms: number) => { ids.push(window.setTimeout(f, ms * slow)); };
    at(() => setStage(1), 900); at(() => setStage(2), 1600); at(() => setStage(3), 2000); at(() => setStage(4), 3800);
    if (kind !== 'inf') for (let i = 1; i <= 24; i++) at(() => setShown(Math.round((amount * i) / 24)), 2000 + i * 38);
    return () => ids.forEach((x) => window.clearTimeout(x));
  }, [kind, amount, still, slow]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  const d = KIND[kind];
  return (
    <div className="gfx" role="dialog" aria-modal="true" aria-label="You have been given tokens">
      <span className="gfx-orb" aria-hidden="true"><i /><i /><i /><i /><i /></span>
      <button type="button" className="gfx-skip" onClick={onClose}>Skip</button>
      {stage < 3 && (
        <div className="gfx-stage" aria-hidden="true">
          <div className={`gfx-pulse${stage >= 2 ? ' go' : ''}`} /><div className={`gfx-pulse b${stage >= 2 ? ' go' : ''}`} />
          <div className={`gfx-crate${stage === 1 ? ' shake' : ''}${stage >= 2 ? ' pop' : ''}`}><div className="gfx-box" /><div className="gfx-lid"><i><Star size={42} /></i></div></div>
        </div>
      )}
      {stage >= 2 && !still && (
        <div className="gfx-stage" aria-hidden="true">
          {bits.map((b, i) => (
            <i key={i} className={`gfx-bit ${b.shape}`} style={{ '--w': `${b.w}px`, '--dx': `${b.dx}px`, '--up': `${b.up}px`, '--down': `${b.down}px`, '--r1': `${b.r1}deg`, '--r2': `${b.r2}deg`, '--t': `${b.t}s`, color: b.c, background: b.shape === 'st' ? 'none' : b.bg } as CSSProperties}>{b.shape === 'st' && <Star size={b.w} />}</i>
          ))}
        </div>
      )}
      {stage >= 3 && (
        <div className="gfx-card">
          <span className="gfx-tab d">{d.tab}</span>
          <span className={`gfx-amt d${kind === 'inf' ? ' inf' : ''}`}>{kind === 'inf' ? '∞' : `+${shown.toLocaleString('en-GB')}`}</span>
          <span className="gfx-sub d">{d.sub}</span>
          {stage >= 4 && <span className="gfx-chip d">{chip}</span>}
          {stage >= 4 && <button type="button" className="btn gfx-go" onClick={onClose}>Awesome!</button>}
        </div>
      )}
    </div>
  );
}
