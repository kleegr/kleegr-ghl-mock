/** The same person twice, found by the phone, the email or the name. The window for it: "Find duplicates" in ../components/ContactsView. */
import type { Contact } from '@/types';
import { fullName } from '@/utils';

type By = 'phone' | 'email' | 'name';
export const twinsBy = (l: Contact[], by: By): Contact[][] => [...l.reduce((m, c) => { const k = by === 'phone' ? c.phone.replace(/\D/g, '').slice(-10) : by === 'email' ? c.email.trim().toLowerCase() : fullName(c).toLowerCase(); if (k) m.set(k, [...(m.get(k) ?? []), c]); return m; }, new Map<string, Contact[]>()).values()].filter((g) => g.length > 1);
