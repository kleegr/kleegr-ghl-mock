/**
 * The free times can't be reached: the hall's internet is weak, or the real side is off. Then he leaves his name and number, and somebody from
 * Kleegr calls him. That one thing waits on this computer until Kleegr has it, goes out by itself, and is gone from here the moment it arrived.
 * Nothing else about a visitor is ever kept. The page for the morning (/check) shows how many wait, so nobody gets lost.
 */
import { real } from './real';

export interface Call { id: string; said: string; name: string; phone: string; email?: string; workers?: string; trade?: string; system?: string; /** The time he had picked when it broke off. */ wish?: string; /** Only a reminder. */ remind?: boolean; /** Kleegr doesn't take this number: somebody has to look at it. */ odd?: boolean }
const KEY = 'kl.calls'; let here: Call[] = [], busy = false;
const read = (): Call[] => { try { const l = JSON.parse(localStorage.getItem(KEY) ?? '[]') as Call[]; return Array.isArray(l) ? l : []; } catch { return here; } };
const write = (l: Call[]) => { here = l; try { if (l.length) localStorage.setItem(KEY, JSON.stringify(l)); else localStorage.removeItem(KEY); } catch { /* it waits in `here`, as long as the page stands */ } window.dispatchEvent(new Event('kl-calls')); };
export const waiting = read;
export const takeOff = (id: string) => write(read().filter((x) => x.id !== id));
/** Kept first, sent after: he never waits for the internet. The same number twice is one person. */
export function callMe(x: Omit<Call, 'id' | 'said'>): void { write([...read().filter((y) => y.phone !== x.phone), { ...x, id: `${Date.now()}`, said: new Date().toISOString() }]); void sendCalls(); }
export async function sendCalls(): Promise<void> {
  if (busy || navigator.onLine === false) return; busy = true;
  try { for (const x of read().filter((y) => !y.odd)) { const { odd: _, ...it } = x, r = await real.call(it); if (r.ok) takeOff(x.id); else if (r.why === 'number') write(read().map((y) => (y.id === x.id ? { ...y, odd: true } : y))); else break; } } finally { busy = false; }
}
/** Looks once a minute, and right away when the internet is back. */
export function keepsSending(): () => void { const go = () => { if (read().some((x) => !x.odd)) void sendCalls(); }, t = setInterval(go, 60_000); addEventListener('online', go); go(); return () => { clearInterval(t); removeEventListener('online', go); }; }
