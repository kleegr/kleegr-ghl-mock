/**
 * Lane DATA. How complicated his Kleegr has to be, out of the few answers he gives: how many people, how many places or jobs at once, what he runs it on, who has to see what.
 * A man alone gets little, on purpose. A company with many jobs, places and roles gets the records it really has, all of them hanging together, and one sentence why.
 * `openSized({ does: 'construction', people: 60, jobs: 14, runs: 'spreadsheets', said: '...' })`, or the order "business.size". What it says about each part goes on in `parts`, in the order that fits what bothers him.
 */
import type { DeepPart, Industry, Size } from '@/data/industries/kit';
import type { DashboardConfig } from '@/modules/dashboard/dashboardData';
import type { ID } from '@/types';
import { tradeFrom } from '@/assistant/ready';
import { little } from '@/data/industries/deep/small';
import { industryOf } from '@/data/industries';
import { haveTeam, nowIndustry, openIndustry } from './industry';
import { comesAlong } from './mine';
import { useStore } from './useStore';

export interface Told { /** His trade, by key or in his words. Nothing: the one that's open. */ does?: string; /** How he said what he does, when the trade is open already: "we manufacture closets" makes it a factory. */ trade?: string; name?: string; /** Where he is. */ town?: string; people?: number; /** Stores, offices, buildings. */ places?: number; /** Projects, orders or loans at once. */ jobs?: number; /** What those are in his trade: "children". */ what?: string; /** What he runs it on today. */ runs?: string; /** Who has to see what, or who says yes. */ sees?: string; /** Whatever else he said, what gets lost first of all. */ said?: string; /** Somebody else counted already (assistant/size.ts knows what's many in which trade). */ size?: Size }
export interface SizedPart extends DeepPart { /** The page it stands on. */ page: string; /** The list, the board, the automation or the dashboard it is. */ from?: ID; /** Its columns, fields or steps, six at most. */ words: string[]; /** His own words it answers. */ because?: string }
export interface Sized { size: Size; /** One sentence: why it looks like this. */ why: string; /** One sentence: what isn't there, and why. */ left: string; parts: SizedPart[]; label: string }

/** Small: up to five people and one place. Big: many people, places or jobs. A number he didn't say counts for nothing. */
export function sizeOf(t: Told): Size {
  const p = t.people ?? 0, places = t.places ?? 0, jobs = t.jobs ?? 0;
  if (p >= 20 || places >= 3 || (jobs >= 8 && (!p || p > 5))) return 'big';
  return p && p <= 5 && places <= 1 ? 'small' : !p && places <= 1 && jobs && jobs <= 3 ? 'small' : 'middle';
}

/** An office of files where everybody has his own: nine loan officers are no small office, whatever the count of people says. */
const FILES = /^(?:mortgage|insurance|real-estate|law-firm|travel-agency|own-business-loans|own-title-company|own-public-adjuster|own-energy-broker|own-card-processing)$/;
/** Who sells by the case, runs machines or trucks is never a store with a counter, from six people on he gets the deep one. */
/** Whole buildings, and no kitchens. */ const GROUND = /\bground[ -]?up\b|\bdevelop(?:er|ers|ment|ments)\b|\bcommercial\b|\b(?:build|builds|building|construct|put up)\b[^.;]{0,50}\b(?:schools?|clinics?|hospitals?|hotels?|warehouses?|apartment (?:houses|buildings)|apartments|office buildings?|high[ -]?rises?|nursing homes?|shopping centers?|town ?houses)\b/i;
/** He didn't say how many they are, but nobody fills containers from China or a warehouse with two people. */ const FULL = /\bchina\b|\bcontainers?\b|\b(?:big|large|national|the) chains?\b|\bwarehouses?\b|\bwholesal\w*|\bdistribut\w*|\bfactor(?:y|ies)\b|\bto (?:about |around |over |almost )?(?:\w+ ){1,2}(?:groceries|stores|restaurants|supermarkets|shops)\b/i;
const goesDeep = (t: Told, key: string, how?: Industry['how']) => { const p = t.people ?? 0, cases = (!!how && how !== 'homes') || /^own-(?:building-supplies|food-distributor|paper-goods|medical-supplies|office-coffee)$/.test(key);
  if (how === 'homes' && !(p > 0 && p < 4)) return true; /* a house from the ground is no kitchen, also with six people */ if (key === 'construction' && GROUND.test(`${t.does ?? ''} ${t.trade ?? ''} ${t.said ?? ''}`) && !(p > 0 && p < 4)) return true; /* four school buildings are a big thing, with four of them */ if ((t.jobs ?? 0) > 3 && /truck|van|driver|bus/i.test(t.what ?? '') && (cases || RIDES.test(key))) return true; /* six trucks and what's on them */
  if (!p && !t.jobs && how !== 'drives' && cases && FULL.test(`${t.does ?? ''} ${t.trade ?? ''} ${t.said ?? ''}`)) return true;
  return (p > 5 && cases) || (p > 6 && FILES.test(key)) || ((t.places ?? 0) > 1 && cases) || (p > 9 && !!industryOf(key, 'big')?.deep?.parts.some((q) => q.id === 'units' || q.id === 'runs')); /* sixteen technicians are teams, not one little shop */ };
/** "We deliver to three hundred stores": those buy from him, they aren't his. */
const ownPlaces = (t: Told, how?: Industry['how']): Told => ((t.places ?? 0) > 12 && how ? { ...t, places: undefined } : t);

const S = () => useStore.getState(), BOSS = 'dash_boss';
/** The page with the numbers for the boss: a dashboard of its own beside the usual one, every card out of his lists. */
function bossPage() {
  const x = nowIndustry(), s = S(); if (!x?.deep) return; const own = x.deep.boss.flatMap((m, i) => { const l = s.lists.find((y) => y.many === m.list), f = l?.fields.find((y) => y.name === m.field), by = m.by ? l?.fields.find((y) => y.name === m.by) : undefined; return l ? [{ id: `boss_${i}`, name: m.name, from: l.id, op: f ? 'sum' as const : 'count' as const, field: f?.id, by: by?.id, draw: by ? 'bars' as const : 'number' as const }] : []; });
  const page: DashboardConfig = { id: BOSS, name: 'For the boss', description: 'What they owe you, what you owe, and what you keep.', widgets: own.map((o) => ({ id: `w_${o.id}`, kind: 'metric', span: o.draw === 'number' ? 6 : 12, metric: `own:${o.id}`, name: o.name })) };
  const old = JSON.parse(String(s.prefs.find((p) => p.id === 'dashboard.custom')?.value ?? '[]')) as { id: string }[];
  s.setPref('dashboard.custom', JSON.stringify([...old.filter((o) => !o.id.startsWith('boss_')), ...own])); useStore.setState((y) => ({ dashboards: [...y.dashboards.filter((d) => d.id !== BOSS), page] }));
}
/** What stands there now, part by part, the ones that answer what he said first. */
export function partsNow(said = ''): SizedPart[] {
  const x = nowIndustry(), s = S(); if (!x?.deep) return [];
  const l = x.deep.parts.flatMap((p): SizedPart[] => {
    if (p.kind === 'object') { const l0 = s.lists.find((y) => y.many === p.name); return l0 ? [{ ...p, page: `/lists/${l0.id}`, from: l0.id, words: l0.fields.map((f) => f.name).slice(0, 6) }] : []; }
    if (p.kind === 'pipeline') { const b = s.pipelines.find((y) => y.name === p.name); return b ? [{ ...p, page: '/opportunities', from: b.id, words: [...b.stages].sort((a, c) => a.order - c.order).map((y) => y.name).slice(0, 6) }] : []; }
    if (p.kind === 'automation') { const w = s.workflows.find((y) => y.name === p.name); return w ? [{ ...p, page: `/automations?open=${w.id}`, from: w.id, words: (w.steps ?? []).map((y) => y.label ?? y.kind).slice(0, 6) }] : []; }
    if (p.kind === 'people') return [{ ...p, page: '/settings/staff', words: [...new Set(s.users.filter((u) => !u.isCurrentUser).map((u) => (u.title ?? '').split(',')[0]))].slice(0, 6) }];
    return [{ ...p, page: '/', from: BOSS, words: x.deep!.boss.map((m) => m.name).slice(0, 6) }];
  });
  const lines = said.split(/(?<=[.!?])\s+| \/ /).map((w) => w.trim()).filter(Boolean), hit = (p: SizedPart) => lines.findIndex((w) => p.hears?.test(w));
  return l.map((p, i) => ({ p, i, at: hit(p) })).sort((a, b) => Number(b.at >= 0) - Number(a.at >= 0) || a.i - b.i).map(({ p, at }) => (at >= 0 ? { ...p, because: lines[at] } : p));
}

/** A factory, somebody who sells by the case, or trucks: that says more about a big one than the thing itself. Never for those who build, rent out, send people or see patients. */
const HOW: [RegExp, NonNullable<Industry['how']>][] = [[/\b(?:commercial|industrial|wholesale) baker\w*\b/i, 'makes'], [/\b(?:factor(?:y|ies)|manufactur\w*|fabricat\w*|production line|we (?:make|produce) .{3,50}\b(?:shifts|machines|plant)|we (?:make|produce) (?:.{3,60} )?(?:for|to) (?:\w+ )?(?:stores|companies|brands|chains|supermarkets|distributors|other))\b/i, 'makes'], [/\b(?:wholesal\w*|distribut(?:e|es|or|ors|ing|ion)|importers?|we import|i import|(?:sell|supply|sells) (?:it |them )?(?:.{3,30} )?to (?:(?:about |around |over |almost )?(?:\w+ ){0,2})(?:stores|shops|supermarkets|groceries|restaurants|contractors|builders)|buy and sell (?!cars|houses|homes|real))\b/i, 'cases'], [/\b(?:trucking|freight|logistics|haul\w*|(?:do|run|make) deliveries)\b/i, 'drives']], NOT = /^(?:construction|property-management|staffing|medical-dental|real-estate|mortgage|law-firm|accounting|insurance)$/;
/** A few stores that also sell to other stores: the big store has both. */ const SHELVES = /^(?:retail|own-(?:store|hardware-store|grocery|furniture|childrens-clothing|ladies-clothing|mens-clothing|shoe-store|judaica-books|jewelry|toys|optical|pharmacy|lighting|sewing-machines|bikes|bakery))$/;
const howOf = (t: Told, key: string) => { const h = saidHow(t, key); return h === 'cases' && (SHELVES.test(key) || (/^own-\d+$/.test(key) && /\b(?:stores?|shops?|supermarkets?|locations?|branches)\b/i.test(`${t.does ?? ''} ${t.trade ?? ''}`))) && (t.places ?? 0) > 1 && (t.places ?? 0) < 13 ? undefined : h; };
/** "We build houses": houses are what stands there then, and no school and no warehouse. */ const HOMES = /\b(?:build|builds|building|construct|put up|do|make)\b (?:\w+,? ){0,3}(?:houses|homes|a house|two family)\b|\b(?:house|home|residential) ?(?:builders?|building|construction)\b|\b(?:new|custom|private|one family|single family) (?:houses|homes)\b|\b\d+ houses (?:now|at once|at a time|going)\b/i;
const saidHow = (t: Told, key: string) => (key === 'construction' && HOMES.test(`${t.does ?? ''}. ${t.trade ?? ''}. ${t.said ?? ''}`) && !GROUND.test(`${t.does ?? ''} ${t.trade ?? ''}`) ? 'homes' as const : NOT.test(key) || !(t.does || t.trade) ? undefined : HOW.find(([r]) => r.test(`${t.does ?? ''}. ${t.trade ?? ''}. ${t.said ?? ''}`))?.[1] ?? ((t.people ?? 0) >= 15 && /\b(?:we|i) (?:make|manufacture|produce|bake)\b (?!sure|loans?|(?:\w+ )?(?:websites?|videos?|events?|films?|part(?:y|ies)|apps?|calls?|pictures|weddings?)\b|deliver\w*)/i.test(`${t.does ?? ''}. ${t.trade ?? ''}`) ? 'makes' : undefined));

/** "We have a factory that makes plastic bags": the bags are his thing, not the factory. Trucks go to those who drive, also when he said who they drive for. */
const plainly = (w: string) => w.replace(/\b(?:have|own|run|got|we'?re|i'?m|it'?s)?\s*(?:a |an |the )?(?:big |small )?factory\b\s*(?:that|which|who|where we|and we)?\s*(?:makes?|making|produces?|producing|manufactures?|for|of)\s+/i, ' make ').replace(/\b(?:manufactures?|manufacturing|produces?|producing)\b/i, 'make').replace(/\s+/g, ' ').trim();
const RIDES = /^own-(?:trucking|courier|moving|car-service|school-buses|ambulette|shipping-abroad)$/;
/** Somebody who builds houses has the small one on the shelf while he's two or three; from four on, or when he didn't say, it's the company with many houses at once (deep/houses.ts). */
const builds = (t: Told, x: { key: string; how?: Industry['how'] }) => (x.key === 'own-home-builder' && !((t.people ?? 0) > 0 && (t.people ?? 0) < 4) ? { key: 'construction', how: 'homes' as const } : x);
const keyOf = (t: Told, now?: Industry) => builds(t, keyOf_(t, now));
function keyOf_(t: Told, now?: Industry): { key: string; how?: Industry['how'] } {
  if (!t.does) { const how = now?.how ?? howOf(t, now?.key ?? ''); return { key: now?.key ?? '', how: how === 'drives' && !RIDES.test(now?.key ?? '') ? undefined : how }; } const known = industryOf(t.does, ''); if (known) return { key: known.key, how: howOf(t, known.key) };
  const does = plainly(t.does), first = tradeFrom(does).key, how = howOf(t, first), other = how === 'cases' && first === 'own-paper-goods' && !/paper|plates?|cups?|napkin|party|foil/i.test(does) ? does.replace(/\b(?:wholesal\w*|distribut\w*|import\w*|company|business)\b/gi, ' ').replace(/^\W*(?:we|i|we'?re|i'?m)\b\W*(?:an?\b)?/i, ' ').trim() : '', key = other ? tradeFrom(`I sell ${other}`).key : first; return how === 'drives' ? { key: RIDES.test(key) ? key : /truck|freight|haul|pallet|container/i.test(t.does) ? 'own-trucking' : 'own-courier' } : { key, how };
}

/** Only what a small one opens: his page with its lists, one or two boards, and as many people as he said. */
function smaller(x: Industry, o: ReturnType<typeof little>, people?: number) {
  const keep = new Set(S().pipelines.slice(0, o.boards).map((p) => p.id)), staff = S().users.filter((u) => !u.isCurrentUser).map((u) => u.name);
  useStore.setState((s) => ({ pipelines: s.pipelines.filter((p) => keep.has(p.id)), opportunities: s.opportunities.filter((q) => keep.has(q.pipelineId)), lists: s.lists.filter((l) => o.lists.includes(l.many)), plan: { ...s.plan, size: 'small', told: { ...s.plan.told, people } } }));
  if (people) haveTeam(people <= 2 ? 1 : people - 1, people === 2 ? { names: staff.slice(0, 1) } : {});
}

/** How big his gets, and which kind of one: what `openSized` would open. */
export function sizedAs(t: Told): { size: Size; key: string; how?: Industry['how'] } {
  const { key, how } = keyOf(t, nowIndustry()), size = t.size ?? sizeOf(ownPlaces(t, how)); return { key, how, size: size !== 'small' && goesDeep(t, key, how) ? 'big' : size };
}
/** His Kleegr as big as he is. Nothing of the business before stays, only the name he gave. A small one that's open already only loses what he wouldn't open, so nothing jumps while he looks. */
export const openSized = (told: Told): Sized | undefined => comesAlong(() => newSized(told));
function newSized(told: Told): Sized | undefined {
  const s = S(), now = nowIndustry(), { size, key, how } = sizedAs(told), t = ownPlaces(told, how), given = { ...(t.town ? { town: t.town } : {}), ...(t.name ? { name: t.name } : now && s.account.name && !t.does ? { name: s.account.name } : {}) }, stays = size === 'small' && !t.does && !!now && !now.deep && now.key === key, x = stays ? now : openIndustry(key, given, size, size === 'big' ? t.places : undefined, size === 'big' ? how : undefined);
  if (!x) { if (!now) return undefined; useStore.setState((y) => ({ plan: { ...y.plan, told: { ...y.plan.told, people: t.people, jobs: t.jobs } } })); /* made out of his own words a minute ago: it stands there, and only what he said about it is new */ return { size, why: 'Every job gets a name on it and stands on one board, so nobody has to ask where it is.', left: 'Everything else is there the day you need it, and until then it\'s not in your way.', parts: partsNow([t.said, t.runs, t.sees].filter(Boolean).join('. ')), label: now.label }; }
  if (x.deep) { bossPage(); useStore.setState((y) => ({ plan: { ...y.plan, told: { ...y.plan.told, people: t.people, jobs: t.jobs } } })); }
  const small = size === 'small' ? little(x, t.people) : undefined; if (small && !(stays && s.plan.size === 'small')) smaller(x, small, t.people);
  const why = x.deep ? x.deep.why(t) : small ? small.why : 'Every job gets a name on it and stands on one board, so nobody has to ask where it is.';
  return { size, why, left: x.deep?.left ?? 'Everything else is there the day you need it, and until then it\'s not in your way.', parts: partsNow([t.said, t.runs, t.sees].filter(Boolean).join('. ')), label: x.label };
}
