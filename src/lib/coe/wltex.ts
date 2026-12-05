/**
 * Maths pasted in function-call style, the way some calculators and Wolfram-type tools copy it out:
 *   Power[e,3Sum[Power[\(40)-1\(41),n]\(40)Divide[Power[arcsin\(40)ln\(40)2\(41)\(41),2n+1],\(40)2n+1\(41)!]\(41),{n,0,∞}]+ln\(40)2.625\(41)]
 * where \(40) and \(41) stand for ( and ). It is turned into LaTeX so a pasted message is drawn in the maths font.
 * Pure text work with no dependencies (the same code runs in Coe Mini), so it can be tested on its own.
 * Anything it cannot read is left exactly as it was written.
 */
type Kind = 'atom' | 'grp' | 'neg' | 'plus' | 'mul' | 'frac' | 'sqrt' | 'abs' | 'pow' | 'fn' | 'fact' | 'big' | 'list' | 'rel';
type Env = Record<string, number>;
interface Node { k: Kind; s: string; inner?: Node; items?: Node[]; f?: (e: Env) => number }   // f works the number out, when there is one

const HEADS = 'Power|Divide|Times|Plus|Subtract|Minus|Sqrt|Rational|Sum|Product|Integrate|Exp|Abs|Log|Factorial|Sin|Cos|Tan|Cot|Sec|Csc|ArcSin|ArcCos|ArcTan|Sinh|Cosh|Tanh';
const HEAD_AT = new RegExp('(?:^|[^A-Za-z])(' + HEADS + ')\\[', 'g');
const HEAD_ANY = new RegExp('(?:^|[^A-Za-z])(?:' + HEADS + ')\\[');
const FNS: Record<string, string> = { sin: '\\sin', cos: '\\cos', tan: '\\tan', cot: '\\cot', sec: '\\sec', csc: '\\csc', sinh: '\\sinh', cosh: '\\cosh', tanh: '\\tanh', arcsin: '\\arcsin', arccos: '\\arccos', arctan: '\\arctan', asin: '\\arcsin', acos: '\\arccos', atan: '\\arctan', ln: '\\ln', log: '\\log' };
const GREEK: Record<string, string> = { pi: '\\pi', theta: '\\theta', alpha: '\\alpha', beta: '\\beta', gamma: '\\gamma', delta: '\\delta', lambda: '\\lambda', mu: '\\mu', sigma: '\\sigma', omega: '\\omega', phi: '\\phi' };

/** Is there function-call maths in this text? (Cheap check, used before the real work.) */
export const hasWl = (t: string): boolean => HEAD_ANY.test(t);

const tall = (s: string) => /\\(?:frac|sum|prod|int|sqrt)|[\^_]/.test(s);
const paren = (s: string) => (tall(s) ? '\\left(' + s + '\\right)' : '(' + s + ')');
const atom = (s: string): Node => ({ k: 'atom', s, f: s === '\\pi' ? () => Math.PI : s === '\\infty' ? () => Infinity : /^[\d.]/.test(s) ? () => +s : (e) => (s in e ? e[s] : s === 'e' ? Math.E : NaN) });
const val = (n: Node, e: Env): number => { if (!n.f) throw new Error('unreadable'); return n.f(e); };
const unwrap = (n: Node): string => (n.k === 'grp' && n.inner ? n.inner.s : n.s);
const digitStart = (s: string) => /^\d/.test(s);

const mkNeg = (a: Node): Node => ({ k: 'neg', s: '-' + (a.k === 'plus' || a.k === 'neg' ? paren(a.s) : a.s), inner: a, f: (e) => -val(a, e) });
const mkPlus = (terms: Node[]): Node => {
  if (terms.length === 1) return terms[0];
  let s = terms[0].s;
  for (let i = 1; i < terms.length; i++) { const t = terms[i]; s += t.k === 'neg' && t.inner ? ' - ' + (t.inner.k === 'plus' ? paren(t.inner.s) : t.inner.s) : ' + ' + t.s; }
  return { k: 'plus', s, f: (e) => terms.reduce((t, x) => t + val(x, e), 0) };
};
const mkMul = (a: Node, b: Node, sep = ''): Node => {
  if (a.k === 'neg' && a.inner) return mkNeg(mkMul(a.inner, b, sep));   // -2 x, not (-2) x
  const l = a.k === 'plus' || a.k === 'big' || a.k === 'rel' ? paren(a.s) : a.s, r = b.k === 'plus' || b.k === 'neg' || b.k === 'rel' ? paren(b.s) : b.s;
  return { k: 'mul', s: l + ' ' + (sep ? sep + ' ' : digitStart(r) ? '\\cdot ' : '') + r, f: (e) => val(a, e) * val(b, e) };
};
const mkDiv = (a: Node, b: Node): Node => ({ k: 'frac', s: '\\frac{' + unwrap(a) + '}{' + unwrap(b) + '}', f: (e) => val(a, e) / val(b, e) });
const mkPow = (a: Node, b: Node): Node => {
  const ok = a.k === 'atom' || a.k === 'grp' || a.k === 'sqrt' || a.k === 'abs' || a.k === 'list';
  const ex = unwrap(b);   // an exponent with a big sign in it stays full size (like e to a whole sum), not shrunk to a superscript
  return { k: 'pow', s: (ok ? a.s : paren(a.s)) + '^{' + (/\\(?:sum|prod|int)/.test(ex) ? '\\displaystyle ' : '') + ex + '}', f: (e) => Math.pow(val(a, e), val(b, e)) };
};
const factorial = (x: number): number => { if (x < 0 || x !== Math.floor(x) || x > 170) return NaN; let r = 1; for (let i = 2; i <= x; i++) r *= i; return r; };
const mkSqrt = (a: Node): Node => ({ k: 'sqrt', s: '\\sqrt{' + unwrap(a) + '}', f: (e) => Math.sqrt(val(a, e)) });
const mkAbs = (a: Node): Node => ({ k: 'abs', s: '\\left|' + unwrap(a) + '\\right|', f: (e) => Math.abs(val(a, e)) });
/** A sum or product over {i, lo, hi}. Up to infinity it adds terms until they stop mattering (a series that does not settle gives NaN). */
const mkBig = (sum: boolean, body: Node, v: string, lo: Node, hi: Node, s: string): Node => ({ k: 'big', s, f: (e) => {
  const a = Math.round(val(lo, e)), b = val(hi, e); let acc = sum ? 0 : 1, calm = 0;
  if (!Number.isFinite(a)) return NaN;
  for (let i = a, n = 0; i <= b && n < 5000; i++, n++) {
    const t = val(body, { ...e, [v]: i }); acc = sum ? acc + t : acc * t;
    if (b === Infinity) { if (Math.abs(sum ? t : t - 1) < 1e-17 * Math.max(1, Math.abs(acc))) { if (++calm >= 4) return acc; } else calm = 0; if (n === 4999) return NaN; }
  }
  return acc;
} });
const mkFact = (a: Node): Node => ({ k: 'fact', s: (a.k === 'atom' || a.k === 'grp' || a.k === 'fn' ? a.s : paren(a.s)) + '!', f: (e) => factorial(val(a, e)) });
const JS: Record<string, (x: number) => number> = { '\\sin': Math.sin, '\\cos': Math.cos, '\\tan': Math.tan, '\\cot': (x) => 1 / Math.tan(x), '\\sec': (x) => 1 / Math.cos(x), '\\csc': (x) => 1 / Math.sin(x), '\\sinh': Math.sinh, '\\cosh': Math.cosh, '\\tanh': Math.tanh, '\\arcsin': Math.asin, '\\arccos': Math.acos, '\\arctan': Math.atan, '\\ln': Math.log, '\\log': Math.log10 };
const mkFn = (name: string, args: Node[]): Node => ({ k: 'fn', s: name + paren(args.map((x) => x.s).join(', ')), f: JS[name] && args.length === 1 ? (e) => JS[name](val(args[0], e)) : undefined });

class Reader {
  i: number; depth = 0; s: string;
  constructor(s: string, start: number) { this.s = s; this.i = start; }
  private peek(): string { return this.s[this.i] ?? ''; }
  private ws(): void { while (/\s/.test(this.peek())) this.i++; }
  private fail(): never { throw new Error('unreadable'); }
  /** Can a factor start here? */
  private startsFactor(): boolean { const c = this.peek(); return /[0-9A-Za-z(∞π]/.test(c) || (c === '.' && /\d/.test(this.s[this.i + 1] ?? '')); }

  /** Spaces count next to a sign everywhere, and between factors only inside brackets: "Plus[2 x, 1]". */
  expr(): Node {
    const left = this.sum(), at = this.i; this.ws();
    if (this.peek() === '=') {
      this.i++; if (this.peek() === '=') this.i++;
      try { this.ws(); const right = this.sum(); return { k: 'rel', s: left.s + ' = ' + right.s }; } catch { /* the sign was not part of the maths */ }
    }
    this.i = at; return left;
  }
  private sum(): Node {
    const terms: Node[] = [this.term()];
    for (;;) {
      const at = this.i; this.ws(); const c = this.peek();
      if (c === '+' || c === '-' || c === '−') {
        this.i++;
        try { this.ws(); const t = this.term(); terms.push(c === '+' ? t : mkNeg(t)); continue; } catch { /* a sign with nothing after it */ }
      }
      this.i = at; break;
    }
    return mkPlus(terms);
  }
  private term(): Node {
    let left = this.unary();
    for (;;) {
      const at = this.i; this.ws(); const c = this.peek();
      if (c === '*' || c === '×' || c === '·' || c === '÷' || c === '/') {
        this.i++;
        try { this.ws(); const right = this.unary(); left = c === '÷' || c === '/' ? mkDiv(left, right) : mkMul(left, right, c === '×' ? '\\times' : '\\cdot'); continue; } catch { this.i = at; break; }
      }
      this.i = at; if (this.depth > 0) this.ws();
      if (this.startsFactor()) { try { left = mkMul(left, this.pow()); continue; } catch { /* not a factor after all */ } }
      this.i = at; break;
    }
    return left;
  }
  private unary(): Node {
    const c = this.peek();
    if (c === '-' || c === '−') { this.i++; return mkNeg(this.unary()); }
    if (c === '+') { this.i++; return this.unary(); }
    return this.pow();
  }
  private pow(): Node {
    const base = this.post(), at = this.i; if (this.depth > 0) this.ws();
    if (this.peek() === '^') { this.i++; if (this.depth > 0) this.ws(); return mkPow(base, this.unary()); }
    this.i = at; return base;
  }
  private post(): Node {
    let a = this.atom();
    while (this.peek() === '!' && this.s[this.i + 1] !== '=') { this.i++; a = mkFact(a); }
    return a;
  }
  private args(close: string): Node[] {
    this.i++; this.depth++; this.ws();
    const out: Node[] = [];
    if (this.peek() === close) { this.i++; this.depth--; return out; }
    for (;;) {
      out.push(this.expr()); this.ws();
      const c = this.peek();
      if (c === ',') { this.i++; this.ws(); continue; }
      if (c === close) { this.i++; break; }
      this.fail();
    }
    this.depth--; return out;
  }
  private atom(): Node {
    const c = this.peek();
    if (/\d/.test(c) || c === '.') {
      const m = /^(?:\d+(?:\.\d+)?|\.\d+)/.exec(this.s.slice(this.i)); if (!m) return this.fail();
      this.i += m[0].length; return atom(m[0]);
    }
    if (c === '∞') { this.i++; return atom('\\infty'); }
    if (c === 'π') { this.i++; return atom('\\pi'); }
    if (c === '(') { const a = this.args(')'); if (a.length !== 1) this.fail(); return { k: 'grp', s: paren(a[0].s), inner: a[0], f: (e) => val(a[0], e) }; }
    if (c === '{') { const a = this.args('}'); return { k: 'list', s: '\\{' + a.map((x) => x.s).join(', ') + '\\}', items: a }; }
    if (/[A-Za-z]/.test(c)) {
      const w = (/^[A-Za-z]+/.exec(this.s.slice(this.i)) as RegExpExecArray)[0], next = this.s[this.i + w.length] ?? '', isHead = new RegExp('^(?:' + HEADS + ')$').test(w);
      if (next === '[' && isHead) { this.i += w.length; return this.call(w, this.args(']')); }
      if (isHead) return this.fail();   // a word like "Sum" with no brackets is not maths
      if (next === '(' && w.length > 1 && !GREEK[w]) { this.i += w.length; return this.lower(w.toLowerCase(), w, this.args(')')); }
      this.i += w.length;
      if (w === 'Pi') return atom('\\pi');
      if (w === 'E') return atom('e');
      if (w === 'Infinity') return atom('\\infty');
      if (GREEK[w]) return atom(GREEK[w]);
      if (w.length === 1) return atom(w);
      if (FNS[w]) return this.fail();   // "sin" with nothing to apply it to
      let n: Node = atom(w[0]); for (const ch of w.slice(1)) n = mkMul(n, atom(ch)); return n;   // xy is x times y
    }
    return this.fail();
  }
  private lower(lw: string, w: string, a: Node[]): Node {
    if (!a.length) this.fail();
    if (lw === 'exp' && a.length === 1) return mkPow(atom('e'), a[0]);
    if (lw === 'sqrt' && a.length === 1) return mkSqrt(a[0]);
    if (lw === 'abs' && a.length === 1) return mkAbs(a[0]);
    return mkFn(FNS[lw] ?? '\\operatorname{' + w + '}', a);
  }
  private range(r: Node | undefined): { v: string; lo: Node; hi: Node } {
    if (!r || r.k !== 'list' || !r.items || r.items.length < 2 || r.items.length > 3) this.fail();
    const it = (r as Node).items as Node[];
    return { v: it[0].s, lo: it.length === 3 ? it[1] : atom('1'), hi: it[it.length - 1] };
  }
  private call(h: string, a: Node[]): Node {
    const need = (n: number) => { if (a.length !== n) this.fail(); };
    switch (h) {
      case 'Power': need(2); return mkPow(a[0], a[1]);
      case 'Divide': case 'Rational': need(2); return mkDiv(a[0], a[1]);
      case 'Times': { if (a.length < 2) this.fail(); let n = a[0]; for (const x of a.slice(1)) n = mkMul(n, x); return n; }
      case 'Plus': if (!a.length) this.fail(); return mkPlus(a);
      case 'Subtract': need(2); return mkPlus([a[0], mkNeg(a[1])]);
      case 'Minus': need(1); return mkNeg(a[0]);
      case 'Sqrt': need(1); return mkSqrt(a[0]);
      case 'Abs': need(1); return mkAbs(a[0]);
      case 'Exp': need(1); return mkPow(atom('e'), a[0]);
      case 'Factorial': need(1); return mkFact(a[0]);
      case 'Log': if (a.length === 1) return mkFn('\\ln', a); need(2); return { k: 'fn', s: '\\log_{' + unwrap(a[0]) + '}' + paren(a[1].s), f: (e) => Math.log(val(a[1], e)) / Math.log(val(a[0], e)) };
      case 'Sum': case 'Product': { need(2); const r = this.range(a[1]), f = a[0].k === 'plus' ? paren(a[0].s) : a[0].s; return mkBig(h === 'Sum', a[0], r.v, r.lo, r.hi, (h === 'Sum' ? '\\sum' : '\\prod') + '_{' + r.v + '=' + r.lo.s + '}^{' + r.hi.s + '} ' + f); }
      case 'Integrate': {
        need(2); const f = a[0].k === 'plus' ? paren(a[0].s) : a[0].s;
        if (a[1].k === 'list') { const it = a[1].items as Node[]; if (it.length !== 3) this.fail(); return { k: 'big', s: '\\int_{' + it[1].s + '}^{' + it[2].s + '} ' + f + '\\,d' + it[0].s }; }
        return { k: 'big', s: '\\int ' + f + '\\,d' + a[1].s };
      }
      default: need(1); return mkFn(FNS[h.toLowerCase()] ?? this.fail(), a);   // Sin, Cos, ArcTan ...
    }
  }
}

/** The LaTeX for one function-call expression, or null when it cannot be read. */
export function wlToTex(expr: string): string | null {
  try { const r = new Reader(expr, 0); const n = r.expr(); return r.i === expr.length ? n.s : null; } catch { return null; }
}

/** The number a function-call expression works out to (an infinite sum is added up term by term), or null when it cannot be read or has no single number. */
export function wlEval(expr: string): number | null {
  try { const r = new Reader(expr, 0), n = r.expr(); if (r.i !== expr.length || !n.f) return null; const v = n.f({}); return Number.isFinite(v) ? v : null; } catch { return null; }
}
/** `\(40)` style escapes read as the characters they stand for ( \(40) is ( and \(41) is ) ). */
export const wlDecode = (raw: string): string => raw.replace(/\\\((\d{1,5})\)/g, (m, n: string) => (+n > 0 && +n < 0x110000 ? String.fromCodePoint(+n) : m));

/** LaTeX from above as short plain words, for a chat title or a name: \frac{1}{2} becomes (1)/(2), \sum_{n=0}^{\infty} becomes Σ(n=0 to ∞). */
export function wlPlainOf(tex: string): string {
  let t = tex.replace(/\\displaystyle ?|\\left|\\right/g, '').replace(/\\,/g, ' ').replace(/\\\\([{}])/g, '$1');
  t = t.replace(/\\(sum|prod|int)_\{([^{}]*)\}\^\{([^{}]*)\}/g, (m, k: string, a: string, b: string) => ({ sum: 'Σ', prod: 'Π', int: '∫' }[k] ?? '') + '(' + a + ' to ' + b + ')');
  for (let i = 0; i < 6; i++) t = t.replace(/\^\{([^{}]*)\}/g, (m, x: string) => (x.length === 1 ? '^' + x : '^(' + x + ')')).replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)').replace(/\\sqrt\{([^{}]*)\}/g, '√($1)');   // innermost first
  t = t.replace(/\\sum/g, 'Σ').replace(/\\prod/g, 'Π').replace(/\\int/g, '∫').replace(/\\infty/g, '∞').replace(/\\pi/g, 'π').replace(/\\cdot/g, '·').replace(/\\times/g, '×').replace(/\\([A-Za-z]+)/g, '$1');
  t = t.replace(/[{}]/g, '');
  return t.replace(/\s+/g, ' ').trim();
}
/**
 * What to call a chat that starts with function-call maths: "Maths question" when that is all it is, and otherwise the message with the maths put in plain words.
 * Null when there is no such maths, so the caller uses the message as it is.
 */
export function wlTitle(raw: string): string | null {
  const parts = wlSplit(raw); if (!parts) return null;
  if (parts.every((p) => 'tex' in p || !/\S/.test(p.text))) return 'Maths question';
  return parts.map((p) => ('text' in p ? p.text : wlPlainOf(p.tex))).join('').replace(/\s+/g, ' ').trim();
}
/** The message with any function-call maths put in plain words (for the quick call that names a chat). */
export const wlPlain = (raw: string): string => { const parts = wlSplit(raw); return parts ? parts.map((p) => ('text' in p ? p.text : wlPlainOf(p.tex))).join('') : raw; };

export type WlPart = { text: string } | { tex: string; src: string; whole: boolean };

/**
 * Splits a message into plain text and the maths in it. `\(40)` style escapes are read as the brackets they stand for,
 * but the text parts and the `src` of each piece are the message as it was written, so nothing is changed.
 * Returns null when there is no function-call maths to draw.
 */
export function wlSplit(raw: string): WlPart[] | null {
  if (!/\\\(\d{1,5}\)/.test(raw) && !hasWl(raw)) return null;
  const starts: number[] = []; let s = '';   // the message with the escapes read, and where each of its letters began in the original
  for (let i = 0; i < raw.length;) {
    const m = /^\\\((\d{1,5})\)/.exec(raw.slice(i, i + 9));
    if (m && +m[1] > 0 && +m[1] < 0x110000) { starts.push(i); s += String.fromCodePoint(+m[1]); i += m[0].length; } else { starts.push(i); s += raw[i]; i++; }
  }
  starts.push(raw.length);
  if (!hasWl(s)) return null;
  const parts: WlPart[] = []; let last = 0;
  HEAD_AT.lastIndex = 0; let m: RegExpExecArray | null;
  while ((m = HEAD_AT.exec(s))) {
    let a = m.index + m[0].length - m[1].length - 1;   // where the word begins
    if (a < last) { HEAD_AT.lastIndex = last; continue; }
    const before = /(?:\d+(?:\.\d+)?)$/.exec(s.slice(last, a)); if (before) a -= before[0].length;   // a number written right against it: 3Sum[...]
    let b = -1, tex: string | null = null;
    try { const r = new Reader(s, a); const n = r.expr(); b = r.i; tex = n.s; } catch { tex = null; }
    if (tex === null || b <= a) { HEAD_AT.lastIndex = m.index + m[0].length; continue; }
    if (a > last) parts.push({ text: raw.slice(starts[last], starts[a]) });
    parts.push({ tex, src: raw.slice(starts[a], starts[b]), whole: false });
    last = b; HEAD_AT.lastIndex = b;
  }
  if (!parts.length) return null;
  if (last < s.length) parts.push({ text: raw.slice(starts[last], raw.length) });
  if (parts.length === 1 || parts.every((p, i) => 'tex' in p || !/\S/.test((p as { text: string }).text))) { for (const p of parts) if ('tex' in p) p.whole = true; }
  return parts;
}
