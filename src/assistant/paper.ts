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
const plain = (t: string) => t.replace(/^\s*\[(?:screen|page|show)\]\s*/i, '').replace(/^Done:\s*/i, '').replace(/^It did NOT happen\.\s*/i, 'That didn\'t work. ').replace(/\s+/g, ' ').trim().slice(0, 260);
