import { human } from '@/tools/human';
import type { Line, LineEvents } from './line';

/* No voice can come right now, and nobody stands there mute because of it: he writes or presses, the thinking part answers, and what it says stands in the bubble. It's a line like the other one, so everything behind it goes on as always. */
export class Paper implements Line {
  on = false; readonly max = 3600; readonly paper = true; private ev: LineEvents | null = null;
  /** Reads it out loud, when there is somebody who can. */ aloud: (t: string) => void = () => undefined;
  open(_before: { role: string; content: string }[], ev: LineEvents): Promise<string> { this.ev = ev; this.on = true; return Promise.resolve(''); }
  tell(t: string) { const s = plain(t); if (!s || !this.on) return; this.ev?.spoken(`${s} `); this.aloud(s); }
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
const plain = (t: string) => human(forHim(t.replace(/^\s*\[(?:screen|page|show)\]\s*/i, '').replace(/^Done:\s*/i, '').replace(/^It did NOT happen\.\s*/i, 'That didn\'t work. ').trim()).replace(/\s+/g, ' ')).slice(0, 260);
