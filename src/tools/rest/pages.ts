/** Rooms and equipment, emails to start from, what people write under a post, and a quiz in a course. */
import { focus } from '@/assistant/hands/screen';
import { num } from '@/assistant/num';
import { Big, cut, onDay, plainKind, rows, str, tiny, yes } from '@/assistant/rows';
import type { Args, Command, Ctx } from '@/assistant/types';
import { Problem } from '@/assistant/types';
import { counted, each, names, some, which, type Kind } from '@/assistant/which';
import type { Course, PostTalk, Quiz, SocialPost } from '@/data/office';
import { long } from '@/modules/calendars/more';
import { roomsOf, setRooms, takenBy, useRooms, type Room } from '@/modules/calendars/rooms';
import { useRules } from '@/modules/calendars/more';
import { setMailKinds, useMailKinds, type MailKind } from '@/modules/marketing/more/mailKinds';
import { talkOf } from '@/modules/marketing/more/postTalk';
import { usePost } from '@/modules/marketing/Social';
import { inFront } from '@/channels/does';
import { mail } from '@/modules/office/write';
import { newId } from '@/store/base';
import type { StoreState } from '@/store/useStore';
import type { Appointment } from '@/types';
import { thing } from '../things';
import { choose } from '../which';

type S = StoreState;
const MANAGE = '/calendars?tab=settings', MAIL = '/marketing/email?tab=emails', SOCIAL = '/marketing/email?tab=social';

/* ── rooms and equipment ── */
const rooms = () => plainKind<Room>('room', 'rooms and equipment', useRooms.getState().list, (x) => x.name, { nouns: 'room|rooms|equipment|things?', rule: (w) => (/\brooms?\b/.test(w) && /\b(all|every|the rooms)\b/.test(w) ? useRooms.getState().list.filter((x) => x.kind === 'room') : /equipment|things/.test(w) ? useRooms.getState().list.filter((x) => x.kind === 'thing') : undefined) });
const roomLine = (x: Room, s: S) => { const a = s.appointments.filter((y) => y.roomIds?.includes(x.id) && y.status !== 'cancelled' && +new Date(y.endTime) > Date.now()).sort((p, q) => p.startTime.localeCompare(q.startTime))[0]; return `${x.name}${x.seats ? `, for ${x.seats}` : ''}${x.off ? ', not in use' : a ? `, next ${a.title} ${onDay(a.startTime)}` : ', free'}`; };

/* ── emails to start from ── */
const mails = () => plainKind<MailKind>('email to start from', 'emails to start from', useMailKinds.getState().list, (x) => x.name, { also: (x) => `${x.subject ?? ''} ${x.body ?? x.about ?? ''}`, nouns: 'template|templates|email|emails' });

/* ── under a post ── */
interface Said extends PostTalk { post: SocialPost }
const said = (s: S): Kind<Said> => { const l: Said[] = s.posts.flatMap((post) => talkOf(post, s).map((t) => ({ ...t, post }))).sort((a, b) => +new Date(b.at) - +new Date(a.at)); return plainKind<Said>('comment', 'comments', l, (x) => x.who, { also: (x) => x.words, whose: (x) => x.who, came: (x) => +new Date(x.at), nouns: 'comment|comments|answer|answers', rule: (w) => (/not answered|unanswered|open|new ones|nobody answered/.test(w) ? l.filter((x) => !x.answer && !x.hidden) : /answered/.test(w) ? l.filter((x) => x.answer) : /hidden/.test(w) ? l.filter((x) => x.hidden) : /ask|question/.test(w) ? l.filter((x) => x.words.includes('?')) : undefined) }); };
const putSaid = (c: Ctx, x: Said, p: Partial<PostTalk>) => { const now = c.store().posts.find((y) => y.id === x.post.id)!; c.store().changeIn('posts', now.id, { talk: talkOf(now, c.store()).map((t) => (t.id === x.id ? { ...t, ...p } : t)) }); };
const reply = (x: Said, s: S) => { const n = x.who.split(' ')[0]; return /\?/.test(x.words) ? (/open/i.test(x.words) ? `Yes ${n}, we are. Call ${s.account.phone} and we find you a time.` : /much|cost|price/i.test(x.words) ? `Hi ${n}, that depends on what you need. Call ${s.account.phone} and you hear the price before anything starts.` : `Hi ${n}, yes. Call ${s.account.phone} and we go over it with you.`) : `Thank you, ${n}!`; };

/* ── a quiz ── */
const courses = (s: S) => plainKind<Course>('course', 'courses', s.courses, (x) => x.name, { nouns: 'course|courses' });
/** "What do you clean it with? vinegar*, soap, nothing": the one with the star is right, else the first. */
const question = (w: string): Quiz => { const i = w.indexOf('?'), q = i > 0 ? w.slice(0, i + 1).trim() : `${w.split(/[:,]/)[0].trim()}?`, l = (i > 0 ? w.slice(i + 1) : w.slice(w.split(/[:,]/)[0].length + 1)).split(/\s*[,/]\s*/).map((x) => x.trim()).filter(Boolean), options = l.length > 1 ? l : ['Yes', 'No'], right = options.findIndex((x) => /\*$/.test(x) || /^\*/.test(x)); return { q: Big(q), options: options.map((x) => Big(x.replace(/\*/g, '').trim())), right: Math.max(0, right) }; };

export const commands: Command[] = [
  { name: 'room.make', does: 'puts in a room, or equipment an appointment needs: taken by one appointment at a time', needs: { name: '', 'kind?': 'room (usual) or equipment', 'seats?': '' }, screen: MANAGE,
    run(a, c) { void c; const name = Big(str(a.name)), had = useRooms.getState().list.find((r) => r.name.toLowerCase() === name.toLowerCase()); if (had) throw Problem.already(`${had.name} is there already.`); const kind = /equip|thing|machine|tool|device/i.test(str(a.kind)) ? 'thing' as const : 'room' as const, r: Room = { id: newId('room'), name, kind, ...(num(a.seats) ? { seats: num(a.seats) } : {}) }; setRooms((l) => [...l, r]); useRules.setState(kind === 'room' ? { rooms: true } : { things: true }); return { did: `${name} is there${r.seats ? `, for ${r.seats}` : ''}. Only one appointment at a time gets it`, point: { id: r.id, text: name } }; } },
  { name: 'room.take', does: 'puts one, some or all appointments into a room or gives them equipment, or takes it away', needs: { who: 'which appointments', room: 'which one, or none' }, screen: '/calendars',
    async run(a, c) {
      const l = choose(thing('meeting')!, str(a.who), c).rows as unknown as Appointment[], none = /^(no|none|nothing|out)\b/i.test(str(a.room)), r = none ? undefined : which(rooms(), a.room)[0]; if (r?.off) throw new Problem(`${r.name} isn't in use now.`); const put: Appointment[] = [], not: string[] = [];
      await each(l, (x) => { const now = c.store().appointments.find((y) => y.id === x.id) ?? x, t = r && takenBy(c.store(), r.id, now.startTime, now.endTime, now.id); if (t) { not.push(`${t.title} has it ${onDay(t.startTime)}`); return; } if (r ? now.roomIds?.includes(r.id) : !now.roomIds?.length) return; put.push(now); c.patch({ appointments: c.store().appointments.map((y) => (y.id === now.id ? { ...y, roomIds: r ? [...(y.roomIds ?? []), r.id] : undefined } : y)) }); });
      if (!put.length) { const free = r && l[0] && useRooms.getState().list.find((x) => x.kind === r.kind && !x.off && !takenBy(c.store(), x.id, l[0].startTime, l[0].endTime, l[0].id)); throw not.length ? new Problem(`${r!.name} is taken: ${not[0]}.${free ? ` ${free.name} is free.` : ''}`) : Problem.already('It stands like that already.'); }
      if (put.length === 1) await focus(c, 'appointment', put[0].id, { text: put[0].title }); return { did: `${names(put.map((x) => x.title))}${r ? `: ${r.name}` : ', no room any more'}${not.length ? `. ${not.length} not, it's taken then: ${not[0]}` : ''}`, point: { id: put[0].id, text: put[0].title } };
    } },
  { name: 'room.free', does: 'which rooms or equipment are free at an hour', needs: { when: 'day and hour', 'long?': 'how long, an hour if he said nothing' }, screen: MANAGE, looks: true,
    run(a, c) { const t = c.when(str(a.when), { minutes: (num(a.long) ?? 1) * (/min/i.test(str(a.long)) ? 1 : 60) }), l = useRooms.getState().list.filter((r) => !r.off), free = l.filter((r) => !takenBy(c.store(), r.id, t.start.toISOString(), t.end.toISOString())); return { did: `${onDay(t.start.toISOString())}, ${long(Math.round((+t.end - +t.start) / 6e4))}: ${free.length ? `${names(free.map((r) => r.name), 5)} ${free.length === 1 ? 'is' : 'are'} free` : 'nothing is free'}${free.length < l.length ? `. Taken: ${names(l.filter((r) => !free.includes(r)).map((r) => r.name), 5)}` : ''}` }; } },
  ...rows<Room>({ area: 'room', kind: rooms, screen: MANAGE, like: '"all the rooms", "the equipment"', line: roomLine, put: (_c, id, p) => setRooms((l) => l.map((x) => (x.id === id ? { ...x, ...p } : x))), drop: (c, id) => { setRooms((l) => l.filter((x) => x.id !== id)); if (c.store().appointments.some((x) => x.roomIds?.includes(id))) c.patch({ appointments: c.store().appointments.map((x) => (x.roomIds?.includes(id) ? { ...x, roomIds: x.roomIds.filter((y) => y !== id) } : x)) }); },
    set: { name: ['', (v) => ({ name: Big(v) })], seats: ['', (v) => ({ seats: num(v) })], on: ['yes = in use', (v) => ({ off: !yes(v) })] } }),
  { name: 'mailkind.make', does: 'keeps an email to start from, a template of his own', needs: { name: '', 'subject?': '', words: 'the email, {first} is the first name' }, screen: MAIL, run(a, c) { const s = c.store(), name = Big(str(a.name)), m: MailKind = { id: newId('mk'), name, subject: str(a.subject) || name, body: str(a.words) || mail(name, s.account, s.products).body }; setMailKinds((l) => [m, ...l]); return { did: `"${name}" stands among the emails to start from: "${tiny(m.body!, 60)}"`, point: { id: m.id, text: name } }; } },
  { name: 'mailkind.use', does: 'makes an email to many out of one of those: it waits as a draft, or goes out at an hour', needs: { which: '', 'to?': 'who gets it, everybody if he said nothing', 'when?': '' }, screen: MAIL, async run(a, c) { const s = c.store(), m = which(mails(), a.which)[0], w = m.body ? { subject: m.subject ?? m.name, body: m.body } : mail(m.about ?? m.name, s.account, s.products), at = str(a.when) ? c.when(str(a.when), { minutes: 1 }).start : undefined, x = s.addCampaign({ type: 'email', name: m.name, content: { subject: w.subject, body: w.body }, audience: Big(str(a.to)) || 'Everybody', ...(at ? { status: 'scheduled' as const, sendAt: at.toISOString() } : {}) }); await focus(c, 'campaign', x.id, { text: x.name }); return { did: `"${x.name}" ${at ? `goes out ${onDay(at.toISOString())}` : 'waits as a draft'}, to ${x.audienceSize} people`, point: { id: x.id } }; } },
  ...rows<MailKind>({ area: 'mailkind', kind: mails, screen: MAIL, like: 'by its name', line: (x) => `"${x.name}"${x.subject ? `, ${tiny(x.subject, 40)}` : ''}`, put: (_c, id, p) => setMailKinds((l) => l.map((x) => (x.id === id ? { ...x, ...p } : x))), drop: (_c, id) => setMailKinds((l) => l.filter((x) => x.id !== id)), copy: (_c, x, n) => { const m = { ...x, id: newId('mk'), name: n || `${x.name}, copy` }; setMailKinds((l) => [m, ...l]); return m; },
    set: { name: ['', (v) => ({ name: Big(v) })], subject: ['', (v) => ({ subject: v })], words: ['', (v) => ({ body: v })] } }),
  { name: 'talkback.answer', does: 'answers what people write under his posts: one, some or all', needs: { which: '"all the open ones", a name, "the questions"', 'words?': 'the answer, {first} is the first name; without it I write one' }, screen: SOCIAL,
    async run(a, c) { const l = which(said(c.store()), str(a.which) || 'all the open ones').filter((x) => !x.answer || !!str(a.words)); if (!l.length) throw Problem.already('Those are answered already.'); const own = (x: Said) => (str(a.words) ? str(a.words).replace(/\{first\}/gi, x.who.split(' ')[0]) : reply(x, c.store())), is = () => said(c.store()).pool.find((x) => x.id === l[0].id)?.answer;
      // one of them: he sees it being answered under the post itself, the way one does it by hand
      const shown = l.length === 1 && !l[0].answer && !l[0].hidden && (usePost.setState({ at: l[0].post }), await inFront(c, { box: 'comment.words', near: 'marketing.comments', words: own(l[0]), send: 'comment.send', before: async () => { await c.hand.click({ id: `${l[0].id}-answer` }); }, made: is }));
      if (!shown) await each(l, (x) => putSaid(c, x, { answer: str(a.words) ? str(a.words).replace(/\{first\}/gi, x.who.split(' ')[0]) : reply(x, c.store()) })); const one = said(c.store()).pool.find((x) => x.id === l[0].id)!; return { did: `${l.length === 1 ? `${one.who} has an answer` : `${l.length} comments answered`}: "${tiny(one.answer!, 80)}"`, point: { id: l[0].id } }; } },
  { name: 'talkback.hide', does: 'hides comments under his posts, or shows them again', needs: { which: '', 'back?': 'yes = show again' }, screen: SOCIAL, run(a, c) { const back = yes(a.back) && !!str(a.back), l = which(said(c.store()), a.which).filter((x) => !!x.hidden === back); if (!l.length) throw Problem.already('It stands like that already.'); l.forEach((x) => putSaid(c, x, { hidden: !back })); return { did: `${counted(l.length, { one: 'comment', many: 'comments' })} ${back ? 'can be seen again' : 'hidden'}: ${names(l.map((x) => x.who))}`, point: { id: l[0].id } }; } },
  { name: 'talkback.list', does: 'reads what people wrote under his posts', needs: { 'which?': '"the open ones", "the questions", a name' }, screen: SOCIAL, looks: true, run(a: Args, c) { const k = said(c.store()), l = str(a.which) ? some(k, str(a.which)) : k.pool, open = l.filter((x) => !x.answer && !x.hidden).length; return { did: l.length ? `${counted(l.length, k)}, ${open} without an answer. ${l.slice(0, 4).map((x) => `${x.who}: "${x.words}"`).join('; ')}` : 'nobody wrote under a post yet', point: l[0] && { id: l[0].id } }; } },
  { name: 'course.quiz', does: 'questions or homework under a lesson of a course: puts them in or takes them out. Write them yourself', needs: { 'which?': 'the course', 'lesson?': 'its title or number, the last one if he said nothing', 'questions?': '"What do you clean it with? vinegar*, soap, nothing", with ; between; the star is the right one, or none', 'homework?': 'what to do until the next one, or none' }, screen: '/memberships?tab=courses',
    async run(a, c) {
      const x = str(a.which) ? which(courses(c.store()), a.which)[0] : c.store().courses[0]; if (!x) throw new Problem('There\'s no course yet.', { name: 'course.make', args: {} }); const w = str(a.lesson).toLowerCase(), n = num(w), y = !w ? x.lessons[x.lessons.length - 1] : x.lessons.find((z) => z.title.toLowerCase().includes(w)) ?? (/last/.test(w) ? x.lessons[x.lessons.length - 1] : n ? x.lessons[n - 1] : undefined); if (!y) throw new Problem(`"${x.name}" has ${names(x.lessons.map((z) => z.title), 6)}.`);
      const off = (v: unknown) => /^(no|none|out|off)$/i.test(str(v)), q = cut(a.questions), h = str(a.homework); if (!q.length && !h) throw new Problem('Which question should stand there?'); const quiz = !q.length ? y.quiz : off(a.questions) ? undefined : [...(y.quiz ?? []), ...q.map(question)], homework = !h ? y.homework : off(h) ? undefined : Big(h);
      c.store().changeIn('courses', x.id, { lessons: x.lessons.map((z) => (z.id === y.id ? { ...z, quiz, homework } : z)) }); await focus(c, 'course', x.id, { text: x.name }); return { did: `"${y.title}": ${[quiz?.length ? `${counted(quiz.length, { one: 'question', many: 'questions' })}, "${quiz[quiz.length - 1].q}"` : q.length && 'no quiz any more', homework ? `homework "${tiny(homework, 60)}"` : h && 'no homework any more'].filter(Boolean).join(', ')}`, point: { id: x.id } };
    } },
];
export { roomsOf };
