/**
 * HIS OWN FINGER (Chaim, Dec 27, 12:54 AM: "I, the user, should be able to interact with the screen"): whatever he presses in the real Kleegr, the light comes there and says in one sentence what it's for.
 * What it says stands in the knowledge base (src/know), in an owner's words. With a voice it says it in the talk, without one it stands under the light.
 */
import { several } from '@/know';
import { near } from '@/canvas/near';
import { stage } from '@/shows/stage';
import type { Talk } from '@/assistant/talk';

const WHAT = 'button,a,[role=tab],[role=switch],[role=menuitem],[data-id],tr,li,input,textarea,select,h1,h2,h3', clean = (s: string) => s.replace(/\s+/g, ' ').trim();
/** What stands on it. */
const word = (e: Element): string => clean(e.getAttribute('aria-label') || (e as HTMLInputElement).placeholder || ((e as HTMLElement).innerText ?? '').split('\n')[0] || e.getAttribute('title') || '').replace(/\d+$/, '').trim().slice(0, 60);
const title = (): string => clean(document.querySelector<HTMLElement>('[data-shell] main h1, [data-shell] main h2')?.innerText ?? '').slice(0, 40);
/** One sentence, whole. */
const one = (s: string): string => { const l = clean(s).split(/(?<=[.!?])\s+/); let t = l[0] ?? ''; if (t.length < 40 && l[1]) t += ` ${l[1]}`; return t.length > 150 ? '' : t; };
/** The card for what he pressed: its own name counts, a customer's name doesn't. */
export function about(w: string, page: string): { say: string; what: string } | null {
  if (w.length < 3 || /\d{3}|@/.test(w)) return null; const l = several(w, 3), a = l[0] ?? several(`${page} ${w}`, 1)[0]; if (!a) return null; const names = (x: string) => x.toLowerCase().match(/[a-z]{3,}/g) ?? [], own = names(w), its = names(`${a.c.name} ${a.c.id}`), hit = own.filter((x) => its.some((y) => y === x || y.startsWith(x.slice(0, 5)))).length;
  if (!hit && a.s < 1.6) return null; const say = one(a.c.say); return say ? { say, what: a.c.what } : null;
}
export function taps(says: (line: string) => void): () => void {
  let t: ReturnType<typeof setTimeout> | undefined;
  const press = (e: MouseEvent) => {
    if (!e.isTrusted || !(e.target instanceof Element) || !e.target.closest('[data-shell],[role=dialog]')) return; const x = e.target.closest<HTMLElement>(WHAT); if (!x || stage.on) return; const w = word(x), was = title(); clearTimeout(t); setTimeout(() => { if (x.isConnected) near.mark(x); }, 30);
    t = setTimeout(() => {
      if (stage.on) return; const page = title() || was, c = about(w, page), talk = (globalThis as { klTalk?: Talk }).klTalk, line = talk?.line; if (line?.on && !line.paper && !line.sleeps) { if (talk!.times.busy) return; line.rule(`[page] He pressed \u201c${w || 'something'}\u201d in Kleegr himself just now${page ? `, on the page \u201c${page}\u201d` : ''}. Say in ONE short sentence what that's good for by him. No question, nothing else, then let him go on.${c ? ` True about it: ${c.what.slice(0, 260)}` : ''}`); return; }
      if (c) says(c.say);
    }, 700);
  };
  document.addEventListener('click', press, true); return () => { clearTimeout(t); document.removeEventListener('click', press, true); };
}
