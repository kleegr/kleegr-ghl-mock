/**
 * NOBODY THERE: KLEEGR SHOWS ITSELF (demo-system/ONE.md, step 1). Chaim, Dec 27, 9:02 AM: "it should play like a demo, a regular outside demo, demonstrating everything", and at 8:58: "It's too much, it's too busy."
 * So: the real Kleegr, whole and calm, one moment after the other, without a sound. The page always stands there whole (he turned the close-ups down), one thing happens on it, and one short line over it says what somebody asked
 * (words.ts). Over all of it stand the big words, "Ask me anything about Kleegr" (versions/quiet/Opening.tsx). Nothing is drawn over it, nothing flies. Every moment is another business and another part of Kleegr (words.ts, ROUND), and
 * it begins with another one every time somebody left.
 * The first touch or word: ends(). The words and the line go, Kleegr takes the whole glass and is his. Where it stands: place.ts. The frame and the line: pane.ts. Who comes: guest.ts.
 */
import type { Act, Ctx, Stop } from '@/director/types';
import { useWa } from '@/modules/whatsapp/app/state';
import { SYS } from '@/frame/parts';
import { dropCall, useCall } from '@/people/call';
import { useStore } from '@/store/useStore';
import { near as mark, useNear } from '@/canvas/near';
import { goQuiet, nav } from '@/canvas/state';
import { atOnce } from '@/utils/atOnce';
import { all, bare, counts, empty, glow, grow, one, rise, there, veil } from '../build/raise';
import { billed, boardOf, carded, comes, lands, moved, moves, pays, quietly, hangsUp, picksUp, rings, saysYes, sends, talkOf, thanks, types, when } from '../tour/her';
import { seeAll } from '@/modules/automations/play';
import { guest, home, keeps, wears } from './guest';
import { pane } from './pane';
import { isNew } from '@/look/mind';
import { small } from '@/agents/small';
import { menuOf } from '@/agents/home/Turn';
import { ROUND, saysOf, type Part, type Plays } from './words';

const S = () => useStore.getState(), MAIN = '[data-shell] main', id = (x?: string) => (x ? one(`${MAIN} [data-id="${x}"]`) : undefined);
/** It stands on the page. */
const stands = async (c: Ctx, f: () => unknown) => { for (let i = 0; i < 60 && !f(); i++) await c.wait(40); return !!f(); };
/** On a phone's list or a long page: the part that's meant is inside of its own box first. */
const near = (e: Element | null | undefined) => { e?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }); return e; };
/** The words of a message, where they stand in the talk. */
const says = (w: string) => all(`${MAIN} [data-tour="whatsapp.chat"] [data-id]`).reverse().find((e) => (e.textContent ?? '').includes(w.slice(0, 28)));

interface Moment { page: string | ((c: Ctx, x: Plays) => string); /** Behind the white, before one sees the page. */ before?(c: Ctx, x: Plays): void; /** The page is there: what has to be open on it. */ opens?(c: Ctx): void; /** All of it stands there. */ up(c: Ctx): unknown; /** What happens there. */ goes(c: Ctx, x: Plays): Promise<void>; /** How long one sees the whole page first, and the end of it (ms). */ whole?: number; stays?: number }
/** Where the next round begins. By chance the first time, then behind the last one that stood there. */
let at = Math.floor(Math.random() * ROUND.length);
const moment = (x: Plays, first: boolean): Stop => ({ id: x.trade, name: saysOf(x), view: 'kleegr', least: 0, async do(c) {
  if (isNew()) { await his(c, x); return; } const m = PARTS[x.part]; at = (ROUND.indexOf(x) + 1) % ROUND.length; pane.covers(true); await c.wait(first && !c.keep.round ? 60 : 300); c.keep.round = 1; bare(); mark.hold(6e4); /* no mark on what changes: the glass goes there itself */ useCall.setState({ call: null }); wears(c, x.trade); guest(c); m.before?.(c, x);
  await c.go(typeof m.page === 'function' ? m.page(c, x) : m.page); m.opens?.(c); pane.says(saysOf(x)); await stands(c, () => m.up(c)); await c.wait(180); pane.covers(false); await c.wait(m.whole ?? 1100); await m.goes(c, x); await c.wait(m.stays ?? 2400);
} });
/** The new look (src/look/Aisle.tsx): the word over it stops at a business, and there stands THAT business, its own first page in its own color, with its name in the menu, and then one thing happens in it. Every one looks different. */
async function his(c: Ctx, x: Plays): Promise<void> {
  const m = PARTS[x.part], home_ = () => one(`${MAIN} .hm`); at = (ROUND.indexOf(x) + 1) % ROUND.length; await c.wait(60); c.keep.round = 1; bare(); mark.hold(6e4); /* the picture of the last one stays till this one stands, all of it at once: never an empty page between two of them */ atOnce(() => { useCall.setState({ call: null }); wears(c, x.trade); small.only(menuOf()); goQuiet('/'); }); await stands(c, home_); await c.wait(120);
  const l = all(`${MAIN} .hm-main > *, ${MAIN} .hm-nums > *`); l.forEach((e, i) => rise(e, Math.min(i, 9) * 70, 22, 0.45)); if (x.part === 'alone' || x.part === 'numbers') { await c.wait(5200); return; } await c.wait(3200);
  guest(c); m.before?.(c, x); await c.go(typeof m.page === 'function' ? m.page(c, x) : m.page); m.opens?.(c); await stands(c, () => m.up(c)); await c.wait(700); await m.goes(c, x); await c.wait(1500);
}
/** What's meant is in sight, and one has a moment to find it. */
const sees = async (c: Ctx, e: Element | null | undefined, ms = 700) => { near(e); await c.wait(ms); };
const row = (c: Ctx) => id(talkOf(guest(c).id)), thread = () => one(`${MAIN} [data-tour="conversations.thread"]`), list = () => one(`${MAIN} [data-tour="conversations.list"]`);

/** The call, where it stands on the page. */
const box = () => one('[data-shell] [data-tour="phone.call"]') ?? one('[data-tour="phone.call"]') ?? one('[data-tour="phone.bar"]');

// ── what customers write, and who answers ──
const inbox: Moment = { page: '/conversations', up: list,
  async goes(c) { const k = guest(c); comes(k, 'call'); S().setFocus('conversation', k.id); await stands(c, () => row(c)); await sees(c, row(c)); glow(row(c)!); await c.wait(900);
    for (const x of ['sms', 'whatsapp', 'email'] as const) { comes(k, x); await c.wait(80); const e = row(c); if (e) glow(e, 0, '109 61 245', 900); await c.wait(1250); } } };
const phone: Moment = { page: '/conversations', up: list,
  async goes(c, x) { const k = guest(c); rings(k); await c.wait(2000); picksUp(k); await c.wait(2200); useCall.setState((s) => (s.call ? { call: { ...s.call, lines: [...s.call.lines, { who: 'us', text: (x.says ?? k.way.smart.replace(/^Hi \w+[!,.]? ?/, '')).replace('{when}', when(k)) }] } } : {})); await c.wait(2900); hangsUp(); } };
const wa = () => one(`${MAIN} [data-tour="whatsapp.chat"]`);
/** WhatsApp stands right in Kleegr: he writes, and somebody of the team answers him from here. That it answers by itself isn't said here, clients don't have that yet (main chat, Dec 27, 1:15 PM). */
const whats: Moment = { page: '/whatsapp', whole: 700, before(c) { comes(guest(c), 'whatsapp'); }, opens(c) { useWa.setState({ info: false }); useWa.getState().go(talkOf(guest(c).id) ?? null); }, up: wa,
  async goes(c) { const k = guest(c), w = k.way.smart.replace('{when}', when(k)); await c.wait(2000); S().write(k.id, w, { channel: 'whatsapp' }); await c.wait(90); near(says(w)); await c.wait(2600); types(k, true); await c.wait(1200); saysYes(k); await c.wait(90); near(says(k.way.yes)); } };

// ── the work ──
const week: Moment = { page: '/calendars', whole: 300, before(c) { lands(guest(c)); veil('days'); }, up: () => one(`${MAIN} [data-tour="calendars.weekView"]`),
  async goes(c) { const its = guest(c).visit, l = all(`${MAIN} [data-tour="calendars.appointmentChip"]`), rest = l.filter((e) => e.dataset.id !== its); rest.forEach((e, i) => { there(e); if (i < 30) rise(e, i * 85, 14); }); await c.wait(Math.min(30, rest.length) * 85 + 500); const e = id(its); if (!e) return; await sees(c, e, 400); there(e); grow(e, 0, { from: 0.8 }); glow(e, 120); } };
const board: Moment = { page: '/opportunities', before(c) { const b = boardOf(guest(c)); if (b) S().setBoard({ pipeline: b.id, words: '', table: false }); }, up: () => all(`${MAIN} [data-tour="opportunities.stageColumn"]`).length > 1,
  async goes(c) { const k = guest(c), card = carded(k); await stands(c, () => id(card)); await sees(c, id(card)); const e = id(card); if (e) glow(e); await c.wait(1500);
    for (const n of moves(k)) { moved(k, n); await c.wait(90); const f = id(card); if (f) { near(f); rise(f, 0, 18); glow(f); } await c.wait(2100); } } };
const team: Moment = { page: '/field-services/schedule', whole: 1500, up: () => all(`${MAIN} [data-tour="field.visit"]`).length > 0,
  async goes(c) { const l = all(`${MAIN} [data-tour="field.visit"]`), mine = l.map((e) => ({ e, v: S().visits.find((v) => v.id === e.dataset.id) })).filter((x) => x.v?.status === 'pending');
    for (const x of mine.slice(0, 2)) { quietly(() => S().setVisitStatus(x.v!.id, 'onway')); await c.wait(90); const e = id(x.v!.id); if (e) glow(e); await c.wait(1300); } } };

// ── by itself ──
const rule = (x: Plays) => { const l = S().workflows.filter((w) => w.status === 'published'); return l.find((w) => x.rule?.test(w.name)) ?? [...l].sort((a, b) => (b.steps?.length ?? 0) - (a.steps?.length ?? 0))[0]; };
const boxes = () => [...all('[data-shell] [data-tour="automations.triggerNode"]'), ...all('[data-shell] [data-tour="automations.actionNode"]')].sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
const alone: Moment = { whole: 900, stays: 1500, page: (_, x) => { const w = rule(x); return w ? `/automations/workflow/${w.id}` : '/automations'; }, up: () => boxes().length > 1,
  async goes(c, x) { const w = rule(x); if (w) seeAll(w.id, 0.4); await c.wait(900); for (const e of boxes().slice(0, 6)) { glow(e, 0, '109 61 245', 1300); await c.wait(1100); } } };
// ── the money ──
const paid: Moment = { page: '/payments', before(c) { const k = guest(c); sends(k); S().setFocus('invoice', billed(k)); }, up: () => one(`${MAIN} [data-tour="payments.invoiceDetail"]`),
  async goes(c) { const k = guest(c), bill = one(`${MAIN} [data-tour="payments.sheet"]`) ?? one(`${MAIN} [data-tour="payments.invoiceDetail"]`); await sees(c, bill, 2200); pays(k); await c.wait(1100); } };
const stars: Moment = { page: '/reputation?tab=reviews', up: () => one(`${MAIN} [data-tour="reputation.reviews"]`) ?? one(`${MAIN} article[data-id]`),
  async goes(c, x) { const k = guest(c), r = thanks(k); await stands(c, () => id(r)); await sees(c, id(r), 300); const e = id(r); if (e) glow(e, 0, '245 166 35'); await c.wait(1800); S().answerReview(r, x.back ?? `Thank you, ${k.way.first}!`); } };

// ── all of it ──
const numbers: Moment = { page: '/', whole: 200, before() { veil('numbers'); }, up: () => all(`${MAIN} section[data-widget]`).length > 1, stays: 3800,
  async goes(c) { const l = all(`${MAIN} section[data-widget]`), big = (e: HTMLElement) => all('p', e).find((x) => /text-\[(?:28|30|32)px\]/.test(x.className)); l.forEach((e) => empty(big(e))); l.forEach((e, i) => { there(e); if (i > 14) return; grow(e, i * 170, { y: 0, from: 0.92 }); counts(big(e), 1100, i * 170 + 120); }); await c.wait(3000); } };

/** Under the big words Kleegr has less room: its menu is folded then, and the page itself gets it. */
let was = false; const folds = (on: boolean) => { const now = S().sidebarCollapsed; if (on) was = now; if ((on || was) !== now) S().toggleSidebar(); };
const PARTS: Record<Part, Moment> = { phone, inbox, whats, week, board, team, alone, paid, stars, numbers };
export const act: Act = { id: 'idle', title: 'Nobody there', loop: true,
  begins(c) { folds(true); keeps(); delete c.keep.round; pane.on(); pane.says(''); pane.covers(!isNew()); }, stops: () => ROUND.map((_, i) => moment(ROUND[(at + i) % ROUND.length], !i)),
  /** Somebody is there, in the middle of it: the show's own call goes with it, and the business it played in. What stands there is his. */
  ends() { dropCall(); useCall.setState({ call: null }); if (isNew()) atOnce(() => { small.gone(); home(); small.general(); }); /* the menu of the talk stands there with it, in one go */ else home(); if (/\/workflow\//.test(nav.path())) nav.go('/conversations'); /* that rule was the other business's */ if (isNew() && /^\/lists\//.test(nav.path())) nav.go('/'); /* and that list */ bare(); useNear.setState({ e: null, hand: false, at: -1e9 }); folds(false); pane.goes(); setTimeout(pane.off, 320); },
};
