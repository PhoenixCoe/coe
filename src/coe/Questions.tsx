'use client';
/**
 * Questions with their answers, the same cards Coe Mini shows on a page: ```questions {"title","kind","items":[{"n","q","options","answer","working","sure","how"}]}
 * One question at a time, with a back arrow, a numbered box for each question and a next arrow (the same way through as in Coe Mini). Coe Mini keeps
 * the questions it works out in the chat as this block, so a chat opened here shows the same cards.
 * The website cannot type into another page, so the cards are for reading and ticking off. "Right" ticks the question and goes to the next.
 * "Wrong" asks Coe to try again (a free redo, like the Redo button). "How I got this" is an expandable row under the answer: it opens the working, or asks Coe for it.
 */
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { UiIcon } from '@/ui/icons';
import { copyText } from '@/lib/copy';
import { Inline } from './Study';

type Part = { l: string; t: string; p: boolean };   // one box to fill in: its label (a) or box 2), what goes in it, and whether it is picked from a list instead of typed
type Grid = { cols: string[]; rows: { l: string; at: number[] }[] };   // a table with a tick box in each cell: the choices along the top, a statement down the side, and the columns ticked on that row
type Item = { n: number; q: string; options: string[]; answer: string; working: string; how: string; unsure: boolean; ok: boolean; tries: number; typ: string; pt: Part[] | null; grid: Grid | null };
function parseGrid(g: unknown): Grid | null {
  const o = g as { c?: unknown; r?: unknown } | null;
  if (!o || !Array.isArray(o.c) || !Array.isArray(o.r)) return null;
  const cols = (o.c as unknown[]).slice(0, 8).map((c) => String(c).slice(0, 60));
  const rows = (o.r as unknown[]).slice(0, 12).filter((x): x is unknown[] => Array.isArray(x)).map((x) => ({ l: String(x[0] ?? '').slice(0, 160), at: x.slice(1).map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < 8) }));
  return cols.length >= 2 && rows.length >= 2 ? { cols, rows } : null;
}
function parse(code: string): { title: string; kind: string; items: Item[] } | null {
  try {
    const j = JSON.parse(code); const raw = Array.isArray(j) ? j : j?.items; if (!Array.isArray(raw)) return null;
    const items: Item[] = raw.slice(0, 60).map((r: Record<string, unknown>, k: number) => ({
      n: Number(r.n) > 0 ? Number(r.n) : k + 1,
      q: String(r.q ?? r.question ?? '').slice(0, 600), options: Array.isArray(r.options) ? (r.options as unknown[]).slice(0, 8).map((o) => String(o).slice(0, 120)) : [],
      answer: String(r.answer ?? '').slice(0, 400), working: String(r.working ?? '').slice(0, 900), how: String(r.how ?? '').slice(0, 900), unsure: /^l/i.test(String(r.sure ?? '')), ok: r.ok === 1 || r.ok === true, tries: Math.max(1, Math.min(9, Number(r.tries) || 1)),
      typ: /^(pick|parts|grid)$/.test(String(r.typ ?? '')) ? String(r.typ) : '',
      pt: Array.isArray(r.pt) ? (r.pt as unknown[]).slice(0, 12).filter((x): x is unknown[] => Array.isArray(x) && x[1] != null).map((x) => ({ l: String(x[0] ?? '').slice(0, 40), t: String(x[1]).slice(0, 200), p: !!x[2] })) : null,
      grid: parseGrid(r.grid),
    })).filter((i: Item) => i.q);
    return items.length ? { title: String(j?.title ?? '').slice(0, 90), kind: String(j?.kind ?? '').slice(0, 24), items } : null;
  } catch { return null; }
}
type Saved = { done: number[]; right: number[]; wrong: number[]; tries: Record<string, number> };
const keyOf = (id: string) => `pmc:coe:qz:${id}`;
const load = (id: string): Saved => { try { const j = JSON.parse(localStorage.getItem(keyOf(id)) || 'null'); if (j && Array.isArray(j.done)) return { done: j.done, right: j.right ?? [], wrong: j.wrong ?? [], tries: j.tries && typeof j.tries === 'object' ? j.tries : {} }; } catch { /* storage blocked */ } return { done: [], right: [], wrong: [], tries: {} }; };
const has = (a: number[], n: number) => a.includes(n);

/** The answer as plain text, to paste into a box on another site: no $ signs, no \frac, no markdown. The same as Coe Mini's Copy button. */
export function plainAnswer(raw: string): string {
  let t = String(raw || '').replace(/\r/g, '').replace(/\\[()[\]]/g, '').replace(/\$\$?/g, '');
  const fr = (a: string, b: string) => { const x = /^[\w.\-]+$/.test(a) ? a : `(${a})`, y = /^[\w.\-]+$/.test(b) ? b : `(${b})`; return `${x}/${y}`; };
  for (let i = 0; i < 3; i++) t = t.replace(/\\(?:text|mathrm|mathbf|textbf|operatorname)\s*\{([^{}]*)\}/g, '$1').replace(/\\d?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, (_m, a: string, b: string) => fr(a, b)).replace(/\\sqrt\s*\{([^{}]*)\}/g, '√($1)');
  return t.replace(/\\times/g, '×').replace(/\\div/g, '÷').replace(/\\pm/g, '±').replace(/\\cdot/g, '·').replace(/\\pi/g, 'π').replace(/\\theta/g, 'θ').replace(/\\degree|\^\{?\\circ\}?/g, '°').replace(/\\leq?\b/g, '≤').replace(/\\geq?\b/g, '≥').replace(/\\approx/g, '≈').replace(/\\%/g, '%').replace(/\\[,;: !]/g, ' ').replace(/\\(?:left|right)/g, '')
    .replace(/\^\{([^{}]*)\}/g, '^$1').replace(/_\{([^{}]*)\}/g, '_$1').replace(/[{}]/g, '').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/`([^`]*)`/g, '$1')
    .split('\n').map((l) => l.replace(/[ \t]+/g, ' ').trim()).filter(Boolean).join('\n').replace(/^[A-Ha-h]\s*[).:]\s+(?=\S)(?![^\n]*\n)(?!.*,\s*[A-Za-z0-9]{1,2}\s*[).:]\s)/, '');   // one lettered choice copies without its letter
}
/** An answer that is only numbers, units and symbols (12 cm², x = 4, £12.50, 3/4) is drawn in the maths font whether or not it came in dollar signs, so a set of cards never swaps between two fonts. The same as Coe Mini. */
const looksMaths = (x: string) => { const t = x.trim(); return t.length > 0 && t.length <= 48 && /\d/.test(t) && !/[$\\`*_]/.test(t) && (t.match(/[A-Za-z]{2,}/g) || []).length <= 2 && /^(?:[\d£€(−–+-]|[A-Za-z]\s*[=<>≤≥(])/.test(t) && /^[\d\s.,=+\-−–×÷*/^()%£€°²³¼½¾√π≈≤≥<>±:A-Za-z]+$/.test(t) && !/[.!?]\s+[A-Z]/.test(t) && !/\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/i.test(t); };
function plainToTex(s: string): string {
  return s.split(/(\s*[A-Za-z]{2,})/).map((seg, i) => (i % 2 ? `\\text{${seg}}` : (i && /^\s/.test(seg) ? '\\ ' : '') + seg
    .replace(/[−–]/g, '-').replace(/×/g, '\\times ').replace(/÷/g, '\\div ').replace(/²/g, '^{2}').replace(/³/g, '^{3}').replace(/°/g, '^{\\circ}').replace(/π/g, '\\pi ').replace(/√\s*(\d+(?:\.\d+)?)/g, '\\sqrt{$1}')
    .replace(/≤/g, '\\le ').replace(/≥/g, '\\ge ').replace(/≈/g, '\\approx ').replace(/±/g, '\\pm ').replace(/%/g, '\\%').replace(/[£€]/g, (c) => `\\text{${c}}`).replace(/(\d),(?=\d{3})/g, '$1{,}').replace(/(\d+)\s*\/\s*(\d+)/g, '\\frac{$1}{$2}'))).join('');
}
const maths = (x: string) => (looksMaths(x) ? `\\(${plainToTex(x)}\\)` : x);   // \( \) not $ $, because the page reads $7$ as money
/** The parts of an answer that has several (a) 12  b) 40), one for each box to type into. Null when it is a single answer. The same as Coe Mini. */
function ansRows(raw: string): Part[] | null {
  const t = String(raw || '').replace(/\r/g, '').trim();
  const parts = t.split(/\n+|;\s*|,\s*(?=[A-Za-z0-9]{1,2}\s*[).:]\s)|\s+(?=\d{1,2}\s*[.)]\s+\S)/).map((x) => x.trim()).filter(Boolean);
  if (parts.length < 2 || parts.length > 12 || parts.filter((x) => /^(?:[A-Za-z]|\d{1,2})\s*[).:]\s*\S/.test(x)).length < Math.ceil(parts.length / 2)) return null;
  return parts.map((x) => { const m = /^([A-Za-z]|\d{1,2})\s*[).:]\s*(.*)$/.exec(x); return m ? { l: m[1] + ')', t: m[2], p: false } : { l: '', t: x, p: false }; });
}
/** "a)", "(b)", "1." or "box 2" is a short key for a letter box; any words after it ("a) d = g") are a small caption. Anything else is a caption only. */
function splitLabel(l: string): { k: string; cap: string } {
  const m = /^(?:(?:box|gap|part|blank|space|field)\s+([A-Za-z]|\d{1,2})|\(?([A-Za-z]|\d{1,2})[).:])(?:\s+(.*))?$/i.exec(String(l || '').trim());
  return m ? { k: (m[1] || m[2]).toUpperCase(), cap: (m[3] || '').trim() } : { k: '', cap: String(l || '').trim() };
}
/** One Copy button: the small square with the copy icon. get() gives what goes on the clipboard when it is pressed. */
function CopyBtn({ get, label, small }: { get: () => string; label: string; small?: boolean }) {
  const [st, setSt] = useState<'' | 'ok' | 'bad'>('');
  const t = useRef(0);
  useEffect(() => () => window.clearTimeout(t.current), []);
  return (
    <button type="button" className={`qz-copy${small ? ' sm' : ''}${st ? ` ${st}` : ''}`} aria-label={label} title={small ? label : 'Copy the answer'}
      onClick={async () => { const ok = await copyText(get()); setSt(ok ? 'ok' : 'bad'); window.clearTimeout(t.current); t.current = window.setTimeout(() => setSt(''), 1600); }}>
      <UiIcon name={st === 'ok' ? 'check' : 'copy'} size={small ? 14 : 16} strokeWidth={2.8} /><span>{st === 'ok' ? 'Copied' : st === 'bad' ? 'Could not copy' : 'Copy'}</span>
    </button>
  );
}
/** A table with a tick box in each cell, answered: the statements down the side, the choices along the top, a tick where one belongs. Five or more columns are too wide, so they are listed. */
function GridView({ g }: { g: Grid }) {
  if (g.cols.length >= 5) return <div className="qg-list">{g.rows.map((r, k) => <div className="qg-lr" key={k}><b><Inline text={r.l} /></b><span>{r.at.length ? r.at.map((i) => g.cols[i]).join(', ') : 'No tick'}</span></div>)}</div>;
  return (
    <table className="qg">
      <thead><tr><td />{g.cols.map((c, k) => <th scope="col" key={k}><Inline text={c} /></th>)}</tr></thead>
      <tbody>{g.rows.map((r, k) => <tr key={k}><th scope="row"><Inline text={r.l} /></th>{g.cols.map((_c, i) => r.at.includes(i) ? <td className="on" key={i}><span className="qg-t" role="img" aria-label="Tick"><UiIcon name="check" size={20} strokeWidth={3.4} /></span></td> : <td key={i}><span className="sr">No tick</span></td>)}</tr>)}</tbody>
    </table>
  );
}
/** The answer laid out to be read at a glance, the same as Coe Mini: one short answer large; an answer with parts (A) B) C), 1. 2. 3.), or one lettered choice, gets a letter box and one line per part. */
function Ans({ text }: { text: string }) {
  const t = String(text || '').replace(/\r/g, '').trim();
  const parts = t.split(/\n+|;\s*|,\s*(?=[A-Za-z0-9]{1,2}\s*[).:]\s)|\s+(?=\d{1,2}\s*[.)]\s+\S)/).map((x) => x.trim()).filter(Boolean);
  const lab = (x: string) => /^(?:[A-Za-z]|\d{1,2})\s*[).:]\s*\S/.test(x);
  if ((parts.length >= 2 && parts.length <= 12 && parts.filter(lab).length >= Math.ceil(parts.length / 2)) || (parts.length === 1 && /^[A-Ha-h]\s*[).:]\s+\S/.test(parts[0]))) {
    return <div className="ans ans-l">{parts.map((x, k) => { const m = /^([A-Za-z]|\d{1,2})\s*[).:]\s*(.*)$/.exec(x); return <div className="ans-r" key={k}><b>{m ? m[1] : ''}</b><span><Inline text={maths(m ? m[2] : x)} /></span></div>; })}</div>;
  }
  const n = t.replace(/\s+/g, ' ').length;
  return <div className={`ans ${n <= 28 ? 'ans-xl' : n <= 90 ? 'ans-lg' : 'ans-md'}`}><Inline text={maths(t)} /></div>;
}

export function QuestionsBlock({ code, closed, id, ask, redo }: { code: string; closed: boolean; id: string; ask?: (text: string) => void; redo?: (note?: string) => void }) {
  const data = useMemo(() => (closed ? parse(code) : null), [code, closed]);
  const [s, setS] = useState<Saved>({ done: [], right: [], wrong: [], tries: {} });
  const [at, setAt] = useState(0);
  const [dir, setDir] = useState<'' | 'r' | 'l'>('');
  const [how, setHow] = useState<number[]>([]);
  const uid = useId();
  const nav = useRef<HTMLDivElement>(null);
  useEffect(() => { setS(load(id)); }, [id]);
  const save = (n: Saved) => { setS(n); try { localStorage.setItem(keyOf(id), JSON.stringify(n)); } catch { /* storage blocked */ } };
  if (!closed) return <div className="qz-wait tx" role="status"><span className="dots"><i /><i /><i /></span>Setting out the questions…</div>;
  if (!data) return null;
  const live = !!ask;   // on a shared page it is only for reading
  const total = data.items.length, i = Math.max(0, Math.min(at, total - 1)), it = data.items[i];
  const go = (to: number) => { if (to < 0 || to >= total || to === i) return; setDir(to > i ? 'r' : 'l'); setAt(to); };
  const done = has(s.done, it.n), shown = has(how, it.n), why = it.how || it.working;
  const grid = it.grid, rows = grid || it.typ === 'pick' ? null : it.pt && it.pt.length >= 2 ? it.pt : ansRows(it.answer);   // a table is ticked, a pick is clicked, so neither has a Copy; several boxes get one Copy each
  const isOk = (x: Item) => x.ok || has(s.right, x.n);   // done with the right answer: Coe Mini saw the page show it, or you pressed Right
  const triesOf = (x: Item) => Math.min(9, x.tries + (s.tries[String(x.n)] || 0));   // how many goes it took: what Coe Mini counted, plus each time Wrong was pressed here
  const tryCls = (x: Item) => (!isOk(x) ? '' : triesOf(x) >= 3 ? ' try3' : triesOf(x) === 2 ? ' try2' : '');
  const tryWords = (x: Item) => (!isOk(x) ? '' : triesOf(x) >= 3 ? `, after ${triesOf(x)} tries` : triesOf(x) === 2 ? ', on the second try' : '');
  const stateOf = (k: number) => (has(s.done, data.items[k].n) || data.items[k].ok ? ' done' : data.items[k].answer ? ' ans' : '') + (isOk(data.items[k]) ? ' got' : '') + tryCls(data.items[k]);
  return (
    <section className="qz" aria-label="Questions">
      {total > 1 && (
        <div className="qz-nav" ref={nav} onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); } }}>
          <button type="button" className="qz-arw" aria-label="Back" title="Back" disabled={i === 0} onClick={() => go(i - 1)}><UiIcon name="back" size={15} strokeWidth={3.6} /></button>
          <div className="qz-pills" role="group" aria-label="Questions">
            {data.items.map((x, k) => <button key={k} type="button" className={`qz-pill${k === i ? ' on' : ''}${stateOf(k)}`} aria-current={k === i ? 'true' : undefined} aria-label={`Question ${x.n}${isOk(x) ? ', done and right' + tryWords(x) : x.answer ? ', answered' : ''}`} onClick={() => go(k)}>{isOk(x) ? <UiIcon name="check" size={16} strokeWidth={4} /> : x.n}</button>)}
          </div>
          <button type="button" className="qz-arw" aria-label="Next" title="Next" disabled={i === total - 1} onClick={() => go(i + 1)}><UiIcon name="arrow" size={15} strokeWidth={3.6} /></button>
        </div>
      )}
      <article key={i} className={`qz-c${done ? ' isdone' : ''}${it.answer ? ' answered' : ''}${dir ? ` in-${dir}` : ''}`}>
        <div className="qz-t">
          <span className={`qz-n d${isOk(it) ? ' got' : ''}${tryCls(it)}`} role={isOk(it) ? 'img' : undefined} aria-label={isOk(it) ? `Question ${it.n}, done and right${tryWords(it)}` : undefined}>{isOk(it) ? <UiIcon name="check" size={16} strokeWidth={4} /> : it.n}</span>
          <div className="qz-q tx"><Inline text={it.q} /></div>
          {done && !isOk(it) && <span className="qz-done d"><UiIcon name="check" size={13} strokeWidth={3.6} />Done</span>}
        </div>
        {it.options.length > 0 && !it.answer && <div className="qz-o">{it.options.map((o) => <span key={o} className={`qz-p${it.answer && o.trim().toLowerCase() === it.answer.trim().toLowerCase() ? ' right' : ''}`}><Inline text={o} /></span>)}</div>}
        {has(s.wrong, it.n) && <div className="qz-r hmm tx"><b className="d">Second try</b><div>Sorry, I got that one wrong. I am working it out again, and it is free.</div></div>}
        {it.answer && (
          <div className="qz-ans">
            <div className="qz-top">
              <div className="qz-main">
                {it.unsure && <i className="unsure">Not sure</i>}
                <div className="qz-ab">
                  {grid ? <GridView g={grid} /> : rows ? (
                    <div className="ans ans-l ans-m">
                      {rows.map((r, k) => {
                        const sl = splitLabel(r.l);
                        return (
                          <div className={`ans-r${sl.k ? '' : ' nokey'}${r.p ? ' nocp' : ''}`} key={k}>
                            {sl.k && <b>{sl.k}</b>}
                            <span>{sl.cap && <i className="ans-k">{sl.cap}</i>}<Inline text={maths(r.t)} /></span>
                            {!r.p && <CopyBtn small get={() => plainAnswer(r.t)} label={`Copy ${sl.k ? `part ${sl.k}` : `box ${k + 1}`} of the answer to question ${it.n}`} />}
                          </div>
                        );
                      })}
                    </div>
                  ) : <Ans text={it.answer} />}
                </div>
              </div>
              {!grid && !rows && it.typ !== 'pick' && <CopyBtn get={() => plainAnswer(it.answer)} label={`Copy the answer to question ${it.n}`} />}
            </div>
            {(why || live) && (
              <button type="button" className="qz-hw" aria-expanded={why ? shown : undefined} aria-controls={why ? `${uid}-why` : undefined}
                onClick={() => { if (why) setHow((h) => (h.includes(it.n) ? h.filter((x) => x !== it.n) : [...h, it.n])); else ask?.(`How did you get the answer to question ${it.n} (${it.q.slice(0, 80)})? Explain it step by step.`); }}>
                <span>How I got this</span><UiIcon name="down" size={14} strokeWidth={3.4} />
              </button>
            )}
            {why && shown && <div className="qz-why tx" id={`${uid}-why`}>{why.replace(/\r/g, '').split(/\n+/).map((l) => l.trim()).filter(Boolean).map((l, k) => <div key={k}><Inline text={l} /></div>)}</div>}
          </div>
        )}
        {live && it.answer && (
          <div className="qz-v tx">
            {has(s.right, it.n) ? <span className="qz-ok"><UiIcon name="check" size={13} strokeWidth={3.6} /> Marked right</span> : <>
              <span>Was it right?</span>
              <button type="button" className="btn small" onClick={() => { save({ ...s, done: has(s.done, it.n) ? s.done : [...s.done, it.n], right: [...s.right, it.n], wrong: s.wrong.filter((x) => x !== it.n) }); go(i + 1); }}>Right</button>
              <button type="button" className="btn small" title="I say sorry and work it out again, for free" onClick={() => { save({ ...s, done: s.done.filter((x) => x !== it.n), wrong: [...s.wrong, it.n], tries: { ...s.tries, [String(it.n)]: (s.tries[String(it.n)] || 0) + 1 } }); redo?.(`The student says question ${it.n} ("${it.q.slice(0, 80)}") was marked wrong. Work that one out again, look for the mistake, and show how you get the answer.`); }}>Wrong</button>
            </>}
          </div>
        )}
        {live && isOk(it) && triesOf(it) > 1 && (
          <div className={`qz-learn try${Math.min(triesOf(it), 3)}`}>
            <span className="tx">{triesOf(it) === 2 ? 'Right on the second try' : `Right after ${triesOf(it)} tries`}</span>
            <button type="button" className="btn small gold" title="I explain the idea, show a worked example, then give you a short quiz and flash cards"
              onClick={() => ask?.(`Teach me the idea behind question ${it.n}, which took me ${triesOf(it) >= 3 ? `${triesOf(it)} tries` : 'two tries'}.\n\nThe question: ${it.q}\nThe answer that was right: ${plainAnswer(it.answer).replace(/\s+/g, ' ').slice(0, 200)}\n\nPlease do these in order, kindly and clearly: 1) say in a line or two what the question tests; 2) name the usual slip and what probably went wrong; 3) show a worked example of a similar question, step by step; 4) end with a quiz block of three short practice questions in the same style, then a flashcards block of two cards for the rule or fact to remember.`)}>Learn this</button>
          </div>
        )}
      </article>
    </section>
  );
}
