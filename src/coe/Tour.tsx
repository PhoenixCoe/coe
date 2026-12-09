'use client';
import { useEffect, useRef, useState } from 'react';
import { DefaultPic, UiIcon } from '@/ui/icons';
import { CoeStar } from '@/ui/Mark';
import { StudyBlock } from './Study';
import { motionOff } from '@/lib/coe/spot';
import { TOUR_ASK, TOUR_CAN, TOUR_CAN_H, TOUR_CAN_P, TOUR_CARDS, TOUR_CARD_H, TOUR_CARD_LEDE, TOUR_CARD_TRY, TOUR_QUIZ, TOUR_QUIZ_H, TOUR_QUIZ_LEDE, TOUR_QUIZ_TRY, TOUR_UI, TOUR_UI_H } from '@/lib/coe/tour';

/** The first-time tour: four stops on the same scrolling page as setup. They show where things are, what I can do, and how quizzes and flashcards work.
 *  Each one starts when it scrolls into view (and starts over if you come back), moves by itself (a little, and slower on Calm), stops when you touch it, and stays still when animations are off. */
const slow = () => (typeof document !== 'undefined' && document.documentElement.dataset.motion === 'calm' ? 1.6 : 1);

/** 1. Where things are: one row for each control, its real icon and its name, read from the top. Nothing to tap and nothing that moves by itself. */
export function TourWhere({ play }: { play: boolean }) {
  return (
    <>
      <h1 className="su-h d">{TOUR_UI_H}</h1>
      <ul className="tr-lg" data-on={play ? '' : undefined}>
        {TOUR_UI.map((r, n) => (
          <li key={r.name} style={{ '--i': n } as React.CSSProperties}>
            <span className={`tr-sq${n === 0 ? ' go' : ''}`} aria-hidden="true"><UiIcon name={r.icon} size={28} strokeWidth={3} /></span>
            <span className="tr-lt"><b className="d">{r.name}</b><span className="tx">{r.text}</span></span>
          </li>
        ))}
      </ul>
    </>
  );
}

/** 2. What I can do: example questions type themselves into the box, and the matching ability lights up. */
export function TourCan({ play }: { play: boolean }) {
  const [k, setK] = useState(-1), [typed, setTyped] = useState(''), [typing, setTyping] = useState(false), [halt, setHalt] = useState(false);
  const off = motionOff();
  useEffect(() => {
    if (!play) { setK(-1); setTyped(''); setTyping(false); setHalt(false); return; }
    if (off) { setTyped(TOUR_ASK[0][0]); return; }
    if (halt) return;   // someone pressed an ability: the examples stop and that one stays
    let dead = false; const ids: number[] = [], s = slow();
    const later = (f: () => void, ms: number) => { ids.push(window.setTimeout(() => { if (!dead) f(); }, ms * s)); };
    const one = (n: number) => {
      const [q, kind] = TOUR_ASK[n]; setK(n); setTyping(true); setTyped('');
      const start = () => {
        let c = 0;
        const step = () => { c += 1; setTyped(q.slice(0, c)); if (c < q.length) later(step, 42); else later(() => { setTyping(false); one((n + 1) % TOUR_ASK.length); }, 1500); };
        step();
      };
      if (kind === 'mic') later(start, 1500); else start();
    };
    later(() => one(0), 500);
    return () => { dead = true; ids.forEach((x) => window.clearTimeout(x)); };
  }, [off, play, halt]);
  const pick = (n: number) => { setHalt(true); setK(n); setTyped(TOUR_ASK[n][0]); setTyping(false); };
  const c = Math.max(k, 0), kind = k >= 0 ? TOUR_ASK[k][1] : '';
  return (
    <>
      <h1 className="su-h d">{TOUR_CAN_H}</h1>
      <p className="su-p tx">{TOUR_CAN_P}</p>
      <div className={`tr-ask${typing ? ' t-typing' : ''}`} aria-hidden="true">
        <span className="tr-sq"><UiIcon name="plus" size={18} strokeWidth={3} /></span>
        {kind === 'file' && <span className="tr-fchip tx"><UiIcon name="attach" size={16} />photo.jpg</span>}
        {kind === 'mic' && !typed && <span className="tr-wave"><i /><i /><i /><i /><i /></span>}
        <span className="tr-typed">{typed}</span><i className="tr-caret" /><span className="tr-grow" />
        <span className="tr-sq"><UiIcon name="mic" size={18} /></span><span className="tr-sq go"><UiIcon name="send" size={18} strokeWidth={3} /></span>
      </div>
      <div className="tr-chips" role="group" aria-label="What I can do">
        {TOUR_CAN.map(([icon, t], n) => <button key={t} type="button" className={`tr-chip${c === n ? ' t-hot' : ''}`} aria-label={t} aria-pressed={c === n} title={t} onClick={() => pick(n)}><UiIcon name={icon} size={28} strokeWidth={2.4} /></button>)}
      </div>
      <div className="tr-say" aria-live="polite" key={c}><b className="tr-sn d">{TOUR_CAN[c][1]}</b><span className="tx">{TOUR_CAN[c][2]}</span></div>
    </>
  );
}

/** 3 and 4. Quizzes, then flashcards, each on its own: the real ones, exactly as they look in a chat. They play once by themselves (a cursor taps a card, or picks an answer), then it is your turn. */
export function TourStudy({ play, kind }: { play: boolean; kind: 'quiz' | 'cards' }) {
  const stage = useRef<HTMLDivElement>(null), cur = useRef<SVGSVGElement>(null), cancel = useRef<() => void>(() => undefined);
  const [round, setRound] = useState(0), [hint, setHint] = useState(false);
  const quiz = kind === 'quiz';
  const touched = () => { cancel.current(); cancel.current = () => undefined; if (cur.current) cur.current.style.opacity = '0'; stage.current?.querySelectorAll('.t-focus').forEach((x) => x.classList.remove('t-focus')); setHint(true); };
  useEffect(() => {
    const root = stage.current; if (!root) return;
    if (!play) { setHint(false); setRound((r) => r + 1); return; }   // each time this stop scrolls into view the demo starts again from the first card
    if (motionOff()) { setHint(true); return; }
    let halted = false; const ids: number[] = [], s = slow();
    const later = (f: () => void, ms: number) => { ids.push(window.setTimeout(() => { if (!halted) f(); }, ms * s)); };
    cancel.current = () => { halted = true; ids.forEach((x) => window.clearTimeout(x)); };
    const q = (sel: string, i = 0) => root.querySelectorAll<HTMLElement>(sel)[i] ?? null;
    const point = (el: HTMLElement | null) => {
      const c = cur.current; if (!c || !el) return;
      const h = root.getBoundingClientRect(), t = el.getBoundingClientRect();
      c.style.opacity = '1'; c.style.left = `${t.left - h.left + t.width * 0.55}px`; c.style.top = `${t.top - h.top + t.height * 0.6}px`;
    };
    const press = (el: HTMLElement | null) => { if (!el) return; el.classList.add('t-press'); window.setTimeout(() => el.classList.remove('t-press'), 220); el.click(); };
    const yours = (sel: string) => { if (cur.current) cur.current.style.opacity = '0'; setHint(true); setRound((r) => r + 1); ids.push(window.setTimeout(() => { if (!halted) q(sel)?.classList.add('t-focus'); }, 250)); };
    if (quiz) {
      later(() => point(q('.cx-q-opt', 1)), 900); later(() => press(q('.cx-q-opt', 1)), 1700);
      later(() => yours('.cx-q-opt'), 4600);
    } else {
      later(() => point(q('.cx-fc-card')), 700); later(() => press(q('.cx-fc-card')), 1500);
      later(() => point(q('.cx-fc-yes')), 2700); later(() => press(q('.cx-fc-yes')), 3400);
      later(() => yours('.cx-fc-card'), 5600);
    }
    return () => { halted = true; ids.forEach((x) => window.clearTimeout(x)); };
  }, [play, quiz]);
  return (
    <div className="tr-duo">
      <div className="tr-copy">
        <h1 className="su-h d">{quiz ? TOUR_QUIZ_H : TOUR_CARD_H}</h1>
        <p className="su-p tx">{quiz ? TOUR_QUIZ_LEDE : TOUR_CARD_LEDE}</p>
        <p className={`tr-try tx${hint ? ' t-on' : ''}`}><span className="pn-i" aria-hidden="true"><UiIcon name="info" size={14} strokeWidth={3} /></span><span>{quiz ? TOUR_QUIZ_TRY : TOUR_CARD_TRY}</span></p>
      </div>
      <div className="tr-study one" ref={stage} onPointerDownCapture={touched} onKeyDownCapture={touched}>
        <div className={quiz ? 'tr-qzfig' : 'tr-fcfig'} key={`${kind}${round}`}><StudyBlock lang={quiz ? 'quiz' : 'flashcards'} code={quiz ? TOUR_QUIZ : TOUR_CARDS} closed /></div>
        <svg ref={cur} className="tr-cur" viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M5 3l13 8-6 2-2 6z" fill="#171717" stroke="#F2E4CE" strokeWidth="1.6" strokeLinejoin="miter" /></svg>
      </div>
    </div>
  );
}
