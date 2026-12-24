import type { Call, Contact, Conversation, ID, Message, PhoneRules, Snippet, WaStatus } from '@/types';
import type { BusinessPlan } from '@/data/business';
import { addDays, at, DAY, HOUR, MIN, startOfDay, weekday, workday } from '@/data/hours';
import { chance, int, pick } from '@/data/rand';
import { newId, nowIso, replace, type Get, type Set } from './base';

export interface PhoneSlice {
  setPhoneRules: (patch: Partial<PhoneRules>) => void;
  addNumber: (label: string, area?: string) => void;
  updateNumber: (id: ID, patch: Partial<{ label: string; forward: string; timeout: number; status: 'active' | 'inactive' }>) => void;
  removeNumber: (id: ID) => void;
  addSnippet: (name: string, body: string) => Snippet;
  removeSnippet: (id: ID) => void;
  /** A WhatsApp Status: now, later, or every week by itself. */
  addStatus: (x: Pick<WaStatus, 'words'> & Partial<WaStatus>) => WaStatus;
  updateStatus: (id: ID, patch: Partial<WaStatus>) => void;
  removeStatus: (id: ID) => void;
  /** Somebody opened it. */
  sawStatus: (id: ID, contactId: ID) => void;
  tagViewers: (id: ID, tag: string, only?: ID[]) => number;
  writeViewers: (ids: ID[], words: string) => void;
}
export const STATUS_COLORS = ['#0f9d78', '#128c7e', '#1fa855', '#0891b2', '#2563eb', '#4338ca', '#6d28d9', '#9333ea', '#be185d', '#e11d48', '#dc2626', '#ea580c', '#d97706', '#78716c', '#475569', '#1f2937', '#111827'];
export const canSee = (s: WaStatus, l: Contact[]) => l.filter((c) => !c.dnd && (!s.to || s.to === 'Everybody' || c.tags.some((t) => `Tag: ${t}`.toLowerCase() === s.to!.toLowerCase())) && !s.without?.includes(c.id));

export const phoneSlice = (set: Set, get: Get): PhoneSlice => ({
  setPhoneRules: (patch) => set((s) => ({ phoneRules: { ...s.phoneRules, ...patch } })),
  addNumber: (label, area = '845') => set((s) => ({ phoneNumbers: [...s.phoneNumbers, { id: newId('ph'), number: `(${area}) 555-01${String(2 + s.phoneNumbers.length).padStart(2, '0')}`, label: label || 'New number', type: 'local', status: 'active', timeout: 20 }] })),
  updateNumber: (id, patch) => set((s) => ({ phoneNumbers: replace(s.phoneNumbers, id, patch) })),
  removeNumber: (id) => set((s) => (s.phoneNumbers.length < 2 ? {} : { phoneNumbers: s.phoneNumbers.filter((n) => n.id !== id) })),
  addSnippet: (name, body) => { const x: Snippet = { id: newId('snip'), name: name.trim(), body: body.trim() }; set((s) => ({ snippets: [x, ...s.snippets] })); return x; },
  removeSnippet: (id) => set((s) => ({ snippets: s.snippets.filter((x) => x.id !== id) })),

  addStatus: (x) => { const s = get(), v: WaStatus = { color: STATUS_COLORS[s.statuses.length % 8], to: 'Everybody', viewers: [], replies: [], by: s.users.find((u) => u.isCurrentUser)?.id, at: nowIso(), ...x, id: newId('stat') }; set((y) => ({ statuses: [v, ...y.statuses] })); return v; },
  updateStatus: (id, patch) => set((s) => ({ statuses: replace(s.statuses, id, patch) })),
  removeStatus: (id) => set((s) => ({ statuses: s.statuses.filter((x) => x.id !== id) })),
  sawStatus: (id, contactId) => set((s) => ({ statuses: s.statuses.map((x) => (x.id === id && !x.viewers.some((v) => v.contactId === contactId) ? { ...x, viewers: [...x.viewers, { contactId, at: nowIso() }] } : x)) })),
  tagViewers: (id, tag, only) => { const l = get().statuses.find((x) => x.id === id)?.viewers.map((v) => v.contactId).filter((c) => !only || only.includes(c)) ?? []; if (l.length) get().addTagToContacts(l, tag); return l.length; },
  writeViewers: (ids, words) => ids.forEach((id) => { const c = get().contacts.find((x) => x.id === id); if (c && !c.dnd) get().write(id, words.replace(/\{\w*first\w*\}/g, c.firstName || c.lastName), { channel: 'whatsapp' }); }),
});

/** What stands there from the start: posts, voicemails, ready answers, a group, a voice note, an answer with the quote. Changes the lists it gets. */
export function phoneData(p: BusinessPlan, d: { contacts: Contact[]; conversations: Conversation[]; messages: Message[]; calls: Call[]; staff: { id: ID; name: string }[] }): { statuses: WaStatus[]; phoneRules: PhoneRules; snippets: Snippet[] } {
  const now = Date.now(), today = startOfDay(now), iso = (t: number) => new Date(t).toISOString(), low = (s: string) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s), S = p.services, svc = (i: number) => S[i % S.length], usd = (n: number) => `$${n.toLocaleString('en-US')}`;
  const posts = [...((p as { statuses?: string[] }).statuses ?? []), `${svc(1).name}: two openings left this week. Answer here and it's yours.`, `This week: ${low(svc(2).name)}${svc(2).price ? `, ${usd(svc(2).price)}` : ''}. Write us here.`, `Who still needs ${low(svc(0).name)}? We start Sunday at 9.`, p.products[0] ? `New: ${p.products[0].name}, ${usd(p.products[0].price)}.` : `${svc(3).name}, done today in ${p.town}.`, `${svc(3).name}: before and after. Ask us how.`, 'We\'re open Friday until 1. Have it ready before the weekend.', `Thank you for ${int('stq', 40, 90)} good reviews!`].slice(0, 7);
  const people = d.contacts.filter((c) => !c.dnd), seen = (k: string, share: number, from: number) => people.filter((c) => chance(`${k}${c.id}`, share)).map((c, i) => ({ contactId: c.id, at: iso(Math.min(now - MIN, from + int(`${k}t${c.id}`, 2, 190 + i * 9) * MIN)) })).sort((a, b) => +new Date(a.at) - +new Date(b.at));
  const statuses: WaStatus[] = posts.map((words, i) => { const t = i === 0 ? Math.min(now - 2 * HOUR, Math.max(weekday(now - 5 * HOUR), now - 20 * HOUR)) : weekday(at(addDays(today, -i * 3 - 1), [1140, 480, 720, 1140, 570, 1170][i % 6])); return { id: `stat_${i + 1}`, words, color: STATUS_COLORS[(i * 3) % 12], at: iso(t), to: 'Everybody', by: d.staff[i % d.staff.length]?.id, viewers: seen(`sv${i}`, [0.42, 0.55, 0.36, 0.48, 0.61, 0.3, 0.44][i % 7], t), replies: [], repeat: i === 1 ? { every: 'week', day: new Date(t).getDay() } : undefined }; });
  const plan = workday(2, now); statuses.unshift({ id: 'stat_p1', words: posts[1], color: STATUS_COLORS[2], at: iso(at(plan, 480)), to: 'Everybody', viewers: [], replies: [], by: d.staff[0]?.id, repeat: { every: 'week', day: new Date(plan).getDay() } }, { id: 'stat_p2', words: `Next week: ${low(svc(1).name)}. Who wants to be first?`, color: STATUS_COLORS[5], at: iso(at(workday(4, now), 1140)), to: 'Tag: regular', viewers: [], replies: [], by: d.staff[1 % d.staff.length]?.id });
  // WhatsApp as it is in the inbox: a voice note, an answer with the quote, somebody answered a post, a group
  const wa = d.conversations.filter((c) => c.channel === 'whatsapp'), m1 = d.messages.filter((m) => m.conversationId === wa[0]?.id), m2 = d.messages.filter((m) => m.conversationId === wa[1]?.id);
  const long = m1.filter((m) => m.direction === 'inbound').sort((a, b) => b.body.length - a.body.length)[0]; if (long) long.voice = Math.max(6, Math.round(long.body.length / 9)); const out = m2.find((m) => m.direction === 'outbound'); if (out && m2[0]) out.replyTo = m2[0].id;
  if (wa[2]) { const st = statuses.find((x) => x.id === 'stat_2'), first = d.messages.find((m) => m.conversationId === wa[2].id && m.direction === 'inbound'); if (st && first) { first.status_ = st.id; st.replies.push({ contactId: wa[2].contactId, at: first.createdAt, words: first.body }); if (!st.viewers.some((v) => v.contactId === wa[2].contactId)) st.viewers.unshift({ contactId: wa[2].contactId, at: first.createdAt }); } }
  if (d.staff.length > 2) { const g = 'conv_group', t = weekday(now - 95 * MIN), w = d.staff.slice(1, 4), said = [[w[0], `Good morning. ${p.work.many} for today are in the calendar.`], [w[1], 'Got it, leaving now'], [w[2] ?? w[0], `Does anybody have the key for ${d.contacts[8]?.street ?? 'Maple Lane'}?`], [w[0], 'It\'s in the office, top drawer']] as const; said.forEach(([u, body], i) => d.messages.push({ id: `msg_group_${i}`, conversationId: g, direction: 'inbound', channel: 'whatsapp', body, createdAt: iso(t + i * 6 * MIN), from: u.name })); d.conversations.push({ id: g, contactId: 'group_1', channel: 'whatsapp', unread: false, lastMessageAt: iso(t + 18 * MIN), messageIds: said.map((_, i) => `msg_group_${i}`), group: { name: `${p.name}, team`, members: w.map((u) => u.name) } }); d.conversations.sort((a, b) => +new Date(b.lastMessageAt) - +new Date(a.lastMessageAt)); }
  d.calls.filter((c) => c.direction === 'missed').slice(0, 3).forEach((c, i) => { const s = svc(i + 1), who = d.contacts.find((x) => x.id === c.contactId); c.voicemailTranscript = [`Hi, this is ${who?.firstName ?? 'me'}. It's about ${low(s.name)}. Can somebody call me back today? Thank you.`, `Hello, I'm calling about the price for ${low(s.name)}. I'm home after four. Bye.`, 'Hi, I just wanted to know if you got my message. Call me when you can.'][i]; c.durationSec = 11 + i * 4; });
  return {
    statuses, phoneRules: { voicemail: true, voicemailWords: `You've reached ${p.name}. We're with a customer right now. Leave a message and we'll call you back today.`, record: true, timeout: 20, ring: 'all', afterHours: 'ai', whatsappReply: 'Sorry we missed your call. Write to us right here and you\'ll have an answer soon.', declineWhatsapp: false, menu: [] },
    snippets: [{ id: 'snip_1', name: 'What day', body: 'Hi {first}, thanks for writing! What day is good for you?' }, { id: 'snip_2', name: 'On my way', body: 'Hi {first}, I\'m on my way. See you in about 20 minutes.' }, { id: 'snip_3', name: 'Address', body: `We're at 20 Union Road, ${p.town}. Parking is behind the building.` }, { id: 'snip_4', name: 'Hours', body: 'We\'re here Sunday to Thursday from 9 to 6, and Friday until 1.' }],
  };
}
void pick; void DAY;
