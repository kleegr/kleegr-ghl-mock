import type { Call, Campaign, Channel, Contact, FocusKind, FormDef, ID, Message, Review } from '@/types';
import { unnamed } from '@/utils';
import { billOf } from '@/modules/sites/build/bill';
import { audienceOf, carry, gotOf, planHits } from './mailing';
import { OUT, BACK_IN, START_WORDS, STOP_WORDS } from './stopWords';
import { shutIn } from '@/data/shut';
import { knownAs, newId, nowIso, replace, type Get, type Set } from './base';

export interface TalkSlice {
  /** Writes to a customer, in the chat that's there or a new one. auto = the name of what wrote it by itself. */
  write: (contactId: ID, body: string, o?: { channel?: Channel; subject?: string; auto?: string; by?: ID; draft?: boolean; ref?: Message['ref']; event?: undefined; attachments?: string[]; replyTo?: ID; forwarded?: boolean; as?: Message['as'] }) => Message | undefined;
  /** The customer writes. Everything that waits for an answer notices it. */
  /** A comment under a post, or the answer to it: it stands in the talk, and nothing starts by itself because of it. */
  commented: (contactId: ID, words: string, o: { channel: Channel; comment_: NonNullable<Message['comment_']>; ours?: boolean }) => Message;
  hear: (contactId: ID, body: string, o?: { channel?: Channel; voice?: number; subject?: string; replyTo?: ID; status?: ID; attachments?: string[]; paper?: Message['paper'] }) => Message;
  /** A line in the chat about something that happened: booked, paid, signed. */
  happened: (contactId: ID, event: NonNullable<Message['event']>, body: string, ref?: { kind: FocusKind; id: ID }) => void;
  /** Sends what the AI wrote, as it is or changed. */
  sendDraft: (messageId: ID, words?: string) => void;
  dropDraft: (messageId: ID) => void;

  /** Somebody calls and nobody picks up. */
  missCall: (contactId: ID, why?: string) => Call;
  /** A call that was picked up, by a person or by the AI, with every word. */
  addCall: (input: Omit<Partial<Call>, 'id'> & { contactId: ID }) => Call;
  updateCall: (id: ID, patch: Partial<Call>) => void;

  addContactNote: (contactId: ID, body: string) => void;
  updateContactNote: (contactId: ID, noteId: ID, body: string) => void;
  removeContactNote: (contactId: ID, noteId: ID) => void;

  addReview: (input: { contactId?: ID; author?: string; rating: number; text: string; source?: Review['source'] }) => Review;
  answerReview: (id: ID, words: string) => void;
  suggestReview: (id: ID, words: string) => void;
  requestReview: (contactId: ID, o?: { words?: string; channel?: 'sms' | 'email' | 'whatsapp'; auto?: string }) => void;

  addCampaign: (input: Pick<Campaign, 'name' | 'type' | 'content' | 'from' | 'batch' | 'rows' | 'look' | 'test' | 'pace' | 'reply' | 'of' | 'agent'> & { audience?: string; sendAt?: string }) => Campaign;
  updateCampaign: (id: ID, patch: Partial<Campaign>) => void;
  /** To everybody it's for. The numbers grow afterwards. */
  sendCampaign: (id: ID) => number;
  removeCampaign: (id: ID) => void;
  /** Who a campaign is for: "Everybody", "Tag: regular", "From: Google", "Town: Monsey". */
  audience: (words: string, type?: Campaign['type']) => Contact[];

  addForm: (input: Pick<FormDef, 'name' | 'fields'> & { thanks?: string; button?: string }) => FormDef;
  updateForm: (id: ID, patch: Partial<FormDef>) => void;
  removeForm: (id: ID) => void;
  /** A visitor of the website fills it in. Makes the customer too. */
  submitForm: (id: ID, values: Record<ID, string>) => ID;
}

export const talkSlice = (set: Set, get: Get): TalkSlice => {
  const post = (contactId: ID, m: Omit<Message, 'id' | 'conversationId' | 'createdAt' | 'channel'> & { channel?: Channel }): Message => {
    const s = get(), old = s.conversations.filter((c) => c.contactId === contactId && !c.group).sort((a, b) => +new Date(b.lastMessageAt) - +new Date(a.lastMessageAt))[0], channel = m.channel ?? (old && old.channel !== 'call' ? old.channel : 'sms'), id = old?.id ?? newId('conv');
    const msg: Message = { ...m, channel, id: newId('msg'), conversationId: id, createdAt: nowIso() };
    set((x) => ({
      messages: [...x.messages, msg], contacts: replace(x.contacts, contactId, { lastActivityAt: msg.createdAt }),
      conversations: old ? x.conversations.map((c) => (c.id === id ? { ...c, channel: m.event ? c.channel : channel, messageIds: [...c.messageIds, msg.id], lastMessageAt: m.auto && m.direction === 'outbound' && s.prefs.find((q) => q.id === 'inbox.autoup')?.value === false ? c.lastMessageAt : msg.createdAt, unread: m.direction === 'inbound' ? true : m.event || m.draft || m.auto ? c.unread : false } : c)) : [{ id, contactId, channel, unread: m.direction === 'inbound', starred: false, lastMessageAt: msg.createdAt, assignedTo: x.contacts.find((c) => c.id === contactId)?.ownerId, messageIds: [msg.id] }, ...x.conversations],
    }));
    return msg;
  };
  const me = () => get().users.find((u) => u.isCurrentUser)?.id;
  return {
    write: (contactId, body, o = {}) => { const to = get().contacts.find((c) => c.id === contactId), words = to ? unnamed(body.trim(), to) : ''; if (!words) return undefined; return post(contactId, { direction: 'outbound', body: words, channel: o.channel, subject: o.subject, status: o.draft ? undefined : 'delivered', draft: o.draft, auto: o.auto, by: o.auto ? undefined : o.by ?? me(), ref: o.ref, attachments: o.attachments?.length ? o.attachments : undefined, replyTo: o.replyTo, forwarded: o.forwarded, ...(o.as ? { as: o.as } : {}) }); },
    commented: (contactId, words, o) => post(contactId, { direction: o.ours ? 'outbound' : 'inbound', body: words, channel: o.channel, comment_: o.comment_, ...(o.ours ? { status: 'delivered' as const, by: me() } : {}) }),
    hear: (contactId, body, o = {}) => { /* he's blocked for calls and texts: it never came in */ if ((o.channel ?? 'sms') === 'sms' && shutIn(get().contacts.find((c) => c.id === contactId))) return { id: newId('msg'), conversationId: '', direction: 'inbound', channel: 'sms', body: body.trim(), createdAt: nowIso() }; const m = post(contactId, { direction: 'inbound', body: body.trim(), channel: o.channel, voice: o.voice, subject: o.subject, replyTo: o.replyTo, status_: o.status, attachments: o.attachments, paper: o.paper }); if (o.status) set((s) => ({ statuses: s.statuses.map((x) => (x.id === o.status ? { ...x, replies: [...x.replies, { contactId, at: m.createdAt, words: m.body }] } : x)) })); { /* STOP and START, the way the law wants it: he's out at once, one line back, and nobody has to do anything */ const out = OUT.test(m.body), back = BACK_IN.test(m.body), c = get().contacts.find((x) => x.id === contactId), r = get().phoneRules, name = get().account.name; if (c && !m.event && (m.channel === 'sms' || m.channel === 'whatsapp') && (out ? !c.dnd : back && c.dnd)) { if (back) get().updateContact(contactId, { dnd: false }); post(contactId, { direction: 'outbound', body: (out ? r.stopWords ?? STOP_WORDS : r.startWords ?? START_WORDS).replace(/\{business\}/g, name), channel: m.channel, status: 'delivered', auto: 'STOP and START' }); if (out) get().updateContact(contactId, { dnd: true }); get().emit('message.in', { contactId, only: m.channel, ref: { kind: 'conversation', id: m.conversationId }, vars: { said: m.body } }); return m; } }
      get().heard(contactId, m); get().ticketHears(contactId, m); return m; },
    happened: (contactId, event, body, ref) => { if (get().contacts.some((c) => c.id === contactId)) post(contactId, { direction: 'outbound', event, body, ref }); },
    sendDraft: (id, words) => { const m = get().messages.find((x) => x.id === id); if (!m?.draft) return; const who = get().conversations.find((c) => c.id === m.conversationId)?.contactId, cal = get().calendars[0];
      // the answer says "you're in for Monday at 9": then he is, on the calendar too
      if (m.takes && who && cal && !get().appointments.some((a) => a.contactId === who && +new Date(a.startTime) === m.takes)) get().addAppointment({ calendarId: cal.id, contactId: who, title: m.takesAs ?? cal.name, startTime: new Date(m.takes).toISOString(), endTime: new Date(m.takes + 45 * 60_000).toISOString() }); set((s) => ({ messages: s.messages.map((x) => (x.id === id ? { ...x, draft: undefined, body: words?.trim() || x.body, status: 'delivered', by: me(), createdAt: nowIso() } : x)), conversations: s.conversations.map((c) => (c.id === m.conversationId ? { ...c, unread: false, lastMessageAt: nowIso() } : c)) })); },
    dropDraft: (id) => set((s) => ({ messages: s.messages.filter((m) => m.id !== id), conversations: s.conversations.map((c) => (c.messageIds.includes(id) ? { ...c, messageIds: c.messageIds.filter((x) => x !== id) } : c)) })),

    missCall: (contactId, why) => {
      const call: Call = { id: newId('call'), contactId, direction: 'missed', durationSec: 0, createdAt: nowIso(), voicemailTranscript: why }; if (shutIn(get().contacts.find((x) => x.id === contactId))) return call; set((s) => ({ calls: [call, ...s.calls] })); const c = get().contacts.find((x) => x.id === contactId);
      post(contactId, { direction: 'inbound', channel: 'call', body: 'Missed call', callId: call.id }); get().tell({ type: 'missed_call', title: 'Missed call', body: `${c ? `${c.firstName} ${c.lastName}` : 'Somebody'} called.`, link: '/conversations' });
      get().emit('call.missed', { contactId, ref: { kind: 'call', id: call.id } }); return call;
    },
    addCall: (x) => { const call: Call = { direction: 'inbound', durationSec: 60 + (x.lines?.length ?? 0) * 8, createdAt: nowIso(), ...x, id: newId('call') }; set((s) => ({ calls: [call, ...s.calls] })); post(x.contactId, { direction: call.direction === 'outbound' ? 'outbound' : 'inbound', channel: 'call', body: call.summary ?? 'Call', callId: call.id, auto: call.ai ? 'AI on the phone' : undefined }); if (call.ai) set((s) => ({ sessions: [{ id: newId('ses'), agentId: call.answeredBy ?? s.voiceAgents[0]?.id ?? '', contactId: call.contactId, channel: 'call', at: call.createdAt, minutes: Math.max(1, Math.round(call.durationSec / 60)), messages: call.lines?.length ?? 0, did: call.did ?? [], callId: call.id }, ...s.sessions] })); return call; },
    updateCall: (id, patch) => set((s) => ({ calls: replace(s.calls, id, patch) })),

    addContactNote: (contactId, body) => { if (body.trim()) set((s) => ({ contacts: s.contacts.map((c) => (c.id === contactId ? { ...c, notes: [{ id: newId('note'), body: body.trim(), at: nowIso(), by: me() }, ...(c.notes ?? [])] } : c)) })); },
    updateContactNote: (contactId, noteId, body) => { if (body.trim()) set((s) => ({ contacts: s.contacts.map((c) => (c.id === contactId ? { ...c, notes: c.notes?.map((n) => (n.id === noteId ? { ...n, body: body.trim(), edited: nowIso() } : n)) } : c)) })); },
    removeContactNote: (contactId, noteId) => set((s) => ({ contacts: s.contacts.map((c) => (c.id === contactId ? { ...c, notes: c.notes?.filter((n) => n.id !== noteId) } : c)) })),

    addReview: (x) => { const c = x.contactId ? get().contacts.find((y) => y.id === x.contactId) : undefined, r: Review = { id: newId('rev'), source: x.source ?? 'google', rating: Math.min(5, Math.max(1, Math.round(x.rating))) as Review['rating'], author: x.author ?? (c ? `${c.firstName} ${c.lastName}` : 'Somebody'), contactId: x.contactId, text: x.text, createdAt: nowIso(), replied: false }; set((s) => ({ reviews: [r, ...s.reviews], reviewRequests: s.reviewRequests.map((q) => (q.contactId === x.contactId ? { ...q, status: 'reviewed' } : q)) })); get().reviewCame(r.id); if (r.rating > 3 || get().prefs.find((p) => p.id === 'review.bell')?.value !== false) get().tell({ type: 'review', title: 'New review', body: `${r.author} gave you ${r.rating} star${r.rating === 1 ? '' : 's'}.`, link: '/reputation' }); if (x.contactId) get().emit('review.received', { contactId: x.contactId, only: String(r.rating), ref: { kind: 'review', id: r.id } }); return get().reviews.find((q) => q.id === r.id) ?? r; },
    answerReview: (id, words) => set((s) => ({ reviews: replace(s.reviews, id, { replied: true, replyText: words.trim(), suggested: undefined, due: undefined }) })),
    suggestReview: (id, words) => set((s) => ({ reviews: replace(s.reviews, id, { suggested: words.trim() }) })),
    requestReview: (contactId, o = {}) => { const c = get().contacts.find((x) => x.id === contactId); if (!c || c.dnd) return; set((s) => ({ reviewRequests: [{ id: newId('rr'), contactId, channel: o.channel ?? 'sms', at: nowIso(), auto: o.auto, status: 'sent' }, ...s.reviewRequests] })); get().write(contactId, o.words ?? `Hi ${c.firstName}, how did we do? Two words from you help us a lot.`, { channel: o.channel, subject: o.channel === 'email' ? String(get().prefs.find((p) => p.id === 'review.email.subject')?.value ?? '{first}, how did we do?').replace(/\{first\}/g, c.firstName || c.lastName) : undefined, auto: o.auto, ref: { kind: 'review', id: contactId } }); },

    addCampaign: (x) => { const c: Campaign = { ...x, id: newId('cmp'), status: x.sendAt ? 'scheduled' : 'draft', audience: x.audience ?? 'Everybody', audienceSize: get().audience(x.audience ?? 'Everybody', x.type).length, metrics: {} }; set((s) => ({ campaigns: [c, ...s.campaigns] })); return c; },
    updateCampaign: (id, patch) => set((s) => ({ campaigns: s.campaigns.map((c) => (c.id === id ? { ...c, ...patch, id, audienceSize: patch.audience ? s.audience(patch.audience, c.type).length : patch.audienceSize ?? c.audienceSize } : c)) })),
    sendCampaign: (id) => {
      const c0 = get().campaigns.find((x) => x.id === id); if (!c0 || c0.status === 'sent') return 0; const to = get().audience(c0.audience ?? 'Everybody', c0.type).filter((p) => !c0.of || gotOf(get().campaigns.find((x) => x.id === c0.of) ?? c0, get(), 'unopened').some((h) => h.id === p.id)); if (!to.length) return 0;
      const now = Date.now(), c1: Campaign = { ...c0, pace: c0.pace ?? (c0.batch ? { size: c0.batch, every: 60 } : undefined), status: 'sent', sentAt: new Date(now).toISOString(), audienceSize: to.length }, hits = planHits(c1, to, get(), now).map((h) => (h.at <= now ? { ...h, out: true } : h)), first = hits.filter((h) => h.at <= now), c: Campaign = { ...c1, hits, metrics: { delivered: hits.filter((h) => !h.no).length, openRate: 0, clickRate: 0, replyRate: 0, bounceRate: 0, optOutRate: 0 } };
      set((s) => ({ campaigns: replace(s.campaigns, id, c) })); carry(get, set, c, first); return to.length;
    },
    removeCampaign: (id) => set((s) => ({ campaigns: s.campaigns.filter((c) => c.id !== id) })),
    audience: (words, type) => audienceOf(get(), words, type),

    addForm: (x) => { const f: FormDef = { ...x, id: newId('form'), thanks: x.thanks ?? 'Thank you! You\'ll hear from us today.', rows: [], createdAt: nowIso() }; set((s) => ({ forms: [f, ...s.forms] })); return f; },
    updateForm: (id, patch) => set((s) => ({ forms: replace(s.forms, id, patch) })),
    removeForm: (id) => set((s) => ({ forms: s.forms.filter((f) => f.id !== id) })),
    submitForm: (id, values) => {
      const f = get().forms.find((x) => x.id === id); if (!f) return ''; const by = (re: RegExp, look?: string) => { const q = (look && f.fields.find((x) => x.look === look)) || f.fields.find((x) => re.test(x.name) && !['head', 'words', 'terms'].includes(x.look ?? '')); return q ? (values[q.id] ?? '').trim() : ''; }, firstOf = f.fields.find((x) => /^first name$/i.test(x.name)), lastOf = f.fields.find((x) => /^last name$/i.test(x.name)), both = firstOf && lastOf ? `${values[firstOf.id] ?? ''} ${values[lastOf.id] ?? ''}`.trim() : '', name = both || by(/name/i) || 'Website visitor', phone = by(/phone|number/i, 'phone'), email = by(/mail/i, 'email'), extra = Object.fromEntries(f.fields.filter((q) => q.keep && values[q.id]).map((q) => [q.name.replace(/\?$/, ''), values[q.id]])), town = by(/^(town|city)$/i), [first, ...rest] = name.split(/\s+/);
      const known = knownAs(get().contacts, name, phone), c = known ?? get().addContact({ firstName: rest.length ? first : '', lastName: rest.length ? rest.join(' ') : first, email, phone, source: 'Website', tags: ['new'] }); if (Object.keys(extra).length || town || (email && !c.email)) get().updateContact(c.id, { ...(email && !c.email ? { email } : {}), ...(town ? { town } : {}), customFields: { ...c.customFields, ...extra } }); if (f.tags?.length) get().addTagToContacts([c.id], f.tags[0]), f.tags.slice(1).forEach((x) => get().addTagToContacts([c.id], x));
      set((s) => ({ forms: s.forms.map((x) => (x.id === id ? { ...x, rows: [{ id: newId('fr'), at: nowIso(), contactId: c.id, values }, ...x.rows] } : x)) }));
      post(c.id, { direction: 'inbound', channel: 'webchat', body: f.fields.filter((q) => values[q.id] && !/name|phone|mail/i.test(q.name) && !['head', 'words', 'terms', 'hidden', 'email', 'phone'].includes(q.look ?? '') && q.type !== 'signature').map((q) => `${q.name.replace(/\?$/, '')}: ${values[q.id]}`).join('\n') || `Filled in "${f.name}"` }); // no "customer wrote": a form has its own starter
      const due = billOf(f, values); if (due.length) get().addInvoice({ contactId: c.id, name: f.name, items: due, status: 'sent', dueInDays: 0 });
      if (f.reply?.on && (email || c.email)) { const fill = (x: string) => x.replace(/\{\{\s*contact\.(first_)?name\s*\}\}/g, first || 'there').replace(/\{\{\s*location\.name\s*\}\}/g, get().account.name); post(c.id, { direction: 'outbound', channel: 'email', auto: f.name, status: 'delivered', subject: fill(f.reply.subject), body: fill(f.reply.text) }); }
      // answers to the fields of an own list make one line in that list, with the customer on it
      [...new Set(f.fields.map((q) => q.into?.split('.')[0]).filter((x): x is string => !!x))].forEach((lid) => { const l = get().lists.find((x) => x.id === lid); if (!l) return; const v: Record<ID, string | number | boolean> = {}; f.fields.forEach((q) => { const to = q.into?.startsWith(`${lid}.`) ? l.fields.find((x) => x.id === q.into!.slice(lid.length + 1)) : undefined, said = values[q.id]; if (to && said) v[to.id] = to.type === 'number' || to.type === 'money' ? Number(said.replace(/[^\d.-]/g, '')) || 0 : to.type === 'yesno' ? said === 'Yes' : said; }); if (!Object.keys(v).length) return; const whose = l.fields.find((x) => x.type === 'customer'); if (whose && !v[whose.id]) v[whose.id] = c.id; get().addRow(lid, v); });
      if (f.pdf) get().addTo('files', { name: `${f.name}, ${[c.firstName, c.lastName].filter(Boolean).join(' ')}.pdf`, folder: 'Forms', kind: 'pdf', kb: 48 + f.fields.length * 6, at: nowIso(), contactId: c.id });
      if (!f.quiet) get().tell({ type: 'new_lead', title: 'New from the website', body: `${name} filled in "${f.name}".`, link: '/conversations' }); const pick = f.fields.find((q) => q.type === 'choice' && values[q.id]), chose = pick ? values[pick.id] : '';
      if (known && rest.length && !known.firstName) get().updateContact(c.id, { firstName: first, lastName: rest.join(' ') });
      get().emit('form.submitted', { contactId: c.id, only: f.name, ref: { kind: 'form', id }, vars: { ...(chose ? { service: chose[0].toLowerCase() + chose.slice(1) } : {}), said: f.fields.filter((q) => values[q.id] && !/name|phone|mail/i.test(q.name)).map((q) => values[q.id]).join('. ') } }); return c.id;
    },
  };
};
