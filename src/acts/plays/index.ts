/**
 * NOBODY THERE: KLEEGR SHOWS ITSELF (demo-system/ONE.md, step 1). Chaim, Dec 27, 9:02 AM: "it should play like a demo, a regular outside demo, demonstrating everything", and at 8:58: "It's too much, it's too busy."
 * So: the real Kleegr, whole and calm, one moment after the other, without a sound. The page always stands there whole (he turned the close-ups down), one thing happens on it, and one short line over it says what somebody asked
 * (words.ts). Over all of it stand the big words, "Ask me anything about Kleegr" (versions/quiet/Opening.tsx). Nothing is drawn over it, nothing flies. One customer goes through all of it, from his first message to his stars.
 * The first touch or word: ends(). The words and the line go, Kleegr takes the whole glass and is his. Where it stands: place.ts. The frame and the line: pane.ts. Who comes: guest.ts.
 */
import type { Act, Ctx, Stop } from '@/director/types';
import { useWa } from '@/modules/whatsapp/app/state';
import { SYS } from '@/frame/parts';
import { dropCall, useCall } from '@/people/call';
import { useStore } from '@/store/useStore';
import { near as mark, useNear } from '@/canvas/near';
import { usePost } from '@/modules/marketing/Social';
import { all, bare, counts, empty, glow, grow, one, rise, there, veil } from '../build/raise';
import { billed, boardOf, carded, comes, lands, letGo, moved, moves, pays, quietly, hangsUp, picksUp, rings, saysYes, sends, talkOf, thanks, types, when } from '../tour/her';
import { seeAll } from '@/modules/automations/play';
import { anew, guest, keeps } from './guest';
import { pane } from './pane';
import { saysOf } from './words';

const S = useStore.getState, MAIN = '[data-shell] main', id = (x?: string) => (x ? one(`${MAIN} [data-id="${x}"]`) : undefined);
/** It stands on the page. */
const stands = async (c: Ctx, f: () => unknown) => { for (let i = 0; i < 60 && !f(); i++) await c.wait(40); return !!f(); };
/** On a phone's list or a long page: the part that's meant is inside of its own box first. */
const near = (e: Element | null | undefined) => { e?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }); return e; };
/** The words of a message, where they stand in the talk. */
const says = (w: string) => all(`${MAIN} [data-tour="whatsapp.chat"] [data-id]`).reverse().find((e) => (e.textContent ?? '').includes(w.slice(0, 28)));

interface Moment { /** Its words: words.ts. */ id: string; page: string | ((c: Ctx) => string); /** Behind the white, before one sees the page. */ before?(c: Ctx): void; /** The page is there: what has to be open on it. */ opens?(c: Ctx): void; /** All of it stands there. */ up(c: Ctx): unknown; /** What happens there. */ goes(c: Ctx): Promise<void>; /** How long one sees the whole page first, and the end of it (ms). */ whole?: number; stays?: number }
const moment = (m: Moment, first = false): Stop => ({ id: m.id, name: saysOf(m.id), view: 'kleegr', least: 0, async do(c) {
  pane.covers(true); await c.wait(first && !c.keep.round ? 60 : 300); bare(); mark.hold(6e4); /* no mark on what changes: the glass goes there itself */ if (first) { anew(c); c.keep.round = Number(c.keep.round ?? 0) + 1; } guest(c); m.before?.(c); await c.go(typeof m.page === 'function' ? m.page(c) : m.page); m.opens?.(c); pane.says(saysOf(m.id));
  await stands(c, () => m.up(c)); await c.wait(180); pane.covers(false); await c.wait(m.whole ?? 1100); await m.goes(c); await c.wait(m.stays ?? 2400);
} });
/** What's meant is in sight, and one has a moment to find it. */
const sees = async (c: Ctx, e: Element | null | undefined, ms = 700) => { near(e); await c.wait(ms); };
const row = (c: Ctx) => id(talkOf(guest(c).id)), thread = () => one(`${MAIN} [data-tour="conversations.thread"]`), list = () => one(`${MAIN} [data-tour="conversations.list"]`);

/** The call, where it stands on the page. */
const box = () => one('[data-shell] [data-tour="phone.call"]') ?? one('[data-tour="phone.call"]') ?? one('[data-tour="phone.bar"]');

// ── what customers write, and who answers ──
const inbox: Moment = { id: 'inbox', page: '/conversations', up: list,
  async goes(c) { const k = guest(c); comes(k, 'call'); S().setFocus('conversation', k.id); await stands(c, () => row(c)); await sees(c, row(c)); glow(row(c)!); await c.wait(900);
    for (const x of ['sms', 'whatsapp', 'email'] as const) { comes(k, x); await c.wait(80); const e = row(c); if (e) glow(e, 0, '109 61 245', 900); await c.wait(1250); } } };
const phone: Moment = { id: 'phone', page: '/conversations', up: list,
  async goes(c) { const k = guest(c); rings(k); await c.wait(500); await c.wait(1500); picksUp(k); await c.wait(2200); useCall.setState((s) => (s.call ? { call: { ...s.call, lines: [...s.call.lines, { who: 'us', text: 'Twelve apartments, no problem. I\u2019m sending somebody to look at it this week.' }] } } : {})); await c.wait(2900); hangsUp(); } };
const wa = () => one(`${MAIN} [data-tour="whatsapp.chat"]`);
/** WhatsApp stands right in Kleegr: he writes, and somebody of the team answers him from here. That it answers by itself isn't said here, clients don't have that yet (main chat, Dec 27, 1:15 PM). */
const whats: Moment = { id: 'whats', page: '/whatsapp', whole: 700, before(c) { comes(guest(c), 'whatsapp'); }, opens(c) { useWa.setState({ info: false }); useWa.getState().go(talkOf(guest(c).id) ?? null); }, up: wa,
  async goes(c) { const k = guest(c), w = k.way.smart.replace('{when}', when(k)); await c.wait(2000); S().write(k.id, w, { channel: 'whatsapp' }); await c.wait(90); near(says(w)); await c.wait(2600); types(k, true); await c.wait(1200); saysYes(k); await c.wait(90); near(says(k.way.yes)); } };

// ── the work ──
const week: Moment = { id: 'week', page: '/calendars', whole: 300, before(c) { lands(guest(c)); veil('days'); }, up: () => one(`${MAIN} [data-tour="calendars.weekView"]`),
  async goes(c) { const its = guest(c).visit, l = all(`${MAIN} [data-tour="calendars.appointmentChip"]`), rest = l.filter((e) => e.dataset.id !== its); rest.forEach((e, i) => { there(e); if (i < 30) rise(e, i * 85, 14); }); await c.wait(Math.min(30, rest.length) * 85 + 500); const e = id(its); if (!e) return; await sees(c, e, 400); there(e); grow(e, 0, { from: 0.8 }); glow(e, 120); } };
const board: Moment = { id: 'board', page: '/opportunities', before(c) { const b = boardOf(guest(c)); if (b) S().setBoard({ pipeline: b.id, words: '', table: false }); }, up: () => all(`${MAIN} [data-tour="opportunities.stageColumn"]`).length > 1,
  async goes(c) { const k = guest(c), card = carded(k); await stands(c, () => id(card)); await sees(c, id(card)); const e = id(card); if (e) glow(e); await c.wait(1500);
    for (const n of moves(k)) { moved(k, n); await c.wait(90); const f = id(card); if (f) { near(f); rise(f, 0, 18); glow(f); } await c.wait(2100); } } };
const team: Moment = { id: 'team', page: '/field-services/schedule', whole: 1500, up: () => all(`${MAIN} [data-tour="field.visit"]`).length > 0,
  async goes(c) { const l = all(`${MAIN} [data-tour="field.visit"]`), mine = l.map((e) => ({ e, v: S().visits.find((v) => v.id === e.dataset.id) })).filter((x) => x.v?.status === 'pending');
    for (const x of mine.slice(0, 2)) { quietly(() => S().setVisitStatus(x.v!.id, 'onway')); await c.wait(90); const e = id(x.v!.id); if (e) glow(e); await c.wait(1300); } } };

// ── by itself ──
const RULE = 'estimate.accepted', rule = () => { const l = S().workflows.filter((w) => w.status === 'published'); return l.find((w) => w.triggers?.some((t) => t.kind === RULE)) ?? [...l].sort((a, b) => (b.steps?.length ?? 0) - (a.steps?.length ?? 0))[0]; };
const boxes = () => [...all('[data-shell] [data-tour="automations.triggerNode"]'), ...all('[data-shell] [data-tour="automations.actionNode"]')].sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
const alone: Moment = { id: 'alone', whole: 900, stays: 1500, page: () => { const w = rule(); return w ? `/automations/workflow/${w.id}` : '/automations'; }, up: () => boxes().length > 2,
  async goes(c) { const w = rule(); if (w) seeAll(w.id, 0.4); await c.wait(900); for (const e of boxes().slice(0, 6)) { glow(e, 0, '109 61 245', 1300); await c.wait(1100); } } };
// ── the money ──
const paid: Moment = { id: 'paid', page: '/payments', before(c) { const k = guest(c); sends(k); S().setFocus('invoice', billed(k)); }, up: () => one(`${MAIN} [data-tour="payments.invoiceDetail"]`),
  async goes(c) { const k = guest(c), bill = one(`${MAIN} [data-tour="payments.sheet"]`) ?? one(`${MAIN} [data-tour="payments.invoiceDetail"]`); await sees(c, bill, 2200); pays(k); await c.wait(1100); } };
const stars: Moment = { id: 'stars', page: '/reputation?tab=reviews', up: () => one(`${MAIN} [data-tour="reputation.reviews"]`) ?? one(`${MAIN} article[data-id]`),
  async goes(c) { const k = guest(c), r = thanks(k); await stands(c, () => id(r)); await sees(c, id(r), 300); const e = id(r); if (e) glow(e, 0, '245 166 35'); await c.wait(1800); S().answerReview(r, 'Thank you, Brian! See you at the next building.'); } };

const post: Moment = { id: 'post', page: '/marketing/email?tab=social', whole: 900, before() { usePost.setState({ at: { text: 'Twelve apartments on Ridge Road have new heating today. One week, and nobody was cold. Need it in your building? Write to us.', picture: 'New boiler', to: ['instagram', 'facebook', 'google'], kind: 'post' } }); }, up: () => one(`${MAIN} [data-tour="social.editor"]`), stays: 2000,
  async goes(c) { await sees(c, one(`${MAIN} button[aria-label^="Preview on"]`)); for (const x of ['Facebook', 'Google']) { await c.wait(1500); one(`${MAIN} button[aria-label^="Preview on ${x}"]`)?.click(); } } };

// ── all of it ──
const numbers: Moment = { id: 'numbers', page: '/', whole: 200, before() { veil('numbers'); }, up: () => all(`${MAIN} section[data-widget]`).length > 1, stays: 3800,
  async goes(c) { const l = all(`${MAIN} section[data-widget]`), big = (e: HTMLElement) => all('p', e).find((x) => /text-\[(?:28|30|32)px\]/.test(x.className)); l.forEach((e) => empty(big(e))); l.forEach((e, i) => { there(e); if (i > 14) return; grow(e, i * 170, { y: 0, from: 0.92 }); counts(big(e), 1100, i * 170 + 120); }); await c.wait(3000); } };

/** Under the big words Kleegr has less room: its menu is folded then, and the page itself gets it. */
let was = false; const folds = (on: boolean) => { const now = S().sidebarCollapsed; if (on) was = now; if ((on || was) !== now) S().toggleSidebar(); };
const ALL = [phone, inbox, whats, week, board, team, alone, paid, stars, post, numbers];
export const act: Act = { id: 'idle', title: 'Nobody there', loop: true,
  begins(c) { folds(true); keeps(); delete c.keep.round; pane.on(); pane.says(''); pane.covers(true); }, stops: () => ALL.map((m, i) => moment(m, !i)),
  /** Somebody is there, in the middle of it: the show's own call goes with it, nothing of it lies over what he presses. */
  ends() { dropCall(); useCall.setState({ call: null }); letGo(); bare(); useNear.setState({ e: null, hand: false, at: -1e9 }); folds(false); pane.goes(); setTimeout(pane.off, 320); },
};
