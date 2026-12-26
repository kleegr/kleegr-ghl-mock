/**
 * What the WhatsApp app opens with: more chats beside the ones of the inbox, a second group, the faces under
 * the messages, a few calls, and what he and his assistant wrote each other before. Every chat is about
 * something that stands in the account (an appointment, a bill, a deal), so it fits any trade, and every one
 * is answered: who waits for an answer is told by the inbox alone.
 */
import type { Contact, Conversation, DemoData, ID, Message, WaNote } from '@/types';
import { addDays, at, DAY, HOUR, MIN, startOfDay, awake, weekday } from './hours';
import { pick } from './rand';

type Line = { me?: boolean; words: string; voice?: number; auto?: string; by?: ID; from?: string; face?: string; file?: string; ref?: Message['ref']; star?: boolean };
const usd = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const low = (w: string) => (/^[A-Z][a-z]/.test(w) && !/^[A-Z][a-z]+ [A-Z][a-z]/.test(w) /* a name stays one: Northern Mutual */ ? w[0].toLowerCase() + w.slice(1) : w);
/** "Stern, bathroom" is about the bathroom. */
/** "Boiler" is the boiler, "Union Road 3L" stays, and "Before it sells" is no thing at all. */
const theThing = (x: string) => (/\d|^\w+ [A-Z]/.test(x) ? x : /^(before|after|in|on|at|until|next|when|for|january|february|march|april|may|june|july|august|september|october|november|december)\b/i.test(x) ? 'the job' : `the ${low(x).replace(/^(an?|the|my|our) /, '')}`);
const about = (name: string) => { const [, ...rest] = name.split(', '); return rest.length ? rest.join(', ') : ''; };

/** What a happy customer says, in his trade. `not`: people who are in the contacts, but aren't customers. */
const SAYS: Record<string, { happy: string; thanks: string; asks: string; sure: string; not?: RegExp }> = {
  '': { happy: 'Hi, I just want to say thank you. Everybody was on time, everybody was nice, and it came out better than we thought. We tell everybody about you.', thanks: 'Thank you, {first}! That makes our day. I play it for the whole team.', asks: 'My neighbor asks who we used. Can I give him this number?', sure: 'Of course! He can write right here, and we take good care of him.', not: /^(sub|supplier|carrier|owner)$/ },
  staffing: { happy: 'Hi, I just want to say, the people you sent us this week were wonderful. On time, quiet, and they knew what to do. I want the same ones again.', thanks: 'Thank you, {first}! I tell them, they\'ll be happy to hear it. The same ones it is.', asks: 'A friend of mine has a bakery and needs people too. Can I give him this number?', sure: 'Of course! He can write right here, and we take good care of him.', not: /^worker$/ },
  insurance: { happy: 'Hi, it\'s all settled, the money came this morning. I didn\'t have to call anybody, you did everything. I really want to thank you.', thanks: 'That\'s what we\'re here for, {first}. Thank you for telling us!', asks: 'My brother pays much more than I do. Can I give him this number?', sure: 'Of course! He can write right here, and send a picture of what he has now.', not: /^(carrier|adjuster|underwriter)$/ },
  'property-management': { happy: 'Hi, I just want to say thank you. The heat works again, he came the same day, and he was so nice to the children.', thanks: 'Thank you for telling me, {first}! I pass it on to him.', asks: 'My sister looks for an apartment too. Can she write to this number?', sure: 'Of course! She can write right here, and we tell her what\'s open.', not: /^(repairs|supplier|looking)$/ },
};

export function withWhatsApp(d: DemoData, kit = ''): DemoData {
  const says = SAYS[kit] ?? SAYS[''], buys = (c: Contact) => !c.tags.some((t) => says.not?.test(t));
  const now = Date.now(), today = startOfDay(now), iso = (t: number) => new Date(t).toISOString(), staff = d.users, me = staff.find((u) => u.isCurrentUser) ?? staff[0], office = staff[1] ?? me;
  const clock = (t: string) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const day = (t: string) => { const n = Math.round((startOfDay(+new Date(t)) - today) / DAY); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : new Date(t).toLocaleDateString('en-US', { weekday: 'long' }); };
  const messages = d.messages.map((m) => ({ ...m })), conversations = d.conversations.map((c) => ({ ...c })), has = new Set(conversations.map((c) => c.contactId));
  let n = 0;
  /** One chat, its last word at `end`. Nothing on Friday afternoon or Saturday, nothing ahead of now. */
  const chat = (c: { id: ID } | { group: NonNullable<Conversation['group']>; key: string }, lines: Line[], end: number, more: Partial<Conversation> = {}) => {
    n += 1; const id = `conv_w${n}`, last = Math.min(weekday(awake(end)), now - 4 * MIN), first = last - (lines.length - 1) * 5 * MIN, fits = weekday(first) === first ? 5 * MIN : MIN, contactId = 'id' in c ? c.id : c.key;
    const l: Message[] = lines.map((x, i) => ({
      id: `msg_w${n}_${i}`, conversationId: id, direction: x.me ? 'outbound' : 'inbound', channel: 'whatsapp', body: x.words, createdAt: iso(last - (lines.length - 1 - i) * fits), status: x.me ? 'read' : undefined, by: x.me && !x.auto ? x.by ?? office.id : undefined, auto: x.auto, voice: x.voice, from: x.from, attachments: x.file ? [x.file] : undefined, ref: x.ref, starred: x.star || undefined,
      reactions: x.face ? [{ emoji: x.face, by: x.me ? contactId : 'me' }] : undefined,
    }));
    messages.push(...l); conversations.push({ id, contactId, channel: 'whatsapp', unread: false, lastMessageAt: iso(last), assignedTo: office.id, messageIds: l.map((m) => m.id), ...('group' in c ? { group: c.group } : {}), ...more });
  };

  // ── people who aren't in the inbox yet, each with what's going on with him ──
  const free = d.contacts.filter((c) => !has.has(c.id) && !c.dnd && c.firstName), used = new Set<ID>(), take = (c: Contact) => { used.add(c.id); return c; };
  const soon = d.appointments.filter((a) => a.status === 'confirmed' && !a.blocked && +new Date(a.startTime) > now + 2 * HOUR && +new Date(a.startTime) < now + 7 * DAY && !/^(call|send|ask|check|write) /i.test(a.title)).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime));
  let k = 0;
  for (const a of soon) {
    const c = free.find((x) => x.id === a.contactId && !used.has(x.id)); if (!c || k > 2 || a.title.includes(c.firstName) || (c.lastName && a.title.includes(c.lastName))) continue; take(c); const by = a.userId ?? office.id;
    chat(c, [[
      { me: true, auto: 'Reminder', words: `Hi ${c.firstName}, a short reminder: ${low(a.title)}, ${day(a.startTime)} at ${clock(a.startTime)}. Is that still good?` }, { words: 'Yes, see you then' }, { me: true, by, words: 'Perfect, thank you!', face: '👍' },
    ], [
      { words: `Is it still on for ${day(a.startTime)}?` }, { me: true, by, words: `Yes! ${day(a.startTime)[0].toUpperCase()}${day(a.startTime).slice(1)} at ${clock(a.startTime)}: ${low(a.title)}.` }, { words: 'Ok, see you then', face: '👍' },
    ], [
      { me: true, by, words: `Hi ${c.firstName}, you're in for ${day(a.startTime)} at ${clock(a.startTime)}. We'll write before we come.`, face: '👍' }, { words: 'Good, thanks. Somebody will be there' }, { me: true, by, words: 'Great, see you.' },
    ]][k], now - [95 * MIN, 5.2 * HOUR, 23 * HOUR][k]); k++;
  }
  k = 0;
  for (const v of d.invoices.filter((x) => x.status === 'paid' && x.paidAt).sort((a, b) => +new Date(b.paidAt!) - +new Date(a.paidAt!))) {
    const c = free.find((x) => x.id === v.contactId && !used.has(x.id)); if (!c || k > 1) continue; take(c);
    chat(c, k ? [{ words: 'Can you send me the bill again? I can\'t find it' }, { me: true, words: `Here it is, ${c.firstName}: ${v.name ?? 'your bill'}, ${usd(v.total)}.`, file: `Invoice ${v.number}.pdf`, ref: { kind: 'invoice', id: v.id } }, { words: 'Found it, paid. Thank you' }, { me: true, words: 'Thank you!', face: '🙏' }]
      : [{ me: true, auto: 'Send the bill', words: `Hi ${c.firstName}, here's the bill: ${v.name ?? 'our work'}, ${usd(v.total)}. You can pay right from your phone.`, ref: { kind: 'invoice', id: v.id } }, { words: 'Paid it just now' }, { me: true, words: `Got it. Thank you, ${c.firstName}!`, face: '❤️' }], Math.max(+new Date(v.paidAt!) + 2 * MIN, now - 15 * DAY));
    k++;
  }
  k = 0;
  for (const o of d.opportunities.filter((x) => x.status === 'won')) {
    const c = free.find((x) => x.id === o.contactId && !used.has(x.id)); if (!c || k > 2 || !buys(c)) continue; take(c);
    chat(c, [[
      { words: says.happy, voice: 14, star: true }, { me: true, words: says.thanks.replace('{first}', c.firstName), face: '🙏' },
    ], [
      { words: says.asks }, { me: true, words: says.sure }, { words: 'Thanks a lot!', face: '👍' },
    ], [
      { me: true, words: `Hi ${c.firstName}, is everything the way you wanted it?` }, { words: 'Everything is perfect', face: '🎉' }, { me: true, words: 'So good to hear. If anything comes up, just write here.' }, { words: 'Thank you!' },
    ]][k], now - [2.1, 4.3, 9.2][k] * DAY, k === 2 ? { archived: true } : k ? {} : { favorite: true }); k++;
  }
  k = 0;
  for (const o of d.opportunities.filter((x) => x.status === 'open' && about(x.name))) {
    const c = free.find((x) => x.id === o.contactId && !used.has(x.id)); if (!c || k > 2) continue; take(c); const it = theThing(about(o.name)), est = d.estimates.find((e) => e.contactId === c.id && e.status !== 'draft');
    chat(c, [[
      { words: `Hi, any news about ${it}?` }, { me: true, words: est ? `Yes, just finished it. Here's everything on one page.` : 'We\'re on it. You hear from me before the end of the day.', file: est ? `Estimate ${est.number}.pdf` : undefined }, { words: 'Perfect, thank you', face: '👍' },
    ], [
      { words: `Good morning, it's about ${it}. Call me when you have a minute?` }, { me: true, words: 'Good morning! I call you in five minutes, is that good?' }, { words: 'Perfect' }, { me: true, words: 'Good talking to you. I wrote down everything you said, and it\'s all in your file. Thank you!', face: '👍' },
    ], [
      { me: true, words: `Hi ${c.firstName}, I have what you asked for about ${it}. When is a good time?` }, { words: 'Tonight after 8' }, { me: true, words: 'Great, I write you at 8.', face: '👍' },
    ]][k], k ? weekday(at(addDays(today, k === 1 ? -3 : -6), k === 1 ? 620 : 910)) : now - 27 * HOUR, k === 2 ? { muted: true } : {}); k++;
  }

  // ── a second group: a customer together with the people who take care of him ──
  const deal = d.opportunities.find((o) => o.status === 'won' && about(o.name) && d.contacts.some((c) => c.id === o.contactId && c.lastName)) ?? d.opportunities.find((o) => o.status === 'won'), with_ = deal && d.contacts.find((c) => c.id === deal.contactId);
  if (deal && with_ && staff.length > 2) {
    const a = staff[2], b = staff[3] ?? staff[1], his = `${with_.firstName} ${with_.lastName}`;
    chat({ group: { name: about(deal.name) && deal.name.length < 34 ? deal.name : `${with_.lastName}, ${low(about(deal.name) || deal.name).split(', ')[0].split(' ').slice(0, 3).join(' ').replace(/(?:\s+(?:from|for|with|to|at|in|on|of|and|or|the|a|an|by))+$/i, '').replace(/[,.:;]$/, '')}`, members: [his, office.name, a.name, b.name], about: 'Everybody who has to know, in one place.' }, key: 'group_2' }, [
      { me: true, by: office.id, words: `Good morning ${with_.firstName}! In this group you have everybody who takes care of you. Write here, and the right one answers.` }, { from: his, words: 'Very nice, thank you' }, { from: a.name, words: 'Hi! If you need anything, I\'m right here' }, { from: his, words: 'So I don\'t have to look for four phone numbers any more?' }, { from: b.name, words: 'No, only this group 😊', face: '👍' }, { me: true, by: office.id, words: 'Exactly.', face: '❤️' },
    ], now > at(today, 640) ? at(today, 556) : weekday(at(addDays(today, -1), 556)));
  }
  const team = conversations.find((c) => c.id === 'conv_group');
  if (team) { team.pinned = true; const l = messages.filter((m) => m.conversationId === team.id); if (l[0] && +new Date(l[0].createdAt) >= today && now > at(today, 530)) { l.forEach((m, i) => { m.createdAt = new Date(at(today, 484) + i * 4 * MIN).toISOString(); }); team.lastMessageAt = l[l.length - 1].createdAt; } /* "Good morning" stands in the morning, whenever the demo starts */ l[1]?.body && (l[1].reactions = [{ emoji: '👍', by: 'me' }]); }
  else if (staff.length > 2) chat({ group: { name: `${d.account.name}, team`, members: staff.slice(1, 5).map((u) => u.name) }, key: 'group_1' }, [
    { from: staff[1].name, words: `Good morning. ${d.account.work.many} for today are in the calendar.` }, { from: staff[2].name, words: 'Got it, leaving now', face: '👍' }, { from: (staff[3] ?? staff[1]).name, words: `Does anybody have the key for ${d.contacts[8]?.street ?? 'Maple Lane'}?` }, { from: staff[1].name, words: 'It\'s in the office, top drawer' }, { from: (staff[3] ?? staff[1]).name, words: 'Thanks' },
  ], now - 95 * MIN, { pinned: true });

  // ── small faces and stars in the chats that were there before ──
  const wa = conversations.filter((c) => c.channel === 'whatsapp' && !c.group && !c.id.startsWith('conv_w'));
  wa.forEach((c, i) => { const l = messages.filter((m) => m.conversationId === c.id && m.channel === 'whatsapp' && !m.event), ours = l.find((m) => m.direction === 'outbound'), last = l[l.length - 1]; if (i % 2 === 0 && ours && !ours.reactions) ours.reactions = [{ emoji: pick(`wr${c.id}`, ['👍', '❤️', '🙏']), by: c.contactId }]; if (i === 1 && last?.direction === 'inbound' && /thank|perfect|good/i.test(last.body)) last.reactions = [{ emoji: '❤️', by: 'me' }]; if (i === 0) c.favorite = true; });
  conversations.sort((a, b) => +new Date(b.lastMessageAt) - +new Date(a.lastMessageAt));

  // ── some of the calls came through WhatsApp ──
  const talks = new Set(conversations.filter((c) => c.channel === 'whatsapp').map((c) => c.contactId)), calls = d.calls.map((c, i) => (talks.has(c.contactId) || i % 3 === 1 ? { ...c, wa: true } : c));
  return { ...d, messages, conversations, calls, waNotes: notes({ ...d, messages, conversations, calls }, now, today, me.name.split(' ')[0]) };
}

/** What he and his assistant wrote each other before: this morning's word, and one question he asked by voice. All of it is counted. */
function notes(d: DemoData, now: number, today: number, first: string): WaNote[] {
  const iso = (t: number) => new Date(t).toISOString(), morning = weekday(now > at(today, 485) ? at(today, 480) : at(addDays(today, -1), 480)), before = weekday(at(addDays(startOfDay(morning), -1), 972)), who = (id: ID) => { const c = d.contacts.find((x) => x.id === id); return c ? `${c.firstName} ${c.lastName}`.trim() : 'Somebody'; };
  const clock = (t: string) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), onDay = d.appointments.filter((a) => a.status !== 'cancelled' && !a.blocked && startOfDay(+new Date(a.startTime)) === startOfDay(morning)).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime));
  /** Nothing today: then the next day that has something. */
  const ahead = d.appointments.filter((a) => a.status !== 'cancelled' && !a.blocked && +new Date(a.startTime) > morning).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime))[0], aheads = ahead ? d.appointments.filter((a) => a.status !== 'cancelled' && !a.blocked && startOfDay(+new Date(a.startTime)) === startOfDay(+new Date(ahead.startTime))).length : 0;
  const owe = d.invoices.filter((v) => (v.status === 'sent' || v.status === 'overdue') && +new Date(v.issuedAt) < before).sort((a, b) => +new Date(a.issuedAt) - +new Date(b.issuedAt)), total = owe.reduce((s, v) => s + v.total, 0), was = startOfDay(before), paid = d.invoices.filter((v) => v.status === 'paid' && v.paidAt && startOfDay(+new Date(v.paidAt)) === was), got = paid.reduce((s, v) => s + v.total, 0);
  const l: WaNote[] = [];
  if (owe.length) l.push(
    { id: 'wn_1', me: true, at: iso(before), body: 'Who still owes me money?', voice: 3, read: true },
    { id: 'wn_2', me: false, at: iso(before + 20_000), body: `*${owe.length} open ${owe.length === 1 ? 'bill' : 'bills'}, together ${usd(total)}.*\n\n${owe.slice(0, 4).map((v) => `• ${who(v.contactId)}: ${usd(v.total)}`).join('\n')}${owe.length > 4 ? `\n• and ${owe.length - 4} more` : ''}`, go: { path: '/payments?tab=invoices' }, shows: { kind: 'list', ids: [] } },
  );
  l.push({ id: 'wn_3', me: false, at: iso(morning), body: `Good morning ${first} ☀️\n\n${onDay.length ? `*Today: ${onDay.length} ${onDay.length === 1 ? 'appointment' : 'appointments'}.* The first one is ${who(onDay[0].contactId)} at ${clock(onDay[0].startTime)}.` : ahead ? `*Nothing on the calendar today.* Next is ${new Date(ahead.startTime).toLocaleDateString('en-US', { weekday: 'long' })}, ${aheads} ${aheads === 1 ? 'appointment' : 'appointments'}, the first one is ${who(ahead.contactId)} at ${clock(ahead.startTime)}.` : '*Nothing on the calendar today.*'}${got ? `\n${startOfDay(morning) - was < 1.5 * DAY ? 'Yesterday' : `On ${new Date(was).toLocaleDateString('en-US', { weekday: 'long' })}`} ${usd(got)} came in.` : ''}`, go: { path: '/calendars' }, shows: { kind: 'list', ids: [] } });
  return l;
}
