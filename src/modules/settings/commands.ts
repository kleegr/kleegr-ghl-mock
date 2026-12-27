/** The assistant's hands for people and what they may see. */
import { asked } from './asked.commands';
import { market } from './market.commands';
import { Problem, type Command, type Ctx } from '@/assistant/types';
import { lastSaid } from '@/assistant/ask/head';
import { alike, sameWords } from '@/parts/near';
import { AREAS, rightsOf, type Area } from '@/store/settings';
import type { User } from '@/types';
import { colorOf } from '@/modules/sites/builder';
import { readDay } from '@/assistant/time';
import { and } from '@/store/calendars';
import { clashes, couldTake, leaves, say } from './gone';

const str = (v: unknown) => String(v ?? '').trim();
const ME = /^(me|mine|myself|my own|the owner|back|i)$/i;
/** "Hershy's out, give his to Shimmy": he talks about his own people, and in his business there is one. That one comes onto the team. Nobody who stands there as a customer. */
export function his(c: Ctx, words: string, /** It's about the team for sure: a customer may have the same name. */ sure = false): User | undefined {
  const w = words.trim(), kin = /^(?:brother|sister|son|daughter|wife|husband|father|mother|partner|cousin|nephew|uncle|brother-in-law|son-in-law)$/i.test(w); if (!kin && (!/^[A-Z][a-z'\u2019-]{2,}(?: [A-Z][a-z'\u2019-]+)?$/.test(w) || /^(?:Every\w*|All|Any\w*|Some\w*|No\w*|The|They|Them|Team|Office|Sales\w*|Who\w*|Manager|Crew|Staff|Store|Whoever|Others?|Sun\w*day|Monday|Tuesday|Wednesday|Thursday|Friday)\b/.test(w))) return undefined;
  const s = c.store(), low = w.toLowerCase(); if (s.contacts.some((x) => `${x.firstName} ${x.lastName}`.toLowerCase() === low ? !sure : (!low.includes(' ') && (x.lastName.toLowerCase() === low)))) return undefined; return s.addStaff({ name: kin ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w, title: kin ? w[0].toUpperCase() + w.slice(1).toLowerCase() : 'Team' });
}
export function person(c: Ctx, words: string): User {
  const all = c.store().users.filter((u) => !u.isCurrentUser), w = words.replace(/^(my|the|our)\s+/i, ''), hit = sameWords(all, w, (u) => u.name, 0.6) ?? all.find((u) => u.name.toLowerCase().split(' ').includes(w.toLowerCase())) ?? all.find((u) => alike(w, u.title ?? '') > 0.5) ?? (/^(?:[a-z]+ )?(?:drivers?|workers?|technicians?|crew|guys?|team|people|helpers?)$/.test(w) ? all.find((u) => u.field && u.role !== 'admin') : /^(?:[a-z]+ )?(?:secretary|office|girl|desk)$/.test(w) ? all.find((u) => !u.field && u.role !== 'admin') : undefined);
  if (!hit) { const own = his(c, w); if (own) return own; }
  if (!hit) throw new Problem(`There's nobody called ${words}. On the team: ${all.map((u) => u.name.split(' ')[0]).join(', ')}.`); return hit;
}
/** One, some, everybody, everybody but her. He himself always sees everything. */
export function team(c: Ctx, words: string): User[] {
  const all = c.store().users.filter((u) => !u.isCurrentUser), me = c.store().users.find((u) => u.isCurrentUser), but = words.match(/\b(?:but|except|besides|other than|not)\b\s+(.+)$/i), own = (w: string) => ME.test(w.trim()) || (!!me && [me.name.toLowerCase(), me.name.split(' ')[0].toLowerCase()].includes(w.trim().toLowerCase()));
  if (/^\W*(?:(?:all|every\w*|the (?:whole )?(?:team|office)|my people)\b|(?:nobody|no ?one)(?=\W*$| +(?:but|except|besides|other|should|sees?|may|can|else|here|of)\b))/i.test(words)) { const out = but ? but[1].split(/;|,|\band\b/).filter((x) => x.trim() && !own(x)).map((x) => person(c, x.trim()).id) : []; const l = all.filter((u) => !out.includes(u.id)); if (l.length) return l; throw new Problem('Then nobody is left.'); }
  const l = words.split(/;|,|\band\b/).map((x) => x.trim()).filter(Boolean), his = l.filter((x) => !own(x)); if (l.length && !his.length) throw new Problem('The business is yours: you see everything, always.'); return [...new Map(his.map((x) => person(c, x)).map((u) => [u.id, u])).values()];
}
/** "money" is more than one area: invoices, reports, what a deal is worth. */
const MONEY = ['invoices', 'reporting', 'opportunities.4', 'dashboard.3', 'field.3'];
const ALSO: [RegExp, string][] = [[/customer|client|contact|patient/i, 'contacts'], [/calendar|appointment/i, 'calendars'], [/message|inbox|text|chat/i, 'conversations'], [/report|number/i, 'reporting'], [/invoice|payment|bill/i, 'invoices'], [/marketing|campaign|review/i, 'marketing'], [/website|form|site/i, 'sites'], [/board|deal|job|order|opportunit/i, 'opportunities'], [/setting/i, 'settings'], [/task|project/i, 'tasks'], [/automation|workflow/i, 'automation'], [/ticket/i, 'tickets'], [/phone|call|recording/i, 'phone'], [/schedule|visit|field/i, 'field'], [/dashboard/i, 'dashboard']];
export function areas(words: string): { ids: string[]; names: string[] } {
  const ids: string[] = [], names: string[] = [];
  for (const w of words.split(/\s*(?:;|,|\band\b)\s*/i).filter(Boolean)) {
    if (/money|price|profit|what .*(make|worth)/i.test(w)) { ids.push(...MONEY); names.push('the money'); continue; }
    if (/\b(file|folder|paper|document|contract|record|page) (of|from|for|about)\b|\b(the|this|that|one|his|her) (?:[A-Z][\w'-]+ )*(file|folder|paper|document|contract|record)$|^[A-Z][\w'-]+ (file|folder|record|case|matter|account)$|^(files?|papers?|documents?)$/i.test(w.trim()) && !AREAS.some((x) => x.label.toLowerCase() === w.trim().toLowerCase())) throw new Problem(`One file or one customer can't be hidden by itself, only a whole part, so nothing was changed. What works: with own: yes somebody only sees the customers that are given to him. Tell him that, and hide no other part in its place.`);
    const a: Area | undefined = AREAS.find((x) => x.label.toLowerCase().split(/ and | & |, /).some((y) => y === w.trim().toLowerCase())) ?? AREAS.find((x) => alike(w, x.label) > 0.8) ?? AREAS.find((x) => x.id === ALSO.find(([re]) => re.test(w))?.[1]); if (!a) throw new Problem(`I don't know a part called ${w}. There's ${AREAS.slice(4, 12).map((x) => x.label).join(', ')}.`);
    ids.push(a.id); names.push(a.label);
  }
  return { ids, names };
}

export const commands: Command[] = [
  ...asked, ...market,
  { name: 'business.look', does: 'his own color and his name on everything his customers get: the bill, the paper to sign, the web page, the logo with his letters. "Our color is dark red", "it\'s Weiss Kitchens with a K"', needs: { 'color?': 'his color, in a word', 'name?': 'the business\'s name, spelled right', 'letters?': 'the one to three letters on his logo' },
    run(a, c) {
      const s = c.store(), color = str(a.color) ? colorOf(str(a.color)) : undefined, name = str(a.name).slice(0, 60), letters = str(a.letters).replace(/[^\p{L}\p{N}&]/gu, '').slice(0, 3).toUpperCase(); if (str(a.color) && !color) throw new Problem(`Which color is ${str(a.color)}?`); if (!color && !name && !letters) throw new Problem('What\'s your color?');
      const papers = s.account.billing?.papers; s.setAccount({ ...(name ? { name } : {}), ...(letters ? { logoText: letters } : {}), ...(color ? { color, ...(papers ? { billing: { ...s.account.billing, papers: Object.fromEntries(Object.entries(papers).map(([k, x]) => [k, x && { ...x, line: undefined, pay: undefined }])) } } : {}) } : {}) });
      return { did: [name && `the name is ${name} everywhere`, letters && `${letters} stands on the logo`, color && `${str(a.color).toLowerCase()} is on the logo, the bills, the papers and the pages`].filter(Boolean).join('. ') };
    } },
  { name: 'staff.may', does: 'he asks whether his people see everything ("can I hide the money from my driver?", "she should only see her own customers"): says what one, some or all of them may open and what not. It holds at once', needs: { who: 'the name, or what the person does: driver, secretary; or everybody, "everybody but Ruchel"', 'hide?': 'which parts of Kleegr this person shouldn\'t see: money, customers, reports, settings... with ; between. A single file or customer is no part: that can\'t be hidden, say so', 'show?': 'what this person may see again', 'own?': 'yes = only what\'s given to this person', 'looks?': 'yes = may look at everything and change nothing: "my accountant should look but not touch"' }, screen: '/settings/staff',
    async run(a, c) {
      const l = team(c, str(a.who)); if (l.length > 1) { const said: string[] = []; for (const u of l) said.push((await one(u, c)).did.replace(u.name, '').trim()); return { did: `${and(l.map((u) => u.name.split(' ')[0]))}: ${said[0].replace(/^doesn't see/, 'don\'t see').replace(/^sees/, 'see')}` }; } return one(l[0], c);
      async function one(u: User, c: Ctx) {
      const s = c.store(), r = rightsOf(s, u), hide = str(a.hide) ? areas(str(a.hide)) : undefined, show = str(a.show) ? areas(str(a.show)) : undefined, own = str(a.own) ? /yes|true|only|own/i.test(str(a.own)) : undefined;
      // "look but not touch": he sees every part, the money too, and changes nothing
      const said = lastSaid().toLowerCase(); if (/^(?:y|true|only)/i.test(str(a.looks)) || /\b(?:look|see|view|read)(?: at (?:it|everything|the \w+))?\b.{0,14}\b(?:but|and)?\s*(?:not|never|can'?t|without|nothing|don'?t)\b.{0,14}\b(?:touch|chang|edit|mov|delet)|\bread[- ]only\b/.test(said)) { const out = hide && /money|hide|salar|profit/.test(said) ? hide.ids : [], off = AREAS.flatMap((x) => x.rights.filter(([, l]) => !/^(?:See|Open the settings|Listen|Read)/.test(l)).map(([id]) => id)); s.setRights(u.id, { off: [...new Set([...off, ...out, 'settings'])], only: false }); if (u.role === 'admin') s.updateStaff(u.id, { role: 'user' }); await c.go(`/settings/staff/${u.id}?tab=rights`); return { did: `${u.name} may look at everything${out.length ? ` but ${hide!.names.join(', ')}` : ', the money too'}, and can't change, send or delete anything. The settings stay closed`, point: { id: u.id } }; }
      if (!hide && !show && own === undefined) throw new Problem(`What shouldn't ${u.name.split(' ')[0]} see?`); if (u.role === 'admin' && hide) s.updateStaff(u.id, { role: 'user' });
      s.setRights(u.id, { off: [...new Set([...r.off.filter((x) => !show?.ids.some((i) => x === i || x.startsWith(`${i}.`))), ...(hide?.ids ?? [])])], ...(own !== undefined ? { only: own } : {}) }); await c.go(`/settings/staff/${u.id}?tab=rights`);
      return { did: [hide && `${u.name} doesn't see ${hide.names.join(', ')} any more`, show && `${u.name} sees ${show.names.join(', ')} again`, own !== undefined && (own ? `${u.name} sees only what's given to that person` : `${u.name} sees everybody's customers again`)].filter(Boolean).join('. '), point: { id: u.id } };
      }
    } },
  { name: 'staff.new', does: 'somebody new starts with him ("somebody new starts on Sunday"): that person is in, with what a new one may open from the start: no money and no settings, until he switches it on', needs: { name: 'the name', 'does?': 'what the person does: driver, secretary, carpenter', 'starts?': 'the first day', 'phone?': '' },
    async run(a, c) {
      const s = c.store(), name = str(a.name).replace(/(^|\s)\p{L}/gu, (x) => x.toUpperCase()).slice(0, 40), does = str(a.does); if (!name || /^(some(body|one)|a? ?new|him|her|guy|girl)/i.test(name)) throw new Problem('What\'s the name?');
      const was = s.users.find((u) => u.name.toLowerCase() === name.toLowerCase()); if (was) throw new Problem(`${was.name} is on the team already, ${(was.title ?? 'with you').toLowerCase()}. Is it another one?`);
      const like = does ? s.users.find((u) => !u.isCurrentUser && alike(does, u.title ?? '') > 0.6) : undefined, field = like ? !!like.field : /driver|worker|tech|crew|helper|carpenter|plumb|electric|paint|install|mechanic|clean|labor|handy|roof|floor/i.test(does) && s.users.some((u) => u.field);
      const u = s.addStaff({ name, title: does ? does.charAt(0).toUpperCase() + does.slice(1) : 'New on the team', status: 'invited', sees: 'no-money', ...(field ? { field: true } : {}), ...(str(a.phone) ? { phone: str(a.phone) } : {}) }), day = str(a.starts) ? readDay(str(a.starts)) : undefined;
      if (day) s.addTask({ title: `First day: ${name}`, dueDate: new Date(new Date(day).setHours(9, 0, 0, 0)).toISOString() }); await c.go(`/settings/staff/${u.id}?tab=rights`);
      return { did: `${name} is in${does ? `, ${does.toLowerCase()}` : ''}${day ? `, and the first day, ${day.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}, stands with your tasks` : ''}. No money and no settings from the start, he can switch it on`, point: { id: u.id } };
    } },
  { name: 'staff.leaves', does: 'one of his people isn\'t with him any more ("Luis isn\'t with us any more"): all the customers, open jobs, days and tasks of that one go to another in one go, and nobody is forgotten', needs: { who: 'who goes', 'to?': 'who takes it over. Leave it out when he didn\'t say, then he presses it' },
    async run(a, c) {
      const u = person(c, str(a.who)), s = c.store(), them = couldTake(s, u); if (!them.length) throw new Problem(`There's nobody else on the team to take it.`);
      const said = str(a.to), to = said ? (ME.test(said) ? s.users.find((x) => x.isCurrentUser)! : person(c, said)) : undefined; if (!to || to.id === u.id) throw new Problem(`Who takes over from ${u.name.split(' ')[0]}, ${them.slice(0, 2).map((x) => x.name.split(' ')[0]).join(' or ')}?`);
      const g = leaves(u, to), n = clashes(c.store(), to.id); await c.go('/settings/staff');
      return { did: `${u.name} is out, and ${to.isCurrentUser ? 'he himself' : to.name} has everything: ${and(g.had.map(say)) || 'there was nothing open'}${n ? `. ${n} of the days lie at the same hour now` : ''}`, point: { id: to.id } };
    } },
  { name: 'staff.see', does: 'shows him the system the way one of his people sees it, with the short menu. who = me brings his own view back', needs: { who: 'the name, or what the person does. "me" = back to his own' },
    async run(a, c) { const s = c.store(); if (ME.test(str(a.who))) { s.setViewAs(''); return { did: 'back to his own view, everything is there again' }; } const u = person(c, str(a.who)); s.setViewAs(u.id); await c.go('/'); return { did: `this is what ${u.name} sees when signed in` }; } },
];
