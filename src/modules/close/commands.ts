/** The close, for the AI: it opens the page and may fill in what he said out loud. Pressing is his. */
import type { Command } from '@/assistant/types';
import { digits, isMail, isPhone, phoneLook, useClose, type Typed } from './state';

const str = (v: unknown) => String(v ?? '').trim();
export const commands: Command[] = [
  { name: 'demo.book', does: 'opens the page where the visitor himself books his REAL free demo with Kleegr: he types it in there, gets the link by text or email, or scans the code. Use it to close. When he says his number, email or name out loud, put it in here; he sees it and presses himself. Never say it is booked or sent, the page says that', needs: { 'phone?': 'his number, only when he said it', 'email?': 'his email, only when he said it', 'name?': 'first and last name', 'how?': '"here" to book it right there, "link" to get it by text or email' }, looks: true,
    async run(a, c) {
      const phone = digits(str(a.phone)), email = str(a.email).toLowerCase().replace(/\s+at\s+/, '@').replace(/\s+dot\s+/g, '.').replace(/\s/g, ''), here = /here|screen|book/i.test(str(a.how)) || !!a.name, p: Partial<Typed> = {}, okPhone = isPhone(phone), okMail = isMail(email);
      if (a.name) p.name = str(a.name); if (okPhone) p.phone = phone; if (okMail) p.email = email; if (!here && (okPhone || okMail)) { p.to = okPhone ? phone : email; p.by = okPhone ? 'text' : 'email'; }
      if (!document.querySelector('[data-tour="close.page"]')) await c.go('/free-demo'); useClose.getState().put({ ...p, ...(here ? { step: 'who' as const } : {}) });
      const wrong = (a.phone && !okPhone) || (a.email && !okMail);
      return { did: wrong ? 'the page is open, but that didn\'t sound complete. Ask him to say it once more, or to type it in' : okPhone || okMail ? `${okPhone ? phoneLook(phone) : email} stands there. He checks it and presses the button himself` : 'the page for his free demo is open: do it right here, get the link, or scan the code. He presses himself', point: here ? 'close.name' : okPhone || okMail ? 'close.send' : 'close.page' };
    } },
];
