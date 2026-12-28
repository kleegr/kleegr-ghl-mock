/**
 * M6: he plays his own customer and calls his business. NO second voice: the mind itself is the one who picks up, this only puts the call on the screen, word for word, and what gets booked in it really stands on the calendar and on his job.
 * `hisCall()` begins, `heard()` writes each sentence down (the mind hangs it onto its own `said`), `bookIn()` books, `endCall()` ends it.
 */
import { backOn, restIn } from '@/people/rest';
import { did, hangUp, patch, useCall, type LiveCall } from '@/people/call';
import { deskNow, follow, fresh, hourIn, moveCard, type Notes } from '@/people/desk';
import { guest } from '@/people/live';
import { spoken } from '@/store/base';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { hiTo, noName } from '@/utils';
import { Problem } from '@/assistant/types';
import { mind } from '../mind';

const S = () => useStore.getState(), now = () => useCall.getState().call; let mine = '', n = 0;
const on = (): LiveCall | undefined => { const c = now(); return c && c.id === mine && c.state === 'talks' ? c : undefined; };
export const inHisCall = (): boolean => !!on();

/** The phone of his business is picked up. */
export function hisCall(name = ''): string {
  const p = guest(name || 'You'); mine = `live_his_${++n}`; const s = S();
  useCall.setState({ open: true, call: { id: mine, at: Date.now(), contactId: p.id, way: 'in', by: 'ai', state: 'talks', since: performance.now(), lines: [], voice: true, muted: false, held: false, guest: true, did: [], about: '' } });
  return `the call stands on the screen: ${name || 'a new customer'} calls ${s.account.name}, and it's picked up`;
}
/** Each sentence, as it falls. 'he' is the customer, 'you' is the mind that answers at his business. Nothing when no call is on. */
export function heard(x: { who: 'he' | 'you'; text: string }): void {
  const c = on(), text = x.text.trim(); if (!c || !text) return; const who = x.who === 'he' ? 'caller' as const : 'us' as const, before = c.lines; patch({ lines: [...before, { who, text }], now: undefined }); if (who !== 'caller') return;
  const notes: Notes = c.desk ?? fresh(), r = follow(c.contactId, notes, text, [...before].reverse().find((l) => l.who === 'us')?.text ?? ''); patch({ desk: notes, title: notes.title || c.title, about: c.about || text }); r.did?.forEach(did);
}
mind.said((x) => heard(x));
/** What he wants, in his own words: "I need a new screen on my phone" > "New screen on the phone". */
const WANTS = /\b(?:i|we)(?:'m| am|'re| are|'d| would|'ve| have)? (?:need(?:ed)?|want(?:ed)?|like|got|have|looking for|calling (?:about|for)|interested in)(?: to (?:get|have|buy|order|book|make|fix))? (?:an? |some |the |my |our )?(.{4,60}?)(?:[.,!?;]| because| please| and i\b| as soon|$)/i, NOBODY_ = /^(?:somebody|someone|to |it\b|that\b|this\b|help\b|you\b|a (?:question|minute|second)|question|appointment|to come)/i;
const wantOf = (l: LiveCall['lines']): string => { for (const x of l) if (x.who === 'caller') { const w = x.text.replace(/[\u2018\u2019]/g, "'").match(WANTS)?.[1]?.trim().replace(/\bmy\b/gi, 'the'); if (w && !NOBODY_.test(w)) return w[0].toUpperCase() + w.slice(1); } return ''; };
/** The hour goes onto the calendar this second, his card on the board goes on, and the text goes out. */
export function bookIn(words: string, who = '', what = ''): { did: string; say: string; id?: ID } {
  const c = on(); if (!c) throw new Problem('There is no call on right now.'); const s = S(), notes: Notes = c.desk ?? fresh(), topic = deskNow().topics[notes.topic ?? -1], cal = s.calendars[topic?.cal ?? 0] ?? s.calendars[0]; if (!cal) throw new Problem('There is no calendar here.');
  if (restIn(words)?.how === 'ask') throw new Problem(`Nobody works then. ${backOn().words}?`); const x = words ? hourIn(notes, words, true) : { at: s.freeTimes(cal.id, 1)[0], else: '' }; if (!x.at) throw new Problem(`That hour is taken. Free: ${x.else}.`); const t = x.at, start = new Date(t).toISOString(), end = new Date(t + 45 * 6e4).toISOString(), title = what.trim().replace(/^./, (y) => y.toUpperCase()) || wantOf(c.lines) || notes.title || (typeof topic?.title === 'string' ? topic.title : '') || cal.name, known = s.contacts.find((y) => y.id === c.contactId)!, name = who.trim().split(/\s+/).filter((y) => /^[\p{L}'’-]+$/u.test(y)); if (name.length && noName(known)) s.updateContact(known.id, { firstName: name[0], ...(name[1] ? { lastName: name.slice(1).join(' ') } : {}) }); const p = S().contacts.find((y) => y.id === c.contactId)!;
  const had = c.booked ? s.appointments.find((y) => y.contactId === p.id && +new Date(y.startTime) === c.booked) : undefined, move = notes.move ?? had?.id; if (move) s.updateAppointment(move, { startTime: start, endTime: end }, { quiet: true }); else s.addAppointment({ calendarId: cal.id, contactId: p.id, title, startTime: start, endTime: end });
  if (!notes.card && s.pipelines[0]) { const old = s.opportunities.find((o) => o.contactId === p.id && o.status === 'open'), who = noName(p) ? 'New customer' : `${p.firstName} ${p.lastName}`.trim(); notes.card = old?.id ?? s.addOpportunity({ name: `${who}, ${title[0].toLowerCase()}${title.slice(1)}`, contactId: p.id, pipelineId: s.pipelines[0].id, stageId: s.pipelines[0].stages[0].id, source: 'Phone', monetaryValue: s.products.find((y) => y.price && title.toLowerCase().includes(y.name.toLowerCase().split(' ')[0]))?.price ?? 0 }).id; did('A card on the board'); }
  moveCard(notes, t); patch({ desk: notes, booked: t, title: c.title || title }); did(`Booked ${spoken(t)}`); if (!c.texted) { patch({ texted: true }); s.write(p.id, `${hiTo(p)}, you're in for ${spoken(t)}. See you then! ${s.account.name}`, { channel: 'sms', auto: 'AI on the phone' }); did('Text went out'); }
  return { did: `booked ${spoken(t)}: it's on the calendar, on the card on his board, and the text to the customer is out`, say: 'say the day and the hour back to the customer, and ask if there is anything else', id: S().appointments.find((y) => y.contactId === p.id && y.startTime === start)?.id };
}
/** It's over: the call stands in the list with every word, and what was booked is where it belongs. */
export function endCall(): { did: string; say?: string; id?: ID; call?: ID } {
  const c = now(); if (!c || c.state === 'over') throw new Problem('Nobody is on the phone.'); hangUp(); const l = useCall.getState().last, a = l?.booked ? S().appointments.find((x) => x.contactId === c.contactId && +new Date(x.startTime) === l.booked) : undefined; mine = ''; useCall.setState({ call: null, open: false });
  return { did: a ? `the call is over. On the calendar now: ${a.title}, ${spoken(+new Date(a.startTime))}` : `the call is over: ${l?.summary ?? 'it stands in the calls'}`, say: a ? 'the call, every word of it, the hour, the card on the board and the text: nobody typed any of that' : 'every word of it stands with the customer', id: a?.id, call: l?.callId };
}
