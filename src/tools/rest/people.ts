/** About a customer, what had no tool: his notes, who else hears about him, fields of one's own, a text that goes out later, a call that goes off the list. */
import { whom } from '@/assistant/whom';
import { write } from '@/modules/automations/write';
import { focus } from '@/assistant/hands/screen';
import { worker } from '@/assistant/hands/office';
import { Big, cut, onDay, plainKind, rows, str, tiny, yes } from '@/assistant/rows';
import type { Args, Command, Ctx } from '@/assistant/types';
import { Problem } from '@/assistant/types';
import { counted, each, names, which } from '@/assistant/which';
import { useLater, type Later } from '@/components/talk/later';
import { allFields, type FieldRow } from '@/modules/settings/Fields';
import { commands as parts } from '@/parts/commands';
import { alike } from '@/parts/near';
import type { StoreState } from '@/store/useStore';
import type { Call, Channel, Contact, ID, Note } from '@/types';
import { fullName } from '@/utils';
import { kindOf } from '../of';
import { thing } from '../things';
import { choose } from '../which';

type S = StoreState;
const LIST = '/contacts?tab=contacts', of = (s: S, id: ID) => s.contacts.find((x) => x.id === id), name = (s: S, id: ID) => { const p = of(s, id); return p ? fullName(p) : 'somebody'; };

/* ── notes ── */
interface OnHim extends Note { who: ID }
const notes = (s: S) => plainKind<OnHim>('note', 'notes', s.contacts.flatMap((p) => (p.notes ?? []).map((n) => ({ ...n, who: p.id }))).sort((a, b) => +new Date(b.at) - +new Date(a.at)), (x) => x.body, { also: (x) => name(s, x.who), whose: (x) => name(s, x.who), came: (x) => +new Date(x.at), nouns: 'note|notes|comment|comments', hint: 'Say whose it is, or a word in it.' });
const setNotes = (c: Ctx, who: ID, f: (l: Note[]) => Note[]) => c.store().updateContact(who, { notes: f(of(c.store(), who)?.notes ?? []) });
/** `who` came before `which`: both say it. */
const same = (l: Command[], key: string): Command[] => l.map((x) => ({ ...x, run: (a: Args, c: Ctx) => x.run({ ...a, which: str(a.which) || (key in a ? str(a[key]) : '') }, c) }));

/* ── followers ── */
const FOLLOWED = new Set(['person', 'card', 'task', 'ticket']);
const theirs = (k: string, r: Record<string, unknown>): ID[] => (k === 'person' ? String((r as unknown as Contact).customFields.followers ?? '').split(',').filter(Boolean) : (r.followers as ID[] | undefined) ?? []);
const follow = (c: Ctx, k: string, id: ID, l: ID[]) => { const s = c.store(); if (k === 'person') s.updateContact(id, { customFields: { ...of(s, id)!.customFields, followers: l.join(',') } }); else if (k === 'card') s.bulkUpdateOpportunities([id], { followers: l }); else c.patch(k === 'task' ? { tasks: s.tasks.map((x) => (x.id === id ? { ...x, followers: l } : x)) } : { tickets: s.tickets.map((x) => (x.id === id ? { ...x, followers: l } : x)) }); };

/* ── fields of one's own ── */
const fields = (s: S) => plainKind<FieldRow>('field', 'fields', allFields(s).filter((f) => f.from === 'Yours'), (x) => x.name, { also: (x) => `${x.objectName} ${x.folder}`, nouns: 'field|fields' });
const kindName = (f: FieldRow) => `${f.objectName.toLowerCase()} field`;

/* ── later ── */
const later = (s: S) => plainKind<Later>('text for later', 'texts for later', [...useLater.getState().list].sort((a, b) => a.at - b.at), (x) => x.body, { also: (x) => name(s, x.contactId), whose: (x) => name(s, x.contactId), came: (x) => x.at, nouns: 'text|texts|message|messages|email|emails' });
const laterLine = (x: Later, s: S) => `${name(s, x.contactId)}, ${onDay(new Date(x.at).toISOString())}: "${tiny(x.body)}"`;
const way = (v: unknown): Channel => (/mail/i.test(str(v)) ? 'email' : /whats/i.test(str(v)) ? 'whatsapp' : 'sms') as Channel;

const calls = (s: S) => plainKind<Call>('call', 'calls', [...s.calls].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)), (x) => `${name(s, x.contactId)}, ${onDay(x.createdAt)}`, { also: (x) => `${x.direction} ${x.voicemailTranscript ? 'voicemail' : ''} ${x.summary ?? ''}`, whose: (x) => name(s, x.contactId), came: (x) => +new Date(x.createdAt), nouns: 'call|calls|voicemail|voicemails', rule: (w) => (/voice ?mails?/.test(w) ? s.calls.filter((x) => x.voicemailTranscript) : /missed/.test(w) ? s.calls.filter((x) => x.direction === 'missed') : undefined) });

export const commands: Command[] = [
  ...same(rows<OnHim>({ area: 'note', kind: notes, screen: LIST, like: '"Weiss\'s last note", "the one about the dog"', line: (x, s) => `${name(s, x.who)}, ${onDay(x.at)}: "${tiny(x.body, 70)}"`, put: (c, id, p) => { const x = notes(c.store()).pool.find((n) => n.id === id); if (x) setNotes(c, x.who, (l) => l.map((n) => (n.id === id ? { ...n, body: p.body ?? n.body } : n))); }, drop: (c, id) => { const x = notes(c.store()).pool.find((n) => n.id === id); if (x) setNotes(c, x.who, (l) => l.filter((n) => n.id !== id)); },
    set: { to: ['the new words', (v) => ({ body: v })], add: ['words to put behind it', (v, x) => ({ body: `${x.body.replace(/[.\s]+$/, '')}. ${Big(v)}` })] } }), 'who'),
  { name: 'follow.set', does: 'who of his people follows one, some or all customers, cards, tasks or tickets, and hears when something happens there', needs: { who: 'which ones, in his words', 'add?': 'who follows, with ; between', 'off?': 'who doesn\'t any more, or all', 'what?': 'customer (usual), card, task or ticket' }, screen: (a) => thing(kindOf(a.what) ?? 'person')!.page,
    async run(a, c) {
      const k = kindOf(a.what) ?? 'person', t = thing(k); if (!t || !FOLLOWED.has(k)) throw new Problem('One can follow a customer, a card, a task or a ticket.'); const l = choose(t, str(a.who) || 'all', c).rows, add = cut(a.add).flatMap((x) => x.split(/,|\band\b/)).filter((x) => x.trim()).map((x) => worker(c, x.trim())), all = /^(all|every\w*|yes)$/i.test(str(a.off)), off = all ? [] : cut(a.off).flatMap((x) => x.split(/,|\band\b/)).filter((x) => x.trim()).map((x) => worker(c, x.trim()));
      if (!add.length && !off.length && !all) throw new Problem('Who should follow?'); let n = 0; await each(l, (r) => { const now = t.rows(c).find((x) => x.id === r.id) ?? r, was = theirs(k, now), next = [...new Set([...(all ? [] : was.filter((x) => !off.some((u) => u.id === x))), ...add.map((u) => u.id)])]; if (next.join() !== was.join()) { n++; follow(c, k, r.id, next); } }); if (!n) throw Problem.already(`It stands like that already.`);
      const which_ = l.length === 1 ? t.title(l[0], c) : `${l.length} of them`; if (l.length === 1 && k === 'person') await focus(c, 'contact', l[0].id, { text: which_ }); return { did: `${which_}: ${[add.length && `${names(add.map((u) => u.name))} ${add.length === 1 ? 'follows' : 'follow'}`, all && !add.length && 'nobody follows any more', off.length && `${names(off.map((u) => u.name))} not any more`].filter(Boolean).join(', ')}`, point: { id: l[0].id } };
    } },
  { name: 'customfield.make', does: 'a new field of his own on every customer, deal, company, task or ticket: "gate code", "size", "birthday of his wife"', needs: { name: '', 'on?': 'customers (usual), deals, companies, tasks, tickets', 'type?': 'words, number, money, date, yes/no, or the choices with commas' }, screen: '/settings/fields',
    run: (a, c) => { const n = Big(str(a.name)), had = fields(c.store()).pool.find((f) => alike(f.name, n) === 1); if (had) throw new Problem(`${had.name} is there already, a ${kindName(had)}.`); const t = str(a.type), make = parts.find((x) => x.name === 'part.make')!; return make.run({ name: t && !/^(words?|text)$/i.test(t) ? `${n}: ${t}` : n, kind: 'field', where: `on the ${/deal|job|card|order|opportun/i.test(str(a.on)) ? 'order' : /compan/i.test(str(a.on)) ? 'company' : /task/i.test(str(a.on)) ? 'task' : /ticket/i.test(str(a.on)) ? 'ticket' : 'customer'}` }, c); } },
  { name: 'customfield.fill', does: 'writes something into a field, on one, some or all customers: birthday, gate code, any field that stands on them', needs: { who: 'which customers', field: '', value: 'what stands in it, empty takes it out' }, screen: LIST,
    async run(a, c) {
      const s = c.store(), l = whom(c, str(a.who)), w = str(a.field), v = str(a.value), own = allFields(s).filter((f) => f.object === 'customers').map((f) => ({ f, n: alike(f.name, w) })).sort((x, y) => y.n - x.n)[0], f = own && own.n > 0.7 ? own.f : undefined, key = /birth ?day|date of birth|born/i.test(w) ? 'dob' : undefined; if (!f && !key) throw new Problem(`There's no field ${w} on a customer yet. Should I make it?`, { name: 'customfield.make', args: { name: w } });
      const plain: Record<string, keyof Contact> = { 'Street address': 'street', City: 'town', 'Postal code': 'zip', Email: 'email', Phone: 'phone', 'Contact source': 'source' }, part = f && f.id.startsWith('customers.own.') ? f.id.slice(14) : key;
      await each(l, (p) => { const now = of(c.store(), p.id)!; if (f && plain[f.name] && f.from === 'Built in') c.store().updateContact(p.id, { [plain[f.name]]: v }); else if (part) c.store().updateContact(p.id, { customFields: { ...now.customFields, [part]: v } }); else c.store().setOwnValue(f!.id, p.id, v); });
      if (l.length === 1) await focus(c, 'contact', l[0].id, { text: fullName(l[0]) }); return { did: `${l.length === 1 ? fullName(l[0]) : `${l.length} customers`}: ${(key ? 'birthday' : f!.name.toLowerCase())} ${v || 'empty'}`, point: { id: l[0].id } };
    } },
  ...rows<FieldRow>({ area: 'customfield', kind: fields, screen: '/settings/fields', like: 'by its name', line: (x) => `${x.name}, a ${kindName(x)}`, put: (_c, id, p) => { const f = allFields(_c.store()).find((x) => x.id === id); f?.rename?.(p.name ?? f.name, p.options); }, drop: (c, id) => allFields(c.store()).find((x) => x.id === id)?.remove?.(), set: { name: ['', (v) => ({ name: Big(v) })], options: ['the choices, with commas', (v) => ({ options: v.split(/\s*[,;]\s*/).filter(Boolean) })] } }),
  { name: 'message.later', does: 'writes to one, some or many customers, and it goes out at the hour he says: "text Klein on Sunday at nine that we come"', needs: { who: 'which customers', words: 'the whole message, {first} = first name', when: 'day and hour', 'channel?': 'text, email or whatsapp' }, screen: '/conversations',
    async run(a, c) {
      const body = str(a.words); if (!body) throw new Problem('What should it say?');
      // "the fifth of every month": that's no message, that's a rule, with who stays out of it
      if (/\b(?:every|each|monthly|weekly|daily|yearly)\b/i.test(str(a.when))) {
        const w = str(a.when).toLowerCase(), day = w.match(/\b(\d{1,2})(?:st|nd|rd|th)\b|\b(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|fifteenth|twentieth|last)\b/)?.[0], when = /month/.test(w) ? `On the ${day ?? 'first'} of every month` : Big(str(a.when).replace(/^on /i, '')), out = str(a.who).match(/\b(?:except|but not|not|without|all but|everyone but|everybody but)\s+(?:for )?(.+)$/i)?.[1], one = !/^(?:every\w*|all|the|my|our|customers?|tenants?|clients?)\b/i.test(str(a.who)) ? whom(c, str(a.who)) : [];
        const how = /mail/i.test(str(a.channel)) ? 'email' : /what/i.test(str(a.channel)) ? 'whatsapp' : 'text', bill = /\b(?:rent|due|pay|bill|invoice|tuition|owe)\b/i.test(body), only = one.length === 1 ? `, only for ${fullName(one[0])}` : out ? `, except ${out}` : '';
        return write.run({ name: tiny(`${/month/.test(w) ? 'Every month' : Big(w.replace(/^on /, ''))}: ${body.replace(/^hi \{first\},?\s*/i, '')}`, 38), when: `${when}${only}`, start: 'clock', steps: bill ? [{ if: "It isn't paid yet", yes: [{ do: how, words: body }], no: [] }] : [{ do: how, words: body }], ...(yes(a.on) ? { on: 'yes' } : {}) }, c);
      }
      const l = whom(c, str(a.who)).filter((p) => !p.dnd); if (l.length > 3 && !yes(a.sure)) throw new Problem(`That goes to ${l.length} customers: ${l.slice(0, 3).map(fullName).join(', ')} and ${l.length - 3} more. Should it?`, { name: 'message.later', args: { ...a, sure: 'yes' } }); if (!l.length) throw new Problem('They asked not to get messages. I\'d leave it.'); const t = +c.when(str(a.when), { minutes: 1, anyway: true }).start; if (t <= Date.now()) throw new Problem('That\'s over already. When should it go out?'); await each(l, (p) => useLater.getState().add({ contactId: p.id, body: body.replace(/\{first\}/gi, p.firstName || fullName(p)), channel: way(a.channel), at: t })); return { did: `${l.length === 1 ? fullName(l[0]) : `${l.length} customers`} ${l.length === 1 ? 'gets' : 'get'} it ${onDay(new Date(t).toISOString())}: "${tiny(body, 70)}"`, point: { text: fullName(l[0]) } };
    } },
  { name: 'message.stop', does: 'a text that waits for later doesn\'t go out: one, some or all', needs: { 'who?': 'whose, or all' }, screen: '/conversations', run(a, c) { const l = which(later(c.store()), str(a.who) || str(a.which) || 'all'); l.forEach((x) => useLater.getState().drop(x.id)); return { did: `${counted(l.length, { one: 'text', many: 'texts' })} ${l.length === 1 ? 'doesn\'t' : 'don\'t'} go out: ${names(l.map((x) => name(c.store(), x.contactId)))}` }; } },
  { name: 'message.planned', does: 'which texts wait for later, and when they go out. Also moves one to another hour or changes its words', needs: { 'who?': 'whose', 'when?': 'the new hour', 'words?': 'the new words' }, screen: '/conversations',
    run(a, c) { const k = later(c.store()); if (!k.pool.length) return { did: 'no text waits for later' }; if (!str(a.when) && !str(a.words)) { const l = str(a.who) ? which(k, a.who) : k.pool; return { did: `${counted(l.length, k)}: ${l.slice(0, 5).map((x) => laterLine(x, c.store())).join('; ')}` }; } const l = which(k, str(a.who) || 'all'), t = str(a.when) ? +c.when(str(a.when), { minutes: 1 }).start : undefined; useLater.setState((s) => ({ list: s.list.map((x) => (l.some((y) => y.id === x.id) ? { ...x, ...(t ? { at: t } : {}), ...(str(a.words) ? { body: str(a.words) } : {}) } : x)) })); return { did: `changed: ${later(c.store()).pool.filter((x) => l.some((y) => y.id === x.id)).map((x) => laterLine(x, c.store())).join('; ')}` }; } },
  { name: 'phone.forget', does: 'takes calls or voicemails off the list: one, some or all', needs: { which: '"all the voicemails", "the last one from Klein"' }, screen: '/phone', run(a, c) { const l = which(calls(c.store()), a.which), ids = new Set(l.map((x) => x.id)); c.patch({ calls: c.store().calls.filter((x) => !ids.has(x.id)) }); return { did: `${counted(l.length, { one: 'call is', many: 'calls are' })} off the list: ${names(l.map((x) => calls(c.store()).name(x)), 2)}` }; } },
];
void yes;
