import { mate } from '../mean';
import { inFront, opens } from '@/channels/does';
import { Meant, meant } from '../one';
import { thing } from '@/tools/things';
import { ahead, choose, days, None } from '@/tools/which';
import { useStore } from '@/store/useStore';
import { stepMeant } from '@/tools/step';
import { peopleIn } from '@/tools/inLists';
import { newAmount } from '@/tools/amount';
import { useCanvas } from '@/canvas/state';
import { excel } from '@/modules/contacts/excel';
import type { Appointment, Channel, Contact, Opportunity, Stage } from '@/types';
import { clock, dayName, findTime, readDay, readTime, spoken } from '../time';
import { bare, fullName, look } from '../people';
import { num } from '../num';
import { same } from '../mind';
import { Problem, type Args, type Command, type Ctx } from '../types';
import { focus } from './screen';
import { workMailOf } from '@/data/addresses';

/* The daily work: people, messages, calendar, deals, tasks, and the sums. Every one reads back out of the store what's true now. */
const str = (v: unknown) => String(v ?? '').trim();
const dollars = (n: number) => '$' + Math.round(n).toLocaleString('en-US');
const amount = num;
const at = (iso: string) => { const d = new Date(iso); return `${dayName(d)} ${clock(d)}`; };
const CH: Record<string, Channel> = { text: 'sms', sms: 'sms', email: 'email', mail: 'email', whatsapp: 'whatsapp', instagram: 'instagram', facebook: 'facebook', website: 'webchat', chat: 'webchat', webchat: 'webchat' };
const channel = (v: unknown, or: Channel = 'sms'): Channel => CH[str(v).toLowerCase().split(/[ -]/)[0]] || or;
const label: Record<Channel, string> = { sms: 'text', email: 'email', whatsapp: 'WhatsApp', instagram: 'Instagram', facebook: 'Facebook', webchat: 'website chat', telegram: 'Telegram', call: 'call' };

/** What stands on a card: the last name of a person, the whole name of a business. */
export const label1 = (p?: Contact) => (!p ? '' : /\b(bakery|store|shop|school|warehouse|packing|foods?|group|company|co|inc|llc|market|hall|center|catering|electric|plumbing|supply|construction|builders|yeshiva|office|restaurant|pizza|logistics|properties|management|services?|solutions|products)\b/i.test(fullName(p)) ? fullName(p) : p.lastName || fullName(p));
const talkOf = (c: Ctx, p: Contact) => c.store().conversations.filter((x) => x.contactId === p.id).sort((a, b) => +new Date(b.lastMessageAt) - +new Date(a.lastMessageAt))[0];
const visits = (c: Ctx, p: Contact) => c.store().appointments.filter((a) => a.contactId === p.id && a.status !== 'cancelled' && +new Date(a.endTime) > Date.now()).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime));
function visit(c: Ctx, a: Args): [Contact, Appointment] {
  const it = meant(c.store().appointments); if (it) return [c.store().contacts.find((x) => x.id === it.contactId)!, it];
  const p = c.find(str(a.who)), l = visits(c, p); if (!l.length) throw new Problem(`${fullName(p)} isn't on the calendar.`); if (l.length === 1) return [p, l[0]];
  const w = str(a.which || a.what).toLowerCase(), one = w && l.find((x) => `${x.title} ${at(x.startTime)}`.toLowerCase().includes(w)); return [p, one || l[0]];
}
const board = (c: Ctx, name?: unknown) => { const s = c.store(), w = str(name).toLowerCase(); return (w && s.pipelines.find((x) => x.name.toLowerCase().includes(w))) || s.pipelines[0]; };
function stage(stages: Stage[], words: string, from?: string): Stage {
  const x = stepMeant(stages, words, from); if (x) return x;
  throw new Problem(`There's no step called ${words}. There's ${stages.slice(0, 5).map((x) => x.name).join(', ')}.`);
}
function deal(c: Ctx, a: Args): Opportunity {
  const it = meant(c.store().opportunities); if (it) return it;
  const s = c.store(), w = str(a.who || a.deal || a.which), low = w.toLowerCase(), open = s.opportunities.filter((o) => o.status === 'open' || a.any); const byName = open.filter((o) => o.name.toLowerCase().includes(low) && low); if (byName.length === 1) return byName[0];
  const p = c.find(w), mine = open.filter((o) => o.contactId === p.id); if (!mine.length) throw new Problem(`${fullName(p)} has no open deal. Should I start one?`, { name: 'deal.add', args: { who: fullName(p) } }); return mine.sort((x, y) => +new Date(y.updatedAt) - +new Date(x.updatedAt))[0];
}
const dealLine = (c: Ctx, id: string) => { const s = c.store(), o = s.opportunities.find((x) => x.id === id)!, p = s.pipelines.find((x) => x.id === o.pipelineId); return `${o.name}, ${o.monetaryValue ? dollars(o.monetaryValue) + ", " : ""}${p?.stages.find((x) => x.id === o.stageId)?.name || ''}${o.status === 'open' || new RegExp(o.status, 'i').test(p?.stages.find((x) => x.id === o.stageId)?.name || '') ? '' : ', ' + o.status}`; };
const person = (c: Ctx, name: string) => c.store().users.find((u) => u.name.toLowerCase().split(' ').some((x) => x === bare(name).toLowerCase().split(' ')[0])) || (/^(me|myself|i|mine)$/i.test(name) ? c.store().users.find((u) => u.isCurrentUser) : undefined);
/** "Give it to Shloimy": then Shloimy works here now. */
export function worker(c: Ctx, name: string, /** only one who's there */ there = false) {
  const u = person(c, name); if (u) return u; if (!bare(name) || /^(every\w*|all|any\w*|some\w*|no ?one|nobody|the (team|office|others?)|them|they|both|us)\b/i.test(name.trim())) throw new Problem(`Who of your people? There's ${c.store().users.slice(0, 5).map((x) => x.name.split(' ')[0]).join(', ')}.`); const new_ = there ? '' : mate(name); if (!new_) throw new Problem(`Who of your people? There's ${c.store().users.slice(0, 5).map((x) => x.name.split(' ')[0]).join(', ')}.`); const n = new_.replace(/(?<![\p{L}'])\p{L}/gu, (x) => x.toUpperCase()), s = c.store(), id = `u_new_${Date.now()}`;
  c.patch({ users: [...s.users, { id, name: n, email: workMailOf(n, s.account.name), avatarColor: '#7c3aed', role: 'user', status: 'active' }] }); return c.store().users.find((x) => x.id === id)!;
}

/** People that fit his words: "from Monsey", "who came from Google", "no answer since summer". */
export function filter(all: Contact[], a: Args): Contact[] {
  const w = str(a.words || a.from || a.tag || a.which).toLowerCase(); if (!w) return all;
  try { const l = choose(thing('person')!, w, { store: useStore.getState } as Ctx).rows as Contact[], ids = new Set(l.map((x) => x.id)), hit = all.filter((x) => ids.has(x.id)); if (l.length) return hit; } catch (e) { if (e instanceof None) throw e; /* else the plain way below */ }
  const days = w.match(/(\d+)\s*(day|week|month)/), quiet = /quiet|no answer|didn'?t|haven'?t|not (bought|been)|since/.test(w) && days ? Number(days[1]) * ({ day: 1, week: 7, month: 30 } as Record<string, number>)[days[2]] : 0; if (quiet) return all.filter((c) => Date.now() - +new Date(c.lastActivityAt) > quiet * 864e5);
  const k = w.replace(/\b(everybody|everyone|all|the|from|who|came|customers?|people|in|with|tag(ged)?|over|through)\b/g, ' ').split(/\s+/).filter((x) => x.length > 2);
  return all.filter((c) => { const t = `${fullName(c)} ${c.town ?? ''} ${c.tags.join(' ')} ${c.source} ${Object.values(c.customFields).join(' ')}`.toLowerCase(); return k.every((x) => t.includes(x)); });
}

export const commands: Command[] = [
  // ── people ─────────────────────────────────────────────
  { name: 'contact.add', does: 'puts a new customer in', needs: { name: 'as he said it', 'phone?': '', 'email?': '', 'city?': '', 'from?': 'how he heard about him: Google, a friend', 'note?': 'what he wants, in his words' }, screen: '/contacts',
    async run(a, c) {
      const said = str(a.name || a.who), n = bare(said); if (!n) throw new Problem('What\'s the name?'); const l = look(n, c.store().contacts); // "Mrs. Adler, her daughter's name is Chany": somebody new, though there's a Binyomin Adler already. The same one only with the first name too, or when he said nothing else about him
      const alone = n.split(' ').length < 2, more = !!(a.phone || a.note || a.from || a.city || a.email), titled1 = /^(mrs|mr|ms|miss|rabbi|dr)\b/i.test(said.trim()), same = !alone || (!titled1 && !more) || (titled1 && !!l.hit && /^(mrs|mr|ms|miss|rabbi|dr)\b/i.test(l.hit.firstName)); if (l.hit && l.sure && same) { await focus(c, 'contact', l.hit.id, { text: fullName(l.hit) }); return { did: `${fullName(l.hit)} was in here already, open now` }; }
      const p = c.make(said, l.hit && !same ? 'new' : true); if (a.phone || a.from || a.note || a.email || a.city) c.store().updateContact(p.id, { ...(a.phone ? { phone: str(a.phone) } : {}), ...(a.email ? { email: str(a.email) } : {}), ...(a.city ? { town: str(a.city) } : {}), ...(a.from ? { source: str(a.from) } : {}), ...(a.note ? { customFields: { ...p.customFields, Note: str(a.note) } } : {}) });
      return { did: `${fullName(p)} is in${l.hit && !same ? `, somebody else than ${fullName(l.hit)}` : ''}${a.city ? ', from ' + a.city : ''}${a.phone ? ', ' + a.phone : ''}${a.from ? ', came from ' + a.from : ''}${a.note ? ', wants: ' + str(a.note).replace(/^(?:he |she |they )?wants? /i, '') : ''}`, point: { text: fullName(p) } };
    } },
  { name: 'contact.bring', does: 'shows how the people from his old system or his spreadsheet come over: the file goes in, every column finds its field, and they stand in the list. Also "make me fifty customers", "add ten customers": so many made-up ones really come', needs: { 'how_many?': 'the number he said' }, screen: '/contacts',
    async run(a, c) {
      const said = (n: number) => { const many = amount(a.how_many); if (many && many <= n) return { did: `${n} customers came in, every column found its field, and they stand in the list now` }; return { did: `The file from the old system went in, every column found its field, and they stand in the list now. In this file were ${n}${many && many > n ? `, all of his ${many.toLocaleString('en-US')} go the same way` : ''}` }; };
      if (useCanvas.getState().on) return said(await excel.run(amount(a.how_many)));      // on the empty canvas the piece does it, step by step
      const press = async (text: string, wait = 350) => { if (!(await c.hand.click({ text }))) throw new Problem(`I don't see "${text}" here.`); await new Promise((r) => setTimeout(r, wait)); }, was = c.store().contacts.length;
      c.store().setFocus('contact', 'list'); await new Promise((r) => setTimeout(r, 250));      // a customer who stands open lies over the list
      for (const [t, w] of [['Import', 500], ['Start CSV import', 600], ['Next', 500], ['Click to upload', 900], ['Next', 2200], ['Next', 900], ['Start import', 500]] as [string, number][]) await press(t, w);
      await press('Close').catch(() => {}); return said(c.store().contacts.length - was);
    } },
  { name: 'contact.open', does: 'opens one customer with everything about him', needs: { who: 'name' }, screen: '/contacts', looks: true,
    async run(a, c) { let p: Contact; try { p = c.find(str(a.who)); } catch (e) { const l = peopleIn(str(a.who), c); if (l.length !== 1) throw e; p = l[0]; } /* "Ridgeline Warehouse": the one who asked for it, his own lists know */ await focus(c, 'contact', p.id, { text: fullName(p) }); const v = [...visits(c, p).map((x) => ({ title: x.title, startTime: x.startTime })), ...c.store().visits.filter((x) => x.status === 'pending' && +new Date(x.end) > Date.now() && c.store().jobs.some((j) => j.id === x.jobId && j.contactId === p.id && !j.cancelled)).map((x) => ({ title: x.title, startTime: x.start }))].sort((x, y) => +new Date(x.startTime) - +new Date(y.startTime))[0], o = c.store().opportunities.find((x) => x.contactId === p.id && x.status === 'open'); return { did: `${fullName(p)} is open. Came from ${p.source}. ${v ? `Next: ${v.title}, ${at(v.startTime)}. ` : 'Nothing on the calendar. '}${o ? `Deal: ${dealLine(c, o.id)}` : 'No open deal'}` }; } },
  { name: 'contact.change', does: 'changes what stands about a customer', needs: { who: 'name', 'name?': 'new name', 'phone?': '', 'email?': '', 'city?': '', 'note?': '', 'messages?': 'no, when he should never get one again', 'reach?': 'how he wants it: only calls, by email, WhatsApp, no texts' }, screen: '/contacts',
    async run(a, c) {
      const p = c.find(str(a.who)), n = bare(str(a.name)).split(' '), extra: Record<string, string> = a.city && p.customFields.City !== undefined ? { City: str(a.city) } : {}, note = str(a.note);
      c.store().updateContact(p.id, { ...(n[0] ? (n.length > 1 ? { firstName: n.slice(0, -1).join(' '), lastName: n[n.length - 1] } : { lastName: n[0] }) : {}), ...(a.messages ? { dnd: /no|never|stop/i.test(str(a.messages)) } : {}), ...(a.phone ? { phone: str(a.phone) } : {}), ...(a.email ? { email: str(a.email) } : {}), ...(a.city ? { town: str(a.city) } : {}), ...(a.reach ? { reach: reach(str(a.reach)), dnd: /call|phone/i.test(str(a.reach)) && !/email|whatsapp|text me/i.test(str(a.reach)) ? true : p.dnd } : {}), ...(note ? { notes: [{ id: `note_${Date.now()}`, body: note, at: new Date().toISOString(), by: 'u_me' }, ...(p.notes ?? [])] } : {}), ...(Object.keys(extra).length ? { customFields: { ...p.customFields, ...extra } } : {}) });
      const q = c.store().contacts.find((x) => x.id === p.id)!; await focus(c, 'contact', q.id, { text: fullName(q) }); return { did: `${fullName(q)}: ${['name', 'phone', 'email', 'city', 'note', 'messages', 'reach'].filter((k) => a[k]).map((k) => (k === 'reach' ? `${q.reach}${q.dnd ? ', no messages go there' : ''}` : k === 'messages' ? (q.dnd ? 'gets no messages anymore' : 'gets messages again') : `${k} ${a[k]}`)).join(', ')}` };
    } },
  { name: 'contact.note', does: 'writes a note on a customer, for him and his people: "side door, there is a dog"', needs: { who: 'name', words: 'the note, in his words' }, screen: '/contacts',
    async run(a, c) { const p = c.find(str(a.who)), w = str(a.words || a.note); if (!w) throw new Problem('What should stand there?'); await focus(c, 'contact', p.id, { text: fullName(p) }); c.store().addContactNote(p.id, w[0].toUpperCase() + w.slice(1)); return { did: `it stands on ${fullName(p)} now: "${w}"`, point: { text: w.slice(0, 40) } }; } },
  { name: 'company.put', does: 'puts people into one company, and makes the company when it isn\'t there yet: "Weiss and Klein are both from Union Bakery"', needs: { company: 'its name', who: 'the people, with ; between', 'country?': 'its country', 'domain?': 'its web address' }, screen: '/contacts',
    run(a, c) { const n = str(a.company || a.which); if (!n) throw new Problem('Which company?'); const l = str(a.who).split(/\s*;\s*|,| and /).filter(Boolean).map((w) => c.make(w)), s = c.store(), co = s.companies.find((x) => x.name.toLowerCase() === n.toLowerCase()) ?? s.companies.find((x) => x.name.toLowerCase().includes(n.toLowerCase())) ?? s.addCompany({ name: n }); l.forEach((p) => c.store().updateContact(p.id, { companyId: co.id })); if (a.country || a.domain) c.store().updateCompany(co.id, { ...(a.country ? { country: str(a.country) } : {}), ...(a.domain ? { domain: str(a.domain) } : {}) }); const all = c.store().companies.find((x) => x.id === co.id)!.contactIds.length; return { did: `${l.map(fullName).join(' and ')} ${l.length > 1 ? 'are' : 'is'} with ${co.name}, ${all} ${all === 1 ? 'person' : 'people'} there now` }; } },
  { name: 'company.show', does: 'shows a company and the people in it', needs: { 'which?': 'its name, or somebody from there' }, screen: '/contacts', looks: true,
    run(a, c) { const w = str(a.which || a.company || a.who).toLowerCase(), s = c.store(), of = (x: { contactIds: string[] }) => x.contactIds.map((i) => s.contacts.find((p) => p.id === i)).filter((p): p is Contact => !!p), co = w ? s.companies.find((x) => x.name.toLowerCase().includes(w)) ?? s.companies.find((x) => of(x).some((p) => fullName(p).toLowerCase().includes(w))) : [...s.companies].sort((x, y) => y.contactIds.length - x.contactIds.length)[0]; if (!co) throw new Problem(`I don't see a company called ${str(a.which || a.company || a.who)}.`); return { did: `${co.name}: ${of(co).map(fullName).join(', ') || 'nobody yet'}` }; } },
  { name: 'contact.tag', does: 'puts a tag on a customer, or on all that fit, or takes it off', needs: { 'who?': 'name', 'words?': 'or which ones, like "from Google"', tag: '', 'off?': 'yes takes it off them again' }, screen: '/contacts',
    run(a, c) { const l = a.who ? [c.find(str(a.who))] : filter(c.store().contacts, { words: a.words }); if (!l.length) throw new Problem('Nobody fits that.'); const gone = /^(y|true|off|1)/i.test(str(a.off)), had = c.store().contacts.flatMap((x) => x.tags).find((t) => t.toLowerCase() === str(a.tag).toLowerCase()); if (gone) { if (!had) throw new Problem(`There's no tag called ${str(a.tag)}.`); c.patch({ contacts: c.store().contacts.map((x) => (l.some((y) => y.id === x.id) ? { ...x, tags: x.tags.filter((t) => t !== had) } : x)) }); return { did: `tag "${had}" is off ${l.length === 1 ? fullName(l[0]) : l.length + ' customers'}` }; } c.store().addTagToContacts(l.map((x) => x.id), had ?? str(a.tag)); return { did: `tag "${a.tag}" on ${l.length === 1 ? fullName(l[0]) : l.length + ' customers'}` }; } },
  { name: 'contact.list', does: 'finds the customers that fit: from Google, from Monsey, with a tag, quiet for 60 days', needs: { words: 'which ones, in his words' }, screen: '/contacts', looks: true,
    run(a, c) { const l = filter(c.store().contacts, a); if (!l.length) throw new Problem('Nobody fits that.'); return { ids: l.map((x) => x.id), did: `${l.length} fit: ${l.slice(0, 6).map(fullName).join(', ')}${l.length > 6 ? ' and more' : ''}` }; } },

  // ── messages ───────────────────────────────────────────
  { name: 'message.send', does: 'writes to a customer, it stands in the conversation at once', needs: { who: 'name', words: 'the whole message the way the owner writes it: hello and the name, what it is about, day and hour', 'channel?': 'text, email, whatsapp, instagram or facebook', 'subject?': 'only for an email: its first line', 'picture?': 'what the picture shows that goes with it' }, screen: '/conversations',
    async run(a, c) {
      const p = c.make(str(a.who)), old = talkOf(c, p), ch = channel(a.channel ?? a.how ?? a.by, old && old.channel !== 'call' ? old.channel : 'sms'), body = str(a.words || a.text).replace(/\{\{?\s*(?:contact\.)?(?:first_name|first|name)\s*\}?\}/g, /^the$/i.test(p.firstName) ? p.lastName : /^(mr|mrs|dr)\b/i.test(p.firstName) ? fullName(p) : p.firstName || fullName(p).trim()); if (!body) throw new Problem('What should it say?');
      if (p.dnd) throw new Problem(`${fullName(p)} asked not to get messages. I'd leave it.`);
      const last = old && c.store().messages.filter((m) => m.conversationId === old.id && m.direction === 'outbound').sort((x, y) => +new Date(y.createdAt) - +new Date(x.createdAt))[0]; if (last && same(last.body, body)) { await focus(c, 'conversation', old.id, { text: fullName(p) }); return { did: `${fullName(p)} has that ${label[ch]} already: "${last.body}"`, point: { text: last.body.slice(0, 60) } }; }      // nobody gets the same message twice
      let id = old?.id; const had = new Set(c.store().messages.map((m) => m.id)), subject = ch === 'email' ? str(a.subject) || undefined : undefined; if (old) await focus(c, 'conversation', old.id, { text: fullName(p) });
      const shows = str(a.picture) || (/\b(?:here(?:'s|\u2019s| is| are)|attached|sending you)\b[^.!?]{0,30}\b(?:pictures?|photos?)\b/i.test(body) ? body.match(/\b(?:pictures?|photos?) of (?:your |the |our )?([\w -]{3,24})/i)?.[1] ?? 'picture' : ''), attachments = shows ? [`${shows.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || 'picture'}.jpg`] : undefined;
      // he sees it being written, in the box and with the button one uses oneself (channels/does.ts)
      const mine = old && !attachments && (await inFront(c, { box: 'conversations.words', near: 'conversations.composer', words: body, send: 'conversations.sendButton', before: () => opens(ch, subject), made: () => c.store().messages.find((m) => !had.has(m.id) && m.conversationId === old.id && m.direction === 'outbound') }));
      if (mine) { /* it's out */ } else if (old) c.store().sendMessage(old.id, body, { channel: ch, subject, attachments }); else id = c.store().startConversation({ contactId: p.id, channel: ch, body }).id;
      await focus(c, 'conversation', id!, { text: fullName(p) }); return { did: `${label[ch]} to ${fullName(p)}: "${body}"${attachments ? ', with the picture' : ''}`, point: { text: body.slice(0, 60) } };
    } },
  { name: 'message.send-waiting', does: 'sends a text that\'s already written and waits for his yes: "send it", "yes, tell the client"', needs: { 'who?': 'to whom, else the newest one that waits' }, screen: '/conversations',
    async run(a, c) { const s = c.store(), of = (m: { conversationId: string }) => s.contacts.find((x) => x.id === s.conversations.find((v) => v.id === m.conversationId)?.contactId), l = s.messages.filter((m) => m.draft).reverse(), w = String(a.who || '').toLowerCase().trim(), m = l.find((x) => { const p = of(x); return p && w && fullName(p).toLowerCase().includes(w); }) ?? l.find((x) => s.crowds[0] && Date.now() - +new Date(s.crowds[0].at) < 6e5 && x.auto && Math.abs(+new Date(x.createdAt) - +new Date(s.crowds[0].at)) < 5000) ?? l[0]; if (!m) throw new Problem('Nothing is waiting to go out.'); const p = of(m), q = s.crowds[0], got = q?.taken && Math.abs(+new Date(m.createdAt) - +new Date(q.at)) < 5000 && s.contacts.find((x) => x.id === q.taken), words = got ? m.body.replace(/\s*We're asking[\s\S]*$/i, ` ${fullName(got)} comes instead, same place, same hour.`) : undefined; s.sendDraft(m.id, words); await focus(c, 'conversation', m.conversationId, { text: m.body.slice(0, 40) }); return { did: `it went to ${p ? fullName(p) : 'the client'}: "${(words || m.body).slice(0, 160)}"`, point: { text: m.body.slice(0, 40) } }; } },
  { name: 'message.waiting', does: 'shows who still waits for an answer', screen: '/conversations', looks: true,
    run(_a, c) { const s = c.store(), l = s.conversations.filter((x) => x.unread); return { ids: l.flatMap((x) => [x.id, x.contactId]), did: l.length ? `${l.length} are waiting: ${l.slice(0, 5).map((x) => { const p = s.contacts.find((y) => y.id === x.contactId), m = s.messages.filter((y) => y.conversationId === x.id).pop(); return `${p ? fullName(p) : '?'}: "${(m?.body || '').slice(0, 60)}"`; }).join('; ')}` : 'nobody is waiting' }; } },

  // ── calendar ───────────────────────────────────────────
  { name: 'calendar.book', does: 'puts somebody on the calendar. When the time is taken it says so and offers two others', needs: { who: 'name', 'when?': 'in his words: tuesday at ten', 'what?': 'what for, in his words, the way it stands on a calendar: broken spring', 'minutes?': '', 'with?': 'who of his people goes', 'place?': '', 'anyway?': 'yes = also when somebody stands there then' }, screen: '/calendars',
    async run(a, c) {
      const said = findTime(str(a.when), [], amount(a.minutes) || 60).start, there = said && readTime(str(a.when)) !== undefined ? look(str(a.who), c.store().contacts).hit : undefined, has = there && c.store().appointments.find((x) => x.contactId === there.id && x.status !== 'cancelled' && Math.abs(+new Date(x.startTime) - +said!) < 31 * 6e4);
      if (there && has) { await focus(c, 'appointment', has.id, { text: has.title }); return { did: `${fullName(there)} is in already: ${spoken(new Date(has.startTime))}, ${has.title}`, point: { id: has.id, text: has.title } }; }
      if (/\b((sun|mon|tues|wednes|thurs|fri|satur)day|party|event|order|shift|appointment|visit|job|house|car)\b/i.test(str(a.who)) && !look(str(a.who), c.store().contacts).hit) throw new Problem(`Who is that for? Tell me the name.`);
      const what = str(a.what).replace(/^(a|an|the) (?=\p{L})/iu, '').replace(/^./, (x) => (/^(a|an|the) /i.test(str(a.what)) ? x.toUpperCase() : x)), cals = c.store().calendars, cal = cals.find((x) => what && what.toLowerCase().includes(x.name.toLowerCase().replace(/s$/, ''))) || cals[0];
      let w: ReturnType<Ctx['when']>; try { w = c.when(str(a.when), { minutes: amount(a.minutes), cal, ...(a.with ? { of: worker(c, str(a.with)).id } : {}), anyway: /^(y|true)/i.test(str(a.anyway)) }); } catch (e) { if (said) await focus(c, 'day', key(said), { text: String(said.getDate()) }); throw e; }      // the hour is taken: he sees the day he asked for, not this week
      const p = c.make(str(a.who)), u = a.with ? worker(c, str(a.with)) : undefined;
      const v = c.store().addAppointment({ calendarId: cal.id, contactId: p.id, title: what || cal.name, startTime: w.start.toISOString(), endTime: w.end.toISOString(), location: str(a.place) || undefined, ...(u ? { userId: u.id } : {}), notes: u ? `With ${u.name}` : undefined });
      await focus(c, 'appointment', v.id, { text: what || cal.name }); return { did: `${fullName(p)}, ${spoken(w.start)}, ${v.title}${u ? ', with ' + u.name : ''}${w.picked ? '. No hour was said, so this is the next open one' : ''}`, point: { id: v.id, text: v.title } };
    } },
  { name: 'calendar.move', does: 'moves an appointment, or changes who goes', needs: { who: 'name', 'when?': 'new time in his words', 'with?': 'who goes now, or nobody', 'which?': 'when he has more than one', 'minutes?': 'how long it takes now', 'anyway?': 'yes = also when somebody stands there then' }, screen: '/calendars',
    async run(a, c) {
      const [p, v] = visit(c, a), was = new Date(v.startTime), none = /^(nobody|no ?one|none)$/i.test(str(a.with)), u = a.with && !none ? worker(c, str(a.with)) : undefined; const long = amount(a.minutes); let w = a.when ? place_(c, str(a.when), v, was, /^(y|true)/i.test(str(a.anyway))) : null; if (w && +w.start === +was) w = null;
      if (long) { const from = w?.start ?? was, end = new Date(+from + long * 6e4); if (w) w.end = end; else if (+end !== +new Date(v.endTime)) { c.store().updateAppointment(v.id, { endTime: end.toISOString() }); if (!u && !none) { await focus(c, 'appointment', v.id, { text: v.title }); return { did: `${fullName(p)}, ${spoken(was)}, takes ${long} minutes now`, point: { id: v.id, text: v.title } }; } } }
      if (!none && !w && (!u || v.notes === `With ${u.name}`)) { await focus(c, 'appointment', v.id, { text: v.title }); return { did: `${fullName(p)} stands there like that already: ${spoken(was)}${u ? ', with ' + u.name : ''}`, point: { id: v.id, text: v.title } }; }
     
      c.store().updateAppointment(v.id, { ...(w ? { startTime: w.start.toISOString(), endTime: w.end.toISOString() } : {}), ...(u ? { notes: `With ${u.name}` } : none ? { notes: undefined } : {}) }); await focus(c, 'appointment', v.id, { text: v.title });
      return { did: `${fullName(p)}${w ? ` is now ${spoken(w.start)}` : `, ${spoken(was)}`}${u ? ', with ' + u.name : none ? ', nobody goes yet' : ''}${w ? `, was ${spoken(was)}` : ''}${w?.picked ? `. ${clock(was)} is taken there, so it's the nearest open one` : ''}`, point: { id: v.id, text: v.title } };
    } },
  { name: 'calendar.cancel', does: 'takes an appointment off', needs: { who: 'name', 'which?': '' }, screen: '/calendars',
    run(a, c) { const [p, v] = visit(c, a); c.store().updateAppointment(v.id, { status: 'cancelled' }); return { did: `${fullName(p)}, ${spoken(new Date(v.startTime))}, is cancelled` }; } },
  { name: 'calendar.swap', does: 'two appointments change places: "switch Klein with Sullivan"', needs: { who: 'the one', with: 'the other' }, screen: '/calendars',
    async run(a, c) { const [p, v] = visit(c, { who: a.who }), [q, x] = visit(c, { who: a.with }); if (v.id === x.id) throw new Problem('Which two?'); const len = (y: Appointment) => +new Date(y.endTime) - +new Date(y.startTime), put = (y: Appointment, start: string) => c.store().updateAppointment(y.id, { startTime: start, endTime: new Date(+new Date(start) + len(y)).toISOString() }); put(v, x.startTime); put(x, v.startTime); return { did: `${fullName(p)} is ${spoken(new Date(x.startTime))} now, ${fullName(q)} ${spoken(new Date(v.startTime))}`, point: { id: v.id, text: v.title } }; } },
  { name: 'calendar.show', does: 'reads what stands on a day, in a week or in a month', needs: { 'when?': 'a day, "next week", "January", "the next two weeks"; today when he said none' }, screen: '/calendars', looks: true,
    async run(a, c) { const said = (str(a.when) || 'today').toLowerCase(), one = days(said), far = one && (ahead(one, said) ?? one);
      // more than a day: how many, and the first ones; a month opens the page of the month
      if (far && far.to - far.from > 1.2 * 864e5) { const from = new Date(Math.max(far.from, /\b(last|past|since|yesterday)\b/.test(said) || far.to < Date.now() ? far.from || +new Date(new Date().getFullYear(), 0, 1) : new Date().setHours(0, 0, 0, 0))), l = c.store().appointments.filter((x) => x.status !== 'cancelled' && !x.blocked && +new Date(x.startTime) >= +from && +new Date(x.startTime) < far.to).sort((x, y) => +new Date(x.startTime) - +new Date(y.startTime)), month = far.to - far.from > 27 * 864e5 && new Date(far.from).getDate() === 1, first = month ? new Date(far.from) : from, name = month ? new Date(far.from).toLocaleDateString('en-US', { month: 'long' }) : `${dayName(from)}${far.to < 8e15 ? ` until ${dayName(new Date(far.to - 36e5 - (new Date(far.to - 36e5).getDay() === 6 ? 864e5 : 0)))}` : ' and after'}`;
        await focus(c, 'day', `${key(first)}${month ? ' month' : ''}`, { text: String(first.getDate()) }); return { ids: l.flatMap((x) => [x.id, x.contactId]), did: `${name}: ${l.length ? `${l.length} appointment${l.length === 1 ? '' : 's'}. ${l.slice(0, 4).map((x) => { const p = c.store().contacts.find((y) => y.id === x.contactId); return `${spoken(new Date(x.startTime))} ${p ? fullName(p) : ''}, ${x.title}`; }).join('; ')}${l.length > 4 ? `; and ${l.length - 4} more` : ''}` : 'nothing'}` }; }
      const d = far && !/today|tomorrow|now/.test(said) ? new Date(far.from + 432e5) : day(c, str(a.when) || 'today'), l = on(c, d); await focus(c, 'day', key(d), { text: String(d.getDate()) }); return { ids: l.flatMap((x) => [x.id, x.contactId]), did: `${dayName(d)}: ${l.length ? l.map((x) => { const p = c.store().contacts.find((y) => y.id === x.contactId); return `${clock(new Date(x.startTime))} ${p ? fullName(p) : ''}, ${x.title}`; }).join('; ') : 'nothing'}` }; } },
  // free hours, a whole day that moves: src/modules/calendars/commands.ts

  // deals and the board: src/modules/opportunities/more.commands.ts

  // tasks and projects: src/modules/productivity/commands.ts

  // ── sums: the store counts, never the AI ───────────────
  { name: 'numbers.count', does: 'counts and adds up. Say a number only after this. of: deals, invoices, customers, appointments, messages', needs: { of: '', 'status?': 'open, won, lost, paid, unpaid', 'step?': 'a step of the board', 'who?': 'a customer', 'without?': 'a customer to leave out', 'days?': 'the last so many days', 'share?': 'a part: third, half, 20%', 'by?': 'source, person or step: who has the most' }, looks: true,
    run(a, c) { return { did: count(c, a) }; } },
];

const reach = (w: string) => (/whatsapp/i.test(w) ? 'by WhatsApp' : /e-?mail/i.test(w) ? 'by email' : /call|phone/i.test(w) ? 'only by phone' : /no (texts|messages)/i.test(w) ? 'no texts' : `by ${w.replace(/^(only|by) /i, '')}`);
const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const sameDay = (c: Ctx, d: Date) => on(c, d);
const on = (c: Ctx, d: Date) => c.store().appointments.filter((x) => x.status !== 'cancelled' && key(new Date(x.startTime)) === key(d)).sort((x, y) => +new Date(x.startTime) - +new Date(y.startTime));
/** A day, also when it's full or closed. */
export function day(c: Ctx, words: string): Date { if (/today|now/i.test(words)) return new Date(); if (/tomorrow/i.test(words)) return new Date(Date.now() + 864e5); const i = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'].findIndex((x) => new RegExp('\\b' + x, 'i').test(words)); if (i >= 0) { const d = new Date(); d.setDate(d.getDate() + ((i - d.getDay() + 7) % 7 || (/next/i.test(words) ? 7 : 0))); return d; } return soft(c, words); }
function soft(c: Ctx, words: string): Date { const off = (d: Date) => { if (d.getDay() === 6) d.setDate(d.getDate() + 1); return d; }; /* Saturday is closed: then it's Sunday */ try { return off(c.when(words).start); } catch { const d = readDay(words) ?? new Date(Date.now() + 864e5), m = readTime(words); d.setHours(0, m ?? 600, 0, 0); return off(d); } }
/** The new hour of a visit. "An hour later", "a week later" count from where it stands. One of many, and the hour is taken: the nearest open one. */
function place_(c: Ctx, words: string, v: Appointment, was: Date, anyway = false): { start: Date; end: Date; picked?: boolean } {
  const minutes = Math.round((+new Date(v.endTime) - +was) / 6e4), w = words.toLowerCase(), m = w.match(/^(?:by |to )?(half an|an?|\d+|[a-z]+)\s*(?:more )?(minute|hour|day|week)s?\s+(later|earlier|after|before|back|forward|further|up)\b/), to = (d: Date, min?: number) => `${d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} at ${clock(min === undefined ? d : new Date(new Date(d).setHours(0, min, 0, 0)))}`;
  let said = words; if (m) { const n = m[1] === 'half an' ? 0.5 : /^an?$/.test(m[1]) ? 1 : amount(m[1]) ?? 1, d = new Date(+was + n * ({ minute: 6e4, hour: 36e5, day: 864e5, week: 7 * 864e5 } as Record<string, number>)[m[2]] * (/earlier|before|back/.test(m[3]) ? -1 : 1)); said = to(d); }
  try { return c.when(said, { minutes, except: v.id, was, of: v.userId, anyway }); } catch (e) { if (!Meant.quick) throw e; const day = readDay(said) ?? was; for (let i = 0; i < 8; i++) { const d = new Date(+day + i * 864e5); try { const r = c.when(`${d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`, { minutes, except: v.id }); if (r) return { ...r, picked: true }; } catch { /* that day is full */ } } throw e; }
}
function count(c: Ctx, a: Args): string {
  const s = c.store(), of = str(a.of || a.what).toLowerCase(), st = str(a.status).toLowerCase(), days = amount(a.days), since = days ? Date.now() - days * 864e5 : 0, who = a.who ? c.find(str(a.who)).id : '', not = a.without ? c.find(str(a.without)).id : '';
  if (a.by) { const by = str(a.by).toLowerCase(), l = /cust|cont|people|sent/.test(of) || /source|from/.test(by) ? s.contacts.map((x) => [x.source, 1] as const) : s.opportunities.filter((o) => o.status === 'open' && o.pipelineId === board(c, a.board).id).map((o) => [/step|stage/.test(by) ? s.pipelines.flatMap((p) => p.stages).find((x) => x.id === o.stageId)?.name || '' : s.users.find((u) => u.id === o.ownerId)?.name || '', 1] as const), m = new Map<string, number>(); l.forEach(([k, n]) => m.set(k, (m.get(k) || 0) + n)); return [...m].sort((x, y) => y[1] - x[1]).slice(0, 5).map(([k, n]) => `${k}: ${n}`).join(', '); }
  const mine = (x: { contactId: string }) => (!who || x.contactId === who) && (!not || x.contactId !== not), part = (n: number) => { const w = str(a.share).toLowerCase(), k = /third/.test(w) ? 1 / 3 : /half/.test(w) ? 0.5 : /quarter/.test(w) ? 0.25 : Number((w.match(/([\d.]+)\s*%/) || [])[1]) / 100; return k > 0 ? `, ${str(a.share)} of that is ${dollars(n * k)}` : ''; };
  if (/invoice|bill|owe|money/.test(of)) { const l = s.invoices.filter((x) => mine(x) && +new Date(x.issuedAt) >= since && (!st ? true : /unpaid|open|owe|owing|due|not/.test(st) ? x.status !== 'paid' && x.status !== 'draft' : x.status === st)), n = l.reduce((t, x) => t + x.total, 0); return `${l.length} invoices${st ? ' ' + st : ''}, together ${dollars(n)}${part(n)}${l.length && l.length < 6 ? ': ' + l.map((x) => { const p = s.contacts.find((y) => y.id === x.contactId); return `${p ? fullName(p) : ''} ${dollars(x.total)}`; }).join(', ') : ''}`; }
  if (/customer|contact|people|client/.test(of)) { const l = filter(s.contacts, { words: a.words }).filter((x) => +new Date(x.createdAt) >= since); return `${l.length} customers${days ? ` new in ${days} days` : ''}`; }
  if (/appoint|visit|calendar|booking/.test(of)) { const l = s.appointments.filter((x) => mine(x) && x.status !== 'cancelled' && +new Date(x.startTime) >= (since || Date.now())); return `${l.length} appointments${since ? '' : ' coming up'}`; }
  if (/message|chat|text/.test(of)) return `${s.messages.filter((m) => +new Date(m.createdAt) >= since).length} messages, ${s.conversations.filter((x) => x.unread).length} waiting for an answer`;
  const b = board(c, a.board), step = a.step ? stage(b.stages, str(a.step)) : null, l = s.opportunities.filter((o) => o.pipelineId === b.id && mine(o) && +new Date(o.createdAt) >= since && (step ? o.stageId === step.id : true) && (st ? o.status === st : step ? true : o.status === 'open')), n = l.reduce((t, o) => t + o.monetaryValue, 0);
  return `${l.length} ${st || 'open'} deals${step ? ` at "${step.name}"` : ''}, together ${dollars(n)}${part(n)}`;
}
