import type { CoeError, ErrorKind } from './client';

export type ErrAct = 'retry' | 'settings' | 'plans' | 'signin' | 'appeal';
/** Where someone who has been banned can ask for the decision to be looked at again. */
export const APPEAL_EMAIL = 'contact@pmcstudios.uk';
/** red: something broke. orange: I could not get through, so wait or check the connection. grey: a notice (tokens, plan, sign in). */
export type ErrLevel = 'red' | 'orange' | 'grey';
export interface Shown { title: string; text: string; acts: ErrAct[]; level: ErrLevel }

/** What a person sees when something goes wrong: a short title, one plain sentence, and a button that fixes it. */
export function explain(kind: ErrorKind | undefined, message: string, owner = false, own = false): Shown {
  const m = message.trim();
  if (!owner && (kind === 'setup' || kind === 'refused' || kind === 'network')) {
    return kind === 'network'
      ? (typeof navigator !== 'undefined' && navigator.onLine === false
        ? { title: 'You’re offline 📡', text: 'This device isn’t connected to the internet. Once you’re back online, please try again.', acts: ['retry'], level: 'orange' }
        : { title: 'I might be blocked on this network', text: 'Your internet is working, but I can’t be reached from here. Some school, work and phone networks block certain sites, so mobile data or another network may help.', acts: ['retry'], level: 'grey' })
      : { title: 'I’m not available yet', text: 'I’m not switched on yet. Please try again later.', acts: ['retry'], level: 'orange' };
  }
  switch (kind) {
    case 'paused': { const [t, ...r] = m.split('\n'); return { title: r.length ? t : 'I’m paused for now ⏸️', text: (r.length ? r.join(' ') : m) || 'I can’t answer just yet. Please try again a little later.', acts: [], level: 'orange' }; }
    case 'banned': return { title: 'Your account has been banned', text: `I’m sorry, but I can’t answer or create anything for this account any more. If you think this is a mistake, you can appeal by contacting ${APPEAL_EMAIL} and you will get an answer.`, acts: ['appeal'], level: 'red' };
    case 'network': return own ? { title: 'I can’t reach your AI', text: 'Please check your internet and the API address. Some companies block keys on web pages.', acts: ['retry', 'settings'], level: 'orange' } : { title: 'I can’t connect right now', text: 'Please check your internet. If it keeps happening, check the server address in Settings.', acts: ['retry', 'settings'], level: 'orange' };
    case 'server': return { title: 'Sorry, I hit a problem', text: m || 'Something went wrong on my side. Please try again in a moment.', acts: ['retry'], level: 'red' };
    case 'limit': return { title: 'That’s a lot at once ⏳', text: 'Give me a few seconds to catch up, then please try again.', acts: ['retry'], level: 'orange' };
    case 'credits': return { title: 'You’re out of tokens for today 🪙', text: m || 'Today’s tokens are all used up. They come back at midnight (UTC), and I’ll be ready for you then.', acts: ['plans'], level: 'grey' };
    case 'plan': return { title: 'That one is part of Pro ✨', text: m || 'My Deep mode is part of Pro. You can look at the plans whenever you like.', acts: ['plans'], level: 'grey' };
    case 'signin': return { title: 'Please sign in to continue', text: m || 'Please sign in, then try again.', acts: ['signin'], level: 'grey' };
    case 'refused': return { title: 'The server didn’t let me in', text: m || 'The access code in Settings may be wrong. Please check it and try again.', acts: ['settings', 'retry'], level: 'red' };
    case 'setup': return { title: 'Let’s get you set up', text: m || 'Open Settings to set me up.', acts: ['settings'], level: 'orange' };
    case 'bad': return { title: 'I couldn’t use that', text: m || 'The server wasn’t able to use that message. Please try again.', acts: ['retry'], level: 'red' };
    default: return { title: 'Something went wrong', text: m || 'Sorry about that. Please try again in a moment.', acts: ['retry'], level: 'red' };
  }
}
export const kindOfError = (e: unknown): ErrorKind | undefined => (e as CoeError | undefined)?.kind;
