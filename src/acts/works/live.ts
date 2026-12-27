/**
 * Act 4: one case of his own trade goes through what was just built (src/acts/works/index.ts). Which rule, which customer, and what they say: all of it stands in his Kleegr already ("We have no heat, it's 58 in here
 * and the baby is up"). What the rule makes on the way, a visit, a card, a row, is really there afterwards, and the stops behind it show exactly that one. Everything happens once: whoever is held in the middle gets
 * what's missing and nothing twice.
 */
import { makesSize } from '@/assistant/fitsize';
import { planFor, type Part } from '@/assistant/plan';
import { quietly } from '@/acts/tour/her';
import { upOf } from '@/acts/build/up';
import type { Ctx } from '@/director/types';
import { somebody } from '@/modules/automations/cast';
import { useCall } from '@/people/call';
import { given } from '@/store/ai';
import { useStore } from '@/store/useStore';
import { allSteps } from '@/data/rules';
import type { Contact, ID, Workflow } from '@/types';

const S = useStore.getState;
export interface Live { visitor: number; who: ID; rule?: ID; /** What the customer says, '' = nobody says anything, something happens. */ said: string; parts: Part[]; did: string[]; /** By the phone, or written. */ calls: boolean; /** What the rule wrote down for a board that has a list behind it: "Door from the kitchen to the porch". */ wish?: { board: string; what: string }; visit?: ID; card?: ID; row?: { list: ID; id: ID; fresh: boolean }; bill?: ID; /** Nothing in this case begins with words, but somebody calls all the same, with a question out of what the AI knows. */ asks?: { who: ID; q: string; a: string } }
export const first = (l: Live) => S().contacts.find((x) => x.id === l.who)?.firstName ?? 'He';
const starts = (w: Workflow) => w.triggers?.some((t) => t.kind === 'message.in');
export const ruleOf = (id?: ID) => S().workflows.find((w) => w.id === id);
const ofKind = (l: Part[], k: Part['kind']) => l.filter((p) => p.kind === k);
/** The one whose case it is: somebody who has something in his list, so one sees that Kleegr knows them. */
function person(w: Workflow, list?: ID): Contact {
  const s = S(), one = somebody(w), l = s.lists.find((x) => x.id === list), f = l?.fields.find((x) => x.type === 'customer'); if (!l || !f || !starts(w) || /owner|seller|landlord|worker|volunteer/i.test(f.name)) return one;
  const his = l.rows.map((r) => s.contacts.find((c) => c.id === r.values[f.id])).filter((c): c is Contact => !!c && !c.dnd && !given.has(c.id) && !!c.firstName && !!c.phone); if (his.some((c) => c.id === one.id)) return one;
  return his.find((c) => s.appointments.some((a) => a.contactId === c.id && a.status === 'confirmed' && +new Date(a.startTime) > Date.now())) ?? his[0] ?? one;
}
/** What a rule is about, in small letters. "Something broke" is a repair. */
const aboutOf = (w?: Workflow) => `${w?.name ?? ''} ${w?.triggers?.[0]?.label ?? ''}`.toLowerCase().replace(/broke|leak|no heat|no power/g, '$& repair');
const wordsOf = (name: string) => name.toLowerCase().split(/[^a-z]+/).filter((x) => x.length > 4).map((x) => x.replace(/s$/, ''));
/** Whether this case has anything to do with that board: they stand on it, or it's what the rule is about. A visit that's called off is no bill at the insurance. */
export const onBoard = (l: Live, p: Part): boolean => { const s = S(), w = ruleOf(l.rule), t = aboutOf(w); return !p.deep || s.opportunities.some((x) => x.pipelineId === p.from && x.contactId === l.who && x.status === 'open') || wordsOf(p.name).some((x) => t.includes(x)) || allSteps(w?.steps ?? []).some((x) => x.kind === 'list' && x.list === p.name); };
/** Which case it is. The same one until somebody new comes. */
export function live(c: Pick<Ctx, 'keep' | 'knows'>): Live {
  const k = c.keep as { parts?: Part[]; live?: Live }; if (!k.parts) makesSize(c.knows); /* somebody wants to see it right away, before anything was built: as big as he is all the same */ const s = S(); if (k.live && k.live.visitor === s.visitor && s.contacts.some((x) => x.id === k.live!.who)) return k.live;
  const parts = (k.parts ??= planFor(c.knows).filter((p) => upOf(p))), mine = ofKind(parts, 'automation').flatMap((p) => ruleOf(p.from) ?? []), names = new Set(parts.filter((p) => p.kind === 'object' || p.kind === 'pipeline').map((p) => p.name));
  // in a big business the one that was built may be about something else: then the case is the one that ends on his board or in his list
  const lands = (w: Workflow) => allSteps(w.steps).some((x) => x.kind === 'list' && names.has(x.list ?? '')), asks = s.workflows.filter((w) => w.status === 'published' && starts(w)), words = [...names].flatMap(wordsOf), about = (w: Workflow) => { const t = aboutOf(w); return words.filter((x) => t.includes(x)).length; };
  const rule = mine.find(starts) ?? (parts.some((p) => p.deep) ? asks.find(lands) ?? asks.filter(about).sort((a, b) => about(b) - about(a))[0] ?? asks.find((w) => !/somebody new|new (?:one|lead|customer)/i.test(w.name)) /* somebody he knows, with a real question: "What time is the flight?" */ ?? asks[0] : undefined) ?? mine[0];
  /* whose list: the one the rule speaks of ("a firm that pays every month"), else the first that hangs on customers */ const text = aboutOf(rule), lists = ofKind(parts, 'object').filter((p) => s.lists.find((x) => x.id === p.from)?.fields.some((f) => f.type === 'customer')), near = (p: Part) => wordsOf(p.name).filter((x) => text.includes(x)).length, list = [...lists].sort((a, b) => near(b) - near(a))[0];
  const who = rule ? person(rule, (list ?? ofKind(parts, 'object')[0])?.from) : s.contacts[0], said = rule ? s.wouldSay(rule.id, who.id) : '';
  const n: Live = { visitor: s.visitor, who: who.id, rule: rule?.id, said, parts, did: [], calls: ofKind(parts, 'agent').length > 0 }; const row = rowOf(n, list?.from); if (row) n.row = row;
  if (!said && n.calls) { const q = s.knowledge.find((x) => /\?$/.test(x.q) && x.q.length < 60 && x.a.length > 12 && x.a.length < 130), o = s.conversations.map((x) => s.contacts.find((y) => y.id === x.contactId)).find((x) => !!x && x.id !== who.id && !x.dnd && !!x.firstName && !given.has(x.id)); if (q && o) n.asks = { who: o.id, q: q.q, a: q.a }; } return (k.live = n);
}
/** What stands about them in his list already. */
function rowOf(l: Live, from?: ID): Live['row'] {
  const l0 = ofKind(l.parts, 'object'); for (const p of from ? [...l0].sort((a, b) => Number(b.from === from) - Number(a.from === from)) : l0) { const x = S().lists.find((y) => y.id === p.from), f = x?.fields.find((y) => y.type === 'customer'), r = f && x!.rows.find((y) => y.values[f.id] === l.who); if (r) return { list: x!.id, id: r.id, fresh: false }; } return undefined;
}
/** Two words out of it: "Boiler, Weil-McLain". */
export function knows(l: Live): string {
  const x = S().lists.find((y) => y.id === l.row?.list), r = x?.rows.find((y) => y.id === l.row?.id); if (!x || !r) return ''; const c = S().contacts.find((y) => y.id === l.who);
  const last = c?.lastName ?? '-', of = (kind: string) => x.fields.filter((f) => f.type === kind).map((f) => String(r.values[f.id] ?? '').replace(new RegExp(`^${last}\\b[,:]?\\s*`), '').trim()).filter((v) => v.length > 2 && v.length < 27 && !v.includes(last) && !/^\d{1,2}(?::\d\d)? ?(?:AM|PM)$/i.test(v)); const l2 = of('text');
  const l3 = [...new Set(l2.length ? l2 : of('choice'))]; return (`${l3[0]}${l3[1] ?? ''}`.length > 32 ? l3.slice(0, 1) : l3.slice(0, 2)).map((v, i) => (i ? v : v.replace(/^./, (w) => w.toUpperCase()))).join(', ');
}
export const once = (l: Live, what: string, f: () => void) => { if (l.did.includes(what)) return; l.did.push(what); quietly(f); };

// ── it rings ──
const RING = 'day_works';
export const rings = (l: Live) => { if (!useCall.getState().call) useCall.setState({ call: { id: RING, at: Date.now(), contactId: caller(l), way: 'in', by: 'ai', state: 'rings', lines: [], voice: false, muted: false, held: false, guest: false, did: [], about: l.said || l.asks?.q || '' } }); };
export const talks = (lines: { who: 'caller' | 'us'; text: string }[]) => useCall.setState((s) => (s.call?.id === RING ? { call: { ...s.call, state: 'talks', since: s.call.since ?? performance.now(), lines } } : {}));
export const hangsUp = () => { if (useCall.getState().call?.id === RING) useCall.setState({ call: null, open: false }); };
export const linesOf = (l: Live): { who: 'caller' | 'us'; text: string }[] => (l.asks ? [{ who: 'caller', text: l.asks.q }, { who: 'us', text: l.asks.a }] : [{ who: 'caller', text: l.said }, { who: 'us', text: `I have it, ${first(l)}. You get a text this minute.` }]);
/** Who's on the phone: the one it's all about, or somebody with a question. */
export const caller = (l: Live): ID => l.asks?.who ?? l.who;
/** It stands in the inbox. */
export const came = (l: Live) => once(l, 'came', () => { given.add(l.who); if (l.calls) S().addCall({ contactId: caller(l), direction: 'inbound', ai: true, answeredBy: S().voiceAgents[0]?.id, durationSec: 41, summary: l.said || l.asks?.q || '', lines: linesOf(l), did: ['Wrote it down'] }); else S().hear(l.who, l.said, { channel: 'whatsapp' }); });

// ── what the rule made of it ──
type Had = { visits: Set<ID>; deals: Set<ID>; rows: Set<ID> };
export const had = (): Had => { const s = S(); return { visits: new Set(s.appointments.map((x) => x.id)), deals: new Set(s.opportunities.map((x) => x.id)), rows: new Set(s.lists.flatMap((x) => x.rows.map((r) => r.id))) }; };
export function made(l: Live, was: Had): void {
  const s = S(), v = s.appointments.find((x) => !was.visits.has(x.id) && x.contactId === l.who && x.status === 'confirmed'), d = s.opportunities.find((x) => !was.deals.has(x.id) && x.contactId === l.who); if (v) l.visit = v.id; if (d) l.card = d.id;
  for (const x of s.lists) { const r = x.rows.find((y) => !was.rows.has(y.id)); if (!r) continue; if (l.parts.some((p) => p.kind === 'object' && p.from === x.id)) l.row = { list: x.id, id: r.id, fresh: true }; if (l.parts.some((p) => p.kind === 'pipeline' && p.name === x.many)) { const w = x.fields.filter((f) => f.type === 'text').map((f) => String(r.values[f.id] ?? '')).filter((v) => v.length > 3); if (w.length) l.wish = { board: x.many, what: w[w.length - 1] }; } }
}
/** What one of them on this board is worth, as a rule: the middle one. */
const usual = (board: ID) => { const l = S().opportunities.filter((x) => x.pipelineId === board && x.monetaryValue > 0).map((x) => x.monetaryValue).sort((a, b) => a - b); return l[l.length >> 1] ?? S().products.find((x) => x.kind === 'service' && x.price > 0)?.price ?? 0; };
/** Their card on his board: the one the rule made, the one that hangs there already, or a new one for this. */
export function card(l: Live, board: ID): ID {
  const s = S(), p = s.pipelines.find((x) => x.id === board), own = s.opportunities.find((x) => x.id === l.card); if (own?.pipelineId === board) return own.id; const wish = l.wish && l.wish.board === p?.name ? l.wish.what : undefined, old = wish ? undefined : s.opportunities.find((x) => x.pipelineId === board && x.contactId === l.who && x.status === 'open'); if (old) return (l.card = old.id);
  once(l, `card:${board}`, () => { const c = S().contacts.find((x) => x.id === l.who); if (p) l.card = S().addOpportunity({ name: wish ?? `${c?.firstName ?? ''} ${c?.lastName ?? ''}, ${(ruleOf(l.rule)?.name ?? p.name).replace(/^[A-Z](?=[a-z ])/, (x) => x.toLowerCase())}`, contactId: l.who, pipelineId: p.id, stageId: [...p.stages].sort((a, b) => a.order - b.order)[0].id, monetaryValue: wish ? 12400 : usual(board), source: l.calls ? 'Phone' : 'WhatsApp' }).id; }); return l.card ?? '';
}
export function visit(l: Live): ID {
  if (!l.visit) once(l, 'visit', () => { const s = S(), c = s.calendars[0], at = c && s.freeTimes(c.id, 1, 60)[0]; if (c && at) l.visit = s.addAppointment({ calendarId: c.id, contactId: l.who, title: c.name, startTime: new Date(at).toISOString(), endTime: new Date(at + 36e5).toISOString() }).id; }); return l.visit ?? '';
}
export function bill(l: Live): ID {
  once(l, 'bill', () => { const s = S(), p = s.products.find((x) => x.kind === 'service' && x.price > 0) ?? s.products.find((x) => x.price > 0); if (p) l.bill = s.addInvoice({ contactId: l.who, name: p.name, items: [{ name: p.name, unitPrice: p.price, qty: 1 }] }).id; }); return l.bill ?? '';
}
/** It's over, or he left: whoever wants can talk to this customer like to every other one, and he sees with his own eyes again. */
export function letGo(l?: Live): void { hangsUp(); if (l) given.delete(l.who); if (S().viewAs) S().setViewAs(''); }
