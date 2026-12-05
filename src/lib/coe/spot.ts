/** A spotlight on one button: the same black dim and rings of dots that open round a button when the account menu opens, with a hole left clear round the one thing to press.
 *  `host` is the screen that holds the button (it must be positioned: relative, absolute or fixed). It never blocks a click, and it is left out when animations are off. */
const live = new WeakMap<HTMLElement, { scrim: HTMLElement; target: HTMLElement }>();

export const motionOff = (): boolean => typeof document !== 'undefined' && document.documentElement.dataset.motion === 'off';

export function unspot(host: HTMLElement | null) {
  if (!host) return;
  const o = live.get(host); if (!o) return;
  live.delete(host); o.target.classList.remove('t-focus');
  o.scrim.classList.add('t-out'); window.setTimeout(() => o.scrim.remove(), 240);
}

export function spot(host: HTMLElement | null, target: HTMLElement | null, pad = 4) {
  if (!host) return;
  unspot(host);
  if (!target || motionOff()) return;
  const h = host.getBoundingClientRect(), t = target.getBoundingClientRect(), s = document.createElement('div');
  s.className = 't-scrim'; s.setAttribute('aria-hidden', 'true');
  s.style.setProperty('--tx', `${t.left - h.left + t.width / 2}px`); s.style.setProperty('--ty', `${t.top - h.top + t.height / 2}px`);
  s.style.setProperty('--hx', `${t.left - h.left - pad}px`); s.style.setProperty('--hy', `${t.top - h.top - pad}px`);
  s.style.setProperty('--hw', `${t.width + pad * 2 + 4}px`); s.style.setProperty('--hh', `${t.height + pad * 2 + 4}px`);
  s.innerHTML = '<span class="t-orb"><i></i><i></i><i></i><i></i><i></i></span>';
  host.appendChild(s); target.classList.add('t-focus'); live.set(host, { scrim: s, target });
}
