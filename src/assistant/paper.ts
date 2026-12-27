import { human } from '@/tools/human';
import type { Line, LineEvents } from './line';
import { num } from './num';
import { NOPE, onGlass } from './glass';
import { opens } from './stands';

/* No voice can come right now, and nobody stands there mute because of it: he writes or presses, the thinking part answers, and what it says stands in the bubble. It's a line like the other one, so everything behind it goes on as always. */
export class Paper implements Line {
  on = false; readonly max = 3600; readonly paper = true; private ev: LineEvents | null = null;
  /** Reads it out loud, when there is somebody who can. */ aloud: (t: string) => void = () => undefined;
  open(_before: { role: string; content: string }[], ev: LineEvents): Promise<string> { this.ev = ev; this.on = true; return Promise.resolve(''); }
  tell(t: string) { if (!this.on) return; const no = /^\s*(?:It did NOT happen|That didn['\u2019]t work)\.\s*/i, bad = no.test(t), its = onGlass(t.replace(no, '').replace(/^\s*Say:?\s+/i, '')), s = plain(its || (bad ? NOPE : /^\s*Done\b/i.test(t) ? 'Done.' : t.trim() ? opens() : '')); if (!s) return; this.ev?.spoken(`${s} `); this.aloud(s); }
  know() { /* there's no voice that has to know it */ }
  rule() { /* nor one to be told */ }
  quiet() { /* nothing was said */ }
  hush() { /* it makes no sound */ }
  mic() { /* it doesn't hear */ }
  level() { return 0; }
  close(): Promise<void> { this.on = false; return Promise.resolve(); }
}
/** What was meant for the voice, the way somebody reads it. */
/** What only tells the voice how to say it is no word for him. */ const HOW = /^(?:say (?:both|it|that|this|in|only|so|yes|no)\b|tell him\b|ask him\b|lead back\b|no question\b|never (?:say|read)\b|don't (?:say|read|ask)\b|(?:in )?(?:one|two)(?: or two)? (?:short |plain )?sentences?\b|nothing to read\b|only if he asks\b)/i, forHim = (t: string) => { const l = t.split(/(?<=[.!?])\s+/), i = l.findIndex((x) => HOW.test(x.trim())); return i > 0 ? l.slice(0, i).join(' ') : t; };
/** "Ninety-seven dollars a month" is how one says it. Whoever reads it reads $97 (PLAYED.md 28). */
const N_ = '(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million)', SUM = new RegExp(`\\b(?:a (?=hundred|thousand|million))?${N_}(?:(?:[ -]| and )${N_})* dollars?\\b`, 'gi');
export const figures = (t: string): string => t.replace(SUM, (m) => { const n = num(m); return n ? `$${n.toLocaleString('en-US')}` : m; });
const plain = (t: string) => human(forHim(figures(t).replace(/^\s*\[(?:screen|page|show)\]\s*/i, '').replace(/^Done:\s*/i, '').replace(/^It did NOT happen\.\s*/i, 'That didn\'t work. ').trim()).replace(/\s+/g, ' ')).slice(0, 260);
