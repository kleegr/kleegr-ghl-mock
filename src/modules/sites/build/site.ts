/** Which pages belong together: the steps of one funnel, or the pages of one website. A page without a name of its own site stands on the main one. */
import type { ID, SitePage } from '@/types';
import type { Funnel } from '@/data/office-more';
import { isMade } from '@/store/base';

export interface Site { id: string; name: string; pages: SitePage[] }
const inFunnel = (funnels: Funnel[], id: ID) => funnels.find((f) => f.steps.some((x) => x.pageId === id || x.other === id));
const rank = (p: SitePage) => (p.slug === '/' ? 0 : isMade(p.id) ? 2 : 1);
/** A page that's only a step of a funnel isn't a page of the website. The first page and what links to it from the menu stay. */
export const sites = (pages: SitePage[], funnels: Funnel[], main: string): Site[] => {
  const out: Site[] = [], put = (p: SitePage) => { const k = p.site ?? '', s = out.find((x) => x.id === (k || 'main')); if (s) s.pages.push(p); else out.push({ id: k || 'main', name: k || main, pages: [p] }); };
  for (const p of pages) if (p.site || !inFunnel(funnels, p.id) || /^\/(sign-up)?$/.test(p.slug)) put(p);
  // the new ones stand first in the list of all pages; in a website they come after what was there
  return out.map((s) => ({ ...s, pages: [...s.pages].sort((a, b) => rank(a) - rank(b) || (rank(a) === 2 ? s.pages.indexOf(b) - s.pages.indexOf(a) : 0)) })).sort((a, b) => Number(b.id === 'main') - Number(a.id === 'main'));
};
/** The pages to choose from while one of them is being built. */
export const siteOf = (pages: SitePage[], p: SitePage, funnels: Funnel[]): SitePage[] => { const f = !p.site && p.slug !== '/' ? inFunnel(funnels, p.id) : undefined, l = f ? f.steps.flatMap((x) => [x.pageId, x.other]).map((id) => pages.find((q) => q.id === id)).filter((q): q is SitePage => !!q) : sites(pages, funnels, '').find((x) => x.pages.some((q) => q.id === p.id))?.pages ?? []; return l.some((q) => q.id === p.id) ? l : [p, ...l]; };
/** A name no other website has. */
export const siteName = (pages: SitePage[], name: string) => { const has = (n: string) => pages.some((p) => p.site === n); let n = name, i = 2; while (has(n)) n = `${name} ${i++}`; return n; };
