/**
 * WHAT KLEEGR IS, IN 45 SECONDS (Chaim, Dec 27, 1:22 PM: "We have to have a general overview of what Kleegr is all about so it could basically show you a general overview before we go into a deep dive"). On the real pages, one thing
 * after the other, one short line each: somebody new of his own trade comes, and one follows that one customer from the first call to the money. The order is the one in which people understand it: the inbox, all of one person on one
 * page, the board, and only then the rest. It needs no model and no server, so it begins at once; whoever told his trade and his name finds both in it. With every page its line comes into his small menu.
 */
import { billed, boardOf, carded, comes, hangsUp, her, knows, lands, lit, moved, pays, picksUp, reminder, reminds, rings, sends, talkOf, type Kept } from '@/acts/tour/her';
import { all, counts, empty, glow } from '@/acts/build/raise';
import { nowIndustry } from '@/store/industry';
import type { Hands, Notes, PlanScene } from '../index';
import { small } from '../small';
import { comer, others } from './comers';
import { at, calm, knowsOf, lights, low, nameOf, S, saying, stands } from './stage';

/** The one customer, the same in every scene. A new business: somebody new comes. */
const keep: Record<string, unknown> = {}; let of = '';
export function who(n: Notes): Kept { const key = `${S().plan.kit ?? ''} ${n.does}`; if (key !== of) { delete keep.her; of = key; } const k = knowsOf(n); return her({ keep, knows: k }, comer(n, S().plan.kit ?? '', k)); }
/** Before anybody is made: only the name, for the lines. */
export const first = (n: Notes) => { const k = knowsOf(n); return comer(n, S().plan.kit ?? '', k); };
export const again = (): void => { delete keep.her; of = ''; others(); };
const MENU = { inbox: '/conversations', person: '/contacts', board: '/opportunities', day: '/calendars', rule: '/automations?tab=workflows', paid: '/payments?tab=invoices' };
const scene = (x: Omit<PlanScene, 'need' | 'why'> & { why?: string; need?: string }): PlanScene => ({ why: 'what Kleegr is', need: '', ...x });

/** Did it ask him for his business? Only then it says why. */
const asked = (n: Notes) => n.said.some((x) => x.who === 'you' && /\?/.test(x.text) && /what do you do|for a living|(?:what|which|kind of|type of|your) (?:\w+ ){0,3}business|how many/i.test(x.text));
/** His first page, the moment his business is known: so he sees at once why he was asked. */
const yours = (n: Notes): PlanScene => scene({ id: 'o.yours', page: '/', what: 'his own company stands there, with his name', say: asked(n) ? (nameOf(n) ? `That\u2019s why I asked. This is ${nameOf(n)} now.` : 'That\u2019s why I asked. Now it looks like yours.') : nameOf(n) ? `This is ${nameOf(n)} now.` : 'Now it looks like yours.', secs: 4, async do(h) { calm(); await h.go('/'); await numbers(h); await h.wait(1100); return 'his'; } });
/** The numbers on his first page come up one after the other. */
export async function numbers(h: Hands): Promise<void> { const l = () => all('[data-shell] main section[data-widget]'); await stands(h, () => l().length > 1); l().slice(0, 6).forEach((e, i) => { const b = all('p', e).find((x) => /text-\[(?:28|30|32)px\]/.test(x.className)); empty(b); counts(b, 700, 120 + i * 130); glow(e, i * 130, '109 61 245', 1100); }); await h.wait(1500); }

export function overview(n: Notes, /** Only the first look, because his headache waits: the one inbox, and all of one person. */ short = false): PlanScene[] {
  const w = first(n), f = w.first, he = w.she ? 'she' : 'he', his = w.she ? 'her' : 'his', one = low(S().plan.work?.one ?? 'job'), thing = /^(?:job|project|order|loan|file|case|deal|matter|rental|move|ride|load|visit|repair|policy|sale)$/.test(one) ? one : 'job';
  const inbox = scene({ id: 'o.inbox', page: '/conversations', what: `${f} calls, writes on WhatsApp and sends an email, and all of it lands in one line of the inbox`, say: 'You get the call, the WhatsApp and the email in one.', secs: 8, async do(h) {
    const k = who(n), row = () => at(talkOf(k.id)), was = k.said.includes('email'); calm(); small.add(MENU.inbox); if (was) S().setFocus('conversation', k.id); await h.go('/conversations'); await h.wait(250);
    if (!was) { try { rings(k); await h.wait(1000); picksUp(k); await h.wait(900); } finally { hangsUp(); } comes(k, 'call'); S().setFocus('conversation', k.id); await h.wait(60); await lights(h, row, { fresh: true }); await h.wait(700); for (const x of ['whatsapp', 'email'] as const) { comes(k, x); await h.wait(60); await lights(h, row); await h.wait(1000); } } else { await lights(h, row); await h.wait(900); }
    await h.wait(900); return talkOf(k.id) && (await stands(h, row, 400)) ? `${f}'s call, WhatsApp and email stand in one line.` : ''; } });
  const person = scene({ id: 'o.person', page: '/contacts', what: `${f}'s page: who ${he} is, what ${he} wants, every word`, say: `You see everything about ${f} on one page.`, secs: 6, async do(h) {
    const k = who(n); calm(); comes(k, 'call'); comes(k, 'whatsapp'); comes(k, 'email'); small.add(MENU.person); S().setFocus('contact', k.id); await h.go('/contacts'); if (!(await stands(h, () => all('[data-tour="contacts.detail"]')[0]))) return ''; await h.wait(700);
    knows(k); await h.wait(150); const l = Object.values(k.way.about); await lights(h, () => saying(String(l[0]), '[data-tour="contacts.detail"]')); await h.wait(800); await lights(h, () => saying(k.way.whatsapp)); await h.wait(1900); return `${f}'s page has every word on it.`; } });
  const board = scene({ id: 'o.board', page: '/opportunities', what: `${f}'s card comes onto the board and moves, and what stands too long carries a sign`, say: `You see where every ${thing} stands.`, secs: 8, async do(h) {
    const k = who(n), b = boardOf(k); if (!b) return ''; calm(); small.add(MENU.board); S().setBoard({ pipeline: b.id, words: '', table: false }); await h.go('/opportunities'); await h.wait(500);
    const fresh = !k.said.includes('card'), id = carded(k); await h.wait(60); if (!(await lights(h, id, { fresh }))) return ''; await h.wait(1100); const to = k.way.steps[1]; if (to !== undefined && fresh) { moved(k, to); await h.wait(60); await lights(h, id, { fresh: true }); await h.wait(1100); }
    await lights(h, () => all('[data-shell] main [data-tour="opportunities.card"] [data-label="label_long"]').find((e) => { const r = e.getBoundingClientRect(), m = document.querySelector('[data-shell] main')!.getBoundingClientRect(); return r.right < m.right && r.bottom < m.bottom; }) ?? at(id), { ms: 1900 }); await h.wait(1900); return `${f}'s card stands on the board.`; } });
  const day = scene({ id: 'o.day', page: '/calendars', what: `the visit with ${f} lands in the calendar`, say: `${f} picked a day, and it\u2019s in your calendar.`, secs: 5, async do(h) { const k = who(n), fresh = !k.visit; calm(); small.add(MENU.day); if (!fresh) lit({ visit: k.visit }); await h.go('/calendars'); await h.wait(500); const id = lands(k); lit({ visit: id }); await h.wait(60); if (!(await lights(h, id, { fresh }))) return ''; await h.wait(2300); return `${f} is in the calendar.`; } });
  const rule = scene({ id: 'o.rule', page: '/automations', what: 'the reminder goes out by itself', say: `${f} gets a reminder, and you didn\u2019t write it.`, secs: 6, async do(h) {
    const k = who(n), r = reminder(k); if (!r) return ''; calm(); small.add(MENU.rule); await h.go(`/automations/workflow/${r.id}`); await h.wait(900); await lights(h, r.trigger); await h.wait(1100); await lights(h, r.step); await h.wait(700); reminds(k); await h.wait(500);
    S().setFocus('conversation', k.id); await h.go('/conversations'); const last = () => S().messages.filter((m) => m.conversationId === talkOf(k.id)).pop()?.body ?? ''; await lights(h, () => saying(last()), { fresh: true }); await h.wait(1700); return k.said.includes('reminder') ? `The reminder to ${f} went out by itself.` : ''; } });
  const paid = scene({ id: 'o.paid', page: '/payments', what: `the bill goes out and ${f} pays`, say: k_(w.pays) ? `The bill goes out by itself, and ${f} paid it.` : `The bill goes out, and ${he} pays on ${his} phone.`, secs: 6, async do(h) {
    const k = who(n); calm(); small.add(MENU.paid); S().setFocus('invoice', billed(k)); sends(k); await h.go('/payments'); await h.wait(300); if (!(await stands(h, () => all('[data-tour="payments.invoiceDetail"]')[0]))) return ''; await h.wait(1500); pays(k); await h.wait(80); await lights(h, () => all('[data-tour="payments.invoiceDetail"] span').find((e) => /^paid$/i.test((e.textContent ?? '').trim())) ?? all('[data-tour="payments.invoiceDetail"]')[0]); await h.wait(2000); return S().invoices.find((x) => x.id === k.bill)?.status === 'paid' ? `${f}'s bill is paid.` : ''; } });
  const whole = scene({ id: 'o.whole', page: '/', what: 'his first page: how all of it stands', say: 'In the morning you see your whole business here.', secs: 5, async do(h) { calm(); lit({}); await h.go('/'); await numbers(h); await h.wait(1700); return 'All of it stands on the first page.'; } });
  const l = nowIndustry() && n.does ? [yours(n), inbox, person, board, day, rule, paid, whole] : [inbox, person, board, day, rule, paid, whole]; return short ? l.filter((x) => ['o.inbox', 'o.person'].includes(x.id)) : l;
}
/** A big one doesn't pay alone on a phone. */ const k_ = (pays?: string) => !!pays;
