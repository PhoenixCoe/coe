'use client';
import { useEffect, useState } from 'react';
import { UiIcon } from '@/ui/icons';
import { onStatus, refreshStatus, status } from '@/lib/coe/account';
import { Select } from '@/ui/Controls';
import { ownerCmd } from '@/lib/coe/billing';
import type { CoeSettings } from '@/lib/coe/settings';
import { giftFxOn } from '@/lib/coe/look';
import { GiftCelebration, type GiftKind } from './GiftFx';

export type GiftUser = { email: string; plan: string; given?: boolean; used: number; limit: number; left: number; base: number; bonus: number; grace?: number; topup?: number; unlimited: boolean; gift: { unlimited: boolean; amount: number | null; until: string } | null };
type Kind = 'once' | 'daily' | 'unlimited';
const n = (v: number) => Math.round(v).toLocaleString('en-GB');
export const giftDate = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const isoIn = (days: number) => new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);
const KINDS: { value: Kind; label: string; hint: string }[] = [
  { value: 'once', label: 'One time', hint: 'Given once. They are used after the day’s own tokens, and they stay until they run out.' },
  { value: 'daily', label: 'Extra every day until a date', hint: 'Added to their tokens every day. It ends by itself on the date.' },
  { value: 'unlimited', label: '∞ until a date', hint: 'No limit on tokens, searches, pictures or voice. It ends by itself on the date.' },
];

/** Owner tools: see how many tokens one person has left today, and give them tokens: one time, extra every day until a date, or ∞ until a date. They get a banner saying so. */
export function GiftTools({ settings }: { settings: CoeSettings }) {
  const [email, setEmail] = useState(''), [user, setUser] = useState<GiftUser | null>(null), [busy, setBusy] = useState('');
  const [kind, setKind] = useState<Kind>('once'), [amount, setAmount] = useState('1000000'), [custom, setCustom] = useState(''), [date, setDate] = useState(() => isoIn(7));
  const [msg, setMsg] = useState<{ kind: 'ok' | 'bad'; text: string } | null>(null);
  const run = async (what: string, f: () => Promise<void>) => { setBusy(what); setMsg(null); try { await f(); } catch (e) { setMsg({ kind: 'bad', text: (e as Error).message || 'That did not work.' }); } setBusy(''); };
  const ask = async (cmd: 'lookup' | 'gift' | 'ungift', extra: Record<string, unknown> = {}) => { const r = await ownerCmd<{ user: GiftUser }>(settings, cmd, { email: email.trim(), ...extra }); setUser(r.user); if (cmd !== 'lookup') void refreshStatus(settings); return r.user; };   // a gift to yourself shows in your own tokens at once
  const look = () => run('lookup', async () => { await ask('lookup'); });
  const give = () => run('gift', async () => {
    if (kind !== 'once' && !date) throw new Error('Pick the date the gift ends.');
    let amt = Number(amount);
    if (kind !== 'unlimited' && amount === 'custom') { amt = Number(custom.replace(/[\s,_]/g, '')); if (!Number.isInteger(amt) || amt < 1 || amt > 1_000_000_000) throw new Error('Type a whole number of tokens, from 1 to 1,000,000,000.'); }
    await ask('gift', { kind, ...(kind !== 'unlimited' ? { amount: amt } : {}), ...(kind !== 'once' ? { until: date } : {}) });
    setMsg({ kind: 'ok', text: `Given. ${email.trim()} sees a banner the next time they open Coe or Coe Mini.` });
  });
  const remove = () => run('ungift', async () => { await ask('ungift'); setMsg({ kind: 'ok', text: 'The gifts are removed.' }); });
  const tomorrow = isoIn(1), hint = KINDS.find((k) => k.value === kind)?.hint;
  const hasGift = !!user && (!!user.gift || (user.topup ?? 0) > 0);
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
            <div><dt className="d">Left today</dt><dd className="tx">{user.unlimited ? '∞' : `${n(user.left)} of ${n(user.limit)}`}</dd></div>
            <div><dt className="d">Used today</dt><dd className="tx">{n(user.used)}</dd></div>
            <div><dt className="d">Daily gift</dt><dd className="tx">{user.gift ? `${user.gift.unlimited ? '∞' : `+${n(user.gift.amount ?? 0)} every day`}, until ${giftDate(user.gift.until)}` : 'None'}</dd></div>
            {(user.topup ?? 0) > 0 && <div><dt className="d">One-time tokens</dt><dd className="tx">{n(user.topup ?? 0)} left</dd></div>}
          </dl>
          <div className="gift-form">
            <Select label="Gift" value={kind} options={KINDS.map((k) => ({ value: k.value, label: k.label }))} onChange={(v) => setKind(v as Kind)} block={false} small />
            {kind !== 'unlimited' && <Select label="Amount" value={amount} options={[{ value: '50000', label: '50,000 tokens' }, { value: '250000', label: '250,000 tokens' }, { value: '1000000', label: '1,000,000 tokens' }, { value: '5000000', label: '5,000,000 tokens' }, { value: '20000000', label: '20,000,000 tokens' }, { value: 'custom', label: 'Type an amount' }]} onChange={setAmount} block={false} small />}
            {kind !== 'unlimited' && amount === 'custom' && <input className="cx-in gift-num" type="text" inputMode="numeric" autoComplete="off" placeholder="Tokens" aria-label="Tokens to give" value={custom} onChange={(e) => setCustom(e.target.value)} />}
            {kind !== 'once' && <label className="gift-until"><span className="d">Ends on</span><input className="cx-in gift-date" type="date" min={tomorrow} aria-label="The gift ends on" value={date} onChange={(e) => setDate(e.target.value)} /></label>}
            <button type="button" className="btn gold small" disabled={!!busy} onClick={() => void give()}>{busy === 'gift' ? 'Giving' : 'Give'}</button>
            {hasGift && <button type="button" className="btn small" disabled={!!busy} onClick={() => void remove()}>{busy === 'ungift' ? 'Removing' : 'Remove gifts'}</button>}
          </div>
          <p className="gift-hint tx">{hint}</p>
        </>
      )}
      {msg && <p className={`own-msg tx${msg.kind === 'bad' ? ' bad' : ''}`} role={msg.kind === 'bad' ? 'alert' : 'status'}>{msg.text}</p>}
    </div>
  );
}

const SEEN = 'pmc:coe:gift-seen', FXSEEN = 'pmc:coe:gift-fx-seen';
/** "Until Sat 12 Dec 2026 · 7 days", as shown on the celebration card. */
const untilChip = (until: string) => { const d = Math.max(1, Math.ceil((Date.parse(until) - Date.now()) / 86400000)); return `Until ${giftDate(until)} · ${d} ${d === 1 ? 'day' : 'days'}`; };
/** What the banner says for one gift, as lines of [bold, rest]. The same words are used in Coe Mini. */
export function giftLine(g: { unlimited: boolean; amount: number | null; until: string }): [string, string] {
  return g.unlimited ? ['∞ tokens, searches, pictures and voice', ` until ${giftDate(g.until)}. Enjoy!`] : [`${n(g.amount ?? 0)} extra tokens every day`, ` until ${giftDate(g.until)}. Enjoy!`];
}
/**
 * "You’ve got a gift!" shows at the top of the chat while a gift lasts. It is big and gold so it is not missed. Closing it remembers that gift, so it only comes back for a new one.
 * A big gift (a daily boost or ∞) waits in the banner as a little gift box with an Open your gift button, and the reveal plays when it is pressed, so opening Coe never takes over the screen.
 * A one-time gift is just the banner. With Gift animation off there is no box to open either.
 */
export function GiftBanner() {
  const [, bump] = useState(0), [gone, setGone] = useState(''), [fxGone, setFxGone] = useState(''), [playing, setPlaying] = useState('');
  useEffect(() => onStatus(() => bump((x) => x + 1)), []);
  useEffect(() => { const f = () => bump((x) => x + 1); window.addEventListener('pmc:coe-look', f); return () => window.removeEventListener('pmc:coe-look', f); }, []);   // Gift animation or Motion changed: the box may need to go
  const st = status();
  let seen = ''; try { seen = localStorage.getItem(SEEN) || ''; } catch { /* storage blocked */ }
  const seenKeys = seen.split(',');
  const items: { key: string; bold: string; rest: string; fx: { kind: GiftKind; amount: number; chip: string } }[] = [];
  if (st.gift) { const [bold, rest] = giftLine(st.gift); items.push({ key: `${st.gift.unlimited ? 'all' : st.gift.amount}|${st.gift.until}`, bold, rest, fx: { kind: st.gift.unlimited ? 'inf' : 'daily', amount: st.gift.amount ?? 0, chip: untilChip(st.gift.until) } }); }
  if (st.topup && st.topup.tokens > 0) items.push({ key: `once|${st.topup.at || st.topup.last}`, bold: `${n(st.topup.last || st.topup.tokens)} tokens`, rest: ', one time. They stay in your account until you use them. Enjoy!', fx: { kind: 'once', amount: st.topup.last || st.topup.tokens, chip: 'Stays until used' } });
  const it = items.find((x) => !seenKeys.includes(x.key) && gone !== x.key);
  if (!it) return null;
  let fxSeen = ''; try { fxSeen = localStorage.getItem(FXSEEN) || ''; } catch { /* storage blocked */ }
  const waiting = it.fx.kind !== 'once' && giftFxOn() && document.documentElement.dataset.motion !== 'off' && fxGone !== it.key && !fxSeen.split(',').includes(it.key);   // the gift box is still shut
  const endFx = () => { try { localStorage.setItem(FXSEEN, [...fxSeen.split(',').filter(Boolean), it.key].slice(-6).join(',')); } catch { /* storage blocked */ } setFxGone(it.key); setPlaying(''); };
  return (
    <>
    {playing === it.key && <GiftCelebration key={`fx-${it.key}`} kind={it.fx.kind} amount={it.fx.amount} chip={it.fx.chip} onClose={endFx} />}
    <div className={`gift-bn${waiting ? ' wait' : ''}`} role="status" key={it.key}>
      <span className="gift-bn-i" aria-hidden><UiIcon name="sparkle" size={28} /></span>
      <div className="gift-bn-t">
        <b className="d gift-bn-h">You’ve been given a gift</b>
        {waiting ? <p className="tx">Open it to see what is inside.</p> : <p className="tx"><b>{it.bold}</b>{it.rest}</p>}
      </div>
      {waiting && <button type="button" className="btn small gift-bn-open" onClick={() => setPlaying(it.key)}>Open your gift</button>}
      <button type="button" className="gift-bn-x" aria-label="Close" title="Close" onClick={() => { try { localStorage.setItem(SEEN, [...seenKeys.filter(Boolean), it.key].slice(-6).join(',')); } catch { /* storage blocked */ } setGone(it.key); }}><UiIcon name="close" size={18} /></button>
    </div>
    </>
  );
}
