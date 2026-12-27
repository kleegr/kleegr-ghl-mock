/** How the rest opens the close: `closing.open({ way: 'link', phone })`. What he says about himself goes onto that page and nowhere else. */
import { realNow } from '@/data/clock';
import { CREDIT, LINK } from './offer';
import { digits, isMail, isPhone, phoneLook, useClose } from './state';
import { ways } from './ways';

export interface Way { /** here: he himself wants to pick a time on this screen. Everything else: the last page, with the code and the place for his number */ way?: 'offer' | 'link' | 'type' | 'code' | 'remind' | 'here'; name?: string; phone?: string; email?: string }
export const PATH = '/free-demo';
const says = (v?: string) => String(v ?? '').trim();
export const closing = {
  open({ way = 'offer', name, phone, email }: Way = {}): string {
    const s = useClose.getState(), tel = digits(says(phone)), mail = says(email).toLowerCase().replace(/\s+at\s+/, '@').replace(/\s+dot\s+/g, '.').replace(/\s/g, ''), okTel = isPhone(tel), okMail = isMail(mail), odd = (!!says(phone) && !okTel) || (!!says(email) && !okMail), wanted = realNow();
    if (way === 'here' && ways.time) { s.put({ wanted, step: 'when', ...(says(name) ? { name: says(name) } : {}), ...(okTel ? { phone: tel } : {}) }); return `${odd ? 'That number isn\'t whole, he says it again or types it in. ' : ''}The free times stand there. He picks a day and an hour, then his name and his number, and presses Book it himself. Nothing is booked before that`; }
    const by = okTel && ways.text ? 'text' : okMail && ways.email ? 'email' : ''; s.put({ wanted, step: 'ways', ...(by ? { by, to: by === 'text' ? tel : mail } : {}) });
    const code = `The code to scan stands there, ${LINK.replace('https://', '')} under it, and the ${CREDIT} credit.`; if (by) return `${code} ${by === 'text' ? phoneLook(tel) : mail} stands under it. He looks at it and presses ${by === 'text' ? 'Text me' : 'Email me'} himself. It isn't sent before that`;
    if (ways.text || ways.email) return `${code} Under it is a place for his ${ways.text ? 'phone number, he types it in and gets a text' : 'email'}${odd ? '. What he said isn\'t whole, he says it again or types it in' : ''}. Or he takes one of the tablets right here`;
    return `${code} He points his phone at it, or takes one of the tablets right here.${says(name) || says(phone) || says(email) ? ' Nothing is written down on this screen, and nobody calls him from it' : ' There is nothing to fill in'}`;
  },
  /** Back to Kleegr. */
  close() { useClose.getState().put({ wanted: -realNow() }); },
  /** The screen starts over: nothing of him stays. */
  forget() { useClose.getState().clear(); },
};
/** Told to whoever listens, without his number in it. */
export const told = (ok: boolean, what: string) => window.dispatchEvent(new CustomEvent('kl-close', { detail: { ok, what } }));
