/** What the AI can do with the empty middle. Every other command brings its own piece by itself (assistant/work.ts asks canvas.before). */
import { Problem, type Args, type Command } from '@/assistant/types';
import { canvas } from './state';
import type { Shown } from './state';

const rest = (a: Args): Args => { const { piece: _p, args, ...more } = a; return { ...more, ...(args && typeof args === 'object' ? args as Args : {}) }; };
const said = (r: Shown) => { if (!r.ok) throw new Problem("That one didn't come."); return { did: `it stands there: ${r.sees}. A finger can: ${r.finger}.${r.next.length ? ` Fits next: ${r.next.join(', ')}` : ''}` }; };
export const commands: Command[] = [
  { name: 'canvas.ask', does: 'the friendly line on the empty screen and two or three big things to pick, separated by ; ', needs: { 'line?': 'at most 8 words', picks: 'two or three, at most 4 words each, separated by ;' }, looks: true,
    run: (a) => { const l = (Array.isArray(a.picks) ? a.picks.map(String) : String(a.picks).split(/\s*;\s*/)).filter(Boolean); canvas.ask(String(a.line ?? ''), l); return { did: `he can pick: ${l.slice(0, 3).join(', ')}` }; } },
  { name: 'canvas.show', does: 'one piece of Kleegr comes onto the screen, big and alone. Say first what comes', needs: { piece: 'its name from the list of pieces', 'who?': 'whose, a name', 'args?': 'what else it needs' }, looks: true, run: async (a) => said(await canvas.show(String(a.piece), rest(a))) },
  { name: 'canvas.add', does: 'one more piece comes, and the one before stays beside it', needs: { piece: 'its name from the list of pieces', 'who?': 'whose, a name', 'args?': 'what else it needs' }, looks: true, run: async (a) => said(await canvas.add(String(a.piece), rest(a))) },
  { name: 'canvas.focus', does: 'a piece that stands there small gets big again', needs: { piece: 'its name' }, looks: true, run: async (a) => said(await canvas.focus(String(a.piece))) },
  { name: 'canvas.clear', does: 'the screen is empty again', looks: true, run: () => { canvas.clear(); return { did: 'the screen is empty' }; } },
  { name: 'canvas.whole', does: 'the end: his whole Kleegr stands there, grown out of his pieces. Say it before', looks: true, run: async () => { await canvas.whole(); return { did: 'his whole Kleegr stands there, with only his pieces in the menu' }; } },
];
