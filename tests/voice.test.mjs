// Run with: npm test   (Node 22+). Checks that Coe's always-on writing rules cannot be switched off by a style or by the person's standing instructions.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PERSONAS } from '../src/lib/coe/personas.ts';

const prompts = fs.readFileSync(new URL('../src/coe/prompts.ts', import.meta.url), 'utf8');
const chat = fs.readFileSync(new URL('../src/coe/Chat.tsx', import.meta.url), 'utf8');

const lit = /export const ALWAYS_COE = (\[[\s\S]*?\]\.join\('\\n'\));/.exec(prompts);
assert.ok(lit, 'ALWAYS_COE is missing from prompts.ts');
const always = new Function('return ' + lit[1])();
for (const must of ['conversational prose', 'Great question', 'really after', 'why a recommendation works', 'strongest counterargument', 'never more than two', 'not sure']) assert.ok(always.includes(must), `the always-on rules lost: ${must}`);
assert.ok(always.split(/\s+/).length < 340, 'the always-on rules grew too long: they are paid for in every chat');
assert.ok(!always.includes('!'), 'no exclamation marks in what Coe is told');

// it is said after the style, the settings and the standing instructions, so it has the last word
const sys = /const system = \[([\s\S]*?)\]\.filter\(Boolean\)/.exec(chat);
assert.ok(sys, 'could not find the system prompt in Chat.tsx');
const at = (s) => sys[1].indexOf(s);
assert.ok(at('ALWAYS_COE') > at('standing instructions') && at('standing instructions') > at('preferencesPrompt(s)') && at('preferencesPrompt(s)') > at('loadPersona()'), 'ALWAYS_COE must come after the style, the settings and the standing instructions');
assert.ok(/const sys2 = \[[^\]]*ALWAYS_COE/.test(chat), 'the check step must carry the same rules');

for (const p of PERSONAS) {
  assert.ok(p.prompt.length <= 1500, `${p.name} is longer than a style may be`);
  if (p.id !== 'coe') assert.ok(/honest|counterargument|ambiguous|unsure|uncertain|sure|ask one short question|ask first|marked|marks/i.test(p.prompt), `${p.name} should say how it stays honest in its own way`);
}
console.log(`ok  always-on rules (${always.split(/\s+/).length} words) come last, and ${PERSONAS.length - 1} styles carry their own version`);
