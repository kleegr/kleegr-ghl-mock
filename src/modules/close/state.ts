/** What the visitor types about HIMSELF. Never in the made-up store, never saved, gone when he leaves the page. */
import { create } from 'zustand';

export interface Typed { name: string; phone: string; email: string; to: string; by: 'text' | 'email'; /** Where his own Kleegr goes. */ home: string; workers: string; trade: string; system: string; at: string }
export type Step = 'ways' | 'who' | 'about' | 'when' | 'booked' | 'sent' | 'home';
const empty: Typed = { name: '', phone: '', email: '', to: '', by: 'text', home: '', workers: '', trade: '', system: '', at: '' };
export const useClose = create<Typed & { step: Step; touched: number; /** Somebody asked for the page just now. */ wanted: number; put: (p: Partial<Typed & { step: Step; wanted: number }>) => void; clear: () => void }>()((set) => ({
  ...empty, step: 'ways', touched: Date.now(), wanted: 0,
  put: (p) => set({ ...p, touched: Date.now() }),
  clear: () => set({ ...empty, step: 'ways', touched: Date.now() }),
}));

export const digits = (v: string) => v.replace(/\D/g, '').replace(/^1(?=\d{10})/, '').slice(0, 10);
export const phoneLook = (v: string) => { const d = digits(v); return d.length < 4 ? d : d.length < 7 ? `(${d.slice(0, 3)}) ${d.slice(3)}` : `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`; };
export const isPhone = (v: string) => /^[2-9]\d{2}[2-9]\d{6}$/.test(digits(v));
export const isMail = (v: string) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim());
