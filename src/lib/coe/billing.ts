import type { PlanKey } from './models';
import { token } from './cloud';
import type { CoeSettings } from './settings';

/** What the server says about the signed-in person: their plan and how many credits are left today. */
export interface Me { owner?: boolean; billing: boolean; canBuy?: boolean; given?: boolean; signedIn: boolean; plan: PlanKey; used: number; limit: number; grace?: number; email?: string; renews?: string; quotas?: Record<string, { used: number; limit: number }>; week?: { day: string; used: number }[]; refunds?: { day: string; used: number }[]; gift?: { unlimited: boolean; amount: number | null; until: string }; topup?: { tokens: number; last: number; at: string | null }; unlimited?: boolean; bonus?: number; fbBonus?: number; fbDone?: boolean; banned?: boolean }

const base = (s: CoeSettings) => s.serverUrl.trim().replace(/\/+$/, '');
async function call<T>(s: CoeSettings, path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  if (s.code.trim()) headers['x-coe-code'] = s.code.trim();
  const t = await token(); if (t) headers.authorization = `Bearer ${t}`;
  const r = await fetch(base(s) + path, { ...init, headers });
  let j: any = null; try { j = await r.json(); } catch { /* none */ }
  if (!r.ok) { const e: Error & { code?: string; status?: number } = new Error(j?.error?.message || 'The server could not do that.'); e.code = j?.error?.code; e.status = r.status; throw e; }
  return j as T;
}
export const getMe = (s: CoeSettings) => (s.serverUrl.trim() ? call<Me>(s, '/me').catch(() => null) : Promise.resolve(null));
export const startCheckout = (s: CoeSettings, period: 'month' | 'year') => call<{ url: string }>(s, '/checkout', { method: 'POST', body: JSON.stringify({ period, back: location.origin }) }).then((r) => r.url);
export const openPortal = (s: CoeSettings) => call<{ url: string }>(s, '/portal', { method: 'POST', body: JSON.stringify({ back: location.origin }) }).then((r) => r.url);
export const deleteAccount = (s: CoeSettings) => call<{ deleted: boolean }>(s, '/account/delete', { method: 'POST', body: '{}' });
/** For the tools: a search, a picture, a PMC App run. */
export const serverPost = <T>(s: CoeSettings, path: string, body: unknown) => call<T>(s, path, { method: 'POST', body: JSON.stringify(body) });

/** Owner tools. The server answers only for an email listed in OWNER_EMAILS. For anyone else it says "Not found". */
export const ownerCmd = <T = Record<string, unknown>>(s: CoeSettings, cmd: 'refill' | 'status' | 'debug' | 'lookup' | 'gift' | 'ungift', extra: Record<string, unknown> = {}) => call<T>(s, '/owner', { method: 'POST', body: JSON.stringify({ cmd, ...extra }) });
