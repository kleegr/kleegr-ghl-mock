/**
 * "Open the first one", "press the last bill", "show me the second one": he means a line that stands on the page in front of him, whatever the page is. The hand goes there and opens it, the way his finger
 * would. Without the brain it had been "That one I can't do this second" (HANDS, Dec 27). Only when nothing else understood him: two that were just read out to him come first (nth.ts).
 */
import { Problem, type Command } from '@/assistant/types';
import type { Order } from './order';
import { spot } from './nth';
import { kindOf } from './of';
import { thing } from './things';

const FRONT = '(?:(?:ok(?:ay)?|yes|sure|so|and|now|then|please|just|can you|could you|can i|let me|let\'?s|i want to|i\'?d like to|go ahead)[, .!]+)*';
const OPENS = new RegExp(`^\\W*${FRONT}(?:open|press|click|touch|tap|show(?: me)?|see|look at|go (?:in(?:to)?|to)|check)(?: up)?(?: on)? ((?:the |number |no\\.? |#)[\\w ]{1,34}?)(?: (?:up|for me|please|there|here|now))*\\W*$`, 'i');
const placeOf = (w: string) => spot(w, ['line']) ?? spot(`${w} one`, ['line']);
/** Which one he counts to, in his words, or nothing: "the first one", "the third bill", "the last". */
export const rowSaid = (said: string): string | undefined => { const m = OPENS.exec(said.replace(/[\u2018\u2019]/g, "'")); if (!m) return undefined; const x = placeOf(m[1]); return x && x.n === 1 && !x.of ? m[1].trim() : undefined; };
export const rowOrder = (said: string): Order[] | undefined => { const which = rowSaid(said); return which ? [{ name: 'row.open', args: { which } }] : undefined; };

const NOT = /(?:column|section|group|tab|selector|head)$/i, SMALL = /^(?:done|more|choose|pick|star|switch|copy|call|write|tags?|notes?|tick|move|delete|play)\b/i;
/** The lines he sees, from the first one on the glass: the kind there is most of. */
function lines(): HTMLElement[] {
  const page = [...document.querySelectorAll<HTMLElement>('[role=dialog]')].filter((e) => e.offsetHeight > 200 && e.querySelector('[data-id]')).pop() ?? document.querySelector<HTMLElement>('[data-shell] main') ?? document.querySelector<HTMLElement>('main'); if (!page) return [];
  const kinds = new Map<string, HTMLElement[]>(), box = page.getBoundingClientRect();
  for (const e of page.querySelectorAll<HTMLElement>('[data-id][data-tour], tbody tr')) { const k = e.dataset.tour ?? e.tagName; if (NOT.test(k) || /^(?:TH|SECTION)$/.test(e.tagName) || !e.offsetHeight || !(e.textContent ?? '').trim()) continue; const r = e.getBoundingClientRect(); if (r.bottom < box.top + 4 || (r.top + r.bottom) / 2 < box.top) continue; kinds.set(k, [...(kinds.get(k) ?? []), e]); }
  return [...kinds.values()].sort((a, b) => b.length - a.length)[0] ?? [];
}
/** What on it opens it: its name, else the whole line. */
const opener = (row: HTMLElement): HTMLElement => [...row.querySelectorAll<HTMLElement>('button,a,[role=button]')].find((e) => e.offsetHeight > 0 && (e.innerText ?? '').trim().length > 2 && !SMALL.test(e.getAttribute('aria-label') ?? '') && !e.getAttribute('aria-haspopup')) ?? row;
const nameOf = (row: HTMLElement): string => (opener(row).innerText || row.innerText || '').split('\n').map((x) => x.trim()).find((x) => x.length > 2)?.slice(0, 60) ?? '';

/** The lines in front of him are of the kind he named: a bill on the bills, a job on his own list of jobs. */
const stands = (kind: string, w: string): boolean => { const l = lines(), on = `${document.querySelector('[data-shell] main h1')?.textContent ?? ''} ${l[0]?.dataset.tour ?? ''}`.toLowerCase(), noun = w.toLowerCase().split(' ').pop()!.replace(/s$/, ''); return l.length > 0 && (on.includes(noun) || on.split(/[ .]/).some((x) => kindOf(x) === kind)); };

export const commands: Command[] = [
  { name: 'row.open', does: 'opens one of the lines on the page in front of him by its place: "open the first one", "the last bill", "number three"', needs: { which: 'which one, in his words: the first one, the third, the last' }, looks: true,
    async run(a, c) {
      const w = String(a.which ?? ''), x = placeOf(w), kind = kindOf(w), page = kind && kind !== 'line' ? thing(kind)?.page ?? '' : ''; if (page && !stands(kind!, w)) await c.go(page); const l = lines(); if (!x) throw new Problem('Which one: the first, the second, the last?'); if (!l.length) throw new Problem("There's no list on this page. Which page should I open?");
      const row = l[x.at[0] < 0 ? l.length + x.at[0] : x.at[0]]; if (!row) throw new Problem(`There ${l.length === 1 ? 'is only one' : `are only ${l.length}`} here.`);
      const name = nameOf(row); row.scrollIntoView?.({ block: 'nearest' }); const ok = await c.hand.click(opener(row)); if (!ok && row.isConnected) throw new Problem("I can't reach that one. Touch it, it opens."); /* the page went over to it while the finger was still down: then it's open */ return { did: name ? `${name} is open` : 'it is open' };
    } },
];
