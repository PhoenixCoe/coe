/**
 * Maths the writer left without dollar signs is still drawn as maths, so a reply is never half in the maths font:
 * a bare \frac{3}{4} or \sqrt{16}, a power like x^2, a spaced "$ x^2 + 3x $", and a line that is only "[ \frac{1}{2} ]".
 * Pure text work with no dependencies (the same code runs in Coe Mini), so it can be tested on its own.
 */
const TEXCMD = 'd?frac|tfrac|sqrt|times|div|cdot|pm|mp|pi|theta|alpha|beta|gamma|delta|Delta|lambda|mu|sigma|omega|phi|sum|int|prod|lim|infty|leq|geq|neq|le|ge|ne|approx|equiv|degree|circ|angle|triangle|rightarrow|Rightarrow|to|ln|log|sin|cos|tan|text|mathrm|mathbf|vec|overline|hat|ldots|cdots|propto|perp|parallel|therefore|because|binom|ce';
const TEXSUP = '(?:[\\^_](?:\\{[^{}]*\\}|\\\\[A-Za-z]+|-?[A-Za-z0-9]+))*';
const TEXATOM = '\\\\(?:' + TEXCMD + ')(?![A-Za-z])(?:\\s*\\{(?:[^{}]|\\{(?:[^{}]|\\{[^{}]*\\})*\\})*\\})*' + TEXSUP + '|(?:\\([^()\\n]{1,40}\\)|\\d*[A-Za-z0-9])\\^(?:\\{[^{}]*\\}|-?[A-Za-z0-9]+)' + TEXSUP;
const TEXOPD = '(?:\\d+(?:[.,]\\d+)?(?![A-Za-z0-9])|\\d*[A-Za-z](?![A-Za-z0-9])|\\([^()\\n]{1,40}\\))' + TEXSUP;
const TEXOP = '[=+\\-*/<>≤≥≠≈×÷±]';
const TEXRUN = new RegExp(TEXATOM, 'g');
const TEXTOK = new RegExp('(?:' + TEXATOM + '|' + TEXOPD + '|' + TEXOP + ')', 'y');
const TEXLEFT = new RegExp('(?:^|\\s)(' + TEXATOM + '|' + TEXOPD + '|' + TEXOP + ')\\s*$');
const TEXOPONLY = new RegExp('^' + TEXOP + '$');

/** Is there bare maths in this text? (Used to load the maths drawing early.) */
export const hasBareTex = (t: string): boolean => /\\(?:d?frac|tfrac|sqrt|times|div|cdot|pm|pi|theta|sum|int|infty|leq|geq|neq|approx|degree|circ|text|ce|binom)(?![A-Za-z])|\d*[A-Za-z0-9)]\^[A-Za-z0-9{(-]|\bsqrt\(/.test(t);

/** Draws each run of bare maths with `draw`. A run grows over the single letters, numbers and signs written beside it ("x = \sqrt{16} = 4"), but never over a word. */
export function bareTex(input: string, draw: (tex: string) => string): string {
  const s = String(input).replace(/\bsqrt\(([^()\n]{1,40})\)/g, '\\sqrt{$1}');
  if (!/\\[A-Za-z]|[A-Za-z0-9)]\^/.test(s)) return s;
  let out = '', last = 0, m: RegExpExecArray | null;
  TEXRUN.lastIndex = 0;
  while ((m = TEXRUN.exec(s))) {
    if (m[0][0] !== '\\' && m[0][0] !== '(' && m.index > 0 && /[A-Za-z0-9]/.test(s[m.index - 1])) { TEXRUN.lastIndex = m.index + 1; continue; }   // a power in the middle of a word is not maths
    let a = m.index, b = a + m[0].length;
    for (let k = 0; k < 8; k++) {   // the bits of the same sum written before it: "x = \sqrt{16}" starts at the x, "so the" does not
      const from = Math.max(last, a - 80); let pre = s.slice(from, a), cut = 0;
      if (from > last) { cut = (/^\S*/.exec(pre) as RegExpExecArray)[0].length; pre = pre.slice(cut); }   // only the last few words are looked at
      const mm = TEXLEFT.exec(pre); if (!mm) break;
      a = from + cut + mm.index + mm[0].indexOf(mm[1]);
    }
    const toks: { end: number; op: boolean }[] = []; let pos = b;
    for (let k = 0; k < 8; k++) {   // and after it
      const ws = /\s*/y; ws.lastIndex = pos; ws.exec(s);
      TEXTOK.lastIndex = ws.lastIndex; const t = TEXTOK.exec(s); if (!t || !t[0]) break;
      pos = ws.lastIndex + t[0].length; toks.push({ end: pos, op: TEXOPONLY.test(t[0]) });
    }
    while (toks.length && toks[toks.length - 1].op) toks.pop();   // never end on a sign
    if (toks.length) b = toks[toks.length - 1].end;
    let run = s.slice(a, b); const lead = /^(?:[=+*/<>≤≥≠≈×÷±]|-(?=\s))\s*/.exec(run);   // and never start on one
    if (lead) { a += lead[0].length; run = s.slice(a, b); }
    out += s.slice(last, a) + draw(run); last = b; TEXRUN.lastIndex = b;
  }
  return out + s.slice(last);
}

/** "$ x^2 + 3x $" with spaces inside is maths when it has maths in it; "$ 5 and $ 6" stays money. */
export const spacedDollars = (t: string, draw: (tex: string) => string): string =>
  t.replace(/(^|[^\\$\w])\$([ \t]*)([^$\n]*?\S)([ \t]*)\$(?![\d$])/g, (m, pre: string, a: string, x: string, b: string) => ((a || b) && /[\\^_{}=+*/<>]| - /.test(x) ? pre + draw(x) : m));

/** A line that is only "[ ... \cmd ... ]" is a display equation (some writers use square brackets). Plain links and lists never have a backslash command inside. */
export const BRACKET_LINE = /(^|\n)[ \t]*\[[ \t]*([^[\]\n]*\\[A-Za-z][^[\]\n]*?)[ \t]*\][ \t]*(?=\n|$)/g;
