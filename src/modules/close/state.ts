/**
 * What the visitor types about HIMSELF. Never in the made-up store, never saved. No tap throws it away: he looks into Kleegr, picks another
 * business, the AI goes on, and when he comes back it stands there, on the step where he was. It's gone when he presses Close or Done, when
 * the screen starts over, or when nobody touched anything for a minute (`stays` below; CloseDoor in Close.tsx calls it).
 */
import { realNow } from '@/data/clock';
import { create } from 'zustand';

export interface Typed { name: string; phone: string; email: string; to: string; by: 'text' | 'email'; /** Where his own Kleegr goes. */ home: string; workers: string; trade: string; system: string; at: string }
export type Step = 'ways' | 'who' | 'about' | 'when' | 'booked' | 'sent' | 'home' | 'called';
const empty: Typed = { name: '', phone: '', email: '', to: '', by: 'text', home: '', workers: '', trade: '', system: '', at: '' };
export const useClose = create<Typed & { step: Step; touched: number; /** Somebody asked for the page just now. */ wanted: number; /** He was here before and went to look at something. */ back: boolean; /** The trade that stands there because his Kleegr is that business. */ auto: string; /** He asked for the code, not for the offer. */ scan: boolean; /** Only his name and number, for a reminder. */ less: boolean; put: (p: Partial<Typed & { step: Step; wanted: number; back: boolean; auto: string; scan: boolean; less: boolean }>) => void; clear: () => void }>()((set) => ({
  ...empty, step: 'ways', touched: realNow(), wanted: 0, back: false, auto: '', scan: false, less: false,
  put: (p) => set({ ...p, touched: realNow() }),
  clear: () => set({ ...empty, step: 'ways', touched: realNow(), back: false, auto: '', scan: false, less: false }),
}));

export const digits = (v: string) => v.replace(/\D/g, '').replace(/^1(?=\d{10})/, '').slice(0, 10);
export const phoneLook = (v: string) => { const d = digits(v); return d.length < 4 ? d : d.length < 7 ? `(${d.slice(0, 3)}) ${d.slice(3)}` : `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`; };
export const isPhone = (v: string) => /^[2-9]\d{2}[2-9]\d{6}$/.test(digits(v));
export const isMail = (v: string) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim());

export const done = (s: Step) => s === 'booked' || s === 'sent' || s === 'home' || s === 'called';
/** Did he write anything about himself? */
export const typed = () => { const s = useClose.getState(); return !!(s.name || s.phone || s.email || s.to || s.home || s.workers || s.system); };
/** The page goes away without him closing it: what he typed waits for him. Was he done, nothing of him stays. */
export const away = () => { const s = useClose.getState(); if (done(s.step)) s.clear(); else if (typed()) s.put({ back: true }); };
/** Where he goes on when he comes back: the step he was at. */
export const onward = (): Step => { const s = useClose.getState().step; return s === 'about' || s === 'when' ? s : 'who'; };
export const KEEP = 60_000;
