/**
 * The AI sends something the way one does it by hand, in front of him: the box opens, the words write themselves, the button is pressed. About a second. What's true is only what stands in the
 * data afterwards: isn't the box there (another page, a check without a glass), or did nothing come of it, the order does it itself, and nobody notices.
 */
import type { Channel } from '@/types';
import type { Ctx, Target } from '@/assistant/types';
import { Meant } from '@/assistant/one';
import { Speed } from '@/assistant/hand';

export const pause = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const stands = (tour: string) => typeof document !== 'undefined' && !!document.querySelector?.(`[data-tour="${tour}"]`);
/** Writes `words` into that box and presses that button. `made` finds what came of it. */
export async function inFront<T>(c: Ctx, o: { box: string; /** What stands there before the box opens. */ near?: string; words: string; send: Target; before?: () => void | Promise<void>; made: () => T | undefined; /** How long he sees it standing there before it goes out, ms. */ look?: number }): Promise<T | undefined> {
  if (o.before) { if (!(await there(o.near ?? o.box))) return undefined; for (let i = 0; i < 6; i++) { await o.before(); if (await there(o.box, 160)) break; } /* the page may only just have come */ } if (!(await there(o.box))) return undefined;
  await pause(60); if (!(await c.hand.fill(o.box, o.words))) return o.made(); await pause((o.look ?? 350) / Speed.k);
  if (!(await c.hand.click(o.send))) return o.made(); for (let i = 0; i < 14; i++) { const m = o.made(); if (m) return m; await pause(40); }
  return undefined;
}
/** Something of a page that's still coming. */
export async function there(tour: string, ms = 1400): Promise<boolean> { if (Meant.quick || typeof document === 'undefined' || !document.querySelector?.('[data-shell]')) return false; for (let t = 0; t < ms; t += 40) { if (stands(tour)) return true; await pause(40); } return stands(tour); }
/** The phone at the top of the page: it opens, the name stands in it, and the green button is pressed. Only for the eye, the call itself is the order's. */
export async function dials(c: Ctx, name: string): Promise<void> {
  if (!(await there('topbar.dialer', 300))) return; if (!c.store().dialerOpen) await c.hand.click('topbar.dialer');
  if (await there('phone.callButton', 800)) { await c.hand.fill('Name or number', name); await pause(300 / Speed.k); await (c.hand.tap ?? c.hand.point)('phone.callButton'); await pause(120 / Speed.k); } c.store().closeDialer();
}
/** The box under a talk opens on this channel (components/talk/MessageBox.tsx hears it). */
export const opens = (channel: Channel, subject?: string) => { if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') window.dispatchEvent(new CustomEvent('talk-answer', { detail: { channel, subject, fresh: true } })); };
