/**
 * "Do you have the new one?" "Yes, I'll send you a picture." Then the picture really comes: the card
 * or the insurance paper that ends soon in his own lists, with the new date on it. The date waits for
 * a yes; one press puts it into the list, and whatever was red because of it is good again.
 */
import type { Channel, ID, Message } from '@/types';
import { useStore } from '@/store/useStore';
import { DAY, startOfDay } from '@/data/hours';
import { people } from './think';
import { personOf } from './who';

export type Paper = NonNullable<Message['paper']>;
const S = () => useStore.getState(), low = (s: string) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
const date = (iso: string) => { const [y, m, d] = iso.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
export const long = (iso: string) => date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

/** The card or the paper of his that runs out, and where it stands. */
export function endsSoon(contactId: ID): Paper | undefined {
  const c = S().contacts.find((x) => x.id === contactId), out: (Paper & { n: number })[] = []; if (!c) return undefined;
  for (const l of S().lists) {
    const who = l.fields.filter((f) => f.type === 'customer'), kind = l.fields.find((f) => f.type === 'choice'), f = l.fields.find((x) => x.type === 'date' && /(ends|expires|runs out)$/i.test(x.name)); if (!who.length || !f || /lease|warranty|policy/i.test(`${f.name} ${l.one}`) || !/card|paper|license|permit/i.test(`${l.one} ${l.many}`)) continue;
    for (const r of l.rows) { const was = String(r.values[f.id] ?? ''); if (!/^\d{4}-/.test(was) || !who.some((w) => r.values[w.id] === contactId)) continue; const n = Math.round((+date(was) - startOfDay(Date.now())) / DAY), thing = /insurance/i.test(l.one) ? l.one : String((kind && r.values[kind.id]) || l.one), d = date(was); d.setFullYear(d.getFullYear() + (/insurance/i.test(thing) ? 1 : 3)); if (n > -30 && n < 60) out.push({ n, thing, name: `${c.firstName} ${c.lastName}`.trim(), list: l.id, row: r.id, field: f.id, was, until: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }); }
  }
  const best = out.sort((a, b) => a.n - b.n)[0]; if (!best) return undefined; const { n: _n, ...paper } = best; void _n; return paper;
}
const coming = new Set<ID>();
useStore.subscribe((s, was) => { if (s.visitor !== was.visitor) coming.clear(); });
/** The phone on the screen, live.ts puts itself in: is the visitor this person himself, and "look, it's on his phone". */
export const phone = { his: (_id: ID) => false as boolean, seen: (_id: ID, _channel: Channel): void => undefined };
export const waiting = (contactId?: ID) => S().messages.filter((m) => m.paper && !m.paper.done && (!contactId || S().conversations.find((c) => c.id === m.conversationId)?.contactId === contactId));

/** He said he sends it: a moment later it's there. */
export function sendsPaper(contactId: ID, channel: Channel = 'sms', after = 3200): void {
  const p = endsSoon(contactId); if (!p || phone.his(contactId) || coming.has(contactId) || waiting(contactId).some((m) => m.paper!.row === p.row)) return; coming.add(contactId); const visitor = S().visitor;
  const go = () => { if (S().visitor !== visitor) return; coming.delete(contactId); const c = S().contacts.find((x) => x.id === contactId), now = endsSoon(contactId); if (!c || !now || now.row !== p.row) return; const who = personOf(c), words = { warm: 'Here it is! Thank you for reminding me.', short: 'here', careful: 'Here\'s the new one. Can you see the date?', busy: 'Here.', formal: 'Here is the new one, as promised.' }[who.manner];
    S().hear(contactId, words, { channel: channel === 'call' ? 'sms' : channel, attachments: [`${p.thing}.jpg`], paper: p, ...(channel === 'email' ? { subject: `The new ${low(p.thing)}` } : {}) });
    phone.seen(contactId, channel); S().tell({ type: 'task', title: `${c.firstName} sent the new ${low(p.thing)}`, body: `It's good until ${long(p.until)}. The new date waits for your yes.`, link: '/conversations' }); };
  if (people.pace) setTimeout(go, after * people.pace); else go();
}
const mark = (id: ID, done?: 'in') => useStore.setState((s) => ({ messages: s.messages.map((m) => (m.id === id && m.paper ? { ...m, paper: { ...m.paper, done } } : m)) }));
/** Yes: the new date stands in the list. */
export function takePaper(messageId: ID): boolean { const p = S().messages.find((m) => m.id === messageId)?.paper; if (!p || p.done === 'in') return false; S().updateRow(p.list, p.row, { [p.field]: p.until }); mark(messageId, 'in'); return true; }
export function untakePaper(messageId: ID): void { const p = S().messages.find((m) => m.id === messageId)?.paper; if (p?.done !== 'in') return; S().updateRow(p.list, p.row, { [p.field]: p.was }); mark(messageId); }
