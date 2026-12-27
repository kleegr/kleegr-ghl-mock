import type { Contact } from '@/types';
import type { StoreState } from './useStore';

export type Get = () => StoreState;
export type Set = (p: Partial<StoreState> | ((s: StoreState) => Partial<StoreState>)) => void;

let seq = 0;
/** What a person makes during the visit carries the time in its id. That's how it stays when the business around it changes. */
export const newId = (prefix: string) => `${prefix}_new_${Date.now()}_${++seq}`;
export const isMade = (id: string) => /_new_|_\d{12,}/.test(id);
export const nowIso = () => new Date().toISOString();
export const usd = (n: number) => (n < 0 ? '-$' : '$') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
/** "Tuesday at 2:00 PM", "today at 9:30 AM" */
export function spoken(t: number | string): string {
  const d = new Date(t), days = Math.round((new Date(d).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 864e5), clock = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const day = days === 0 ? 'today' : days === 1 ? 'tomorrow' : days > 1 && days < 7 ? d.toLocaleDateString('en-US', { weekday: 'long' }) : d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
  return `${day} at ${clock}`;
}
export const replace = <T extends { id: string }>(list: T[], id: string, patch: Partial<T>): T[] => list.map((x) => (x.id === id ? { ...x, ...patch, id: x.id } : x));

const digitsOf = (v: string) => v.replace(/\D/g, '').slice(-10);
/** Is this somebody we know? The same name, or the same number with a name that fits. A number alone isn't enough: families and offices share one. */
export function knownAs(contacts: Contact[], name: string, phone = ''): Contact | undefined {
  const said = name.trim().toLowerCase(), words = said.split(/\s+/);
  return contacts.find((c) => `${c.firstName} ${c.lastName}`.trim().toLowerCase() === said) ?? (digitsOf(phone).length > 6 ? contacts.find((c) => digitsOf(c.phone) === digitsOf(phone) && (!said || [c.firstName, c.lastName].some((n) => n && words.includes(n.toLowerCase())))) : undefined);
}
