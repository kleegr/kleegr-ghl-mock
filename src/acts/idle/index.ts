/**
 * ACT 0, NOBODY THERE (demo-system/ACT0.md). Chaim, Dec 27: "By default, when no one is interacting with the AI agent, we should have something interesting running on the main screen", and "The light looks
 * around and calls people over". One small story after the other, the light plays in all of them, and what comes out of it is the real Kleegr. What moves: scene.ts. Somebody comes: ends(), and all of it
 * flies into the light, which says hello.
 * Now one story stands, whole: "Where did he text me?"
 */
import type { Act, Ctx, Stop } from '@/director/types';
import { ALL, gone, lands, letters, NOTES, type Letter } from './notes';
import { Own } from './Own';
import { scene, useIdle } from './scene';

/** Every time it calls another way. */
const CALLS = [['Psst.', 'You. Yes, you.'], ['Hey!', 'Come here a second.'], ['Hello?', 'I see you.'], ['Wait!', 'You have to see this.']];
/** Nobody stopped. */
const AFTER = [['Did you see that?', 'No?', 'I\u2019ll do it again.'], ['That was good.', 'Right?', 'One more time.'], ['Did you see that?', 'Nobody?', 'Okay. Watch.']];
const round = (c: Ctx) => (typeof c.keep.round === 'number' ? c.keep.round : 0);
/** The drawing stands there. */
const stands = async (c: Ctx) => { for (let i = 0; i < 60 && !scene.root; i++) await c.wait(16); scene.measures(); };
const mail = (c: Ctx): Letter[] => (c.keep.mail as Letter[] | undefined) ?? [];

const call: Stop = { id: 'call', name: 'Come here', view: 'light', least: 0, async do(c) {
  await stands(c); const [a, b] = CALLS[round(c) % CALLS.length], y = scene.mid; scene.clears(); scene.is('rest'); scene.goes({ x: 540, y, r: 250 }, 8, 0.7); scene.looks({ x: -1.15, y: 0.1 }, true); await c.wait(850);
  scene.looks({ x: 1.15, y: 0.1 }, true); scene.goes({ x: 590 }, 8, 0.7); await c.wait(750); scene.looks(null, true); scene.say(a); scene.goes({ x: 540, y: y + 20, r: 330 }, 12, 0.55); await c.wait(1150);
  // up to the glass, and it knocks
  scene.looks({ x: 0, y: 0.1 }, true); scene.say(b); scene.goes({ y: y + 60, r: 400 }, 13, 0.6); await c.wait(420); scene.knock(); await c.wait(230); scene.knock(); await c.wait(1250);
} };

const inbox: Stop = { id: 'inbox', name: 'Where did he text me?', view: 'light', least: 0, async do(c) {
  await stands(c); scene.clears(); const y = scene.mid; c.keep.mail = letters(round(c)); scene.goes({ x: 540, y: y + 20, r: 300 }, 12, 0.6);
  // the first one hits it from the side, and then they don't stop
  const pause = [900, 620, 470, 360, 300, 260, 220, 200, 180, 620]; for (let i = 0; i < NOTES.length; i++) {
    if (i === 0) { scene.looks({ x: 1.2, y: -0.6 }); await c.wait(160); } scene.comes(i); scene.looks(i < 5 ? i : 'dizzy'); if (i === 2) scene.say('Where did he\ntext me?', { most: 168 }); if (i === 3) scene.goes({ r: 250 }, 9, 0.45); if (i === 5) scene.goes({ r: 215 }, 9, 0.4); await c.wait(pause[i]);
  }
  await c.wait(850);
  // enough
  scene.say('Enough.', { most: 230 }); scene.looks({ x: 0, y: 0 }); scene.goes({ x: 540, y, r: 330 }, 17, 0.42); scene.shakes(16); scene.bursts(); await c.wait(760);
  // a deep breath: all of them, one after the other, into the light
  scene.say(''); scene.goes({ r: 235 }, 10, 0.7); await c.wait(170); scene.sucks(); for (let i = 0; i < 5; i++) { scene.looks(i * 2 + 1); await c.wait(265); }
  scene.looks({ x: 0, y: 0.2 }); scene.tremble = 7; await c.wait(620);
  // and out: every one lands in the same inbox
  scene.tremble = 0; const l = mail(c), low = scene.sign - 190; scene.goes({ x: 540, y: low, r: 300 }, 15, 0.65); scene.opens(); scene.looks({ x: 0, y: -1.5 }); await c.wait(330); scene.say('One inbox.', { most: 188 }); await c.wait(120);
  for (let i = 0; i < NOTES.length; i++) { const x = l[i]; scene.blows(i, scene.first, () => { if (x) useIdle.setState((s) => ({ rows: [{ ...x.row, talk: { ...x.talk, lastMessageAt: new Date().toISOString() } }, ...s.rows].slice(0, 12) })); }); scene.goes({ r: 300 - i * 17 }, 15, 0.6); await c.wait(i < 2 ? 300 : 205); }
  await c.wait(260); scene.is('greets'); scene.hides(true); lands(l.slice(0, NOTES.length)); useIdle.setState({ chosen: l[NOTES.length - 1]?.talk.id ?? null }); await c.wait(140);
} };

const all: Stop = { id: 'all', name: 'Everything in one place', view: 'kleegr', page: '/conversations', least: 0, async do(c) {
  await stands(c); for (let i = 0; i < 40 && scene.root && !scene.inbox(); i++) await c.wait(25); await c.wait(120); scene.is('rest'); scene.say(''); scene.goes({ x: 540, y: scene.foot + (scene.sign - scene.foot) * 0.69, r: Math.min(118, (scene.sign - scene.foot) * 0.27) }, 11, 0.7); scene.back(); await c.wait(700); scene.looks({ x: -0.5, y: -1.7 }); scene.say('Everything in one place.', { low: true, most: 92 }); await c.wait(1000);
  // and it goes on: two more come, right into the real one
  const l = mail(c); for (let i = NOTES.length; i < ALL.length; i++) { const at = scene.inbox()?.row, x = l[i]; if (at && x) { scene.looks({ x: -1, y: -1.8 }); scene.blows(i, at, () => lands([x]), true); } await c.wait(850); } await c.wait(700);
} };

const seen: Stop = { id: 'seen', name: 'Did you see that?', view: 'light', least: 0, async do(c) {
  await stands(c); const [a, b, d] = AFTER[round(c) % AFTER.length], y = scene.mid; scene.clears(); scene.goes({ x: 540, y, r: 330 }, 12, 0.5); await c.wait(300); gone(); scene.say(a); scene.is('greets'); scene.looks({ x: 0, y: 0 }, true); await c.wait(1500);
  scene.is('rest'); scene.looks({ x: -1.15, y: 0.1 }, true); await c.wait(650); scene.looks({ x: 1.15, y: 0.1 }, true); await c.wait(650); scene.say(b); scene.goes({ r: 250, y: y + 40 }, 7, 0.9); scene.looks({ x: 0, y: 0.9 }); await c.wait(1100);
  scene.say(d); scene.goes({ r: 340, y }, 14, 0.45); scene.looks({ x: 0, y: 0 }, true); await c.wait(1300); scene.say(''); c.keep.round = round(c) + 1; await c.wait(500);
} };

export const act: Act = { id: 'idle', title: 'Nobody there', loop: true, Own, stops: () => [call, inbox, all, seen], ends() { scene.leaves(); gone(); } };
