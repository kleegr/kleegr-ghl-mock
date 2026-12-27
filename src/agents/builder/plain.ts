/**
 * What he never said he does isn't in his Kleegr either (ONE.md: "never invents his business"). A chain of stores comes with wholesale beside it: only when he says he sells to other stores does it stand there.
 * Until then it's put aside whole, with its shops, orders, bills and messages; the moment he says it, it all comes back.
 */
import { useStore } from '@/store/useStore';

/** He sells to other businesses. */
export const SELLS_ON = /wholesal|other (?:stores|shops)|to (?:stores|shops|schools|restaurants|contractors)|b ?2 ?b|distribut|suppl(?:y|ies) (?:to|stores)/i;
const ABOUT = /\bwholesale\b|\bshops (?:order|owe)\b|\bwhat they'd order\b/i, TAG = /^(?:wholesale|wants an account)$/i;
type One = { id?: string; name?: string; title?: string; many?: string; summary?: string; q?: string; when?: string; tags?: string[]; type?: string };
const S = useStore.getState; let away: Record<string, unknown[]> | null = null;
/** Words inside of something that stays. */
const WORDS: [RegExp, string][] = [[/ stores and wholesale\b/g, ' stores'], [/Wholesale and makers/g, 'Makers'], [/(?:\\n)*Do you sell wholesale\?(?:\\n| )Yes\.[^"\\]*?30 days\.(?:\\n)*/g, '\\n\\n'], [/Wholesale, looks after the shops/g, 'Looks after the customers'], [/Wholesale, writes the orders/g, 'Writes the orders'], [/Shops owe you/g, 'We owe the makers'], [/What they owe you, what you owe, and what you keep\./g, 'Every store, every evening.']];
/** Bills to pay stand where the shops' debts stood. */
const TILES: [string, string, string, string][] = [['boss_2', 'We owe the makers', 'Bills from makers', 'Amount'], ['boss_3', 'Came back', 'Returns', 'Worth'], ['boss_6', 'Moves between the stores', 'Between the stores', '']];

export function plain(said: string): void {
  const s = S() as unknown as Record<string, unknown>, sells = SELLS_ON.test(said);
  if (sells) { if (away) { const back = away; away = null; useStore.setState((y) => Object.fromEntries(Object.entries(back).map(([k, v]) => [k, [...((y as unknown as Record<string, unknown[]>)[k] ?? []), ...v.filter((x) => !((y as unknown as Record<string, One[]>)[k] ?? []).some((o) => o.id === (x as One).id))]]))); } return; }
  const lists = (s.lists as One[]), of = lists.filter((l) => /wholesale/i.test(l.many ?? '')); if (!of.length || /wholesale/i.test(String(S().account.name)) || !lists.some((l) => l.many === 'Stores')) return;
  const out = new Set<string>([...of.map((l) => l.id!), ...(s.contacts as One[]).filter((c) => c.tags?.some((t) => TAG.test(t))).map((c) => c.id!), ...(s.pipelines as One[]).filter((p) => ABOUT.test(p.name ?? '')).map((p) => p.id!)]), put: Record<string, unknown[]> = {}, next: Record<string, unknown> = {};
  const talks = (s.conversations as { id: string; contactId: string }[]).filter((c) => out.has(c.contactId)).map((c) => c.id); talks.forEach((x) => out.add(x));
  /** It hangs on one of them: by its own id, or by a field that names it. */
  const hangs = (x: unknown): boolean => { const o = x as Record<string, unknown>; return !!o && typeof o === 'object' && Object.values(o).some((v) => typeof v === 'string' && out.has(v)); };
  for (const [k, v] of Object.entries(s)) {
    if (!Array.isArray(v) || !v.length || typeof v[0] !== 'object' || k === 'users' || k === 'gone') continue; const goes = (v as One[]).filter((x) => hangs(x) || (/^(?:pipelines|workflows|tasks|projects|calls|papers|snippets|knowledge|forms|lists)$/.test(k) && ABOUT.test(`${x.name ?? ''} ${x.title ?? ''} ${x.many ?? ''} ${x.summary ?? ''} ${x.q ?? ''}`)));
    if (goes.length) { const g = new Set<unknown>(goes); put[k] = goes; next[k] = (v as unknown[]).filter((x) => !g.has(x)); }
  }
  for (const k of ['account', 'users', 'calendars', 'chatAgents', 'pages', 'docs', 'courses', 'written', 'plan', 'dashboards']) { const v = next[k] ?? s[k]; if (!v) continue; const was = JSON.stringify(v, (_, x) => (x instanceof RegExp ? undefined : x)), now = WORDS.reduce((t, [a, b]) => t.replace(a, b), was); if (now !== was && k !== 'plan') next[k] = JSON.parse(now); }
  if (Array.isArray(next.companies ?? s.companies)) next.companies = ((next.companies ?? s.companies) as { contactIds: string[] }[]).map((c) => ({ ...c, contactIds: c.contactIds.filter((x) => !out.has(x)) }));
  const gone = s.gone; away = put; useStore.setState(next as object); /* nobody threw it away */ if (gone) useStore.setState({ gone } as object); tiles();
}
/** The numbers on the boss's page: what stood there about the shops says something he has. */
function tiles(): void {
  const s = S(), key = 'dashboard.custom', all = JSON.parse(String(s.prefs.find((p) => p.id === key)?.value ?? '[]')) as { id: string; name: string; from: string; op: string; field?: string; by?: string; draw: string }[]; if (!all.length) return;
  const drop: string[] = []; const own = all.flatMap((o) => { if (s.lists.some((l) => l.id === o.from) || !o.id.startsWith('boss_')) return [o]; const t = TILES.find(([id]) => id === o.id), l = t && s.lists.find((x) => x.many === t[2]), f = l?.fields.find((x) => x.name === t![3]), by = o.by ? l?.fields.find((x) => x.name === 'Stands at') : undefined; if (!t || !l) { drop.push(o.id); return []; } return [{ ...o, name: t[1], from: l.id, op: f ? 'sum' : 'count', field: f?.id, by: by?.id }]; });
  s.setPref(key, JSON.stringify(own)); useStore.setState((y) => ({ dashboards: y.dashboards.map((d) => ({ ...d, widgets: d.widgets.filter((w) => !drop.some((x) => w.metric === `own:${x}`)).map((w) => { const o = own.find((x) => w.metric === `own:${x.id}`); return o ? { ...w, name: o.name } : w; }) })) }));
}
/** Somebody new. */ export const plainAgain = (): void => { away = null; };
