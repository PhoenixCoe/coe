// Maths pasted as function calls (Power[...], Sum[...]) is turned into LaTeX, and worked out when asked.
// Run: node --experimental-strip-types tests/wltex.test.mjs
import { wlToTex, wlSplit, wlEval, wlDecode, hasWl, wlTitle, wlPlain, wlPlainOf } from '../src/lib/coe/wltex.ts';
let bad = 0;
const eq = (a, b, m) => { const ok = JSON.stringify(a) === JSON.stringify(b); console.log((ok ? 'ok   ' : 'FAIL ') + m + (ok ? '' : '\n  got  ' + JSON.stringify(a) + '\n  want ' + JSON.stringify(b))); if (!ok) bad++; };
const near = (a, b, m) => { const ok = typeof a === 'number' && Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b)); console.log((ok ? 'ok   ' : 'FAIL ') + m + (ok ? '' : ' got ' + a + ' want ' + b)); if (!ok) bad++; };

const P = 'Power[e,3Sum[Power[\\(40)-1\\(41),n]\\(40)Divide[Power[arcsin\\(40)ln\\(40)2\\(41)\\(41),2n+1],\\(40)2n+1\\(41)!]\\(41),{n,0,∞}]+ln\\(40)2.625\\(41)]';
const parts = wlSplit(P);
eq(parts && parts.length, 1, 'the pasted example is one piece of maths');
eq(parts && parts[0].whole, true, 'and it is the whole message');
eq(parts && parts[0].src, P, 'the copied text is exactly what was pasted');
eq(parts && parts[0].tex, 'e^{\\displaystyle 3 \\sum_{n=0}^{\\infty} (-1)^{n} \\left(\\frac{(\\arcsin(\\ln(2)))^{2 n + 1}}{(2 n + 1)!}\\right) + \\ln(2.625)}', 'it is typeset like the picture');
near(wlEval(wlDecode(P)), 21, 'it works out to 21 (3 ln 2 + ln 2.625, then e to that)');

near(wlEval('Power[2,10]'), 1024, 'Power');
near(wlEval('Divide[1,4]'), 0.25, 'Divide');
near(wlEval('Rational[3,4]'), 0.75, 'Rational');
near(wlEval('Sqrt[16]'), 4, 'Sqrt');
near(wlEval('Plus[1,2,3]'), 6, 'Plus');
near(wlEval('Times[2,3,4]'), 24, 'Times');
near(wlEval('Subtract[10,4]'), 6, 'Subtract');
near(wlEval('Sum[n,{n,1,10}]'), 55, 'a sum over a range');
near(wlEval('Sum[Divide[1,Power[2,n]],{n,1,∞}]'), 1, 'a sum to infinity');
near(wlEval('Product[n,{n,1,5}]'), 120, 'a product');
near(wlEval('Exp[0]'), 1, 'Exp');
near(wlEval('Log[Exp[1]]'), 1, 'Log');
near(wlEval('Sin[Divide[Pi,2]]'), 1, 'Sin of pi over two');
near(wlEval('Power[2,3]+4*5'), 28, 'signs and times after a call');
eq(wlEval('Divide[1,0]'), null, 'no single number gives null');
eq(wlEval('Power[x,2]'), null, 'an unknown letter gives null');

eq(wlToTex('Integrate[Power[x,2],{x,0,1}]'), '\\int_{0}^{1} x^{2}\\,dx', 'a definite integral');
eq(wlToTex('Subtract[a,Plus[b,c]]'), 'a - (b + c)', 'a minus a sum gets brackets');
eq(wlToTex('Sqrt[Divide[1,2]]'), '\\sqrt{\\frac{1}{2}}', 'a root of a fraction');
eq(wlToTex('Times[Plus[a,b],c]'), '(a + b) c', 'a sum times something gets brackets');
eq(wlToTex('Power[Plus[a,b],2]'), '(a + b)^{2}', 'a sum to a power gets brackets');
eq(wlToTex('Power[x'), null, 'broken brackets are not read');
eq(wlToTex('Sum[x]'), null, 'a sum with no range is not read');
eq(wlToTex('Foo[1,2]'), null, 'an unknown call is not read');

const mixed = wlSplit('what is Power[x,2] + 3 for x = 2');
eq(mixed, [{ text: 'what is ' }, { tex: 'x^{2} + 3', src: 'Power[x,2] + 3', whole: false }, { text: ' for x = 2' }], 'maths inside a sentence');
eq(wlSplit('Is Power[2,3].'), [{ text: 'Is ' }, { tex: '2^{3}', src: 'Power[2,3]', whole: false }, { text: '.' }], 'a full stop after it is left alone');
const two = wlSplit('Divide[1,2] and Divide[3,4]');
eq(two && two.filter((p) => 'tex' in p).length, 2, 'two pieces in one message');
eq(wlSplit('see \\(40)x\\(41) and Divide[1,2]')[0], { text: 'see \\(40)x\\(41) and ' }, 'text around the maths keeps its escapes as written');
eq(wlSplit('3Sum[n,{n,1,4}]')[0].src, '3Sum[n,{n,1,4}]', 'a number written against the call belongs to it');
eq(wlSplit('Hello there'), null, 'plain words are not maths');
eq(wlSplit('Power rangers and Sum of money'), null, 'words that are only named like a call are not maths');
eq(wlSplit('Power[x'), null, 'a half-written call stays text');
eq(hasWl('Divide[1,2]'), true, 'hasWl sees a call');
eq(hasWl('divide[1,2] and x[3]'), false, 'hasWl ignores lower case and array indexing');
eq(wlDecode('a\\(40)b\\(41)'), 'a(b)', 'wlDecode reads the brackets');
eq(wlDecode('\\(0)'), '\\(0)', 'and leaves a nonsense number alone');
eq(wlTitle(P), 'Maths question', 'a chat that is only this maths is called Maths question');
eq(wlTitle('what is Power[x,2] + 3 when x = 2?'), 'what is x^2 + 3 when x = 2?', 'maths in a sentence is put in plain words for the title');
eq(wlTitle('hello there'), null, 'no maths gives no special title');
eq(wlPlainOf('\\frac{(\\arcsin(\\ln(2)))^{2 n + 1}}{(2 n + 1)!}'), '((arcsin(ln(2)))^(2 n + 1))/((2 n + 1)!)', 'a fraction in plain words');
eq(wlPlainOf('\\sum_{n=0}^{\\infty} x'), 'Σ(n=0 to ∞) x', 'a sum in plain words');
eq(wlPlain('is Divide[1,2] half?'), 'is (1)/(2) half?', 'wlPlain swaps the maths for plain words');
console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0);
