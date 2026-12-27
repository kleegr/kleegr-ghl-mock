/**
 * NOBODY THERE: KLEEGR SHOWS ITSELF (demo-system/ONE.md, step 1). Chaim, Dec 27, 9:02 AM: "it should play like a demo, a regular outside demo, demonstrating everything", and at 8:58: "It's too much, it's too busy."
 * So: the real Kleegr, whole and calm, one moment after the other, without a sound. Always the same way: the page stands there, the glass goes close to the one part that's meant, one thing happens on it,
 * and one short line says what it was. Nothing is drawn over it, nothing flies. One customer goes through all of it, from his first message to his stars, and at the end the whole business stands on one page.
 * The first touch or word: ends(). The line goes, what he pressed is pressed, the page goes back to its whole size and is his. How the glass moves: glide.ts. The frame and the line: pane.ts. Who comes: guest.ts.
 */
import type { Act, Ctx, Stop } from '@/director/types';
import { useWa } from '@/modules/whatsapp/app/state';
import { SYS } from '@/frame/parts';
import { dropCall, useCall } from '@/people/call';
import { useStore } from '@/store/useStore';
import { near as mark, useNear } from '@/canvas/near';
import { usePost } from '@/modules/marketing/Social';
import { all, bare, counts, empty, glow, grow, one, rise, there, veil } from '../build/raise';
import { answers, billed, boardOf, carded, comes, lands, letGo, moved, moves, pays, quietly, hangsUp, picksUp, rings, saysYes, sends, talkOf, thanks, types } from '../tour/her';
import { glide, type Close } from './glide';
import { anew, guest, keeps } from './guest';
import { pane } from './pane';

const S = useStore.getState, MAIN = '[data-shell] main', id = (x?: string) => (x ? one(`${MAIN} [data-id="${x}"]`) : undefined);
/** It stands on the page. */
const stands = async (c: Ctx, f: () => unknown) => { for (let i = 0; i < 60 && !f(); i++) await c.wait(40); return !!f(); };
/** On a phone's list or a long page: the part that's meant is inside of its own box first. */
const near = (e: Element | null | undefined) => { e?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }); return e; };
/** The words of a message, where they stand in the talk. */
const says = (w: string) => all(`${MAIN} [data-tour="whatsapp.chat"] [data-id]`).reverse().find((e) => (e.textContent ?? '').includes(w.slice(0, 28)));

interface Moment { id: string; /** One short line, 26 letters at most: it stands in one row. */ line: string; page: string | ((c: Ctx) => string); /** Behind the white, before one sees the page. */ before?(c: Ctx): void; /** The page is there: what has to be open on it. */ opens?(c: Ctx): void; /** All of it stands there. */ up(c: Ctx): unknown; /** Close to what, and what happens there. */ goes(c: Ctx): Promise<void>; /** How long one sees the whole page first, and the end of it (ms). */ whole?: number; stays?: number }
const moment = (m: Moment, first = false): Stop => ({ id: m.id, name: m.line, view: 'kleegr', least: 0, async do(c) {
  pane.covers(true); await c.wait(first && !c.keep.round ? 60 : 300); bare(); mark.hold(6e4); /* no mark on what changes: the glass goes there itself */ if (first) { anew(c); c.keep.round = Number(c.keep.round ?? 0) + 1; } guest(c); m.before?.(c); await c.go(typeof m.page === 'function' ? m.page(c) : m.page); m.opens?.(c); pane.says(m.line); glide.whole();
  await stands(c, () => m.up(c)); await c.wait(180); pane.covers(false); await c.wait(m.whole ?? 1100); await m.goes(c); await c.wait(m.stays ?? 2400);
} });
const close = async (c: Ctx, what: (Element | null | undefined)[], o?: Close) => { near(what[0]); glide.to(what, o); await c.wait((o?.ms ?? 1300) + 150); };
const row = (c: Ctx) => id(talkOf(guest(c).id)), thread = () => one(`${MAIN} [data-tour="conversations.thread"]`), list = () => one(`${MAIN} [data-tour="conversations.list"]`);

/** The call, where it stands on the page. */
const box = () => one('[data-shell] [data-tour="phone.call"]') ?? one('[data-tour="phone.call"]') ?? one('[data-tour="phone.bar"]');

// ── what customers write, and who answers ──
const inbox: Moment = { id: 'inbox', line: 'Every message in one inbox', page: '/conversations', up: list,
  async goes(c) { const k = guest(c); comes(k, 'call'); S().setFocus('conversation', k.id); await stands(c, () => row(c)); await close(c, [list(), thread()], { high: 0.5 }); glow(row(c)!); await c.wait(900);
    for (const x of ['sms', 'whatsapp', 'email'] as const) { comes(k, x); await c.wait(80); const e = row(c); if (e) glow(e, 0, '109 61 245', 900); await c.wait(1250); } } };
const phone: Moment = { id: 'phone', line: 'It picks up when you can\u2019t', page: '/conversations', up: list,
  async goes(c) { const k = guest(c); rings(k); await c.wait(500); await close(c, [box()], { most: 2.6 }); await c.wait(700); picksUp(k); await c.wait(90); glide.to([box()], { most: 2.6, ms: 700 }); await c.wait(2100); useCall.setState((s) => (s.call ? { call: { ...s.call, lines: [...s.call.lines, { who: 'us', text: 'Twelve apartments, no problem. I\u2019m sending somebody to look at it this week.' }] } } : {})); await c.wait(90); glide.to([box()], { most: 2.6, ms: 700 }); await c.wait(2800); hangsUp(); } };
const wa = () => one(`${MAIN} [data-tour="whatsapp.chat"]`);
const answer: Moment = { id: 'answer', line: 'WhatsApp answers by itself', page: '/whatsapp', whole: 700, before(c) { comes(guest(c), 'whatsapp'); }, opens(c) { useWa.setState({ info: false }); useWa.getState().go(talkOf(guest(c).id) ?? null); }, up: wa,
  async goes(c) { const k = guest(c); await close(c, [wa()], { high: 0.5 }); types(k, true); await c.wait(900); types(k, false); answers(k); await c.wait(90); near(says(k.way.smart)); await c.wait(2800); types(k, true); await c.wait(1200); saysYes(k); await c.wait(90); near(says(k.way.yes)); } };

// ── the work ──
const week: Moment = { id: 'week', line: 'The week fills itself up', page: '/calendars', whole: 300, before(c) { lands(guest(c)); veil('days'); }, up: () => one(`${MAIN} [data-tour="calendars.weekView"]`),
  async goes(c) { const its = guest(c).visit, l = all(`${MAIN} [data-tour="calendars.appointmentChip"]`), rest = l.filter((e) => e.dataset.id !== its); rest.forEach((e, i) => { there(e); if (i < 30) rise(e, i * 85, 14); }); await c.wait(Math.min(30, rest.length) * 85 + 500); const e = id(its); if (!e) return; near(e); await close(c, [e], { most: 2.4 }); there(e); grow(e, 0, { from: 0.8 }); glow(e, 120); } };
const board: Moment = { id: 'board', line: 'Every job on one board', page: '/opportunities', before(c) { const b = boardOf(guest(c)); if (b) S().setBoard({ pipeline: b.id, words: '', table: false }); }, up: () => all(`${MAIN} [data-tour="opportunities.stageColumn"]`).length > 1,
  async goes(c) { const k = guest(c), cols = () => all(`${MAIN} [data-tour="opportunities.stageColumn"]`), card = carded(k); await stands(c, () => id(card)); await close(c, cols().slice(0, 2), { high: 0.5 }); const e = id(card); if (e) glow(e); await c.wait(1500);
    for (const n of moves(k)) { moved(k, n); await c.wait(90); const f = id(card), l = cols(), at = l.findIndex((x) => f && x.contains(f)); if (f) { near(f); rise(f, 0, 18); glow(f); if (at > 1) glide.to([l[at - 1], l[at]], { high: 0.5 }); } await c.wait(2100); } } };
const team: Moment = { id: 'team', line: 'Everybody knows where to go', page: '/field-services/schedule', whole: 1500, up: () => all(`${MAIN} [data-tour="field.visit"]`).length > 0,
  async goes(c) { const l = all(`${MAIN} [data-tour="field.visit"]`), mine = l.map((e) => ({ e, v: S().visits.find((v) => v.id === e.dataset.id) })).filter((x) => x.v?.status === 'pending'), top = one(`${MAIN} [data-tour="field.visit"]`)?.closest('[data-tour="field.board"]') ?? l[0]?.parentElement?.parentElement?.parentElement; await close(c, [top ?? l[0]], { most: 1.8, high: SYS.wide ? 0.42 : 0.6, wide: 0.72 });
    for (const x of mine.slice(0, 2)) { quietly(() => S().setVisitStatus(x.v!.id, 'onway')); await c.wait(90); const e = id(x.v!.id); if (e) glow(e); await c.wait(1300); } } };

// ── by itself ──
const RULE = 'estimate.accepted', rule = () => { const l = S().workflows.filter((w) => w.status === 'published'); return l.find((w) => w.triggers?.some((t) => t.kind === RULE)) ?? [...l].sort((a, b) => (b.steps?.length ?? 0) - (a.steps?.length ?? 0))[0]; };
const boxes = () => [...all('[data-shell] [data-tour="automations.triggerNode"]'), ...all('[data-shell] [data-tour="automations.actionNode"]')].sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
const alone: Moment = { id: 'alone', line: 'The rest runs by itself', whole: 900, stays: 1500, page: () => { const w = rule(); return w ? `/automations/workflow/${w.id}` : '/automations'; }, up: () => boxes().length > 2,
  /* the glass walks down with it, from one step to the next */
  async goes(c) { const l = boxes().slice(0, 6); for (let i = 0; i < l.length; i++) { if (i) glide.to(l.slice(Math.max(0, i - 1), i + 1), { most: 3, ms: 700 }); else glide.to(l.slice(0, 2), { most: 3 }); await c.wait(i ? 350 : 1300); glow(l[i], 0, '109 61 245', 1300); await c.wait(750); } } };
// ── the money ──
const paid: Moment = { id: 'paid', line: 'Sent today. Paid today.', page: '/payments', before(c) { const k = guest(c); sends(k); S().setFocus('invoice', billed(k)); }, up: () => one(`${MAIN} [data-tour="payments.invoiceDetail"]`),
  async goes(c) { const k = guest(c), bill = one(`${MAIN} [data-tour="payments.sheet"]`) ?? one(`${MAIN} [data-tour="payments.invoiceDetail"]`); await close(c, [bill], { high: 0.4 }); await c.wait(1400); pays(k); await c.wait(120); glide.to([bill], { high: 0.4, low: true, ms: 900 }); await c.wait(900); } };
const stars: Moment = { id: 'stars', line: 'Good reviews come in', page: '/reputation?tab=reviews', up: () => one(`${MAIN} [data-tour="reputation.reviews"]`) ?? one(`${MAIN} article[data-id]`),
  async goes(c) { const k = guest(c), r = thanks(k); await stands(c, () => id(r)); await close(c, [id(r)], { most: 2, wide: 0.66 }); const e = id(r); if (e) glow(e, 0, '245 166 35'); await c.wait(1800); S().answerReview(r, 'Thank you, Brian! See you at the next building.'); } };

const post: Moment = { id: 'post', line: 'One post goes everywhere', page: '/marketing/email?tab=social', whole: 900, before() { usePost.setState({ at: { text: 'Twelve apartments on Ridge Road have new heating today. One week, and nobody was cold. Need it in your building? Write to us.', picture: 'New boiler', to: ['instagram', 'facebook', 'google'], kind: 'post' } }); }, up: () => one(`${MAIN} [data-tour="social.editor"]`), stays: 2000,
  async goes(c) { await close(c, [one(`${MAIN} button[aria-label^="Preview on"]`)?.closest('p')?.parentElement ?? one(`${MAIN} [data-tour="social.editor"]`)], { most: 1.9 }); for (const x of ['Facebook', 'Google']) { await c.wait(1500); one(`${MAIN} button[aria-label^="Preview on ${x}"]`)?.click(); } } };

// ── all of it ──
const numbers: Moment = { id: 'numbers', line: 'Your whole business in one place', page: '/', whole: 200, before() { veil('numbers'); }, up: () => all(`${MAIN} section[data-widget]`).length > 1, stays: 3800,
  async goes(c) { const l = all(`${MAIN} section[data-widget]`), big = (e: HTMLElement) => all('p', e).find((x) => /text-\[(?:28|30|32)px\]/.test(x.className)); l.forEach((e) => empty(big(e))); l.forEach((e, i) => { there(e); if (i > 14) return; grow(e, i * 170, { y: 0, from: 0.92 }); counts(big(e), 1100, i * 170 + 120); }); await close(c, l.slice(0, 2), { high: 0.5, ms: 1100 }); await c.wait(1300); glide.whole(1500); await c.wait(1500); } };

const ALL = [phone, inbox, answer, week, board, team, alone, paid, stars, post, numbers];
export const act: Act = { id: 'idle', title: 'Nobody there', loop: true,
  begins(c) { keeps(); delete c.keep.round; pane.on(); pane.says(''); pane.covers(true); glide.whole(); }, stops: () => ALL.map((m, i) => moment(m, !i)),
  /** Somebody is there, in the middle of it: what stands on the page stays, it's his now. */
  ends() {
    const e = typeof event === 'object' && event?.type === 'pointerdown' ? event : undefined; /* his finger is on the call: it's a real one from now on, and what he pressed on it happens */ if ((e?.target as Element | undefined)?.closest?.('[data-tour="phone.call"]')) useCall.setState((s) => (s.call ? { call: { ...s.call, id: `call_${Date.now()}` } } : {})); else dropCall(); /* else it's gone at once: "Call ended" lay over his second press for a second */
    letGo(); bare(); useNear.setState({ e: null, hand: false, at: -1e9 }); pane.goes(); glide.leaves((e?.target as Element | undefined) ?? null, pane.off);
  } };
