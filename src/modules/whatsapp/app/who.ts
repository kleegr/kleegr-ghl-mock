/**
 * "Tell everybody at Weiss that the water is off tomorrow morning": the people on that job, not the whole world. Everybody in a
 * building, everybody on an order, all the tenants, all the subs. It always shows first who that is and what they get, and only a
 * yes sends it. Doesn't it know who's meant, it asks and sends nothing.
 */
import type { Contact, Conversation, ID, WaNote } from '@/types';
import type { useStore } from '@/store/useStore';
import { nowIndustry } from '@/store/industry';
import { readDay } from '@/assistant/time';
import { dayWord, read, rows, stepsOf } from '@/modules/special/acts';
import { fullName } from '@/utils';
import { personIn } from './plain';
import { houseIn } from './trade';

type S = ReturnType<typeof useStore.getState>;
type Reply = Omit<WaNote, 'id' | 'at' | 'me'>;
interface Who { ids: ID[]; about: string; /** "the job at *Weiss*", for the question. */ title: string; does?: (c: Contact) => string; /** Somebody of the team who stands there too, he hears it in the group. */ team?: string }
const low = (x: unknown) => String(x ?? '').toLowerCase(), esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const some = (n: number, l: string[], most = 6) => (l.length > most + 1 ? [...l.slice(0, most), `and ${n - most} more`] : l).map((x) => `\n• ${x}`).join('');
/** The group of the team, never one with a customer in it. */
export const teamGroup = (s: S): Conversation | undefined => { const l = s.conversations.filter((c) => c.group), team = new Set(s.users.map((u) => u.name)); return l.find((c) => c.id === 'conv_group') ?? l.find((c) => c.group!.members.every((m) => team.has(m))); };

const GENERAL = /^(street|road|lane|court|house|avenue|job|kitchen|bathroom|basement|building|order|shift|site|place)s?$/i;
/** Who stands behind these words. */
function whoIs(x: string, only: boolean, s: S): Who | undefined {
  const t = low(x), view = nowIndustry()?.special.view, on = (id: unknown) => s.contacts.find((c) => c.id === id && !c.dnd);
  if (view === 'phases') {
    const h = houseIn(t); if (!h) return undefined; const job = String(h.Job), at = job.split(',')[0], steps = stepsOf(job), l = new Map<ID, string>();
    for (const y of steps) if (y['Stands at'] !== 'Done' && y.Who !== h.Customer && on(y.Who) && !l.has(String(y.Who))) l.set(String(y.Who), low(y.Step)); if (!only && on(h.Customer)) l.set(String(h.Customer), 'the customer');
    return { ids: [...l.keys()], about: `the job at ${at}`, title: `on the job at *${at}*`, does: (c) => l.get(c.id) ?? '', team: h['Who runs it'] ? String(h['Who runs it']) : undefined };
  }
  if (view === 'shifts') {
    const d = read(), l = rows('orders').filter((o) => d.day(o.Day) >= 0).sort((a, b) => d.day(a.Day) - d.day(b.Day)), firm = l.find((o) => low(o.Client).split(' ').some((w) => w.length > 3 && new RegExp(`\\b${esc(w)}\\b`).test(t))), day = firm ? undefined : readDay(x), these = firm ? [firm] : day ? l.filter((o) => new Date(String(o.Day)).toDateString() === day.toDateString()) : [];
    if (!these.length) return undefined; const no = new Set(these.map((o) => String(o.Order))), ids = [...new Set(rows('seats').filter((y) => no.has(String(y.Order)) && y.Said === 'Yes' && on(y.Worker)).map((y) => String(y.Worker)))], when = dayWord(these[0].Day);
    return { ids, about: firm ? `${when} at ${firm.Client}` : `your work ${/^(today|tomorrow)$/.test(when) ? when : `on ${when}`}`, title: firm ? `on the order of *${firm.Client}*, ${when}` : `who work ${when}` };
  }
  // a building with its doors
  const l = s.lists.find((y) => y.fields.some((f) => f.name === 'Building') && y.fields.some((f) => f.type === 'customer' && /tenant/i.test(f.name)));
  if (l) { const b = l.fields.find((f) => f.name === 'Building')!.id, w = l.fields.find((f) => f.type === 'customer' && /tenant/i.test(f.name))!.id, door = l.fields.find((f) => f.name === 'Door')?.id, all = [...new Set(l.rows.map((r) => String(r.values[b])))], hit = all.find((n) => t.includes(low(n))) ?? all.find((n) => low(n).split(' ').filter((y) => y.length > 2 && !GENERAL.test(y) && !/^\d+$/.test(y)).some((y) => new RegExp(`\\b${esc(y)}\\b`).test(t)));
    if (hit) { const r = l.rows.filter((y) => y.values[b] === hit && on(y.values[w])); return { ids: r.map((y) => String(y.values[w])), about: hit, title: `in *${hit}*`, does: (c) => (door ? `door ${String(r.find((y) => y.values[w] === c.id)?.values[door])}` : '') }; } }
  // a business that is a customer: everybody we know there
  const firm = s.companies.find((c) => c.name && (t.includes(low(c.name)) || new RegExp(`\\b${esc(low(c.name).split(' ')[0])}\\b`).test(t))), there = firm ? s.contacts.filter((c) => c.companyId === firm.id && !c.dnd) : []; if (firm && there.length > 1) return { ids: there.map((c) => c.id), about: firm.name, title: `at *${firm.name}*` };
  return undefined;
}
/** "All my tenants", "the subs": one kind of people, by what stands on their page. */
function kindIs(word: string, s: S): Who | undefined {
  const w = low(word).replace(/ies$/, 'y').replace(/s$/, ''), l = s.contacts.filter((c) => !c.dnd && low(c.customFields.type) === w); return l.length > 1 && l.length < s.contacts.length * 0.8 ? { ids: l.map((c) => c.id), about: '', title: `, all your *${low(word)}*` } : undefined;
}

const TELL = '(?:tell|let|text|write|message|send)(?: to| a (?:message|text) to)? ';
/** Undefined: it isn't that kind of order. */
export function toMany(said: string, s: S): Reply | undefined {
  const w = said.replace(/[.!]+$/, '');
  const m = w.match(new RegExp(`^${TELL}(everybody|everyone|all(?: of)?(?: the| my| our)? (?:people|guys|workers|subs|men|families|tenants|crew)|(?:all )?the (?:people|guys|workers|subs|men|crew|families|tenants)|whoever)(?: who(?:'s| is| works?| lives?| comes?)?| (?:works|lives|is|comes|working|living))? ?(?:at|on|in|from|over at|for)? (?:the )?(.+)$`, 'i'));
  if (m && /\b(?:at|on|in|from|for|works?|lives?|who|working|living)\b/i.test(w.slice(0, w.length - m[2].length)) && !/^(office|team|work|shop|crew|status|group)\b/i.test(m[2])) {
    // the name ends where "that" begins, or where the words still are a name
    const cut = m[2].match(/^(.{2,40}?)(?: know)?(?:,| that|:| to) (.{3,})$/i), l = m[2].split(' '), only = !/^(everybody|everyone|whoever)/i.test(m[1]) || /\b(works?|working|comes?)\b/i.test(w.slice(0, w.length - m[2].length)); let name = '', rest = '', who: Who | undefined;
    if (cut) [name, rest, who] = [cut[1], `${new RegExp(`^${esc(cut[1])}(?: know)? to `, 'i').test(m[2]) ? 'please ' : ''}${cut[2]}`, whoIs(cut[1], only, s)];
    else for (let n = 1; n < Math.min(5, l.length) && !who; n++) { name = l.slice(0, n).join(' '); who = whoIs(name, only, s); if (!who) continue; let k = n; while (k < l.length && (GENERAL.test(l[k]) || /^\d+$/.test(l[k]) || (!/^(the|at|a|and|on|in)$/i.test(l[k]) && low(who.about).split(' ').includes(low(l[k]))))) k++; rest = l.slice(k).join(' ').replace(/^know /i, ''); if (!rest) who = undefined; }
    if (!who) name = name.split(' ').slice(0, 3).join(' '); if (!cut && !who) { name = l[0]; rest = l.slice(1).join(' '); }
    if (!who || !who.ids.length) { const that = /^please /.test(rest) ? rest.replace(/^please /, 'to ') : `that ${rest}`, p = personIn(name, s) ?? (() => { const f = s.companies.find((c) => low(c.name).startsWith(low(name))); return f && s.contacts.find((c) => c.companyId === f.id); })(); if (!who && p) return { body: `At *${name}* I only know *${fullName(p)}*, so I didn't send anything yet. Who should hear it?`, picks: [`Tell ${fullName(p)} ${that}`, `Tell the team ${that}`] };
      const known = nowIndustry()?.special.view === 'phases' ? rows('sites').slice(0, 3).map((h) => String(h.Job).split(',')[0]) : []; return { body: who ? `Nobody stands on *${name}* right now, so I didn't send anything.` : `I don't know who's at *${name}*, so I didn't send anything. Who should hear it?`, picks: [...known.slice(0, 2).map((k) => `Tell everybody at ${k} ${that}`), `Tell the team ${that}`] }; }
    return show(who, rest, s);
  }
  const k = w.match(new RegExp(`^${TELL}(?:all|all of|every one of)?(?: ?the| ?my| ?our)? ?([a-z]{3,14}s)(?: know)?(?: that|:|,| (to))? (.{3,})$`, 'i')), kind = k && kindIs(k[1], s); return kind ? show(kind, `${k![2] ? 'please ' : ''}${k![3]}`, s) : undefined;
}
function show(who: Who, words: string, s: S): Reply {
  const said = (/^please /.test(words) ? words.replace(/\btheir\b/g, 'your') : words).replace(/\bi\b/g, 'I').replace(/\s+/g, ' ').trim(), text = `Hi {first}, ${who.about ? `about ${who.about}: ` : ''}${/^I\b/.test(said) ? said : said[0].toLowerCase() + said.slice(1)}.`, n = who.ids.length, l = who.ids.map((id) => s.contacts.find((c) => c.id === id)!), team = who.team && s.users.some((u) => u.name.startsWith(`${who.team} `)) ? who.team : undefined;
  return { body: `That's *${n} ${n === 1 ? 'person' : 'people'}*${who.title.startsWith(',') ? '' : ' '}${who.title}:${some(n, l.map((c) => { const d = who.does?.(c); return `${fullName(c)}${d ? `, ${d}` : ''}`; }))}${team ? `\n• ${team} hears it in the team's group` : ''}\n\n_${text.replace('{first}', l[0].firstName || l[0].lastName)}_\n\nShould I send it?`, deed: { kind: 'message', title: `WhatsApp to ${n} people`, to: who.ids, words: text, name: team, channel: 'whatsapp', risk: 'message' }, state: 'waiting', shows: { kind: 'message', ids: who.ids } };
}
