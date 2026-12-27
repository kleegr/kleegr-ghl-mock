/**
 * ACT 0, NOBODY THERE (demo-system/ACT0.md). Chaim, Dec 27: "By default, when no one is interacting with the AI agent, we should have something interesting running on the main screen", "The light looks
 * around and calls people over", and at 1:22 AM: "Can't be too overwhelmed. It has to be something that makes it more impressive: how smart he is".
 * So: calm, one thing at a time. It looks around, says one short line, and then ONE real moment out of a real business, always the same way: something big and simple, the light understands it, and it stands
 * in the real Kleegr. A store with four locations, a construction company, a bill nobody wrote. What moves: scene.ts. Somebody comes: ends(), all of it flies into the light, and it says hello.
 */
import type { Act, Ctx, Stop } from '@/director/types';
import { answered, bills, DAYS, gone, JOBS, FORGOTTEN, lands, letters, NOTES, TRADES, week, type Letter } from './notes';
import { light } from '@/light';
import { Own } from './Own';
import { scene, useIdle, type Side } from './scene';

const round = (c: Ctx) => (typeof c.keep.round === 'number' ? c.keep.round : 0);
/** The drawing stands there, and knows where everything is. */
const stands = async (c: Ctx) => { for (let i = 0; i < 60 && !scene.root; i++) await c.wait(16); scene.measures(); };
const mail = (c: Ctx): Letter[] => (c.keep.mail as Letter[] | undefined) ?? [], left = { x: -1.1, y: 0.08 }, right = { x: 1.1, y: 0.08 }, you = { x: 0, y: 0.05 };
/** Kleegr stands there, and that thing on it. */
const there = async (c: Ctx, f: () => boolean) => { for (let i = 0; i < 50 && scene.root && !f(); i++) await c.wait(25); await c.wait(160); };
const seen = (id: string) => !!document.querySelector?.(`[data-shell] main [data-id="${id}"]`);
/** The calendar opens with one day on this glass. The story is a week. */
const asWeek = async (c: Ctx) => { const box = () => document.querySelector?.('[data-shell] main [data-tour="calendars.viewToggle"]'), now = box()?.querySelector('button'); if (!now || /week/i.test(now.textContent ?? '')) return; now.click(); await c.wait(70); [...(box()?.querySelectorAll('button') ?? [])].find((x) => /^Week view/.test(x.textContent ?? ''))?.click(); await c.wait(120); };
/** It goes to its place at the left, under Kleegr. */
const aside = () => { scene.is('rest'); scene.goes(scene.beside, 8, 0.8); };

/** Only the light. It looks at whoever goes by, and else to the left and to the right. */
const call = (n: number, a: string, b: string): Stop => ({ id: `call${n}`, name: 'Come here', view: 'light', least: 0, async do(c) {
  await stands(c); scene.clears(); gone(); const y = scene.mid; scene.is('rest'); scene.goes({ x: 540, y, r: 270 }, 6, 0.8); scene.looks(left, true); await c.wait(1500); scene.looks(right, true); scene.goes({ x: 565 }, 6, 0.8); await c.wait(1500); scene.looks(null, true); scene.goes({ x: 540 }, 6, 0.8); await c.wait(1200);
  scene.looks(you, true); scene.say(a); scene.goes({ y: y + 30, r: 330 }, 9, 0.6); await c.wait(1900); scene.say(b); scene.goes({ r: 350 }, 9, 0.6); await c.wait(1900);
} });
/** After it: one line, then quiet. */
const after = (n: number, a: string, b: string): Stop => ({ id: `after${n}`, name: 'Did you see that?', view: 'light', least: 0, async do(c) {
  await stands(c); const y = scene.mid; scene.clears(); scene.goes({ x: 540, y, r: 310 }, 8, 0.65); await c.wait(420); gone(); scene.say(a); scene.looks(you, true); await c.wait(2100); scene.looks(left, true); await c.wait(900); scene.looks(right, true); await c.wait(900);
  scene.looks(you, true); scene.say(b); scene.goes({ r: 270 }, 7, 0.8); await c.wait(2200); scene.say(''); scene.looks(null, true); c.keep.round = round(c) + 1; await c.wait(2600);
} });

// ── 1. A store with four locations: six people, six ways, one inbox, and every one has his answer ──
const PLACES: [number, number, number, Side][] = [[400, 0.05, -2, 'l'], [660, 0.21, 2, 'r'], [290, 0.42, -2, 'l'], [790, 0.58, 2, 'r'], [345, 0.76, 2, 'l'], [640, 0.92, -2, 'r']];
const inbox: Stop = { id: 'inbox', name: 'Where\u2019s my order?', view: 'light', least: 0, async do(c) {
  await stands(c); scene.clears(); const y = scene.y(0.47); c.keep.mail = letters(round(c)); scene.goes({ x: 540, y, r: 235 }, 8, 0.75); scene.say('Four stores.\nOne morning.', { most: 160 }); await c.wait(1500);
  for (let i = 0; i < NOTES.length; i++) { const [x, f, rot, side] = PLACES[i]; scene.comes(NOTES[i].key, { x, y: scene.y(f), rot, s: 0.92 }, side, true); scene.looks(NOTES[i].key); await c.wait(860 - i * 45); }
  await c.wait(900); scene.looks(you); scene.say('Watch this.', { most: 190 }); await c.wait(1250);
  scene.goes({ r: 190 }, 7, 0.8); await c.wait(260); scene.sucks(); await c.wait(1650); scene.looks({ x: 0, y: 0.2 }); await c.wait(450);
  // and out: every one lands in the same inbox
  const l = mail(c); scene.goes({ x: 540, y: scene.sign - 200, r: 250 }, 9, 0.75); scene.opens(); scene.looks({ x: 0, y: -1.4 }); scene.say('One inbox.', { most: 188 }); await c.wait(620);
  for (let i = 0; i < NOTES.length; i++) { const x = l[i]; scene.blows(NOTES[i].key, scene.first, () => { if (x) useIdle.setState((s) => ({ rows: [{ ...x.row, talk: { ...x.talk, lastMessageAt: new Date().toISOString() } }, ...s.rows] })); }); scene.goes({ r: 250 - i * 16 }, 9, 0.7); await c.wait(430); }
  await c.wait(200); lands(l); useIdle.setState({ chosen: l[NOTES.length - 1]?.talk.id ?? null }); c.store().setFocus('conversation', l[NOTES.length - 1]?.talk.id ?? ''); scene.hides(true); await c.wait(150);
} };
const all: Stop = { id: 'all', name: 'Every one has his answer', view: 'kleegr', page: '/conversations', least: 0, async do(c) {
  await stands(c); await there(c, () => !!scene.inbox()); scene.say(''); aside(); scene.back(); await c.wait(900); scene.looks({ x: 0.3, y: -1.6 }); scene.say('And every one\nhas his answer.', { low: true }); await c.wait(700);
  for (const x of mail(c)) { answered(x); await c.wait(520); } await c.wait(2100);
} };

// ── 2. A construction company: one text, and it understands what hangs on it ──
const text: Stop = { id: 'text', name: 'One text', view: 'light', least: 0, async do(c) {
  await stands(c); scene.clears(); scene.say('One text.', { most: 200 }); scene.goes({ x: 540, y: scene.y(0.62), r: 270 }, 8, 0.75); await c.wait(700); scene.comes('text', { x: 540, y: scene.y(0.1), rot: -2, s: 1 }, 'r'); scene.looks('text'); await c.wait(700); scene.looks({ x: -0.9, y: -1.5 }); await c.wait(550); scene.looks({ x: 0.9, y: -1.5 }); await c.wait(900);
  scene.sucks(); await c.wait(950); scene.say('It understands.', { most: 150 }); scene.is('thinks'); await c.wait(1700); scene.is('rest');
  // the four that hang on each other, as they stood
  scene.say('Everything moves\none day.', { most: 132 }); scene.goes({ x: 540, y: scene.sign - 150, r: 140 }, 8, 0.75); await c.wait(300); const y = (i: number) => scene.y(0.06 + i * 0.185);
  for (let i = 0; i < TRADES.length; i++) { scene.turnsTo(TRADES[i].key, 'day', DAYS[i]); scene.comes(TRADES[i].key, { x: 540, y: y(i) }, 'light'); scene.looks(TRADES[i].key); await c.wait(330); } await c.wait(700);
  for (let i = TRADES.length - 1; i >= 0; i--) { scene.looks(TRADES[i].key); scene.turns(TRADES[i].key, 'day', DAYS[i + 1]); await c.wait(520); }
  await c.wait(300); scene.say('And everybody\nis told.', { most: 150 }); for (const t of TRADES) { scene.looks(t.key); scene.flag(t.key, 'told'); await c.wait(380); } week(1); scene.hides(true); await c.wait(700);
} };
const site: Stop = { id: 'site', name: 'The whole week moved', view: 'kleegr', page: '/calendars', least: 0, async do(c) {
  await stands(c); await there(c, () => !!document.querySelector?.('[data-shell] main [data-tour="calendars.viewToggle"]')); await asWeek(c); await there(c, () => seen(`idle_${TRADES[0].key}`)); scene.say(''); scene.bares(); light.point(null); aside(); for (const t of TRADES) { scene.lands(t.key, `idle_${t.key}`); await c.wait(170); } await c.wait(700); light.point(document.querySelector?.(`[data-shell] main [data-id="idle_${TRADES[TRADES.length - 1].key}"]`) ?? null); scene.looks({ x: 0.4, y: -1.6 }); scene.say('Nobody called\nanybody.', { low: true }); await c.wait(3400);
} };

// ── 3. The bill nobody wrote ──
const jobs: Stop = { id: 'jobs', name: 'Eight jobs done', view: 'light', least: 0, async do(c) {
  await stands(c); scene.clears(); scene.say('Eight jobs done.', { most: 150 }); scene.goes({ x: 540, y: scene.sign - 190, r: 170 }, 8, 0.75); await c.wait(400);
  for (let i = 0; i < JOBS.length; i++) { scene.comes(`j${i}`, { x: i % 2 ? 802 : 278, y: scene.y(0.06 + Math.floor(i / 2) * 0.16) }, 'light'); await c.wait(120); } await c.wait(700);
  scene.say('All billed?', { most: 180 }); for (let i = 0; i <= FORGOTTEN; i++) { scene.looks(`j${i}`); await c.wait(330); } await c.wait(500); scene.say('Wait.', { most: 230 }); scene.goes({ r: 200 }, 10, 0.5); await c.wait(1000);
  for (let i = 0; i < JOBS.length; i++) if (i !== FORGOTTEN) scene.moves(`j${i}`, { x: i % 2 ? 1500 : -420 }); scene.moves(`j${FORGOTTEN}`, { x: 540, y: scene.y(0.32), s: 1.3 }); await c.wait(430); scene.puts('bill', { x: 540, y: scene.y(0.32) }, `j${FORGOTTEN}`); scene.looks('bill'); scene.say('It found one.', { most: 165 }); await c.wait(2100);
  scene.turns('bill', 'is', 'Billed'); scene.flag('bill', 'sent'); scene.say('And sent the bill.', { most: 125 }); bills(false); await c.wait(1400);
} };
const paid: Stop = { id: 'paid', name: 'Paid', view: 'kleegr', page: '/payments?tab=invoices', least: 0, async do(c) {
  await stands(c); await there(c, () => seen('idle_bill')); scene.say(''); aside(); scene.lands('bill', 'idle_bill'); await c.wait(1100); scene.looks({ x: 0.4, y: -1.6 }); scene.say('Two hours later:', { low: true }); await c.wait(1300); bills(true); scene.is('greets'); scene.say('Paid. $18,400.\nYou\u2019re welcome.', { low: true }); await c.wait(3300);
} };

export const act: Act = { id: 'idle', title: 'Nobody there', loop: true, Own, stops: () => [
  call(1, 'Psst.', 'You. Yes, you.'), inbox, all, after(1, 'Did you see that?', 'I\u2019ll do it again.'),
  call(2, 'You look like\na boss.', 'Watch this.'), text, site, after(2, 'One text.', 'I\u2019m just saying.'),
  call(3, 'I found\nsomething.', 'Come, look.'), jobs, paid, after(3, 'I\u2019m here until six.', 'Come say hello.'),
], ends() { scene.leaves(); gone(); } };
