/**
 * What the visitor types about HIMSELF. Never in the made-up store, never saved. It's gone when he closes the page or presses Done, when the screen starts over,
 * and twenty seconds after the last touch (GONE): whoever comes next sees nothing of him.
 */
import { realNow } from '@/data/clock';
import { create } from 'zustand';

export interface Typed { name: string; phone: string; email: string; to: string; by: 'text' | 'email'; /** Where his own Kleegr goes. */ home: string; at: string }
/** ways: the code and the place for his number. when: he picks a time right here. booked, sent: it's done. (who, about, home, called: the page before Dec 27, others still ask for them.) */
export type Step = 'ways' | 'who' | 'about' | 'when' | 'booked' | 'sent' | 'home' | 'called';
const empty: Typed = { name: '', phone: '', email: '', to: '', by: 'text', home: '', at: '' };
export const useClose = create<Typed & { step: Step; touched: number; /** Somebody asked for the page just now. */ wanted: number; /** It's going out this moment: nothing is taken away under it. */ busy: boolean; put: (p: Partial<Typed & { step: Step; wanted: number; busy: boolean }>) => void; clear: () => void }>()((set) => ({
  ...empty, step: 'ways', touched: realNow(), wanted: 0, busy: false,
  put: (p) => set({ ...p, touched: realNow() }),
  clear: () => set({ ...empty, step: 'ways', touched: realNow(), busy: false }),
}));

export const digits = (v: string) => v.replace(/\D/g, '').replace(/^1(?=\d{10})/, '').slice(0, 10);
export const phoneLook = (v: string) => { const d = digits(v); return d.length < 4 ? d : d.length < 7 ? `(${d.slice(0, 3)}) ${d.slice(3)}` : `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`; };
export const isPhone = (v: string) => /^[2-9]\d{2}[2-9]\d{6}$/.test(digits(v));
export const isMail = (v: string) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim());

export const done = (s: Step) => s === 'booked' || s === 'sent' || s === 'home' || s === 'called';
/** Did he write anything about himself? */
export const typed = () => { const s = useClose.getState(); return !!(s.name || s.phone || s.email || s.to || s.home); };
/** Nobody touches it: he's asked once, and then nothing of him is left on the glass (the lane's rule, Dec 27: within twenty seconds). LOOKS: he only looks at the days, and nothing of him stands there yet. Seconds. */
export const ASKED = 12, GONE = 19, LOOKS = 45;
