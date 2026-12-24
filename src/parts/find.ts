/** "Take the reviews out": which piece does he mean? */
import { isFresh } from '@/data/which';
import type { StoreState } from '@/store/useStore';
import { hisWords, type MadePart, type SeenAt } from '@/store/parts';
import { alike } from './near';
import { allParts, keyOf, partById, type PartInfo } from './registry';
import { onScreen, type Unit } from './seen';

type S = StoreState;
export interface Hit { info: PartInfo; seen?: SeenAt; score: number; unit?: Unit }

/** Other words people have for a place in the menu. */
const ALSO: [RegExp, string][] = [
  [/^(reviews?|google reviews?|reputation|stars)$/, 'menu.marketing//reputation'], [/^(web ?sites?|web ?pages?|landing pages?)$/, 'menu/sites'], [/^(money|payments?|billing|commerce|bills)$/, 'menu/commerce'], [/^(reports?|numbers|analytics|statistics)$/, 'menu/reporting'], [/^(courses?|memberships?|client apps?|member area)$/, 'menu/apps'],
  [/^(tasks?|to.?dos?|projects?)$/, isFresh() ? 'menu.crm//productivity' : 'menu/tasks'], [/^(tickets?|complaints?|help desk)$/, isFresh() ? 'menu.crm//tickets' : 'menu/tickets'], [/^(field (service|work)s?|trucks?|dispatch(ing)?|route planning|crews?)$/, 'menu/field'], [/^(ai|artificial intelligence|robots?|agents?)$/, 'menu/ai'], [/^(automations?|workflows?|rules)$/, 'menu/automations'],
  [/^(marketing|campaigns?|ads?|advertising|social media)$/, 'menu/marketing'], [/^(messages?|texts?|inbox|chats?|conversations?)$/, 'menu.crm//conversations'], [/^(calendars?|appointments?|bookings?)$/, 'menu.crm//calendars'], [/^(contacts?|customers?|clients?)$/, 'menu.crm//contacts'],
  [/^(opportunit(y|ies)|deals?|pipelines?|leads|sales|the board|board)$/, 'menu.crm//opportunities'], [/^(invoices?|estimates?|quotes?)$/, 'menu.commerce//payments?tab=invoices'], [/^(contracts?|documents?|papers|signatures?)$/, 'menu.commerce//payments?tab=documents'], [/^(newsletters?|email blasts?)$/, 'menu.marketing//marketing/email?tab=emails'], [/^social( media)?( planner)?$/, 'menu.marketing//marketing/email?tab=social'],
];
const strip = (w: string) => w.toLowerCase().replace(/^(the|a|an|my|our|all|these|this|that)\s+/, '').replace(/\s+(page|section|part|thing|entry|menu entry|out|away|stuff|there|here)$/, '').trim();

/** The best ones, best first. `at` = the address that's open. */
export function findParts(s: S, words: string, where?: string, at = '/'): Hit[] {
  const w = strip(words), place = (where ?? '').toLowerCase(), out = new Map<string, Hit>(), add = (h: Hit) => { const was = out.get(h.info.id); if (!was || was.score < h.score) out.set(h.info.id, h); };
  const fit = (p: PartInfo) => (!place ? 0 : alike(place, p.where) > 0.25 || p.where.toLowerCase().includes(place) || (/menu|left/.test(place) && p.id.startsWith('menu')) ? 0.25 : -0.25);
  const his = Object.entries(hisWords(s)).find(([, n]) => alike(n, w) > 0.9)?.[0], also = ALSO.find(([re]) => re.test(w) || (!!his && re.test(his.toLowerCase()))); if (also) { const p = partById(also[1]); if (p) add({ info: p, score: 0.97 + fit(p) }); }
  for (const m of s.made) { const k = alike(w, m.name); if (k > 0.5) add({ info: madeInfo(m), score: k + 0.06 }); }
  for (const l of s.lists) { const k = Math.max(alike(w, l.many), alike(w, l.one)); if (k > 0.9) add({ info: partById(`menu.crm//lists/${l.id}`) ?? { id: `menu.crm//lists/${l.id}`, name: l.many, kind: 'list', where: 'in the menu, under CRM' }, score: k + fit({ id: 'menu.crm', name: l.many, kind: 'list', where: 'in the menu' }) + 0.03 }); }
  for (const p of allParts()) { if (p.id.includes('/made_')) continue; if (p.id.startsWith('menu.crm//lists/') && !s.lists.some((l) => p.id.endsWith(l.id))) continue; const name = s.parts.find((c) => c.id === p.id)?.name, k = Math.max(alike(w, p.name), name ? alike(w, name) : 0); if (k > 0.5) add({ info: p, score: k + fit(p) + (p.id.startsWith('menu/') ? 0.03 : 0) + (p.name.toLowerCase() === w ? 0.04 : 0) + (p.screen === at ? 0.02 : 0) }); }
  if (typeof document !== 'undefined' && document.querySelector('main')) for (const u of onScreen()) {
    const k = alike(w, u.words); if (k < 0.55) continue; const b = u.part ? partById(u.part) : undefined; if (b) { add({ info: b, score: k + 0.05 + fit(b), unit: u }); continue; }
    const kindSaid = words.toLowerCase().includes(u.kind) ? 0.15 : 0, seen: SeenAt = { screen: at, words: u.words, kind: u.kind, within: u.within }; add({ info: infoOf(seen), seen, unit: u, score: k + 0.02 + kindSaid + (place && !/here|this/.test(place) ? 0 : 0.02) });
  }
  return [...out.values()].sort((a, b) => b.score - a.score);
}
export const madeInfo = (m: MadePart): PartInfo => ({ id: `${m.place === 'dashboard' ? 'dashboard' : m.place === 'menu' ? 'menu.crm' : 'own'}/${m.place === 'menu' ? `/own/${m.id}` : m.id}`, name: m.name, kind: m.kind === 'field' ? 'field' : m.kind === 'button' ? 'button' : 'card', where: m.place === 'dashboard' ? 'on the dashboard' : m.place === 'menu' ? 'in the menu' : m.place.startsWith('on:') ? 'on the record' : 'on the page' });
/** What a page is called in the menu. */
const pageWords = (path: string) => (path === '/' ? 'Dashboard' : allParts().find((p) => p.id.startsWith('menu') && keyOf(p.id).split('?')[0] === path)?.name ?? path.split('/').filter(Boolean).pop()?.replace(/[-_]/g, ' ') ?? path);
export const infoOf = (x: SeenAt): PartInfo => ({ id: `seen/${x.screen}|${x.within ?? ''}|${x.kind}|${x.words.toLowerCase()}`, name: x.words, kind: x.kind, where: x.within ? `in ${x.within}` : `on the page ${pageWords(x.screen)}`, screen: x.screen });
/** What's out now and sounds like it. */
export const outNow = (s: S, words: string) => s.parts.filter((c) => c.out).map((c) => ({ c, k: Math.max(alike(strip(words), c.usual), c.name ? alike(strip(words), c.name) : 0, ALSO.some(([re, id]) => re.test(strip(words)) && id === c.id) ? 1 : 0) })).filter((x) => x.k > 0.5).sort((a, b) => b.k - a.k).map((x) => x.c);
export { keyOf };
