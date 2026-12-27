/** The AI posts a WhatsApp Status, says who looked, and writes to them. */
import { inFront, pause } from '@/channels/does';
import { about, filmOf } from '@/channels/art';
import { useStatusRoom } from './room';
import { Problem, type Args, type Command, type Ctx } from '@/assistant/types';
import { fullName } from '@/assistant/people';
import { findTime, readDay, readTime, spoken } from '@/assistant/time';
import { focus } from '@/assistant/hands/screen';
import { canSee, queueTimes, statusName, statusState } from '@/store/phone';
import { weekday } from '@/data/hours';
import type { WaStatus } from '@/types';
import { bestTime, hourName } from './insight';
import { DAYS } from './bits';
import { commands as app } from './app/commands';

const str = (v: unknown) => String(v ?? '').trim(), WORDS: Record<string, string> = { green: '#0f9d78', teal: '#128c7e', blue: '#2563eb', purple: '#6d28d9', pink: '#be185d', red: '#dc2626', orange: '#ea580c', yellow: '#d97706', gray: '#475569', grey: '#475569', black: '#111827' };
const people = (c: Ctx, s: WaStatus) => canSee(s, c.store().contacts, c.store().phoneRules.neverShow).length;
/** The one he means: words out of it, or the last one that went out. */
function which(c: Ctx, a: Args): WaStatus {
  const w = str(a.which).toLowerCase(), l = c.store().statuses.filter((s) => statusState(s) === 'posted').sort((x, y) => +new Date(y.at) - +new Date(x.at)), k = w.split(/\s+/).filter((x) => x.length > 3 && !/last|status|newest|today|yesterday/.test(x)); const one = k.length ? l.find((s) => k.every((x) => `${s.name ?? ''} ${s.words}`.toLowerCase().includes(x))) : l[0]; if (!one) throw new Problem(l.length ? `There's no Status like that. The last one was "${statusName(l[0])}".` : 'No Status went out yet. Should I write one?'); return one;
}
function time(words: string): number | undefined {
  if (!words || /^now$|right now|right away/i.test(words)) return undefined; const day = readDay(words), t = readTime(words); if (day && t === undefined) { const f = findTime(words, [], 30); if (f.start) return +f.start; } if (t !== undefined) { const d = day ? new Date(day) : new Date(); d.setHours(0, t, 0, 0); if (+d <= Date.now()) { if (day) throw new Problem('That time is over already. When then?'); d.setDate(d.getDate() + 1); } const real = weekday(+d); if (real !== +d) throw new Problem(`Nothing goes out then. ${spoken(new Date(+d + 2 * 86_400_000))} instead?`); return +d; } throw new Problem('When should it go out? A day and an hour.');
}

export const commands: Command[] = [
  ...app,
  { name: 'status.post', does: 'posts a WhatsApp Status to everybody who saved his number, now, later or every week by itself. He sees who looks, and somebody answers. Good for a special, a new product, two open places', needs: { words: 'what stands on it, short, the way he\'d say it', 'when?': 'now, or a day and an hour in his words, or "queue" for the next posting time', 'repeat?': 'day, week or month', 'to?': 'a tag; none means everybody', 'tag?': 'everybody who opens it gets this tag', 'color?': '', 'picture?': 'what a photo on it shows, or "a video of ..."; only things, never people' }, screen: '/whatsapp-status',
    async run(a, c) {
      const words = str(a.words); if (!words) throw new Problem('What should stand on it?'); const s = c.store(), rep = str(a.repeat).toLowerCase(), every = /day|dai/.test(rep) ? 'day' as const : /month/.test(rep) ? 'month' as const : rep ? 'week' as const : undefined, tag = str(a.to).toLowerCase(), has = tag && !/every(body|one)|all/.test(tag) ? [...new Set(s.contacts.flatMap((x) => x.tags))].find((t) => t.toLowerCase() === tag || t.toLowerCase().includes(tag)) : undefined; if (tag && !/every(body|one)|all/.test(tag) && !has) throw new Problem(`There's no tag "${str(a.to)}". Should everybody see it?`, { name: 'status.post', args: { ...a, to: '' } });
      const at = /queue/i.test(str(a.when)) ? queueTimes(s.phoneRules, s.statuses)[0] : time(str(a.when)), pic = str(a.picture), film = /\b(?:video|film|clip)\b/i.test(pic), row = { words, at: new Date(at ?? Date.now()).toISOString(), to: has ? `Tag: ${has}` : 'Everybody', tag: str(a.tag) || undefined, color: WORDS[str(a.color).toLowerCase()] ?? s.statuses.find((y) => !y.kind)?.color, repeat: every ? { every, day: new Date(at ?? Date.now()).getDay() } : undefined, ...(pic ? { kind: film ? 'video' as const : 'photo' as const, file: film ? filmOf(pic) : about(pic) || words } : {}) }, had = new Set(s.statuses.map((y) => y.id));
      useStatusRoom.setState({ from: { ...row, words: undefined, at: at ? row.at : undefined } }); await pause(140);
      const x = (await inFront(c, { box: 'status.words', words, send: 'status.send', made: () => c.store().statuses.find((y) => !had.has(y.id) && y.words === words) })) ?? c.store().addStatus(row); useStatusRoom.setState({ from: null });
      await focus(c, 'status', x.id, { text: words.slice(0, 40) }); return { did: `${at ? `the Status goes out ${spoken(new Date(at))}` : 'the Status is out'}${every ? `, then every ${every} by itself` : ''}: "${words}". ${people(c, x)} people can see it${x.tag ? `, whoever looks gets the tag "${x.tag}"` : ''}`, point: { id: x.id, text: words.slice(0, 40) } };
    } },
  { name: 'status.seen', does: 'who looked at a Status, how many, and who answered. Can tag them or write to them right away', needs: { 'which?': 'words out of it; none means the last one', 'tag?': 'gives everybody who looked this tag', 'write?': 'a WhatsApp to everybody who looked, {first} is the first name', 'sure?': 'yes, only after he heard how many and said yes' }, screen: '/whatsapp-status',
    async run(a, c) {
      const x = which(c, a), s = c.store(), n = x.viewers.length, all = Math.max(people(c, x), n), who = x.viewers.map((v) => s.contacts.find((y) => y.id === v.contactId)).filter(Boolean).map((y) => fullName(y!)); await focus(c, 'status', x.id, { text: statusName(x) }); const said = `${n} of ${all} looked at "${statusName(x)}"${x.replies.length ? `, ${x.replies.length} answered` : ''}`;
      if (str(a.write)) { if (!n) throw new Problem('Nobody looked yet. Give it a minute.'); if (!/^(y|true|sure|ok)/i.test(str(a.sure))) throw new Problem(`That goes to the ${n} who looked: ${who.slice(0, 4).join(', ')}${n > 4 ? ' and more' : ''}. Send it?`, { name: 'status.seen', args: { ...a, sure: 'yes' } }); s.writeViewers(x.viewers.map((v) => v.contactId), str(a.write)); }
      if (str(a.tag)) s.tagViewers(x.id, str(a.tag)); return { did: `${said}${str(a.tag) ? `, they have the tag "${str(a.tag)}" now` : ''}${str(a.write) ? `, and all ${n} got: "${str(a.write)}"` : ''}. ${who.slice(-4).join(', ')}` };
    } },
  { name: 'status.best-time', does: 'when his customers look at his Statuses the most, out of the views, and how the last ones did', screen: '/whatsapp-status', looks: true,
    run(_a, c) { const l = c.store().statuses, b = bestTime(l), out = l.filter((s) => statusState(s) === 'posted' && s.viewers.length); if (!b) throw new Problem('There are no views yet.'); const top = [...out].sort((x, y) => y.viewers.length - x.viewers.length)[0]; return { did: `most look on ${DAYS[b.day]} around ${hourName(b.hour)}. The best one was "${statusName(top)}", ${top.viewers.length} looked` }; } },
  { name: 'status.take-down', does: 'takes a Status down, or stops one that repeats', needs: { which: 'words out of it' }, screen: '/whatsapp-status',
    run(a, c) { const w = str(a.which).toLowerCase(), s = c.store(), x = s.statuses.find((y) => w && `${y.name ?? ''} ${y.words}`.toLowerCase().includes(w)) ?? which(c, a); if (/repeat|stop/i.test(str(a.how)) && x.repeat) { s.updateStatus(x.id, { repeat: undefined }); return { did: `"${statusName(x)}" won't repeat anymore` }; } s.removeStatus(x.id); return { did: `"${statusName(x)}" is down` }; } },
];
