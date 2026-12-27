/**
 * ACT 4, NOW WATCH IT WORK (Chaim, Dec 27: "I want people to actually experience the platform", "how the different components connect"; his own wish for the end of it: "everything in one place, so simple").
 * A customer of theirs calls with the very thing his trade is about, and exactly the parts that were just built run, one after the other: it picks up, it knows who that is, the rule goes box by box, the visit, the
 * card and the row it made stand on their pages, and in the end all of it is in the one inbox. What happens is in live.ts, and it stays in his Kleegr. `node scripts/check-works.mjs` plays it in all trades.
 */
import { payWay } from '@/store/payWay';
import type { Part } from '@/assistant/plan';
import { near } from '@/canvas/near';
import { moneyCovered } from '@/data/settings';
import type { Act, Ctx, Stop } from '@/director/types';
import { somebody } from '@/modules/automations/cast';
import { endTrial, playThrough, seeAll, usePlay } from '@/modules/automations/play';
import { light as lit } from '@/people/lit';
import { spoken } from '@/store/base';
import { useStore } from '@/store/useStore';
import type { ID, Workflow } from '@/types';
import { nowIndustry } from '@/store/industry';
import { all, counts, empty, glow, rise } from '../build/raise';
import { Own, usePlanView } from '../build/Plan';
import { numbersPage, runs } from '../build/up';
import { bill, caller, came, card, first, had, hangsUp, knows, letGo, linesOf, live, made, once, rings, ruleOf, talks, visit, type Live, onBoard } from './live';

const S = useStore.getState, usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
const inbox = (l: Live, who = l.who) => { const id = S().conversations.find((x) => x.contactId === who)?.id; return id ? { id } : 'conversations.list'; };
const at = (id?: ID) => all('[data-id]').find((e) => e.dataset.id === id && e.offsetParent !== null) ?? all('[data-id]').find((e) => e.dataset.id === id);
/** It comes in where one looks: big, bright, and then it's simply there. */
async function shows(c: Ctx, id: ID | undefined, fresh: boolean) { if (!id) return; await c.wait(260); const e = at(id); if (e) { if (fresh) rise(e, 0, 26); glow(e, 80, '124 58 237', 1500); } await c.point(e?.tagName === 'TR' ? e.querySelector<HTMLElement>('td:nth-child(2)') ?? e : { id }); /* a row is wider than the page: to its beginning */ }
/** A rule goes box by box with somebody, the texts on a phone; at most so long. Whoever cuts in ends the test, what it did so far stays. */
async function goes(c: Ctx, w: Workflow, who: ID, most: number) { try { await Promise.race([playThrough(w.id, who, { pace: 560 * (c.voice ? 1.15 : 1), signal: c.signal, alone: true }), c.wait(most)]); await c.wait(900); }
  finally { /* cut in the middle, or too long: what's left until it has to wait still happens, only nobody watches */ const id = usePlay.getState().trial?.runId; for (let i = 0; id && i < 30; i++) { const r = S().runs.find((x) => x.id === id); if (!r || r.endedAt || r.waitsForReply || r.at > Date.now()) break; S().stepRun(r.id); } endTrial(); } }

/** What each part does in this case, on its own page. undefined: here it has nothing to do. */
function stopOf(p: Part, l: Live, name: (w: string) => string): Stop | undefined {
  const base = { id: p.id, name: p.name };
  if (p.kind === 'pipeline') return { ...base, light: 'paper', page: () => { S().setBoard({ pipeline: p.from, words: '', table: false }); const n = S().opportunities.length; lit({ card: card(l, p.from!) }); if (S().opportunities.length > n) l.did.push(`fresh:${p.id}`); return '/opportunities'; },
    say: () => (yesOf(p) ? `"${p.name}" has ${name('the')} card already. And here it stops, because it needs your yes.` : !l.did.includes(`fresh:${p.id}`) && !fresh(l, p) ? `"${p.name}": ${first(l)} is on it, too. One look, and you know.` : `And on your board ${name('the')} card stands already. Nobody typed that in.`),
    do: async (c) => { await shows(c, l.card, l.did.includes(`fresh:${p.id}`)); await c.wait(900); const to = yesOf(p); if (to && l.card && !l.did.includes('yes')) { once(l, 'yes', () => S().moveOpportunity(l.card!, to)); await c.wait(200); await shows(c, l.card, false); } await c.wait(500); } };
  if (p.kind === 'object') { if (!l.row || l.row.list !== p.from) return undefined; const what = knows(l); return { ...base, light: 'person', page: `/lists/${p.from}`, say: l.row.fresh ? `"${p.name}" has it too, with every word.` : `It knows who that is. ${name('The')} page is open already${what ? `: ${what}` : ''}.`, do: async (c) => { await shows(c, l.row?.id, !!l.row?.fresh); await c.wait(900); } }; }
  if (p.kind === 'calendar') return visitStop(l, name, p.id);
  if (p.kind === 'bill') return { ...base, light: 'coin', least: 2600, page: () => { S().setFocus('invoice', bill(l)); return '/payments'; }, say: () => `All done? The bill goes out, and ${first(l)} pays ${payWay(l.bill ?? '') === 'bank' ? 'right from the bank' : 'on the phone'}. ${usd(S().invoices.find((x) => x.id === l.bill)?.total ?? 0)}, it's yours.`,
    do: async (c) => { const id = bill(l); S().setFocus('invoice', id); await c.wait(900); once(l, 'sent', () => S().sendInvoice(id, { channel: 'sms' })); await c.wait(1500); once(l, 'paid', () => S().payInvoice(id, payWay(id))); await c.wait(150); await c.point({ text: 'Paid' }); await c.wait(900); } };
  if (p.kind === 'sees') { const u = seesLess(); if (!u) return undefined; const f = u.name.split(' ')[0], covered = moneyCovered({ ...S(), viewAs: u.id }); return { ...base, light: 'person', least: 5200, page: (c) => { S().setViewAs(u.id); c.signal.addEventListener('abort', () => S().setViewAs(''), { once: true }); return '/opportunities'; }, say: `${f} opens the same page${covered ? ', and sees no money' : ', and sees only what\'s for him'}. You didn't have to say a word.`.replace('for him', `for ${f}`) }; }
  if (p.kind === 'report') return { ...base, light: 'star', least: 2800, page: () => numbersPage(p), say: 'And you? You open one page, and you know how all of it is doing.', do: async (c) => { await c.wait(300); const l2 = all('[data-tour="dashboard.page"] section[data-widget],[data-tour="reporting.tabs"] [data-id^="part_"]').slice(0, 6); l2.forEach((e, i) => { const n = [...e.querySelectorAll<HTMLElement>('p')].find((x) => /text-\[(?:28|30|32)px\]/.test(x.className)); empty(n); counts(n, 900, 200 + i * 180); glow(e, i * 180); }); await c.wait(2000); } };
  return undefined;
}
const visitStop = (l: Live, name: (w: string) => string, id = 'visit'): Stop => ({ id, name: 'The calendar', light: 'calendar', page: () => { lit({ visit: visit(l) }); return '/calendars'; }, say: () => { const v = S().appointments.find((x) => x.id === visit(l)); return `It's in the calendar${v ? `: ${spoken(v.startTime)}` : ''}. ${name('The')} hour is taken, and nobody can book it twice.`; }, do: async (c) => { lit({ visit: visit(l) }); await shows(c, l.visit, true); await c.wait(900); } });
/** The board it stops on comes right behind the rule. */
const waits = (p: Part) => p.kind === 'pipeline' && !!yesOf(p);
/** The rule made it a moment ago. */
const fresh = (l: Live, p: Part) => !!l.card && l.did.includes('ran') && S().opportunities.find((x) => x.id === l.card)?.pipelineId === p.from && Date.now() - +new Date(S().opportunities.find((x) => x.id === l.card)!.createdAt) < 12e4;
/** A board where something waits for the boss. */
const yesOf = (p: Part): ID | undefined => S().pipelines.find((x) => x.id === p.from)?.stages.find((x) => /your yes|approv/i.test(x.name))?.id;
/** Somebody of his who doesn't see everything: without money if there is one, else only his own. */
const seesLess = () => { const s = S(), l = s.users.filter((u) => !u.isCurrentUser && u.role !== 'admin'); return l.find((u) => moneyCovered({ ...s, viewAs: u.id })) ?? l.find((u) => u.sees === 'own') ?? l.find((u) => u.field); };

function stopsOf(c: Ctx): Stop[] {
  const l = live(c), w = ruleOf(l.rule), main = l.parts.find((p) => p.kind === 'automation' && p.from === l.rule), agent = l.parts.find((p) => p.kind === 'agent'), name = (x: string) => (x === 'The' ? `${first(l)}'s` : `${first(l)}'s`), out: Stop[] = [];
  // it comes in
  const f = S().contacts.find((x) => x.id === caller(l))?.firstName ?? 'Somebody', talk = () => S().conversations.some((x) => x.contactId === caller(l)); if (l.said || l.asks) out.push({ id: agent?.id ?? 'comes', name: l.calls ? 'The call' : 'The message', page: () => { if (talk()) S().setFocus('conversation', caller(l)); return '/conversations'; }, light: l.calls ? 'phone' : 'message', least: 3400, say: l.calls ? `Now watch. ${f} calls, and you can't pick up.` : `Now watch. ${f} writes, and you're busy.`,
    do: async (c2) => { if (l.calls && !l.did.includes('came')) { try { rings(l); await c2.wait(1700); const t = linesOf(l); talks(t.slice(0, 1)); await c2.wait(Math.max(2200, t[0].text.length * 48)); talks(t); await c2.wait(Math.max(2600, t[1].text.length * 42)); } finally { hangsUp(); came(l); } } else { await c2.wait(700); came(l); } S().setFocus('conversation', caller(l)); if (l.calls) await c2.go('/conversations'); await c2.wait(250); await c2.point(inbox(l, caller(l))); await c2.wait(800); } });
  const knew = l.row && !l.row.fresh ? l.parts.find((p) => p.kind === 'object' && p.from === l.row!.list) : undefined, before = knew && stopOf(knew, l, name); if (before && l.said) out.push(before);
  // the rule goes
  if (w) out.push({ id: main?.id ?? 'goes', name: `"${w.name}"`, page: `/automations/workflow/${w.id}`, light: 'gear', say: l.said ? `"${w.name}" heard that, and goes. Nobody pressed anything.` : w.triggers?.[0]?.kind === 'call.missed' ? `And whoever hangs up too early? "${w.name}" writes to them right away.` : `${l.asks ? 'And look: ' : ''}${l.asks ? low(w.triggers?.[0]?.label ?? 'something happens') : w.triggers?.[0]?.label ?? 'It happens'}. "${w.name}" sees it, and goes. Nobody pressed anything.`,
    do: async (c2) => { if (l.did.includes('ran')) { seeAll(w.id, 0.4); runs(w.id); await c2.wait(2400); return; } const was = had(); l.did.push('ran'); await c2.wait(500); try { await goes(c2, w, l.who, 17_000); } finally { made(l, was); draws(l); } } });
  // what came of it, page by page
  const rest = l.parts.filter((p) => p !== main && p !== agent && p !== knew).sort((a, b) => Number(waits(b)) - Number(waits(a)));
  if (!l.parts.some((p) => p.kind === 'calendar') && w?.steps?.some((x) => x.kind === 'appointment')) out.push({ ...visitStop(l, name), skip: () => !l.visit });
  for (const p of rest) {
    if (p.kind === 'automation') { const o = ruleOf(p.from); if (o) out.push({ id: p.id, name: `"${p.name}"`, page: `/automations/workflow/${o.id}`, light: 'gear', say: /your yes|approv/i.test(o.triggers?.[0]?.label ?? '') ? 'Meanwhile something comes in that costs a lot. That one asks you first, by itself.' : meanwhile(o), do: async (c2) => { if (l.did.includes(o.id)) { runs(o.id); await c2.wait(2000); return; } l.did.push(o.id); await c2.wait(500); await goes(c2, o, somebody(o).id, 9000); } }); continue; }
    if (p.kind === 'pipeline' && !onBoard(l, p)) continue; const s = p.kind === 'object' ? lateRow(p, l, name) : stopOf(p, l, name); if (s) out.push(s);
  }
  out.push({ id: 'whole', name: 'All in one place', page: () => { S().setFocus('conversation', l.who); return '/conversations'; }, light: 'message', least: 3600, say: `${l.said ? (l.calls ? 'One call' : 'One message') : 'You did nothing'}, and all of that ran by itself. And it's all here, in one place.`,
    do: async (c2) => { lit({}); S().setFocus('conversation', l.who); await c2.wait(400); const t = all('[data-tour="conversations.thread"]')[0]; t?.scrollTo?.({ top: 0, behavior: 'smooth' }); await c2.wait(1300); t?.scrollTo?.({ top: t.scrollHeight, behavior: 'smooth' }); await c2.wait(700); await c2.point(inbox(l)); await c2.wait(600); } });
  // he looks with his own eyes again on the page behind it
  return out.map((s) => (l.parts.find((p) => p.id === s.id)?.kind === 'sees' ? s : { ...s, page: (c2: Ctx) => { if (S().viewAs) S().setViewAs(''); near.hold(60_000); return typeof s.page === 'function' ? s.page(c2) : s.page; } }));
}
/** Whether the rule put something into this list one only knows when it went. */
const lateRow = (p: Part, l: Live, name: (w: string) => string): Stop => ({ id: p.id, name: p.name, light: 'paper', page: `/lists/${p.from}`, skip: () => l.row?.list !== p.from, say: () => (stopOf(p, l, name)?.say as string) ?? '', do: async (c) => { await stopOf(p, l, name)?.do?.(c); } });
const low = (t: string) => (/^(?:I|WhatsApp)\b/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1));

export const act: Act = {
  id: 'works', title: 'Now watch it work', Own, stops: stopsOf,
  begins: (c) => { now = live(c); order = stopsOf(c).map((s) => s.id); usePlanView.setState({ said: [], name: c.knows.name || nowIndustry()?.label || '' }); draws(now); },
  ends: () => { endTrial(); near.hold(0); lit({}); letGo(now); usePlanView.setState({ parts: [], shown: 0 }); },
};
/** The other automation he has built, in a sentence somebody would say. */ const meanwhile = (o: Workflow) => { const w = o.triggers?.[0]?.label ?? '', m = w.match(/^It moves to (.+)$/i); return m ? `And see, one of them just moved to "${m[1]}". "${o.name}" goes by itself, too.` : `Meanwhile: ${low(w || 'something happens')}. That one goes by itself, too.`; };
let now: Live | undefined, order: string[] = [];
/** The small line under the light: exactly the parts that run, a list only when something is in it for this one. */
function draws(l: Live): void { const parts = order.flatMap((id) => l.parts.find((p) => p.id === id && (p.kind !== 'object' || l.row?.list === p.from)) ?? []); usePlanView.setState({ parts, shown: parts.length }); }
export { act as works };
