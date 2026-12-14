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

type Item = { n: number; q: string; options: string[]; answer: string; working: string; how: string; unsure: boolean; ok: boolean };
function parse(code: string): { title: string; kind: string; items: Item[] } | null {
  try {
    const j = JSON.parse(code); const raw = Array.isArray(j) ? j : j?.items; if (!Array.isArray(raw)) return null;
    const items: Item[] = raw.slice(0, 60).map((r: Record<string, unknown>, k: number) => ({
      n: Number(r.n) > 0 ? Number(r.n) : k + 1,
      q: String(r.q ?? r.question ?? '').slice(0, 600), options: Array.isArray(r.options) ? (r.options as unknown[]).slice(0, 8).map((o) => String(o).slice(0, 120)) : [],
      answer: String(r.answer ?? '').slice(0, 400), working: String(r.working ?? '').slice(0, 900), how: String(r.how ?? '').slice(0, 900), unsure: /^l/i.test(String(r.sure ?? '')), ok: r.ok === 1 || r.ok === true,
    })).filter((i: Item) => i.q);
    return items.length ? { title: String(j?.title ?? '').slice(0, 90), kind: String(j?.kind ?? '').slice(0, 24), items } : null;
  } catch { return null; }
}
type Saved = { done: number[]; right: number[]; wrong: number[] };
const keyOf = (id: string) => `pmc:coe:qz:${id}`;
const load = (id: string): Saved => { try { const j = JSON.parse(localStorage.getItem(keyOf(id)) || 'null'); if (j && Array.isArray(j.done)) return { done: j.done, right: j.right ?? [], wrong: j.wrong ?? [] }; } catch { /* storage blocked */ } return { done: [], right: [], wrong: [] }; };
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
  const [s, setS] = useState<Saved>({ done: [], right: [], wrong: [] });
  const [at, setAt] = useState(0);
  const [dir, setDir] = useState<'' | 'r' | 'l'>('');
  const [how, setHow] = useState<number[]>([]);
  const [copied, setCopied] = useState<number | null>(null);
  const copyT = useRef(0), uid = useId();
  const nav = useRef<HTMLDivElement>(null);
  useEffect(() => { setS(load(id)); }, [id]);
  const save = (n: Saved) => { setS(n); try { localStorage.setItem(keyOf(id), JSON.stringify(n)); } catch { /* storage blocked */ } };
  if (!closed) return <div className="qz-wait tx" role="status"><span className="dots"><i /><i /><i /></span>Setting out the questions…</div>;
  if (!data) return null;
  const live = !!ask;   // on a shared page it is only for reading
  const total = data.items.length, i = Math.max(0, Math.min(at, total - 1)), it = data.items[i];
  const go = (to: number) => { if (to < 0 || to >= total || to === i) return; setDir(to > i ? 'r' : 'l'); setAt(to); };
  const done = has(s.done, it.n), shown = has(how, it.n), why = it.how || it.working;
  const isOk = (x: Item) => x.ok || has(s.right, x.n);   // done with the right answer: Coe Mini saw the page show it, or you pressed Right
  const stateOf = (k: number) => (has(s.done, data.items[k].n) || data.items[k].ok ? ' done' : data.items[k].answer ? ' ans' : '') + (isOk(data.items[k]) ? ' got' : '');
  return (
    <section className="qz" aria-label="Questions">
      {total > 1 && (
        <div className="qz-nav" ref={nav} onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); } }}>
          <button type="button" className="qz-arw" aria-label="Back" title="Back" disabled={i === 0} onClick={() => go(i - 1)}><UiIcon name="back" size={15} strokeWidth={3.6} /></button>
          <div className="qz-pills" role="group" aria-label="Questions">
            {data.items.map((x, k) => <button key={k} type="button" className={`qz-pill${k === i ? ' on' : ''}${stateOf(k)}`} aria-current={k === i ? 'true' : undefined} aria-label={`Question ${x.n}${isOk(x) ? ', done and right' : x.answer ? ', answered' : ''}`} onClick={() => go(k)}>{isOk(x) ? <UiIcon name="check" size={16} strokeWidth={4} /> : x.n}</button>)}
          </div>
          <button type="button" className="qz-arw" aria-label="Next" title="Next" disabled={i === total - 1} onClick={() => go(i + 1)}><UiIcon name="arrow" size={15} strokeWidth={3.6} /></button>
        </div>
      )}
      <article key={i} className={`qz-c${done ? ' isdone' : ''}${it.answer ? ' answered' : ''}${dir ? ` in-${dir}` : ''}`}>
        <div className="qz-t">
          <span className={`qz-n d${isOk(it) ? ' got' : ''}`} role={isOk(it) ? 'img' : undefined} aria-label={isOk(it) ? `Question ${it.n}, done and right` : undefined}>{isOk(it) ? <UiIcon name="check" size={16} strokeWidth={4} /> : it.n}</span>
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
                <div className="qz-ab"><Ans text={it.answer} /></div>
              </div>
              <button type="button" className={`qz-copy${copied === it.n ? ' ok' : copied === -it.n ? ' bad' : ''}`} aria-label={`Copy the answer to question ${it.n}`} title="Copy the answer"
                onClick={async () => { const ok = await copyText(plainAnswer(it.answer)); setCopied(ok ? it.n : -it.n); window.clearTimeout(copyT.current); copyT.current = window.setTimeout(() => setCopied(null), 1600); }}>
                <UiIcon name={copied === it.n ? 'check' : 'copy'} size={16} strokeWidth={2.8} /><span>{copied === it.n ? 'Copied' : copied === -it.n ? 'Could not copy' : 'Copy'}</span>
              </button>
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
              <button type="button" className="btn small" title="I say sorry and work it out again, for free" onClick={() => { save({ ...s, done: s.done.filter((x) => x !== it.n), wrong: [...s.wrong, it.n] }); redo?.(`The student says question ${it.n} ("${it.q.slice(0, 80)}") was marked wrong. Work that one out again, look for the mistake, and show how you get the answer.`); }}>Wrong</button>
            </>}
          </div>
        )}
      </article>
    </section>
  );
}
