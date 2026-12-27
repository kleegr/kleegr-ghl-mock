import { Problem, type Command } from '../types';

/* The free demo. The page itself comes from src/modules/close (lane 11): here is only what the voice can do with it. What he says about himself goes onto that page and nowhere else, not into the made-up customers and not into the talk. */
export interface Closing { open(x: { way: 'type' | 'link' | 'code' | 'remind'; name?: string; phone?: string; email?: string }): string | Promise<string>; close?(): void; /** Empties it: somebody new. */ forget?(): void }
const page = Object.values(import.meta.glob('../../modules/close/index.ts', { eager: true }) as Record<string, { closing?: Closing }>)[0]?.closing;
export const forgetClose = () => { page?.forget?.(); page?.close?.(); };
const digits = (v: unknown) => String(v ?? '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');

export const commands: Command[] = page ? [
  { name: 'demo.book', does: 'opens the page for the free demo and the raffle, with what he said about himself filled in. link: he said his number or his email and gets the link there. type: he fills it in on the screen. code: he scans it with his phone. remind: only his name and number, for a reminder. He looks it over and presses send himself', needs: { way: 'link, type, code or remind', 'name?': 'his own name', 'phone?': 'his own number, exactly the digits he said', 'email?': 'his own email, exactly' }, looks: true,
    async run(a) {
      const phone = digits(a.phone), email = String(a.email ?? '').trim().toLowerCase().replace(/ at /, '@').replace(/ dot /g, '.').replace(/\s+/g, ''), way = /code|scan/i.test(String(a.way)) ? 'code' : /remind|later/i.test(String(a.way)) ? 'remind' : phone || email || /link|text|mail/i.test(String(a.way)) ? 'link' : 'type';
      if (phone && phone.length !== 10) throw new Problem(`That's ${phone.length} digits. A number has ten, say it once more?`); if (email && !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(email)) throw new Problem('Say the email once more, letter by letter where it gets tricky?');
      const did = await page.open({ way, ...(a.name ? { name: String(a.name).trim().slice(0, 60) } : {}), ...(phone ? { phone } : {}), ...(email ? { email } : {}) }); const said = phone ? `The number on it: ${phone.slice(0, 3)}, ${phone.slice(3, 6)}, ${phone.slice(6)}. ` : email ? `The email on it: ${email}. ` : ''; return { did: `${did || 'The page for the free demo is open'}. ${said}Nothing is sent yet: say it back to him, he presses send himself` };
    } },
] : [];
