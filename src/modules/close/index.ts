/** How the rest opens the close: `closing.open({ way: 'link', phone })`. What he says about himself goes onto that page and nowhere else. */
import { realNow } from '@/data/clock';
import { CREDIT, FORM, LINK } from './offer';
import { digits, done, isMail, isPhone, onward, phoneLook, useClose, type Typed } from './state';

export interface Way { /** offer: what he gets, big, in Chaim's words, and under it right here or the code */ way?: 'offer' | 'link' | 'type' | 'code' | 'remind'; name?: string; phone?: string; email?: string }
export const PATH = '/free-demo';
const says = (v?: string) => String(v ?? '').trim();
export const closing = {
  open({ way = 'offer', name, phone, email }: Way = {}): string {
    if (!FORM) { useClose.getState().put({ wanted: realNow(), step: 'ways', scan: true, less: false }); return `The code to scan stands there, ${LINK.replace('https://', '')} under it, and the ${CREDIT} credit. He points his phone at it, and our team stands right here.${says(name) || says(phone) || says(email) ? ' Nothing is written down on this screen, and nobody calls him from it: he gives his number to the team' : ' There is nothing to fill in'}`; }
    const tel = digits(says(phone)), mail = says(email).toLowerCase().replace(/\s+at\s+/, '@').replace(/\s+dot\s+/g, '.').replace(/\s/g, ''), okTel = isPhone(tel), okMail = isMail(mail), p: Partial<Typed> = {};
    if (says(name)) p.name = says(name); if (okTel) p.phone = tel; if (okMail) p.email = mail; if (way === 'link' && (okTel || okMail)) { p.to = okTel ? tel : mail; p.by = okTel ? 'text' : 'email'; }
    const s = useClose.getState(); if (way === 'offer' && !p.phone && !p.email && !done(s.step) && s.step !== 'ways' && (s.name || s.phone || s.email)) way = 'type'; /* he had begun already: he goes on where he was, and doesn't hear the offer again */ s.put({ ...p, wanted: realNow(), step: way === 'type' || way === 'remind' ? onward() : 'ways', scan: way === 'code', less: way === 'remind' });
    if ((says(phone) && !okTel) || (says(email) && !okMail)) return 'The page is open, but that number or address isn\'t complete. He says it again or types it in';
    if (way === 'remind') return 'It asks for his name and his phone number, for a reminder. He presses Send himself';
    if (way === 'type') return 'The page is open for him to fill in: name, phone, email, his business, a time. He presses Book himself';
    return p.to ? `${okTel ? phoneLook(tel) : mail} stands there. He looks at it and presses Send it himself` : 'Three ways stand there: right here, the link by text or email, or the code to scan';
  },
  /** Back to Kleegr. What he typed waits: `open({ way: 'type' })` goes on where he was. */
  close() { useClose.getState().put({ wanted: -realNow() }); },
  /** The screen starts over: nothing of him stays. */
  forget() { useClose.getState().clear(); },
};
/** Told to whoever listens, without his number in it. */
export const told = (ok: boolean, what: string) => window.dispatchEvent(new CustomEvent('kl-close', { detail: { ok, what } }));
