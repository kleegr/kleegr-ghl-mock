/** The close, for the AI: it opens the page and may fill in what he said out loud. Pressing is his. */
import type { Command } from '@/assistant/types';
import { closing, PATH } from './index';

const str = (v: unknown) => String(v ?? '').trim();
export const commands: Command[] = [
  { name: 'demo.book', does: 'opens the page where the visitor himself books his REAL free demo with Kleegr: he fills it in there, gets the link by text or email, or scans the code. Use it to close. When he says his number, email or name out loud, put it in; he sees it and presses himself. Never say it is booked or sent before the page says so', needs: { 'way?': '"link" when he gave a number or email to get the link, "type" to book it right there, "code" to scan', 'phone?': 'only when he said it', 'email?': 'only when he said it', 'name?': 'first and last name' }, looks: true,
    async run(a, c) { const way = /type|here|screen/i.test(str(a.way)) ? 'type' as const : /link|text|mail/i.test(str(a.way)) || a.phone || a.email ? 'link' as const : 'code' as const, did = closing.open({ way, name: str(a.name), phone: str(a.phone), email: str(a.email) }); await c.go(PATH); return { did, point: way === 'type' ? 'close.name' : way === 'link' ? 'close.send' : 'close.page' }; } },
];
