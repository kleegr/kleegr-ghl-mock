/** A call, written up: what it was about, what comes next, what can go wrong, a score with tips, how it ended, and what of it belongs on the customer's card. Everything is read out of the words of that call. */
import { short } from '@/data/hello';
import type { Call, Contact, ID } from '@/types';
import type { CallNote } from '@/data/more/ai';
import { dayKey, nextOpen } from '@/data/hours';
import { int } from '@/data/rand';
import { isMade, spoken } from '@/store/base';
import { useStore, type StoreState } from '@/store/useStore';
import { fill } from './deeds';
import { readField } from './mind';

type S = StoreState;
export interface Change { key: string; kind: 'note' | 'task' | 'field' | 'tag'; label: string; value: string }
export interface Mark { part: string; n: number; tip?: string }
export interface WriteUp { call: Call; summary: string; points: string[]; next: string[]; concerns: string[]; marks: Mark[]; /** Out of 10, one digit behind the point. Nothing, when nobody recorded it. */ score?: number; outcome: string; changes: Change[] }

const cap = (w: string) => (w ? w[0].toUpperCase() + w.slice(1) : w), dot = (w: string) => `${cap(w.trim().replace(/[.]+$/, ''))}.`, usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
const full = (c?: Contact) => (c ? `${c.firstName} ${c.lastName}`.trim() : 'Somebody');
export const OUTCOMES = 'Booked; Wants a price; Wants a call back; Question answered; Question open; Moved; Not happy; Not interested; Wrong number';
/** His own list of how a call can end (a setting, so he changes it himself). */
export const outcomes = (s: S): string[] => String(s.prefs.find((p) => p.id === 'calls.outcomes')?.value ?? OUTCOMES).split(/\s*;\s*/).filter(Boolean);
export const noteOf = (s: S, callId: ID): CallNote | undefined => s.callNotes.find((n) => n.callId === callId);
/** Written up is what was recorded: somebody spoke, or somebody wrote down what it was about. */
export const canWrite = (c: Call) => c.direction !== 'missed' && !!(c.lines?.length || c.summary);

export function readCall(s: S, call: Call): WriteUp {
  const p = s.contacts.find((c) => c.id === call.contactId), who = full(p), L = (call.lines ?? []).map((l) => ({ us: l.who === 'us', t: l.en ?? l.text })), his = L.filter((l) => !l.us).map((l) => l.t), ours = L.filter((l) => l.us).map((l) => l.t), all = his.join(' '), did = (call.did ?? []).join(', ');
  const summary = call.summary ?? `${who} called.`, about = cap(summary.split(/(?<=[.?!]) /)[0].replace(new RegExp(`^${who.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s+`), '')), booked = /\bbook(ed)?\b/i.test(did), moved = /\bmoved an\b/i.test(did), passed = /passed|put it on|took a message|made a task|list/i.test(did), day0 = summary.match(/(?:Booked for|Moved to) (.+?)\.?$/i)?.[1] ?? did.match(/Booked (.+?) on /)?.[1] ?? (booked || moved ? `${summary} ${[...ours].reverse().join(' ')}`.match(/\b(?:today|tomorrow|(?:sun|mon|tues|wednes|thurs|fri)day)(?:, \w+ \d+)? at \d{1,2}(?::\d\d)?(?: ?[AP]M)?/i)?.[0] : undefined), day = day0?.replace(/^(today|tomorrow)\b/i, (w) => (dayKey(call.createdAt) === dayKey(Date.now()) ? w.toLowerCase() : new Date(+new Date(call.createdAt) + (/tom/i.test(w) ? 864e5 : 0)).toLocaleDateString('en-US', { weekday: 'long' }))), onDay = day && (/^(sun|mon|tues|wednes|thurs|fri)day\b/i.test(day) ? `on ${cap(day)}` : day[0].toLowerCase() + day.slice(1)), first = p?.firstName || who;
  const priced = /how much|price|cost|expensive/i.test(all), told = ours.some((t) => /\$\d/.test(t)), price = ours.join(' ').match(/\$[\d,]+/)?.[0], angry = his.find((t) => /not happy|terrible|angry|waited|nobody (came|called)|third time|unacceptable/i.test(t)), open = ours.some((t) => /don'?t know|ask the office|don't want to guess/i.test(t)) || /didn't know/i.test(summary), street = readField('Address', all), back = passed && !booked, question = his.find((t) => /\?/.test(t));
  const paid = s.invoices.filter((v) => v.contactId === call.contactId && v.status === 'paid').reduce((n, v) => n + v.total, 0), points = [dot(about)]; if (priced) points.push(told ? `Asked what it costs and heard ${price}.` : 'Asked what it costs. No number was said.'); if (day) points.push(`${moved ? 'Moved to' : 'Booked:'} ${day}.`); if (street) points.push(`The address: ${street}.`); points.push(paid ? `A customer already, paid you ${usd(paid)} so far.` : 'New to you, nothing paid before.'); if (call.lang) points.push(`Spoke ${call.lang}, and the AI answered in ${call.lang}.`);
  const next: string[] = [], what = (question ?? all).replace(/^(hi|hello|hey|good (morning|afternoon))[,.!]?\s*(it's [^.,]+[.,]\s*)?/i, '').slice(0, 80);
  if (angry) next.push(`Call ${who} yourself today, before anything else`); else if (back) next.push(`Call ${who} back${/about (.+?)\.?$/i.test(summary) ? ` about ${summary.match(/about (.+?)\.?$/i)![1]}` : ' today'}`); if (open && question) next.push(`Find out: ${cap(what)}`); if (priced && !told) next.push(`Send ${who} the price in writing${onDay ? `, before ${onDay.split(/,? at /)[0].replace(/^on /, '')}` : ' today'}`); if (day && (booked || moved)) next.push(`See ${first} ${onDay}`); if (!next.length) next.push('Nothing to do, the question is answered');
  const concerns: string[] = []; if (angry) concerns.push(`Isn't happy: "${angry.replace(/^(hi|hello),?\s*/i, '')}"`); if ((all.match(/how much|price|cost|expensive/gi) ?? []).length > 1) concerns.push('Asked about the price more than once'); if (moved) concerns.push('Couldn\'t come the first time. A text the day before helps'); if (open) concerns.push('Didn\'t get an answer to the question'); if (priced && !told && !booked) concerns.push('Hung up without a price, and may ask somebody else too');
  if (!concerns.length) concerns.push(booked ? 'None. Took the first time that was offered' : 'None');
  const hello = ours[0] ?? '', named = hello.includes(short(s.account.name)), by = (part: string) => [-1, 0, 0, 1][int(`${call.id}${part}`, 0, 3)], last = ours[ours.length - 1] ?? '', asked = ours.slice(1).some((t) => /\?/.test(t) && !/anything else|which is better|better for you/i.test(t)), marks: Mark[] = L.length < 3 ? [] : [
    { part: 'Greeting', n: named ? (/help/i.test(hello) ? 10 : 9) : 7, ...(named ? {} : { tip: `Say "${s.account.name}" first, so they know they called the right place.` }) },
    { part: 'Understanding the need', n: asked ? 9 + Math.max(0, by('need')) : booked ? 7 : 8, ...(asked || !booked ? {} : { tip: 'Ask one question before offering a time: "What exactly is it about?"' }) },
    { part: 'Clear answers', n: open ? 5 : priced && !told ? 7 : 9 + by('clear'), ...(open ? { tip: `Teach it the answer to "${cap(what)}", and next time it knows.` } : priced && !told ? { tip: 'Give a price to start from, or say when the price comes.' } : {}) },
    { part: 'Handling concerns', n: angry ? (/sorry/i.test(ours.join(' ')) ? 9 : 5) : 8 + by('hard'), ...(angry && !/sorry/i.test(ours.join(' ')) ? { tip: 'Say sorry once, and then what happens now.' } : {}) },
    { part: 'Closing', n: /good day|thank you for calling|see you/i.test(last) || (day && last.toLowerCase().includes(day.split(/,? at /)[0].toLowerCase())) ? 9 : /anything else|today|minute|text/i.test(last) ? 8 : 6, ...(/good day|thank you|see you|anything else|today|minute|text/i.test(last) ? {} : { tip: 'End with what happens next, and when.' }) },
  ];
  const outcome = angry ? 'Not happy' : booked ? 'Booked' : moved ? 'Moved' : back ? 'Wants a call back' : open ? 'Question open' : priced ? 'Wants a price' : 'Question answered', changes: Change[] = [{ key: 'note', kind: 'note', label: 'Note', value: [summary, ...points.slice(1).filter((x) => !/^(Booked|Moved to|New to you|A customer)/.test(x))].join(' ') }];
  const todo = next.filter((x) => !/^(See |Nothing)/.test(x)), has = (t: string) => s.tasks.some((k) => k.contactId === call.contactId && k.status === 'open' && (k.title === t || (/^call/i.test(k.title) && /^call/i.test(t)))); todo.filter((t) => !has(t)).forEach((t, i) => changes.push({ key: `task${i}`, kind: 'task', label: 'To do', value: t }));
  if (street && p && p.street !== street.split(',')[0]) changes.push({ key: 'Address', kind: 'field', label: 'Address', value: street }); const thing = cap(about.match(/^(?:wants?|asked for|needs?|needed|called about|looks for) (?!to |somebody|a person|a call)(.+?)(?:,| and (?:asked|if)\b| if | when |\.|$)/i)?.[1] ?? ''); if (thing && !/^(a |the |some )?(time|question|call|word|appointment)( back)?$/i.test(thing) && p && String(p.customFields.Wants ?? '') !== thing) changes.push({ key: 'Wants', kind: 'field', label: 'Wants', value: thing });
  const hour = day?.match(/(\d{1,2})(?::\d\d)? ?(AM|PM)?/), early = hour && (hour[2] ? hour[2] === 'AM' : Number(hour[1]) >= 8 && Number(hour[1]) < 12); if (booked && hour && p && !p.customFields['Best time']) changes.push({ key: 'Best time', kind: 'field', label: 'Best time', value: early ? 'Mornings' : 'Afternoons' }); if (outcome === 'Wants a price' && p && !p.tags.includes('wants a price')) changes.push({ key: 'tag', kind: 'tag', label: 'Tag', value: 'wants a price' }); if (call.lang && p && p.customFields.Speaks !== call.lang) changes.push({ key: 'Speaks', kind: 'field', label: 'Speaks', value: call.lang });
  return { call, summary, points, next, concerns, marks, score: marks.length ? Math.round((marks.reduce((n, m) => n + m.n, 0) / marks.length) * 10) / 10 : undefined, outcome, changes };
}

/** What a person changes on it: how it ended, a tick, the words. */
export function touch(callId: ID, patch: Partial<Omit<CallNote, 'id' | 'callId'>>): void { const s = useStore.getState(), n = noteOf(s, callId); if (n) s.changeIn('callNotes', n.id, patch); else s.addTo('callNotes', { callId, ...patch }); }
/** "Save Updates": what's ticked really goes onto the customer: the note, the to dos, the fields, the tag. Once. */
export function saveUpdates(callId: ID, /** By itself after the call: only these (what's set on the agent). */ only?: Change['kind'][]): string[] {
  const s = useStore.getState(), call = s.calls.find((c) => c.id === callId), n = noteOf(s, callId); if (!call || n?.savedAt) return n?.did ?? []; const w = readCall(s, call), off = new Set(n?.off ?? []), did: string[] = [...(n?.did ?? [])], went: string[] = [], outcome = n?.outcome ?? w.outcome;
  for (const x of w.changes) {
    if (off.has(x.key) || (only && !only.includes(x.kind))) continue; went.push(x.key); const v = (n?.words?.[x.key] ?? x.value).trim(), t = useStore.getState(), c = t.contacts.find((y) => y.id === call.contactId); if (!v || !c) continue;
    if (x.kind === 'note') { t.addContactNote(c.id, v); did.push('A note'); } else if (x.kind === 'task') { t.addTask({ title: v, contactId: c.id, assigneeId: call.ai ? t.voiceAgents.find((a) => a.id === call.answeredBy)?.passTo : call.answeredBy, dueDate: new Date(nextOpen(Date.now() + 60 * 60_000)).toISOString() }); did.push(`To do: ${v}`); }
    else if (x.kind === 'tag') { if (!c.tags.includes(v)) t.updateContact(c.id, { tags: [...c.tags, v] }); did.push(`Tag: ${v}`); } else if (fill(useStore.getState, c.id, x.key, v)) did.push(`${x.label}: ${v}`);
  }
  if (only && w.changes.some((x) => !went.includes(x.key) && !off.has(x.key))) { if (went.length) touch(callId, { off: [...off, ...went], did }); return did; }
  const m = useStore.getState().contacts.find((y) => y.id === call.contactId); if (m) useStore.getState().updateContact(m.id, { customFields: { ...m.customFields, 'Last call': outcome } }); did.push(`Last call: ${outcome}`); touch(callId, { savedAt: new Date().toISOString(), did, outcome }); return did;
}
/** Which call he means: by who called, else the newest one that has something to say. */
export function callFor(s: S, who?: ID): Call | undefined {
  const l = s.calls.filter((c) => canWrite(c) && c.lines?.length && (!who || c.contactId === who)); if (who) return l[0] ?? s.calls.find((c) => canWrite(c) && c.contactId === who);
  // the one that has the most to say: a few turns, something to do, a tip
  const worth = (c: Call) => { if (noteOf(s, c.id)?.savedAt) return -1; const w = readCall(s, c); return (isMade(c.id) ? 20 : 0) + Math.min(9, c.lines!.length - 3) * 1.5 + w.changes.length * 2 + (w.marks.some((m) => m.tip) ? 4 : 0) + (w.next[0].startsWith('Nothing') ? -3 : 1); }; return l.slice(0, 40).map((c) => ({ c, n: worth(c) })).sort((a, b) => b.n - a.n)[0]?.c;
}
export const whenWas = (c: Call) => spoken(+new Date(c.createdAt));
