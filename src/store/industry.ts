/**
 * Lane 7. The ready trades on the real store: open one, ask which one is open, and put people
 * on an order or take them off, with everything that hangs on it.
 */
import { clashes, figures, findIndustry, industryOf, planOf, INDUSTRIES, type Industry } from '@/data/industries';
import { rowsOf } from '@/data/industries/kit';
import type { ID, OwnList } from '@/types';
import { useStore } from './useStore';

const S = () => useStore.getState();
/** Turns the whole system into this trade, clean, nothing left of the one before. By key ("staffing") or by his own words. `name` puts his own name on it. */
export function openIndustry(said: string, own: { name?: string; owner?: string; town?: string } = {}): Industry | undefined {
  const x = industryOf(said) ?? findIndustry(said); if (!x) return undefined;
  const mine = Object.fromEntries(Object.entries(own).filter(([, v]) => v)); S().fitBusiness({ ...planOf(x), ...mine }, { anew: true }); return x;
}
export const nowIndustry = () => industryOf(S().plan.kit);
/** For a screen: the trade that's open. */
export const useIndustry = () => industryOf(useStore((s) => s.plan.kit));
/** What doesn't go together right now. Empty when everything's in order. */
export const whatClashes = () => clashes(nowIndustry(), S());
export const hisNumbers = () => figures(nowIndustry(), S());
/** The trades he can press with his finger, in groups. */
export const tradeButtons = () => INDUSTRIES.map((x) => ({ key: x.key, label: x.label, group: x.group }));

// ── people on an order (staffing, home care, anything with seats) ─────────
const list = (part: string): OwnList | undefined => { const many = nowIndustry()?.special.uses[part]; return S().lists.find((l) => l.many === many); };
const f = (l: OwnList, name: string) => l.fields.find((x) => x.name === name)!.id;
const who = (l: OwnList) => l.fields.find((x) => x.type === 'customer')!.id;

/** "Yes", "Asked", "No", "Came", "Didn't come" for one person on one order. The count, the board and what runs by itself go along. */
export function setSeat(order: string, contactId: ID, said: string): { has: number; asks: number } | undefined {
  const orders = list('orders'), seats = list('seats'); if (!orders || !seats) return undefined;
  const row = orders.rows.find((r) => String(r.values[orders.fields[0].id]) === String(order)); if (!row) return undefined;
  const seat = seats.rows.find((r) => String(r.values[f(seats, 'Order')]) === String(order) && r.values[who(seats)] === contactId);
  const day = said === 'No' || said === "Didn't come" ? '' : row.values[f(orders, 'Day')], on = seats.fields.find((x) => x.name === 'Works on')?.id, date = on ? { [on]: day } : {};
  if (seat) S().updateRow(seats.id, seat.id, { [f(seats, 'Said')]: said, ...date }); else S().addRow(seats.id, { [f(seats, 'Order')]: order, [who(seats)]: contactId, [f(seats, 'Said')]: said, ...date, [f(seats, 'Gets there')]: String(S().contacts.find((c) => c.id === contactId)?.customFields['Gets there'] ?? '') });
  const now = list('seats')!, has = now.rows.filter((r) => String(r.values[f(now, 'Order')]) === String(order) && ['Yes', 'Came'].includes(String(r.values[f(now, 'Said')]))).length, asks = Number(row.values[f(orders, 'Asks for')]);
  S().updateRow(orders.id, row.id, { [f(orders, 'Has')]: has });
  const card = S().opportunities.find((o) => o.customFields?.row === row.id && o.status === 'open'), pipe = S().pipelines.find((p) => p.id === card?.pipelineId);
  if (card && pipe) { const full = pipe.stages.find((s) => /^filled$/i.test(s.name)), asking = pipe.stages.find((s) => /waiting for a yes/i.test(s.name)), to = has >= asks ? full : card.stageId === full?.id ? asking : undefined; if (to && to.id !== card.stageId) S().moveOpportunity(card.id, to.id); }
  return { has, asks };
}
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
