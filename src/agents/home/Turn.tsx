/**
 * FROM KLEEGR TO HIS OWN (Chaim, Dec 27, 3:24 PM: "We can just give him an overall demo ... and then once we have it ready we can go into his personalized demo"). One clear moment between the two: his color comes out of the place where his mark
 * will stand, goes over the whole page, his mark and his name stand there for a second, and the color goes back into the mark. Under it the page became his: his menu, his first page. The glass around it and the face stay. Only once for every visitor.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useAccount } from '@/components/shell/useMenu';
import { useStore } from '@/store/useStore';
import { useVisitor } from '../index';
import { MIND } from '@/mind/on';
import { calm, small, useSmall } from '../small';
import { hueOf } from './hues';
import { TURN } from './moment';
import { own } from './read';

/** What his own menu still needs, so that it's never only one or two lines when he's let loose in it. */
function fills(): string[] { const s = useStore.getState(), has = useSmall.getState().lines ?? [], bare = (p: string) => p.split(/[?#]/)[0], l = ['/', '/conversations', '/calendars', ...own(s).slice(0, 2).map((x) => `/lists/${x.id}`), '/payments?tab=invoices']; return has.length > 3 ? [] /* he wanted only few, or saw enough */ : l.filter((p) => !has.some((h) => bare(h) === bare(p))); }
/** The menu of a business of its own, while nobody is there (acts/plays). */ export const menuOf = (): string[] => { const s = useStore.getState(); return ['/', '/conversations', '/calendars', ...own(s).slice(0, 2).map((x) => `/lists/${x.id}`), '/payments?tab=invoices']; };
export function Turn() {
  const his = useSmall((s) => s.own), lines = useSmall((s) => !!s.lines), step = useVisitor((s) => s.step), was = useRef(his), box = useRef<HTMLDivElement>(null), [on, setOn] = useState(0), { name, short } = useAccount(), hex = useStore((s) => s.account.color), c = hueOf(hex)?.['--brand'] ?? '21 94 239';
  /* it stands there already without the big scene of it: he pressed "mine", or everything was told */ useEffect(() => { if (!lines || step !== 'his') return; small.mine(); /* and his menu is whole: what he saw first, then what everybody needs and his own two pages. One after the other, not all in one blow */ const more = fills(), l = more.map((p, i) => setTimeout(() => small.add(p), 500 + i * 260)); return () => l.forEach(clearTimeout); }, [lines, step]);
  useLayoutEffect(() => { const before = was.current; was.current = his; if (his && !before && lines && (MIND ? !calm.on /* nobody is there: one business after the other */ : step !== 'his' && step !== 'plays')) setOn(Date.now()); if (!his) setOn(0); }, [his, lines, step]);
  useLayoutEffect(() => {
    const el = box.current; if (!on || !el) return; const shell = el.parentElement!, k = shell.getBoundingClientRect().width / (shell.offsetWidth || 1) || 1, m = shell.querySelector('.hm-mark')?.getBoundingClientRect(), s = shell.getBoundingClientRect(), x = m ? (m.left + m.width / 2 - s.left) / k : 60, y = m ? (m.top + m.height / 2 - s.top) / k : 40, big = (Math.hypot(Math.max(x, shell.offsetWidth - x), Math.max(y, shell.offsetHeight - y)) / 60) * 1.05, drop = el.querySelector<HTMLElement>('i')!, words = el.querySelector<HTMLElement>('div')!; drop.style.left = `${x - 60}px`; drop.style.top = `${y - 60}px`;
    const ease = 'cubic-bezier(.5,.05,.2,1)', a = drop.animate([{ transform: 'scale(.3)', opacity: 1 }, { transform: `scale(${big})`, offset: 0.27, easing: 'linear' }, { transform: `scale(${big})`, offset: 0.73, easing: ease }, { transform: 'scale(.3)', opacity: 1 }], { duration: TURN, easing: ease, fill: 'both' });
    words.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 0, transform: 'translateY(18px)', offset: 0.2, easing: 'ease-out' }, { opacity: 1, transform: 'none', offset: 0.36 }, { opacity: 1, transform: 'none', offset: 0.7 }, { opacity: 0, transform: 'none', offset: 0.78 }, { opacity: 0 }], { duration: TURN, fill: 'both' }); const t = setTimeout(() => setOn(0), TURN + 40); return () => { clearTimeout(t); a.cancel(); };
  }, [on]);
  return on ? <div ref={box} className="hm-turn" aria-hidden><i style={{ background: `rgb(${c})` }} /><div><b style={{ color: `rgb(${c})` }}>{short.slice(0, 2)}</b><span>{name}</span></div></div> : null;
}
