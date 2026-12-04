'use client';
import { useEffect, useState } from 'react';
import { UiIcon } from '@/ui/icons';
import { onStatus, refreshStatus, status } from '@/lib/coe/account';
import { fmtTok } from '@/lib/coe/models';
import { Select } from '@/ui/Controls';
import { ownerCmd } from '@/lib/coe/billing';
import type { CoeSettings } from '@/lib/coe/settings';

export type GiftUser = { email: string; plan: string; given?: boolean; used: number; limit: number; left: number; base: number; bonus: number; unlimited: boolean; gift: { unlimited: boolean; amount: number | null; until: string } | null };
const n = (v: number) => Math.round(v).toLocaleString('en-GB');
export const giftDate = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

/** Owner tools: see how many tokens one person has left today, and give them extra for a while (or no limit). They get a banner saying so. */
export function GiftTools({ settings }: { settings: CoeSettings }) {
  const [email, setEmail] = useState(''), [user, setUser] = useState<GiftUser | null>(null), [busy, setBusy] = useState('');
  const [amount, setAmount] = useState('1000000'), [custom, setCustom] = useState(''), [how, setHow] = useState<'week' | 'date'>('week'), [date, setDate] = useState('');
  const [msg, setMsg] = useState<{ kind: 'ok' | 'bad'; text: string } | null>(null);
  const run = async (what: string, f: () => Promise<void>) => { setBusy(what); setMsg(null); try { await f(); } catch (e) { setMsg({ kind: 'bad', text: (e as Error).message || 'That did not work.' }); } setBusy(''); };
  const ask = async (cmd: 'lookup' | 'gift' | 'ungift', extra: Record<string, unknown> = {}) => { const r = await ownerCmd<{ user: GiftUser }>(settings, cmd, { email: email.trim(), ...extra }); setUser(r.user); if (cmd !== 'lookup') void refreshStatus(settings); return r.user; };   // a gift to yourself shows in your own tokens at once
  const look = () => run('lookup', async () => { await ask('lookup'); });
  const give = () => run('gift', async () => {
    if (how === 'date' && !date) throw new Error('Pick the date the gift ends.');
    let amt: number | 'unlimited' = amount === 'unlimited' ? 'unlimited' : Number(amount);
    if (amount === 'custom') { amt = Number(custom.replace(/[\s,_]/g, '')); if (!Number.isInteger(amt) || amt < 1 || amt > 1_000_000_000) throw new Error('Type a whole number of tokens a day, from 1 to 1,000,000,000.'); }
    const u = await ask('gift', { amount: amt, ...(how === 'date' ? { until: date } : { days: 7 }) });
    setMsg({ kind: 'ok', text: u.gift ? `Given. ${u.email} sees a banner the next time they open Coe or Coe Mini.` : 'Given.' });
  });
  const remove = () => run('ungift', async () => { await ask('ungift'); setMsg({ kind: 'ok', text: 'The gift is removed.' }); });
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  return (
    <div className="gift">
      <form className="gift-find" onSubmit={(e) => { e.preventDefault(); if (email.trim() && !busy) void look(); }}>
        <input className="cx-in" type="email" inputMode="email" autoComplete="off" spellCheck={false} placeholder="Their email" aria-label="Their email" value={email} onChange={(e) => { setEmail(e.target.value); setUser(null); setMsg(null); }} />
        <button type="submit" className="btn small" disabled={!email.trim() || !!busy}>{busy === 'lookup' ? 'Looking' : 'Look up'}</button>
      </form>
      {user && (
        <>
          <dl className="own-info">
            <div><dt className="d">Account</dt><dd className="tx">{user.email}</dd></div>
            <div><dt className="d">Plan</dt><dd className="tx">{user.plan === 'pro' ? 'Pro' : 'Free'}{user.given ? ' (given)' : ''}</dd></div>
            <div><dt className="d">Left today</dt><dd className="tx">{user.unlimited ? 'No limit' : `${n(user.left)} of ${n(user.limit)}`}</dd></div>
            <div><dt className="d">Used today</dt><dd className="tx">{n(user.used)}</dd></div>
            <div><dt className="d">Gift</dt><dd className="tx">{user.gift ? `${user.gift.unlimited ? 'No limit' : `+${n(user.gift.amount ?? 0)} a day`}, until ${giftDate(user.gift.until)}` : 'None'}</dd></div>
          </dl>
          <div className="gift-form">
            <Select label="Give" value={amount} options={[{ value: '50000', label: '+50,000 a day' }, { value: '250000', label: '+250,000 a day' }, { value: '1000000', label: '+1,000,000 a day' }, { value: '5000000', label: '+5,000,000 a day' }, { value: 'unlimited', label: 'No limit' }, { value: 'custom', label: 'Type an amount' }]} onChange={setAmount} block={false} small />
            {amount === 'custom' && <input className="cx-in gift-num" type="text" inputMode="numeric" autoComplete="off" placeholder="Tokens a day" aria-label="Tokens to give each day" value={custom} onChange={(e) => setCustom(e.target.value)} />}
            <Select label="For" value={how} options={[{ value: 'week', label: 'For a week' }, { value: 'date', label: 'Until a date' }]} onChange={(v) => setHow(v as 'week' | 'date')} block={false} small />
            {how === 'date' && <input className="cx-in gift-date" type="date" min={tomorrow} aria-label="The gift ends on" value={date} onChange={(e) => setDate(e.target.value)} />}
            <button type="button" className="btn gold small" disabled={!!busy} onClick={() => void give()}>{busy === 'gift' ? 'Giving' : 'Give'}</button>
            {user.gift && <button type="button" className="btn small" disabled={!!busy} onClick={() => void remove()}>{busy === 'ungift' ? 'Removing' : 'Remove gift'}</button>}
          </div>
        </>
      )}
      {msg && <p className={`own-msg tx${msg.kind === 'bad' ? ' bad' : ''}`} role={msg.kind === 'bad' ? 'alert' : 'status'}>{msg.text}</p>}
    </div>
  );
}

const SEEN = 'pmc:coe:gift-seen';
/** "You have been gifted ... until ... Enjoy!" shows at the top of the chat while a gift lasts. Closing it remembers that gift, so it only comes back for a new one. */
export function GiftBanner() {
  const [, bump] = useState(0), [gone, setGone] = useState(false);
  useEffect(() => onStatus(() => bump((n) => n + 1)), []);
  const g = status().gift;
  if (!g || gone) return null;
  const key = `${g.unlimited ? 'all' : g.amount}|${g.until}`;
  let seen = false; try { seen = localStorage.getItem(SEEN) === key; } catch { /* storage blocked */ }
  if (seen) return null;
  const what = g.unlimited ? 'unlimited tokens' : `${fmtTok(g.amount ?? 0)} extra tokens a day`;
  return (
    <div className="gift-bn" role="status">
      <span className="gift-bn-i" aria-hidden><UiIcon name="sparkle" size={18} /></span>
      <p className="tx">You have been gifted <b>{what}</b> until <b>{giftDate(g.until)}</b>. Enjoy!</p>
      <button type="button" className="gift-bn-x" aria-label="Close" title="Close" onClick={() => { try { localStorage.setItem(SEEN, key); } catch { /* storage blocked */ } setGone(true); }}><UiIcon name="close" size={16} /></button>
    </div>
  );
}
