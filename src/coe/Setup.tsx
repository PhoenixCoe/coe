'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { DefaultPic, UiIcon } from '@/ui/icons';
import { CoeStar } from '@/ui/Mark';
import { PmcMark } from '@/ui/PmcMark';
import { loadPmc, type PmcOther } from '@/lib/coe/pmcmenu';
import { AGE_OPTIONS, ROLE_OPTIONS, levelWords } from '@/lib/coe/profile';
import { deviceScale, markMet, markToured, type CoeSettings } from '@/lib/coe/settings';
import { cloudOn, noteAccountMet, session, startAccountSignIn } from '@/lib/coe/cloud';
import { ACCENTS, LEADS, THEMES, fitAccent, loadAccent, loadLead, setAccent, setTheme } from '@/lib/coe/look';
import { motionOff } from '@/lib/coe/spot';
import { TOUR_AGAIN } from '@/lib/coe/tour';
import { TourCan, TourStudy, TourWhere } from './Tour';

type Sec = 'hi' | 'name' | 'age' | 'role' | 'about' | 'look' | 'feel' | 'style' | 'where' | 'can' | 'quiz' | 'cards' | 'done';
const ASKS: Sec[] = ['name', 'age', 'role', 'about', 'look', 'feel', 'style'];
const TOURS: Sec[] = ['where', 'can', 'quiz', 'cards'];   // where things are, what I can do, quizzes, flashcards
const NAMES: Record<Sec, string> = { hi: 'Hello', name: 'Your name', age: 'Your age group', role: 'What fits you', about: 'About you', look: 'The look', feel: 'Comfort', style: 'How I answer', where: 'Where things are', can: 'What I can do', quiz: 'Quizzes', cards: 'Flashcards', done: 'All set' };
/** "Normal" is the size that suits this device (smaller on a phone or tablet); Large and Extra large are steps up from it. */
const sizes = (): [number, string][] => { const n = deviceScale(), up = (k: number) => Math.round((n * k) / 5) * 5; return [[n, 'Normal'], [up(1.15), 'Large'], [up(1.3), 'Extra large']]; };
const MOTIONS: [CoeSettings['motion'], string][] = [['full', 'Full'], ['calm', 'Calm'], ['off', 'Off']];
const LENGTHS: [CoeSettings['length'], string][] = [['short', 'Short'], ['balanced', 'Normal'], ['detailed', 'Detailed']];
const TONES: [CoeSettings['tone'], string][] = [['friendly', 'Friendly'], ['neutral', 'Neutral'], ['formal', 'Formal'], ['playful', 'Playful']];
type RIcon = Parameters<typeof UiIcon>[0]['name'];
const ROLE_ICON: Record<string, RIcon> = { student: 'graduate', teacher: 'book', parent: 'users', working: 'folder', other: 'sparkle' };

const Tile = ({ on, onPick, icon, children, first }: { on: boolean; onPick: () => void; icon?: RIcon; children: string; first?: boolean }) => (
  <button type="button" role="radio" aria-checked={on} data-first={first ? '' : undefined} className={`su-tile${on ? ' on' : ''}`} onClick={onPick}>
    {icon && <span className="su-ti" aria-hidden><UiIcon name={icon} size={24} strokeWidth={2.4} /></span>}<b className="d">{children}</b>
    <span className="su-ck" aria-hidden>{on && <UiIcon name="check" size={16} strokeWidth={3.4} />}</span>
  </button>
);

const ThemeCard = ({ t, on, pick, first }: { t: (typeof THEMES)[number]; on: boolean; pick: () => void; first?: boolean }) => {
  const L = LEADS.find((l) => l.id === t.lead)!;
  return (
    <button type="button" role="radio" aria-checked={on} data-first={first ? '' : undefined} className={`su-th${on ? ' on' : ''}`} onClick={pick}>
      <span className="su-pv" style={{ background: L.page, borderColor: L.edge }} aria-hidden><i style={{ background: fitAccent(t.accent) }} /><b style={{ background: L.edge, opacity: 0.85 }} /><b style={{ background: L.edge, opacity: 0.4, width: '40%' }} /></span>
      <b className="d">{t.name}</b>
    </button>
  );
};

/** The first time Coe opens: one page that scrolls, with a section for each thing (the account, a question at a time, then a short tour), snapping into place as you go. Nothing changes screen: the next part simply slides up.
 *  With nobody signed in, the first section is the account (sign in, create a PMC ID, or carry on as a guest). Every question can be skipped, and the answers follow the account to other devices.
 *  `ask` is the account and the questions, `tour` is the tour. Someone who already did the questions on another device gets only the tour. */
export function Setup({ s, save, onClose, ask = true, tour = true }: { s: CoeSettings; save: (patch: Partial<CoeSettings>) => void; onClose: () => void; ask?: boolean; tour?: boolean }) {
  const secs = useMemo<Sec[]>(() => ['hi', ...(ask ? ASKS : []), ...(tour ? TOURS : []), 'done'], [ask, tour]);
  const [cur, setCur] = useState<Sec>('hi');
  const [name, setName] = useState(s.name), [ageBand, setAge] = useState<CoeSettings['ageBand']>(s.ageBand), [role, setRole] = useState<CoeSettings['role']>(s.role);
  const [yearOrJob, setYear] = useState(s.yearOrJob), [subjects, setSubj] = useState(s.subjects);
  const [length, setLength] = useState<CoeSettings['length']>(s.length), [tone, setTone] = useState<CoeSettings['tone']>(s.tone);
  const [scale, setScale] = useState(s.scale), [motion, setMotion] = useState<CoeSettings['motion']>(s.motion);
  const [, look] = useState(0);   // the page colour and accent are kept by the look module; this just redraws
  const [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const [others, setOthers] = useState<PmcOther[]>([]);   // accounts already used on this device (name, email, picture; never a password)
  const root = useRef<HTMLDivElement>(null), scroller = useRef<HTMLDivElement>(null), refs = useRef<Partial<Record<Sec, HTMLElement | null>>>({});
  const idx = secs.indexOf(cur);
  const patch = (): Partial<CoeSettings> => ({ name: name.trim().slice(0, 30), ageBand, role, yearOrJob: yearOrJob.trim().slice(0, 60), subjects: subjects.trim().slice(0, 100), length, tone });
  const finish = () => { const u = cloudOn ? session()?.uid : undefined; markToured(); if (ask) { markMet(u || '1'); if (u) noteAccountMet(); save(patch()); } onClose(); };
  /** Scrolls a section into place. It glides, unless animations are off or the device asks for less motion. */
  const go = (to: Sec | undefined) => {
    if (!to) return;
    const calm = motionOff() || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
    refs.current[to]?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  };
  const after = (id: Sec) => secs[secs.indexOf(id) + 1], before = (id: Sec) => secs[secs.indexOf(id) - 1];
  /** Leaves for the PMC ID page. Coming back signed in, setup starts again at the first section, without the account question. */
  const toPmc = (where: 'signin' | 'create', hint = '') => {
    setBusy(true); setErr('');
    const undo = () => setBusy(false);
    try { startAccountSignIn(where, hint); window.setTimeout(undo, 4000); } catch (e) { undo(); setErr((e as Error).message || 'Coe could not open the PMC ID page. Check your internet and try again, or carry on as a guest.'); }
  };

  // Which section is on screen (the one crossing the middle), and make each one slide up the first time it shows.
  useEffect(() => {
    const r = scroller.current; if (!r) return;
    const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) setCur((e.target as HTMLElement).dataset.sec as Sec); }, { root: r, rootMargin: '-45% 0px -45% 0px' });
    const rv = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); } }, { root: r, threshold: 0.15 });
    r.querySelectorAll('.su-sec').forEach((n) => { io.observe(n); rv.observe(n); });
    return () => { io.disconnect(); rv.disconnect(); };
  }, [secs]);
  // Keep the keyboard on the section in view: its first control gets the focus once the page has settled there.
  useEffect(() => {
    const t = window.setTimeout(() => {
      const f = refs.current[cur]?.querySelector<HTMLElement>('[data-first]');
      if (f && !(f.tagName === 'INPUT' && typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches)) f.focus({ preventScroll: true });
    }, 380);
    return () => window.clearTimeout(t);
  }, [cur]);
  useEffect(() => {
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    const key = (e: KeyboardEvent) => {
      const a = document.activeElement as HTMLElement | null, typing = !!a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA');
      if ((e.key === 'ArrowDown' || e.key === 'PageDown') && !typing) { e.preventDefault(); go(after(curRef.current)); return; }
      if ((e.key === 'ArrowUp' || e.key === 'PageUp') && !typing) { e.preventDefault(); go(before(curRef.current)); return; }
      if (e.key !== 'Tab' || !root.current) return;
      const f = [...root.current.querySelectorAll<HTMLElement>('button:not([disabled]), input, [tabindex="0"]')].filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && (a === f[0] || !root.current.contains(a))) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && (a === f[f.length - 1] || !root.current.contains(a))) { e.preventDefault(); f[0].focus(); }
    };
    window.addEventListener('keydown', key);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', key); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const curRef = useRef(cur); curRef.current = cur;

  const signed = !!session(), askAcct = ask && cloudOn && !signed;   // nobody signed in and sign-in is switched on: the first section is the account
  useEffect(() => { if (!askAcct) return; let on = true; void loadPmc().then(() => { if (on) setOthers((window.PmcAccount?.others('') ?? []).filter((a) => a.email).slice(0, 2)); }).catch(() => undefined); return () => { on = false; }; }, [askAcct]);
  const filled = (id: Sec) => id === 'name' ? !!name.trim() : id === 'age' ? !!ageBand : id === 'role' ? !!role : id === 'about' ? !!(yearOrJob.trim() || subjects.trim()) : true;   // the look, feel and style sections always have a choice on them
  const enter = (id: Sec) => (e: React.KeyboardEvent) => { if (e.key === 'Enter') { e.preventDefault(); go(after(id)); } };
  const ageLabel = AGE_OPTIONS.find((o) => o.value === ageBand)?.label, roleLabel = ROLE_OPTIONS.find((o) => o.value === role)?.label;
  const mark = [name.trim(), ageBand ? ageLabel : '', role ? roleLabel : '', yearOrJob.trim(), subjects.trim()].filter(Boolean);
  const choose = (id: Sec, fn: () => void, advance: boolean) => { fn(); if (advance) window.setTimeout(() => go(after(id)), 420); };   // a single choice carries you on to the next question by itself

  const inAsk = ASKS.includes(cur) || (cur === 'hi' && ask), inTour = TOURS.includes(cur) || (cur === 'hi' && !ask);
  const part = inAsk || (cur === 'done' && ask && !tour) ? ASKS : TOURS, at = cur === 'done' ? part.length : part.indexOf(cur);
  const skip = () => go(inAsk && tour ? TOURS[0] : 'done');
  const nextLabel = (id: Sec) => id === 'hi' ? (askAcct ? 'Continue as guest' : ask ? 'Let’s go' : 'Show me') : id === 'done' ? 'Start chatting' : id === 'cards' ? 'Finish the tour' : ASKS.includes(id) && !filled(id) ? 'Skip this one' : 'Next';
  const sec = (id: Sec, body: React.ReactNode, o: { cls?: string } = {}) => (
    <section key={id} ref={(n) => { refs.current[id] = n; }} data-sec={id} className={`su-sec${id === 'hi' ? ' in' : ''}${o.cls ? ` ${o.cls}` : ''}`} aria-label={NAMES[id]} aria-current={cur === id ? 'step' : undefined}>
      <div className="su-in">
        {body}
        <div className="su-act">
          {id !== 'hi' ? <button type="button" className="btn su-back" onClick={() => go(before(id))}><UiIcon name="left" size={18} />Back</button> : <span />}
          <button type="button" data-first={(id === 'hi' && !askAcct) || ['where', 'can', 'quiz', 'cards', 'done'].includes(id) ? '' : undefined} className={`btn primary su-next${ASKS.includes(id) && !filled(id) ? ' quiet' : ''}`} onClick={() => (id === 'done' ? finish() : go(after(id)))}>{nextLabel(id)}<UiIcon name="right" size={18} /></button>
        </div>
      </div>
    </section>
  );

  return (
    <div ref={root} className="su" role="dialog" aria-modal="true" aria-label={ask ? 'Set me up' : 'Tour'}>
      <i className="ht" aria-hidden><i /><i /><i /></i>
      <div className="su-top">
        <header className="su-isl">
          <span className="isl-b isl-t d"><CoeStar size={22} /></span>
          <h2 className="isl-title d">{inTour && !inAsk ? 'Tour' : 'Setup'}</h2>
          {part.includes(cur) && <span className="isl-b isl-t d" aria-live="polite">{at + 1} of {part.length}</span>}
          {cur !== 'done' && <button type="button" className="isl-b isl-t d" onClick={skip} title={inAsk ? (tour ? 'Skip the questions. You still get a quick tour, and you can skip that too.' : 'Skip the questions.') : 'Leave the tour. Enter setup in Settings, under Profile, brings it back.'}>{inAsk ? 'Skip setup' : 'Skip tour'}</button>}
        </header>
        <ol className="su-prog" aria-label={inAsk || cur === 'done' && ask ? 'Questions' : 'Tour'} style={{ width: `min(${part.length * 56}px, 100%)` }}>
          {part.map((id, n) => <li key={id} className={n < at ? 'done' : n === at ? 'now' : ''}><button type="button" aria-label={`${n + 1} of ${part.length}: ${NAMES[id]}`} aria-current={n === at ? 'step' : undefined} onClick={() => go(id)} /></li>)}
        </ol>
      </div>
      <div ref={scroller} className="su-scroll">
        {sec('hi', <>
          <div className="su-star"><CoeStar size={150} spin /></div>
          <h1 className="su-h d">{ask ? 'Hi. I’m Coe.' : `Welcome back${s.name.trim() ? `, ${s.name.trim()}` : ''}.`}</h1>
          <p className="su-p tx">{ask ? (tour ? 'A few quick questions, then a short tour. You can skip any of it.' : 'A few quick questions so I can help you better. You can skip any of them.') : 'A short tour of where things are. You can skip it.'}</p>
          {askAcct && <>
            {err && <p className="si-err tx" role="alert">{err}</p>}
            <div className="su-acct" role="group" aria-label="Sign in with PMC">
              <div className="su-side">
                <i className="ht su-sd" aria-hidden><i /><i /><i /></i>
                <span className="su-pm" aria-hidden><PmcMark height={16} /></span>
                <b className="su-st d">Sign in</b>
              </div>
              <div className="su-ab">
                {others.length > 0 ? <ul className="su-rows" aria-label="Accounts on this device">
                  {others.map((a, n) => (
                    <li key={a.email}><button type="button" data-first={n === 0 ? '' : undefined} className="su-row" disabled={busy} aria-label={`Sign in as ${a.email}`} onClick={() => toPmc('signin', a.email)}>
                      <span className={`su-av d${a.img ? '' : ' nopic'}`} aria-hidden>{a.img ? <img src={a.img} alt="" /> : <DefaultPic />}</span>
                      <span className="su-who"><b className="d">{(a.name || a.email.split('@')[0]).slice(0, 40)}</b><small className="tx">{a.email}</small></span>
                    </button></li>
                  ))}
                  <li><button type="button" className="su-row add d" disabled={busy} onClick={() => toPmc('signin')}>Use another account</button></li>
                </ul> : <button type="button" data-first className="btn su-btn1" disabled={busy} onClick={() => toPmc('signin')}>{busy ? 'Opening' : 'Sign in'}</button>}
                <button type="button" className="su-lk tx" disabled={busy} onClick={() => toPmc('create')}>Create an account</button>
              </div>
            </div>
          </>}
        </>)}
        {ask && <>
          {sec('name', <>
            <h1 className="su-h d">What should I call you?</h1>
            <input data-first className="su-field d" type="text" maxLength={30} value={name} placeholder="Your first name" autoComplete="off" aria-label="Your first name" onChange={(e) => setName(e.target.value)} onKeyDown={enter('name')} />
            <p className="su-p tx">A first name is plenty. I use it in the greeting.</p>
          </>, {})}
          {sec('age', <>
            <h1 className="su-h d">How old are you?</h1>
            <div className="su-grid" role="radiogroup" aria-label="Your age group">
              {AGE_OPTIONS.filter((o) => o.value).map((o, n) => <Tile key={o.value} first={n === 0} on={ageBand === o.value} onPick={() => choose('age', () => setAge(ageBand === o.value ? '' : o.value), ageBand !== o.value)}>{o.label}</Tile>)}
            </div>
            <p className="su-p tx">It only helps me pick the right words. Skip it if you like.</p>
          </>, {})}
          {sec('role', <>
            <h1 className="su-h d">What best fits you?</h1>
            <div className="su-grid" role="radiogroup" aria-label="What best fits you">
              {ROLE_OPTIONS.filter((o) => o.value).map((o, n) => <Tile key={o.value} first={n === 0} icon={ROLE_ICON[o.value]} on={role === o.value} onPick={() => choose('role', () => setRole(role === o.value ? '' : o.value), role !== o.value)}>{o.label}</Tile>)}
            </div>
          </>, {})}
          {sec('about', <>
            <h1 className="su-h d">A little more about you.</h1>
            <div className="su-fields">
              <label className="su-l"><span className="d">{levelWords(role)[0]}</span><input data-first className="su-field sm d" type="text" maxLength={60} value={yearOrJob} placeholder={levelWords(role)[1]} autoComplete="off" onChange={(e) => setYear(e.target.value)} onKeyDown={enter('about')} /></label>
              <label className="su-l"><span className="d">What you study or work on</span><input className="su-field sm d" type="text" maxLength={100} value={subjects} placeholder="Maths, science, music" autoComplete="off" onChange={(e) => setSubj(e.target.value)} onKeyDown={enter('about')} /></label>
            </div>
          </>, {})}
          {sec('look', <>
            <h1 className="su-h d">Pick a look.</h1>
            <div className="su-themes" role="radiogroup" aria-label="Theme">
              {THEMES.map((t, n) => <ThemeCard key={t.id} t={t} first={n === 0} on={loadLead() === t.lead && loadAccent().toLowerCase() === fitAccent(t.accent)} pick={() => { setTheme(t); look((x) => x + 1); }} />)}
            </div>
            <div className="su-acc" role="group" aria-label="Accent colour">
              <span className="su-gl d">Or just the colour</span>
              <div className="su-dots">{ACCENTS.map((a) => { const on = loadAccent().toLowerCase() === a.hex.toLowerCase(); return <button key={a.id} type="button" className={`su-dot${on ? ' on' : ''}`} style={{ background: a.hex }} aria-label={a.name} aria-pressed={on} title={a.name} onClick={() => { setAccent(a.hex); look((x) => x + 1); }}>{on && <UiIcon name="check" size={18} strokeWidth={3.4} />}</button>; })}</div>
            </div>
          </>, {})}
          {sec('feel', <>
            <h1 className="su-h d">Make it comfortable.</h1>
            <div className="su-grp"><span className="su-gl d">Text size</span>
              <div className="su-grid sm" role="radiogroup" aria-label="Text size">{sizes().map(([v, l], n) => <Tile key={v} first={n === 0} on={scale === v} onPick={() => { setScale(v); save({ scale: v, autoScale: n === 0 }); }}>{l}</Tile>)}</div></div>
            <div className="su-grp"><span className="su-gl d">Animation</span>
              <div className="su-grid sm" role="radiogroup" aria-label="Animation">{MOTIONS.map(([v, l]) => <Tile key={v} on={motion === v} onPick={() => { setMotion(v); save({ motion: v }); }}>{l}</Tile>)}</div></div>
          </>, {})}
          {sec('style', <>
            <h1 className="su-h d">How should I answer?</h1>
            <div className="su-grp"><span className="su-gl d">Answers are</span>
              <div className="su-grid sm" role="radiogroup" aria-label="Answer length">{LENGTHS.map(([v, l], n) => <Tile key={v} first={n === 0} on={length === v} onPick={() => setLength(v)}>{l}</Tile>)}</div></div>
            <div className="su-grp"><span className="su-gl d">I sound</span>
              <div className="su-grid sm s4" role="radiogroup" aria-label="Tone">{TONES.map(([v, l]) => <Tile key={v} on={tone === v} onPick={() => setTone(v)}>{l}</Tile>)}</div></div>
          </>, {})}
        </>}
        {tour && <>
          {sec('where', <TourWhere play={cur === 'where'} />, { cls: 'tr' })}
          {sec('can', <TourCan play={cur === 'can'} />, { cls: 'tr' })}
          {sec('quiz', <TourStudy play={cur === 'quiz'} kind="quiz" />, { cls: 'tr' })}
          {sec('cards', <TourStudy play={cur === 'cards'} kind="cards" />, { cls: 'tr' })}
        </>}
        {sec('done', <>
          <div className="su-star"><CoeStar size={120} /></div>
          <h1 className="su-h d">{!ask ? 'That’s the tour.' : name.trim() ? `Nice to meet you, ${name.trim()}.` : 'All set.'}</h1>
          {ask && (mark.length > 0
            ? <ul className="su-chips" aria-label="What you told me">{mark.map((m, n) => <li key={n} className="d" style={{ animationDelay: `${0.1 + n * 0.07}s` }}>{m}</li>)}</ul>
            : <p className="su-p tx">You skipped the questions, and that is fine. Enter setup in Settings, under Profile, brings them back.</p>)}
          {ask && <p className="su-p tx">{signed ? 'Saved to your account, so your other devices and Coe Mini already know this.' : cloudOn ? 'Sign in any time to keep this on every device and in Coe Mini.' : 'Saved on this device.'}</p>}
          {(!ask || mark.length > 0) && <p className="su-p tx su-sub">{TOUR_AGAIN}</p>}
        </>)}
      </div>
    </div>
  );
}
