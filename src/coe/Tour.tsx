'use client';
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { UiIcon } from '@/ui/icons';
import { StudyBlock } from './Study';
import { motionOff, spot, unspot } from '@/lib/coe/spot';
import { TOUR_ASK, TOUR_CAN, TOUR_CAN_H, TOUR_CAN_P, TOUR_CARDS, TOUR_PLUS, TOUR_QUIZ, TOUR_STUDY_H, TOUR_STUDY_PTS, TOUR_TRY_STUDY, TOUR_UI, TOUR_UI_H } from '@/lib/coe/tour';

/** The first-time tour: three screens that slot into setup. They explain where things are, what I can do, and how quizzes and flashcards work.
 *  Everything moves by itself (a little, and slower on Calm), stops when you touch it, and stays still when animations are off. */
const slow = () => (typeof document !== 'undefined' && document.documentElement.dataset.motion === 'calm' ? 1.6 : 1);

const Pin = ({ n, hot, style }: { n: number; hot: boolean; style: CSSProperties }) => <span className={`tr-pin${hot ? ' t-hot' : ''}`} style={style}>{n}</span>;

/** 1. Where things are: the numbered pins light up one at a time, with the matching words and the matching part of the picture. */
export function TourUi() {
  const [hot, setHot] = useState(0), [halt, setHalt] = useState(false), [menu, setMenu] = useState(false);
  useEffect(() => {
    if (halt || motionOff()) return;
    const t = window.setTimeout(() => setHot((h) => (h % TOUR_UI.length) + 1), (hot === 0 ? 700 : 2700) * slow());
    return () => window.clearTimeout(t);
  }, [hot, halt]);
  const pick = (n: number) => { setHalt(true); setHot(n); };
  const hl = (n: number) => (hot === n ? ' t-hl' : '');
  return (
    <>
      <h1 className="su-h d">{TOUR_UI_H}</h1>
      <div className="tr-split">
        <div className="tr-app" role="group" aria-label="A small picture of this screen, with five parts numbered">
          <div className="tr-side">
            <span className="tr-new d"><UiIcon name="plus" size={15} strokeWidth={3} />New chat</span><span className="tr-find" />
            <b className="tr-h d">Today</b>
            <span className="tr-row on tx"><span className="tr-rt">Fractions homework</span></span>
            <span className={`tr-row tx${hl(1)}`}><span className="tr-rt">Essay plan</span><Pin n={1} hot={hot === 1} style={{ right: -16, top: -2 }} /></span>
            <span className={`tr-row tx${hl(1)}`}><span className="tr-rt">Chemistry quiz</span></span>
            <div className="tr-meter"><span className="tr-me d"><span className="tr-av d">S</span>Sam</span><span className={`tr-bar${hl(5)}`}><i /></span><Pin n={5} hot={hot === 5} style={{ right: -4, top: -14 }} /></div>
          </div>
          <div className="tr-main">
            <div className="tr-isl d"><span><UiIcon name="panel" size={16} /></span><span>Fractions homework</span><span><UiIcon name="folder" size={16} /></span><span className={hl(2).trim()} style={{ position: 'relative' }}><UiIcon name="more" size={18} /><Pin n={2} hot={hot === 2} style={{ left: 0, top: -26 }} /></span></div>
            <div className="tr-msgs"><span className="tr-u tx">How do I add 3/4 and 1/8?</span><div className="tr-a"><i style={{ '--w': '100%' } as CSSProperties} /><i style={{ '--w': '82%' } as CSSProperties} /><i style={{ '--w': '58%' } as CSSProperties} /></div></div>
            <div className={`tr-box${hl(3)}`}>
              <Pin n={3} hot={hot === 3} style={{ left: '52%', top: -24 }} />
              <span className="cx-plus" style={{ position: 'relative' }}>
                <button type="button" className={`tr-sq${hl(4)}${menu ? ' on' : ''}`} style={{ position: 'relative', cursor: 'pointer' }} aria-label="Add or open" aria-haspopup="menu" aria-expanded={menu} onClick={() => { setHalt(true); setHot(4); setMenu((m) => !m); }}>
                  <UiIcon name="plus" size={17} strokeWidth={3} /><Pin n={4} hot={hot === 4} style={{ left: -8, top: -32 }} />
                </button>
                <ul className="cx-pop cx-plusmenu" role="menu" aria-label="Add or open" hidden={!menu}>
                  <li role="presentation" className="cx-pop-h d">Add</li>
                  {TOUR_PLUS.map(([icon, title, hint]) => (
                    <li role="none" key={title}><button type="button" role="menuitem" className="cx-opt" tabIndex={-1}><span className="d cx-opt-n"><UiIcon name={icon} size={18} />{title}</span><span className="tx cx-small">{hint}</span></button></li>
                  ))}
                </ul>
              </span>
              <b className="tx">Ask me anything</b>
              <span className="tr-sq"><UiIcon name="mic" size={16} /></span><span className="tr-sq go"><UiIcon name="send" size={16} strokeWidth={3} /></span>
            </div>
          </div>
        </div>
        <ol className="tr-pts">
          {TOUR_UI.map(([t, d], n) => (
            <li key={t} className={hot === n + 1 ? 't-hot' : ''} style={{ animationDelay: `${0.25 + n * 0.08}s` }} tabIndex={0} onClick={() => pick(n + 1)} onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); pick(n + 1); } }}>
              <span className="tr-n">{n + 1}</span><div><b className="d">{t}</b><span className="tx">{d}</span></div>
            </li>
          ))}
        </ol>
      </div>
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

/** 3. Quizzes and flashcards: the real ones, exactly as they look in a chat. They play once by themselves (a cursor taps a card, then picks an answer), then it is your turn. */
export function TourStudy({ host }: { host: RefObject<HTMLElement | null> }) {
  const stage = useRef<HTMLDivElement>(null), cur = useRef<SVGSVGElement>(null), cancel = useRef<() => void>(() => undefined);
  const [round, setRound] = useState(0), [hint, setHint] = useState(false);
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
    later(() => point(q('.cx-fc-card')), 700);
    later(() => press(q('.cx-fc-card')), 1500);
    later(() => point(q('.cx-fc-yes')), 2700);
    later(() => press(q('.cx-fc-yes')), 3400);
    later(() => point(q('.cx-q-opt', 1)), 4300);
    later(() => press(q('.cx-q-opt', 1)), 5000);
    later(() => { if (cur.current) cur.current.style.opacity = '0'; setHint(true); setRound((r) => r + 1); ids.push(window.setTimeout(() => { if (!halted) spot(hostEl, q('.cx-fc-card')); }, 120)); }, 7600);
    return () => { halted = true; ids.forEach((x) => window.clearTimeout(x)); unspot(hostEl); };
  }, [host]);
  return (
    <>
      <h1 className="su-h d">{TOUR_STUDY_H}</h1>
      <div className="tr-study" ref={stage} onPointerDownCapture={touched} onKeyDownCapture={touched}>
        <div className="tr-fcfig" key={`f${round}`}><StudyBlock lang="flashcards" code={TOUR_CARDS} closed /></div>
        <div className="tr-qzfig" key={`q${round}`}><StudyBlock lang="quiz" code={TOUR_QUIZ} closed /></div>
        <svg ref={cur} className="tr-cur" viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M5 3l13 8-6 2-2 6z" fill="#171717" stroke="#F2E4CE" strokeWidth="1.6" strokeLinejoin="miter" /></svg>
      </div>
      <p className={`tr-try tx${hint ? ' t-on' : ''}`}><span className="pn-i" aria-hidden="true"><UiIcon name="info" size={14} strokeWidth={3} /></span><span>{TOUR_TRY_STUDY}</span></p>
      <ul className="tr-lines">{TOUR_STUDY_PTS.map((p) => <li key={p} className="tx">{p}</li>)}</ul>
    </>
  );
}
