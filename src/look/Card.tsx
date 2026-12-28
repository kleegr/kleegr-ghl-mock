/**
 * WHAT IT KNOWS ABOUT HIM (show-demo/ONE-MIND.md): small, calm, always at the same place beside the face. It fills in the second he says something, only with his own words, and one line under it says what's being prepared for him right now.
 * No figures, no steps, no list of what was built. What's new comes in with a short light, and the face is glad about it (Face.ts).
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Him } from './mind';
import type { Box } from './room';

export interface Fact { id: string; text: string; /** What goes wrong by him: that one gets a row of its own. */ hurts?: boolean }
const key = (w: string) => w.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
/** The first row, and under it everything else he told, the newest that matters first. */
export function factsOf(h: Him): { title: string; facts: Fact[] } {
  const title = h.company || h.does, l: Fact[] = [...(h.company && h.does ? [{ id: 'does', text: h.does }] : []), ...(h.size ? [{ id: 'size', text: h.size }] : []), ...h.sells.map((x) => ({ id: `s${key(x)}`, text: x })), ...h.uses.map((x) => ({ id: `u${key(x)}`, text: x }))], has = new Set([key(title)]);
  return { title, facts: [...l.filter((x) => x.text.trim() && !has.has(key(x.text)) && has.add(key(x.text))), ...h.troubles.filter((x) => x.trim()).slice(0, 1).map((x) => ({ id: `t${key(x)}`, text: x, hurts: true }))] };
}
export function Card({ at, him, prep, phone }: { at: Box; him: Him; prep: string; phone: boolean }) {
  const { title, facts } = factsOf(him), box = useRef<HTMLDivElement>(null), [out, setOut] = useState(0), all = facts.map((x) => x.id).join(), empty = !title && !facts.length, chips = facts.filter((x) => !x.hurts), hurt = facts.find((x) => x.hurts);
  /* never a cut word: what doesn't fit any more stays away, the oldest of the small ones first */
  useLayoutEffect(() => { setOut(0); }, [all, title, prep, at.w, at.h]);
  useLayoutEffect(() => { const e = box.current; if (e && e.scrollHeight > e.clientHeight + 2 && out < chips.length) setOut(out + 1); });
  /* something new came: one light goes over it */ const was = useRef(''), [lit, light] = useState(0), sum = title + all; useEffect(() => { if (sum && sum.length > was.current.length) light((n) => n + 1); was.current = sum; }, [sum]);
  return <section className="lk-card" data-empty={empty || undefined} data-phone={phone || undefined} aria-label="What I know about you" style={{ left: at.x, top: at.y, width: at.w, height: at.h }}>{lit > 0 && <i key={lit} className="lk-lit" aria-hidden />}
    <div className="lk-facts" ref={box}><h2>{him.name ? `What I know about you, ${him.name}` : 'What I know about you'}</h2>
      {empty ? <p className="lk-none">Tell me what you do, and it stands here.</p> : <>
        {title && <b key={title} className="lk-title" data-long={title.length > 20 || undefined}>{title}</b>}
        {chips.length > 0 && <span className="lk-chips">{chips.slice(0, chips.length - out).map((x) => <span key={x.id}>{x.text}</span>)}</span>}
        {hurt && <p key={hurt.id} className="lk-hurt">{hurt.text}</p>}</>}</div>
    {prep && <p key={prep} className="lk-prep"><i aria-hidden />{prep}</p>}</section>;
}
