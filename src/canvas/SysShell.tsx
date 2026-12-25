/** What stands around the page while his Kleegr is the picture (system.ts): his menu at the left on the big screen, his pages as tabs below on a phone, one line on top, and "More" with every page there is. */
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { LayoutGrid, Settings, X } from 'lucide-react';
import { findPlace, type NavGroup, type NavPage } from '@/components/shell/nav';
import { useAccount, useMenu } from '@/components/shell/useMenu';
import { useShell } from '@/components/shell/useShell';
import { SYS } from '@/frame/parts';
import { useHis } from '@/parts/his';
import { cx } from '@/utils';
import { Safe } from '@/utils/Safe';
import { BuiltList, over } from './Foot';
import { css } from './css';
import { kit, told } from './list';
import { canvas, useCanvas } from './state';
import { onPage, system, useSy } from './system';

const WORDS: Record<string, string> = { Workflows: 'Automations', 'Conversation AI': 'AI', 'Business Reviews': 'Reviews', Reputation: 'Reviews' }, name = (l: string) => WORDS[l] ?? l.split(' & ')[0];
/** After what his trade opens first: what every business has. */
const THEN = ['/conversations', '/calendars', '/contacts', '/opportunities', '/payments?tab=invoices', '/reputation', '/automations?tab=workflows', '/ai/conversation'], bare = (p: string) => p.split('?')[0];
export function useSysLines(): { lines: NavPage[]; all: NavGroup[] } {
  const { groups, pinned, all } = useMenu(), his = useHis();
  return useMemo(() => {
    const flat = (l: NavGroup[]) => l.flatMap((g) => (g.path ? [{ label: g.label, path: g.path, icon: g.icon } as NavPage] : g.pages)), usual = flat(groups), every = flat(all), dash = usual.find((p) => p.path === '/');
    const by = (path: string) => usual.find((p) => p.path === path) ?? usual.find((p) => bare(p.path) === bare(path) && !path.includes('?')) ?? every.find((p) => p.path === path), own = [...usual, ...every].filter((p) => his.in.includes(p.path));
    const seen = new Set<string>(), l = [...(dash ? [dash] : []), ...pinned, ...own, ...THEN.flatMap((p) => by(p) ?? [])].filter((p) => !his.out.includes(p.path) && !seen.has(name(p.label)) && !seen.has(p.path) && !!seen.add(name(p.label)) && !!seen.add(p.path));
    return { lines: l.slice(0, 12), all };
  }, [groups, pinned, all, his]);
}
/** He goes there himself. What he was asked stays. */
const goes = (path: string) => () => system.open(path);
const useHere = (lines: NavPage[]) => { const { pathname, search } = useLocation(), at = pathname + search; return (lines.find((p) => p.path === at) ?? lines.find((p) => p.path === pathname) ?? lines.find((p) => bare(p.path) === pathname) ?? lines.find((p) => p.path !== '/' && pathname.startsWith(`${bare(p.path)}/`)))?.path; };
/** The page he is on always stands in the menu, also one that isn't there every day: Calls, Documents. */
function useLines(): { lines: NavPage[]; here?: string } {
  const { lines, all } = useSysLines(), { pathname, search } = useLocation(), page = useShell((s) => s.page), tab = page?.active ?? new URLSearchParams(search).get('tab'), found = useHere(lines), at = found ? undefined : findPlace(pathname, tab, all), more = at?.page ?? (at?.group ? { label: at.group.label, path: pathname + search, icon: at.group.icon } as NavPage : !found && page?.title ? { label: page.title, path: pathname + search, icon: Settings } as NavPage : undefined);
  return { lines: more ? [...lines, { ...more, icon: more.icon ?? at?.group.icon }] : lines, here: found ?? more?.path };
}

export function SysMenu() {
  const { name: his, short } = useAccount(), { lines, here } = useLines(), all = useSy((s) => s.all);
  return (
    <aside aria-label="Menu" data-tour="sidebar.nav" className="sy-menu" style={{ width: SYS.menu }}>
      <p className="sy-his"><i>{short}</i><b>{his}</b></p>
      <nav aria-label="Main navigation">{lines.map((p, i) => { const Icon = p.icon ?? LayoutGrid; return <button key={p.path} type="button" data-long={name(p.label).length > 15 || undefined} data-on={(!all && p.path === here) || undefined} style={{ animationDelay: `${0.35 + i * 0.045}s` }} onClick={goes(p.path)}><Icon strokeWidth={1.7} /><span>{name(p.label)}</span></button>; })}
        <button type="button" data-on={all || undefined} style={{ animationDelay: `${0.35 + lines.length * 0.045}s` }} onClick={() => system.all(!all)}><LayoutGrid strokeWidth={1.7} /><span>More</span></button></nav>
    </aside>);
}
/** Under a sign there's room for eleven letters: whole words, never a cut one. */
const short = (l: string) => { const w = l.split(' '); let out = w[0]; for (const x of w.slice(1)) { if (`${out} ${x}`.length > 11) break; out += ` ${x}`; } return out.replace(/ (?:and|of|in|the|for|a|with|on)$/i, ''); };
/** On a phone, at the thumb: four and the edge of the fifth, the rest comes with the finger. "More" stays. */
export function SysTabs() {
  const { lines, here } = useLines(), all = useSy((s) => s.all), row = useRef<HTMLElement>(null);
  useEffect(() => { const b = row.current, e = b?.querySelector<HTMLElement>('[data-on]'); if (b && e) b.scrollTo?.({ left: e.offsetLeft - (b.clientWidth - e.offsetWidth) / 2, behavior: 'smooth' }); }, [here]);
  return (
    <div className="sy-tabs"><nav ref={row} aria-label="Main navigation" data-tour="sidebar.nav">{lines.map((p) => { const Icon = p.icon ?? LayoutGrid; return <button key={p.path} type="button" data-on={(!all && p.path === here) || undefined} onClick={goes(p.path)}><Icon strokeWidth={1.8} /><span>{short(name(p.label))}</span></button>; })}</nav>
      <button type="button" data-on={all || undefined} onClick={() => system.all(!all)}><LayoutGrid strokeWidth={1.8} /><span>More</span></button></div>);
}
/** Where he is. On a phone whose it is, too: the menu that says it isn't there. */
export function SysTop() {
  const { pathname, search } = useLocation(), { name: his, short } = useAccount(), { lines, all } = useSysLines(), page = useShell((s) => s.page), every = useSy((s) => s.all), here = lines.find((p) => p.path === pathname + search) ?? lines.find((p) => p.path === pathname) ?? lines.find((p) => bare(p.path) === pathname);
  const tab = page?.active ?? new URLSearchParams(search).get('tab'), at = findPlace(pathname, tab, all), label = every ? 'Everything in your Kleegr' : name((at?.page && at.page.path !== here?.path && at.page.label) || here?.label || at?.page?.label || at?.group.label || page?.title || '');
  const kids = !every && at?.page?.children && at.page.children.length > 1 ? at.page.children : [];
  // the page says its name once more, right under this one: that one goes
  useEffect(() => { const l = [80, 450, 1300].map((ms) => setTimeout(() => { const main = document.querySelector('[data-shell] main'), h = main?.querySelector<HTMLElement>('h1:not(.sr-only)'); if (main && h && h.offsetParent && h.textContent?.trim().toLowerCase() === label.toLowerCase()) h.classList.add('sy-twice'); }, ms)); return () => l.forEach(clearTimeout); }, [label, pathname, search]);
  const lit = at?.child?.path ?? kids.find((c) => c.path === pathname + search)?.path ?? kids.find((c) => bare(c.path) === pathname)?.path;
  return (
    <header className="sy-top" style={{ height: SYS.top }}>{SYS.phone && <i>{short}</i>}<b>{label}</b>{SYS.phone && <small>{his}</small>}{!SYS.phone && kids.length > 1 && <span className="sy-kids">{kids.slice(0, 3).map((c) => <button key={c.path} type="button" data-on={c.path === lit || undefined} onClick={goes(c.path)}>{name(c.label)}</button>)}</span>}</header>);
}
/** The page itself, alive. His board as it's drawn for a tall screen, everything else is Kleegr's own page. */
export function SysPage({ path, children }: { path: string; children: ReactNode }) {
  const stands = useCanvas((s) => s.stands), pages = useSy((s) => s.pages), all = useSy((s) => s.all), here = onPage(path, stands, pages), p = here?.p;
  const away = p?.draw && told(p.hide, here!.args, kit());
  return <>{away && <style>{`[data-shell] main .sy-own :is(${away}){display:none!important}`}</style>}{p?.look && !p.draw && <style>{css('[data-shell] main', p.look)}</style>}{p?.draw ? <div key={p.name} className="sy-own"><Safe name={`page ${p.name}`} small>{p.draw(here!.args, kit())}</Safe></div> : children}{all && <AllPages />}<BuiltList /></>;
}
/** Every page of Kleegr, big enough for a finger: he sees how much there is, and one press opens it. */
export function AllPages() {
  const { all } = useMenu();
  return <div ref={over} className="sy-all"><button type="button" aria-label="Close" className="sy-shut" onClick={() => system.all(false)}><X /></button>{all.filter((g) => !g.path && g.pages.length).map((g) => <section key={g.id}><p><g.icon strokeWidth={1.7} />{g.label}</p><div>{g.pages.filter((p) => !p.alias).map((p) => <button key={p.path} type="button" onClick={goes(p.path)}>{p.label}</button>)}</div></section>)}</div>;
}
/** His finger is on it: "it's real, touch it" has done its work. */
export const pressed = (e: React.PointerEvent) => { if (!e.isTrusted) return; const b = (e.target as Element).closest('button,a,[role=button],[data-id],input,textarea'), what = (b?.getAttribute('aria-label') || (b as HTMLElement | null)?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80), at = useCanvas.getState().stands.find((x) => x.where === 'big')?.name ?? 'whole'; canvas.finger(at, what); };
