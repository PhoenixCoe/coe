'use client';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { UiIcon } from '@/ui/icons';
import { StudyBlock } from './Study';
import { motionOff, spot, unspot } from '@/lib/coe/spot';
import { TOUR_ASK, TOUR_CAN, TOUR_CAN_H, TOUR_CAN_P, TOUR_CARDS, TOUR_CARD_H, TOUR_CARD_PTS, TOUR_CARD_TRY, TOUR_QUIZ, TOUR_QUIZ_H, TOUR_QUIZ_PTS, TOUR_QUIZ_TRY, TOUR_UI, TOUR_UI_H } from '@/lib/coe/tour';

/** The first-time tour: four screens that slot into setup. They show where things are on the real screen, what I can do, and how quizzes and flashcards work.
 *  Everything moves by itself (a little, and slower on Calm), stops when you touch it, and stays still when animations are off. */
const slow = () => (typeof document !== 'undefined' && document.documentElement.dataset.motion === 'calm' ? 1.6 : 1);

/** Is this part of the screen really there, with room to point at? (The chat list is hidden on a narrow screen, for one.) */
const shown = (e: Element | null): e is HTMLElement => {
  if (!e) return false;
  const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
  return r.width > 20 && r.height >= 8 && r.right > 4 && r.bottom > 4 && r.left < window.innerWidth - 4 && r.top < window.innerHeight - 4 && cs.visibility !== 'hidden' && cs.display !== 'none';
};

/** 1. Where things are: a card sits over the real screen and points at the real parts, one at a time. The real parts are lit up and cannot be pressed meanwhile. */
export function TourLive({ host, at, of, label, onBack, onNext, onSkip }: { host: RefObject<HTMLElement | null>; at: number; of: number; label: string; onBack: () => void; onNext: () => void; onSkip: () => void }) {
  const [list, setList] = useState<{ sel: string; name: string; text: string }[]>([]), [k, setK] = useState(0), [halt, setHalt] = useState(false), [low, setLow] = useState(false), [tick, setTick] = useState(0), [ready, setReady] = useState(false);
  // the chat behind is still sliding in for its first half second, so wait before measuring, and measure again if the window changes size
  useEffect(() => { const t = window.setTimeout(() => setReady(true), motionOff() ? 80 : 750); return () => window.clearTimeout(t); }, []);
  useEffect(() => { let t = 0; const f = () => { window.clearTimeout(t); t = window.setTimeout(() => setTick((n) => n + 1), 120); }; window.addEventListener('resize', f); return () => { window.removeEventListener('resize', f); window.clearTimeout(t); }; }, []);
  useLayoutEffect(() => {
    if (!ready) return;
    const next = TOUR_UI.filter((u) => shown(document.querySelector(u.sel)));
    setList((was) => (was.length === next.length && was.every((w, n) => w.sel === next[n].sel) ? was : next));
    setK((n) => Math.min(n, Math.max(0, next.length - 1)));
  }, [ready, tick]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const target = useMemo(() => (list[k] ? document.querySelector<HTMLElement>(list[k].sel) : null), [list, k, tick]);
  useEffect(() => {
    const h = host.current; if (!h) return;
    if (target) {
      const r = target.getBoundingClientRect();
      setLow(r.top + r.height / 2 > window.innerHeight / 2);   // the card sits on the other half of the screen, so it never covers what it points at
      spot(h, target, 4);
    } else unspot(h);
    return () => unspot(h);
  }, [target, host, tick]);
  useEffect(() => {
    if (halt || motionOff() || list.length < 2) return;
    const t = window.setTimeout(() => setK((n) => (n + 1) % list.length), (k === 0 ? 3600 : 3200) * slow());
    return () => window.clearTimeout(t);
  }, [k, halt, list.length]);
  const pick = (n: number) => { setHalt(true); setK(n); };
  const u = list[k];
  return (
    <>
      <div className="su-block" aria-hidden />
      <section className={`su-card${low ? ' at-top' : ''}`} aria-label="Tour">
        <div className="sc-top"><span className="sc-l d">Tour <b>{at + 1} of {of}</b></span><button type="button" className="sc-skip d" onClick={onSkip} title="Leave the tour. Enter setup in Settings, under Profile, brings it back.">Skip tour</button></div>
        <h1 className="su-h d sc-h">{TOUR_UI_H}</h1>
        <div className="sc-cap" key={k} aria-live="polite">{u ? <><span className="sc-n d">{k + 1}</span><div><b className="d">{u.name}</b><span className="tx">{u.text}</span></div></> : ready ? <div><span className="tx">The parts of the screen show up here once the chat is open.</span></div> : null}</div>
        {list.length > 0 && <div className="sc-pins" role="group" aria-label="Parts of the screen">{list.map((x, n) => <button key={x.sel} type="button" className={`sc-pin d${n === k ? ' t-hot' : ''}`} aria-label={x.name} onClick={() => pick(n)}>{n + 1}</button>)}</div>}
        <div className="sc-nav"><button type="button" className="btn su-back" onClick={onBack}><UiIcon name="left" size={18} />Back</button><button type="button" data-first="" className="btn primary su-next" onClick={onNext}>{label}<UiIcon name="right" size={18} /></button></div>
      </section>
    </>
  );
}

/** 2. What I can do: example questions type themselves into the box, and the matching ability lights up. */
export function TourCan() {
  const [k, setK] = useState(-1), [typed, setTyped] = useState(''), [typing, setTyping] = useState(false);
  const off = motionOff();
  useEffect(() => {
    if (off) { setTyped(TOUR_ASK[0][0]); return; }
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
  }, [off]);
  const kind = k >= 0 ? TOUR_ASK[k][1] : '';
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
      <div className="tr-cards">
        {TOUR_CAN.map(([icon, t, d], n) => (
          <div key={t} className={`tr-card${k === n ? ' t-hot' : ''}`}><span className="su-ti" aria-hidden="true"><UiIcon name={icon} size={24} strokeWidth={2.4} /></span><b className="d">{t}</b><p className="tx">{d}</p></div>
        ))}
      </div>
    </>
  );
}

/** 3 and 4. Quizzes, then flashcards, each on its own: the real ones, exactly as they look in a chat. They play once by themselves (a cursor taps a card, or picks an answer), then it is your turn. */
export function TourStudy({ host, kind }: { host: RefObject<HTMLElement | null>; kind: 'quiz' | 'cards' }) {
  const stage = useRef<HTMLDivElement>(null), cur = useRef<SVGSVGElement>(null), cancel = useRef<() => void>(() => undefined);
  const [round, setRound] = useState(0), [hint, setHint] = useState(false);
  const quiz = kind === 'quiz';
  const touched = () => { cancel.current(); cancel.current = () => undefined; if (cur.current) cur.current.style.opacity = '0'; unspot(host.current); setHint(true); };
  useEffect(() => {
    const root = stage.current, hostEl = host.current; if (!root) return;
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
    if (quiz) {
      later(() => point(q('.cx-q-opt', 1)), 900); later(() => press(q('.cx-q-opt', 1)), 1700);
      later(() => { if (cur.current) cur.current.style.opacity = '0'; setHint(true); setRound((r) => r + 1); ids.push(window.setTimeout(() => { if (!halted) spot(hostEl, q('.cx-q-opt', 0)); }, 120)); }, 4600);
    } else {
      later(() => point(q('.cx-fc-card')), 700); later(() => press(q('.cx-fc-card')), 1500);
      later(() => point(q('.cx-fc-yes')), 2700); later(() => press(q('.cx-fc-yes')), 3400);
      later(() => { if (cur.current) cur.current.style.opacity = '0'; setHint(true); setRound((r) => r + 1); ids.push(window.setTimeout(() => { if (!halted) spot(hostEl, q('.cx-fc-card')); }, 120)); }, 5600);
    }
    return () => { halted = true; ids.forEach((x) => window.clearTimeout(x)); unspot(hostEl); };
  }, [host, quiz]);
  return (
    <>
      <div className="tr-duo">
        <div className="tr-copy">
          <h1 className="su-h d">{quiz ? TOUR_QUIZ_H : TOUR_CARD_H}</h1>
          <ul className="tr-lines">{(quiz ? TOUR_QUIZ_PTS : TOUR_CARD_PTS).map((p) => <li key={p} className="tx">{p}</li>)}</ul>
          <p className={`tr-try tx${hint ? ' t-on' : ''}`}><span className="pn-i" aria-hidden="true"><UiIcon name="info" size={14} strokeWidth={3} /></span><span>{quiz ? TOUR_QUIZ_TRY : TOUR_CARD_TRY}</span></p>
        </div>
        <div className="tr-study one" ref={stage} onPointerDownCapture={touched} onKeyDownCapture={touched}>
          <div className={quiz ? 'tr-qzfig' : 'tr-fcfig'} key={`${kind}${round}`}><StudyBlock lang={quiz ? 'quiz' : 'flashcards'} code={quiz ? TOUR_QUIZ : TOUR_CARDS} closed /></div>
          <svg ref={cur} className="tr-cur" viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M5 3l13 8-6 2-2 6z" fill="#171717" stroke="#F2E4CE" strokeWidth="1.6" strokeLinejoin="miter" /></svg>
        </div>
      </div>
    </>
  );
}
