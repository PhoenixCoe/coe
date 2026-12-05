'use client';
import { useEffect, useMemo, useState } from 'react';
import { loadMath, wlHtml } from './markdown';
import { wlSplit } from '@/lib/coe/wltex';

/** What the person wrote: plain text, except maths pasted as function calls (Power[...], Sum[...]) is drawn in the maths font. */
export function UserSays({ text }: { text: string }) {
  const [ready, setReady] = useState(0);
  const has = useMemo(() => !!wlSplit(text), [text]);
  useEffect(() => { if (has) void loadMath().then(() => setReady((n) => n + 1)); }, [has]);
  const html = useMemo(() => (has ? wlHtml(text) : null), [has, text, ready]);   // eslint-disable-line react-hooks/exhaustive-deps
  return html ? <p className="cx-says tx" dangerouslySetInnerHTML={{ __html: html }} /> : <p className="cx-says tx">{text}</p>;
}
