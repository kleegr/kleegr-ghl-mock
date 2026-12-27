/**
 * Lane 7. The ready trades on the real store: open one, ask which one is open, and put people
 * on an order or take them off, with everything that hangs on it.
 */
import { setClock } from '@/data/clock';
import { clashes, figures, findIndustry, industryOf, planOf, INDUSTRIES, type Industry } from '@/data/industries';
import { sizes } from '@/data/industries/deep';
import type { Size } from '@/data/industries/kit';
import { door } from '@/data/industries/made/link';
import { rowsOf, whenFrom } from '@/data/industries/kit';
import { madePeople, madeRows } from '@/data/making';
import { trade } from '@/data/industries/fits';
import { teamWay } from '@/data/industries/ways';
import { baseOf, MOST, teamOf, type Made } from '@/data/team';
import type { ID, OwnList } from '@/types';
import { planAhead } from './account';
import { hisWords } from './parts';
import { useStore } from './useStore';

const S = () => useStore.getState();
sizes.now = (key) => { const p = S().plan; return key && p.kit === key ? p.size ?? '' : ''; }; sizes.places = (key) => { const p = S().plan; return key && p.kit === key ? p.told?.places : undefined; }; sizes.how = (key) => { const p = S().plan; return key && p.kit === key ? p.told?.how : undefined; };
let just: { x: Industry; name: string; key: string; rev: number; messages: unknown; lists: unknown; plan: unknown; clock: unknown; at: number } | undefined;
/** In the visit his business stands there as big as he said, with his name, his people and what was built (agents/builder/opens.ts). `opens`: that one is open, and it's his: whoever says the same trade once more opens nothing, or every number would
 * be another one a minute later. `again`: something better was written about it; it's taken as long as nothing is built. */
/** `comes`: his trade is known this very second, and his whole sentence with it: his Kleegr opens once, as big as he said, and not the plain one first and his a moment later (HANDS, Dec 27: half of the wait behind the first sentence). */
export const hisWay: { opens: (key: string) => boolean; again: () => void; comes: (key: string, said: string, size: { people?: number; jobs?: number; places?: number }) => void } = { opens: () => false, again: () => undefined, comes: () => undefined };
/** Turns the whole system into this trade, clean, nothing left of the one before. By key ("staffing") or by his own words. `name` puts his own name on it, and the one he said before (made/link.ts) goes on by itself. */
export function openIndustry(said: string, given: { name?: string; owner?: string; town?: string } = {}, size: Size | '' = '', places?: number, how?: Industry['how']): Industry | undefined {
  const found = industryOf(said, '') ?? findIndustry(said), x = found && industryOf(found.key, size, size ? places : undefined, size ? how : undefined); if (!x) return undefined; if (!size && !given.name && !given.owner && !given.town && hisWay.opens(x.key)) return nowIndustry(); const own = { ...given, name: given.name || door.name(x.key) }, plain = !given.name && !given.owner && !given.town;
  const same = just && just.x === x && just.name === own.name && plain && just.rev === S().demoRevision && just.messages === S().messages && just.lists === S().lists && just.plan === S().plan && just.clock === S().clock && performance.now() - just.at < 4000; if (same) return x; // pressed twice, or the row and the voice at once: it stands there already
  setClock(); // first today, then his days: they count from now, also when the last one was somewhere in next week
  const mine = Object.fromEntries(Object.entries(own).filter(([, v]) => v)); S().fitBusiness({ ...planOf(x), ...mine }, { anew: true }); just = !plain ? undefined : { x, name: own.name, key: x.key, rev: S().demoRevision, messages: S().messages, lists: S().lists, plan: S().plan, clock: S().clock, at: performance.now() }; return x;
}
/** Gets this one ready while something else is on the screen. */
export const readyIndustry = (key: string, size: Size | '' = '') => { const x = industryOf(key, size); if (x) planAhead(() => planOf(x)); };
export const nowIndustry = () => industryOf(S().plan.kit);
/** For a screen: the trade that's open. */
export const useIndustry = () => industryOf(useStore((s) => s.plan.kit));
/** What doesn't go together right now. Empty when everything's in order. */
export const whatClashes = () => clashes(nowIndustry(), S());
export const hisNumbers = () => figures(nowIndustry(), S());
/** So many new customers, everyone somebody else, for the business that's open. `said`: his own word for them ("tenants", "workers"). They don't stand anywhere yet. */
const pays = () => nowIndustry()?.kit(whenFrom(Date.now())).roles[0];
export const newPeople = (n: number, said = '', where = '') => madePeople(n, S(), { said, main: pays(), where });
/** So many more lines for one of his own lists. */
export const newRows = (n: number, l: OwnList) => madeRows(n, l, S(), Date.now(), pays());
/** The trades he can press with his finger, in groups. */
export const tradeButtons = () => INDUSTRIES.map((x) => ({ key: x.key, label: x.label, group: x.group }));

/**
 * Him alone, or so many people: `n` = 1 is just him, 6 are six who work for him. `what`: his own word for them ("loan officers"), `names`: who they are, when he said it.
 * One write in the store. `made`: what really stands there now, short, each with its page.
 */
export function haveTeam(n: number, o: { what?: string; names?: string[] } = {}): { n: number; one: string; many: string; made: Made[] } {
  const s = S(), x = nowIndustry(); if (x?.deep && n > 5) { const t = s.users.filter((u) => !u.isCurrentUser); return { n: Math.max(t.length, Math.round(n)), one: 'person', many: 'people', made: [{ say: `${t.length} people with their roles: ${t.slice(0, 4).map((u) => `${u.name.split(' ')[0]}, ${(u.title ?? '').toLowerCase()}`).join('; ')}`, path: '/settings/staff' }, { say: 'the crews behind them check in by WhatsApp', path: '/settings/staff' }] }; } // a big one stands there with its roles already: a number doesn't make them over
  const asked = o.names?.length && n <= 1 ? o.names.length : n <= 1 ? 0 : Math.round(n), way = { ...teamWay(x?.key ?? '', Math.min(MOST, asked), o.what, o.names), people: (hisWords(s).Contacts ?? 'customers').toLowerCase().replace(/^contacts$|.* and .*/, 'customers'), main: x?.kit(whenFrom(Date.now())).roles[0], base: s.plan.way?.base ?? baseOf(s) }, { patch, made, team } = teamOf(s, way);
  useStore.setState({ ...(patch as object), plan: { ...s.plan, way }, ...(team.some((u) => u.id === s.viewAs) || !s.viewAs ? {} : { viewAs: '' }) });
  return { n: team.length, one: way.one, many: way.many, made };
}

// ── people on an order (staffing, home care, anything with seats) ─────────
const list = (part: string): OwnList | undefined => { const many = nowIndustry()?.special.uses[part]; return S().lists.find((l) => l.many === many); };
const f = (l: OwnList, name: string) => l.fields.find((x) => x.name === name)!.id;
const who = (l: OwnList) => l.fields.find((x) => x.type === 'customer')!.id;

/** "Yes", "Asked", "No", "Came", "Didn't come" for one person on one order. The count, the names on the order and the board follow by themselves. */
export function setSeat(order: string, contactId: ID, said: string): { has: number; asks: number } | undefined {
  const orders = list('orders'), seats = list('seats'), row = orders && orderRow(orders, order); if (!orders || !seats || !row) return undefined;
  const seat = seats.rows.find((r) => String(r.values[f(seats, 'Order')]) === String(order) && r.values[who(seats)] === contactId), day = said === 'No' || said === "Didn't come" ? '' : row.values[f(orders, 'Day')], on = seats.fields.find((x) => x.name === 'Works on')?.id, date = on ? { [on]: day } : {};
  if (seat) S().updateRow(seats.id, seat.id, { [f(seats, 'Said')]: said, ...date }); else S().addRow(seats.id, { [f(seats, 'Order')]: order, [who(seats)]: contactId, [f(seats, 'Said')]: said, ...date, [f(seats, 'Gets there')]: String(S().contacts.find((c) => c.id === contactId)?.customFields['Gets there'] ?? '') });
  const now = orderRow(list('orders')!, order)!; return { has: Number(now.values[f(orders, 'Has')]), asks: Number(now.values[f(orders, 'Asks for')]) };
}
const orderRow = (l: OwnList, order: string) => l.rows.find((r) => String(r.values[l.fields[0].id]) === String(order));
const names = (v: unknown) => String(v ?? '').split(/,\s*/).map((x) => x.trim()).filter(Boolean);
/** Orders and shifts always say the same, whoever changed one of them: a finger, the assistant, or an automation that takes a name out. */
let busy = false;
useStore.subscribe((s, was) => {
  if (busy || s.lists === was.lists || s.plan !== was.plan || nowIndustry()?.special.view !== 'shifts') return;
  const orders = list('orders'), seats = list('seats'), before = was.lists.find((l) => l.id === orders?.id); if (!orders || !seats) return; busy = true;
  try {
    const nameF = orders.fields.find((x) => x.name === 'Who comes')?.id;
    for (const o of orders.rows) {
      const no = String(o.values[orders.fields[0].id]), old = before?.rows.find((r) => r.id === o.id);
      // somebody wrote a name in, or took one out
      if (nameF && old && old !== o && old.values[nameF] !== o.values[nameF]) { const a = names(old.values[nameF]), b = names(o.values[nameF]), by = (last: string) => s.contacts.find((c) => c.lastName.toLowerCase() === last.toLowerCase())?.id; b.filter((x) => !a.includes(x)).forEach((x) => { const id = by(x); if (id) setSeat(no, id, 'Yes'); }); a.filter((x) => !b.includes(x)).forEach((x) => { const id = by(x); if (id) setSeat(no, id, 'No'); }); }
      const on = list('seats')!.rows.filter((r) => String(r.values[f(seats, 'Order')]) === no && ['Yes', 'Came'].includes(String(r.values[f(seats, 'Said')]))), has = on.length, asks = Number(o.values[f(orders, 'Asks for')]), who_ = on.map((r) => s.contacts.find((c) => c.id === r.values[who(seats)])?.lastName ?? '').filter(Boolean).join(', ');
      if (Number(o.values[f(orders, 'Has')]) !== has || (nameF && names(o.values[nameF]).sort().join() !== names(who_).sort().join())) S().updateRow(orders.id, o.id, { [f(orders, 'Has')]: has, ...(nameF ? { [nameF]: who_ } : {}) });
      const card = S().opportunities.find((x) => x.customFields?.row === o.id && x.status === 'open'), pipe = S().pipelines.find((p) => p.id === card?.pipelineId); if (!card || !pipe || !asks) continue;
      const full = pipe.stages.find((x) => /^filled$/i.test(x.name)), asking = pipe.stages.find((x) => /waiting for a yes/i.test(x.name)), to = has >= asks ? full : card.stageId === full?.id ? asking : undefined; if (to && to.id !== card.stageId) S().moveOpportunity(card.id, to.id);
    }
  } finally { busy = false; }
});
/** For an automation that asks "who fits": the ones who can take the place of this worker on his next order. */
trade.open = () => !!nowIndustry();
trade.whoFits = (contactId, about = []) => { const x = nowIndustry(); if (x?.special.view !== 'shifts') return []; const given = list('orders')?.rows.find((r) => about.includes(r.id)); if (given) return whoFits(String(given.values[list('orders')!.fields[0].id])).map((y) => y.contactId); const d = rowsOf(S()), mine = d.rows(x.special.uses.seats).filter((s) => s.Worker === contactId).map((s) => d.rows(x.special.uses.orders).find((o) => String(o.Order) === String(s.Order))).filter((o) => o && d.day(o.Day) >= 0).sort((a, b) => d.day(a!.Day) - d.day(b!.Day))[0]; return mine ? whoFits(String(mine.Order)).map((y) => y.contactId) : []; };
/** Takes somebody off, "didn't show up" when the day has come, otherwise "no". */
export const offTheOrder = (order: string, contactId: ID, today = false) => setSeat(order, contactId, today ? "Didn't come" : 'No');

export interface Fits { contactId: ID; name: string; why: string[]; /** Something speaks against him. */ but?: string }
/** Who can take a place on this order: right work, a card that's good that day, not on another order that day, not somebody who doesn't go back there. Reliable ones first. */
export function whoFits(order: string): Fits[] {
  const x = nowIndustry(); if (!x) return []; const d = rowsOf(S()), o = d.rows(x.special.uses.orders).find((r) => String(r.Order) === String(order)); if (!o) return [];
  const seats = d.rows(x.special.uses.seats), cards = d.rows(x.special.uses.cards), never = d.rows(x.special.uses.never), day = d.day(o.Day), days = new Map(d.rows(x.special.uses.orders).map((r) => [String(r.Order), d.day(r.Day)]));
  const need = String(o['Everybody needs'] ?? 'Nothing');
  return S().contacts.filter((c) => c.tags.includes('worker')).flatMap((c): Fits[] => {
    const mine = seats.filter((s) => s.Worker === c.id), here = mine.find((s) => String(s.Order) === String(order)); if (here && here.Said !== 'Asked') return [];
    const card = cards.find((k) => k.Worker === c.id && k.Card === need), works = c.customFields['Works as'] === o.Job; if (need !== 'Nothing' ? !card : !works) return [];
    if (mine.some((s) => s.Said === 'Yes' && s.Order !== o.Order && days.get(String(s.Order)) === day) || never.some((n) => n.Worker === c.id && n.Client === o.Client)) return [];
    const late = card && d.day(card.Ends) < day;
    return [{ contactId: c.id, name: `${c.firstName} ${c.lastName}`, why: [String(c.customFields['Works as']), ...(card && !late ? [`${need} until ${d.say(card.Ends).split(', ')[1]}`] : []), String(c.customFields['Gets there']), ...(c.tags.includes('reliable') ? ['Reliable'] : [])], ...(late ? { but: `${need} ends ${d.say(card!.Ends)}` } : c.customFields['Gets there'] === 'Needs a ride' ? { but: 'Needs a ride' } : {}) }];
  }).sort((a, b) => Number(!!a.but) - Number(!!b.but) || Number(b.why.includes('Reliable')) - Number(a.why.includes('Reliable')));
}
