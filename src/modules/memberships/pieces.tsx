/** What his own customers have: their portal, a course, the group, an event. */
import { useState } from 'react';
import { Award, Heart } from 'lucide-react';
import type { Piece } from '@/canvas/types';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { spoken } from '@/store/base';
import { at, workday } from '@/data/hours';
import { guest } from '@/people';
import { cx, fullName } from '@/utils';
import { onColor, usd } from '../office/kit';
import { Dot, Go, Row, Sheet, useNew } from '../office/Big';

const S = () => useStore.getState(), str = (x: unknown) => String(x ?? '').trim(), named = (id: ID) => S().users.find((u) => u.id === id)?.name ?? (() => { const c = S().contacts.find((x) => x.id === id); return c ? fullName(c) : 'Somebody'; })();
/** Whoever has something to pay and a time that's coming, when nobody was named. */
const guestOf = (): ID => { const s = S(); return (s.contacts.find((y) => s.invoices.some((v) => v.contactId === y.id && v.status !== 'paid' && v.status !== 'draft') && s.appointments.some((p) => p.contactId === y.id && +new Date(p.startTime) > Date.now())) ?? s.contacts[0]).id; };
/** The first free morning hour, and it's his. */
const soon = (id: ID) => { const s = S(), cal = s.calendars[0], h = [1, 2, 3, 4, 5].flatMap((d) => [600, 660, 720].map((m) => at(workday(d), m))).find((t) => !s.appointments.some((x) => x.status !== 'cancelled' && +new Date(x.startTime) < t + 36e5 && +new Date(x.endTime) > t)); if (cal && h) s.addAppointment({ calendarId: cal.id, contactId: id, title: cal.name, startTime: new Date(h).toISOString(), endTime: new Date(h + 36e5).toISOString() }); };
function Mine({ who }: { who?: ID }) {
  const [id] = useState(() => who ?? guestOf());
  const a = useStore((s) => s.account), c = useStore((s) => s.contacts.find((x) => x.id === id)), bills = useStore((s) => s.invoices).filter((v) => v.contactId === id && v.status !== 'draft').sort((x, y) => +(x.status === 'paid') - +(y.status === 'paid')), papers = useStore((s) => s.papers).filter((p) => p.contactId === id && p.status !== 'draft'), next = useStore((s) => s.appointments).filter((x) => x.contactId === id && x.status !== 'cancelled' && +new Date(x.startTime) > Date.now()).sort((x, y) => +new Date(x.startTime) - +new Date(y.startTime))[0], [v0] = useState(bills[0]?.id), v = bills.find((x) => x.id === v0) ?? bills[0], p = papers.find((x) => x.status === 'waiting') ?? papers[0]; if (!c) return null;
  const go = 'grid h-12 shrink-0 place-items-center rounded-xl px-5 text-lg font-semibold', color = { background: a.color, color: onColor(a.color) }, line = 'flex min-h-[76px] items-center gap-3 border-b border-line last:border-0';
  return <div className="bg-white text-ink"><p className="px-5 py-5 text-[26px] font-semibold leading-8" style={color}>Hello {c.firstName || c.lastName}</p><div className="px-5 py-2">
    {v && <div className={line}><span className="min-w-0 flex-1"><span className="block truncate text-base text-ink-muted">{v.name ?? v.number}</span><b className="text-xl font-semibold">{usd(v.total)}</b></span>{v.status === 'paid' ? <Dot on /> : <button type="button" onClick={() => S().payInvoice(v.id, 'card')} className={go} style={color}>Pay</button>}</div>}
    {p && <div className={line}><span className="min-w-0 flex-1 truncate text-lg font-medium">{p.title}</span>{p.status === 'waiting' ? <button type="button" onClick={() => S().signPaper(p.id, { name: fullName(c) })} className={go} style={color}>Sign</button> : <Dot on />}</div>}
    <div className={line}><span className="min-w-0 flex-1"><span className="block text-base text-ink-muted">Next time</span><span className="block text-lg font-medium first-letter:uppercase">{next ? spoken(next.startTime) : 'Not planned yet'}</span></span>{!next && <button type="button" onClick={() => soon(id)} className={go} style={color}>Pick</button>}</div></div></div>;
}
/** The app on his customer's phone, with his own sign on it. A tap opens it. */
function App({ who }: { who?: ID }) {
  const a = useStore((s) => s.account), [open, setOpen] = useState(false); if (open) return <div className="animate-in"><Mine who={who} /></div>;
  return <div className="grid place-items-center px-5 py-16 text-white" style={{ background: `linear-gradient(160deg, #101828, ${a.color})` }}><button type="button" aria-label={`Open ${a.name}`} onClick={() => setOpen(true)} className="transition active:scale-95"><span className="mx-auto grid h-[124px] w-[124px] place-items-center rounded-[30px] bg-white text-[46px] font-bold shadow-2xl" style={{ color: a.color }}>{a.logoText}</span><span className="mt-4 block max-w-[280px] text-xl font-semibold">{a.name}</span></button></div>;
}
/** The lessons, and how far one learner is. After the last one the certificate is there. */
function Course({ which, who }: { which: string; who?: ID }) {
  const all = useStore((s) => s.courses), made = useNew((s) => s.courses), a = useStore((s) => s.account), w = which.toLowerCase(), [one] = useState(() => (all.find((x) => w && x.name.toLowerCase().includes(w)) ?? all.find((x) => x.published && x.students.length) ?? all[0])?.id), c = made ?? all.find((x) => x.id === one), [first] = useState(() => who ?? all.find((x) => x.id === one)?.students.slice().sort((p, q) => q.done.length - p.done.length).find((q) => q.done.length < (all.find((x) => x.id === one)?.lessons.length ?? 0))?.contactId ?? S().contacts[0].id); if (!c) return null;
  const done = c.students.find((q) => q.contactId === first)?.done ?? [], l = c.lessons.slice(0, 5), pc = Math.round((done.length / Math.max(1, c.lessons.length)) * 100), name = named(first);
  if (pc === 100) return <Sheet><div className="animate-in rounded-2xl border-[6px] border-double px-5 py-9 text-center" style={{ borderColor: a.color }}><Award size={54} className="mx-auto" style={{ color: a.color }} /><p className="mt-4 text-[30px] font-semibold leading-9">{name}</p><p className="mt-2 text-lg leading-7 text-ink-muted">finished {c.name}</p></div></Sheet>;
  return <Sheet><p className="text-xl font-semibold leading-7">{c.name}</p><p className="mt-1 flex items-center gap-3"><span className="h-3 flex-1 overflow-hidden rounded-full bg-surface-sunken"><span className="block h-full rounded-full transition-[width] duration-500" style={{ width: `${pc}%`, background: a.color }} /></span><b className="text-lg font-semibold tabular-nums">{pc}%</b></p><div className="mt-1">{l.map((x) => <Row key={x.id} id={x.id} head={x.title} run={() => { if (!S().courses.find((y) => y.id === c.id)?.students.some((q) => q.contactId === first)) S().joinCourse(c.id, first); S().finishLesson(c.id, first, x.id, !done.includes(x.id)); }} right={<Dot on={done.includes(x.id)} />} />)}</div></Sheet>;
}
function Group({ which }: { which: string }) {
  const l = useStore((s) => s.groups), g = l.find((x) => which && x.name.toLowerCase().includes(which.toLowerCase())) ?? l[0], p = g?.posts[0], [on, setOn] = useState<ID | null>(null); if (!g) return <p className="p-10 text-center text-lg text-ink-muted">No group yet.</p>;
  const like = () => { if (!p) return; const has = on === p.id; setOn(has ? null : p.id); S().changeIn('groups', g.id, { posts: g.posts.map((x) => (x.id === p.id ? { ...x, likes: x.likes + (has ? -1 : 1) } : x)) }); };
  if (!p) return <Sheet key={g.id}><p className="text-[24px] font-semibold leading-8">{g.name}</p><p className="mt-1 text-lg leading-7 text-ink-muted">{g.about}</p>{g.members.slice(0, 4).map((m) => <p key={m} className="border-b border-line py-2.5 text-lg last:border-0">{named(m)}</p>)}<p className="pt-2 text-lg text-ink-muted">{g.members.length > 4 ? `and ${g.members.length - 4} more` : g.members.length ? '' : 'Open. Who should be in it?'}</p></Sheet>;
  return <Sheet key={p.id}><p className="text-base text-ink-muted">{g.name}, {g.members.length} members</p><b className="mt-2 block text-lg font-semibold">{named(p.by)}</b><p className="mt-1 text-lg leading-7">{p.text}</p><button type="button" aria-label="Like it" aria-pressed={on === p.id} onClick={like} className={cx('mt-3 flex h-12 items-center gap-2.5 text-xl font-semibold', on === p.id ? 'text-[#e11d48]' : 'text-ink-muted')}><Heart size={32} className={on === p.id ? 'fill-[#e11d48]' : ''} />{p.likes}</button>{p.answers.slice(0, 2).map((x) => <p key={x.id} className="mt-2.5 rounded-2xl bg-surface-sunken px-4 py-3 text-[17px] leading-6"><b className="font-semibold">{named(x.by)}: </b>{x.text}</p>)}</Sheet>;
}
/** Before the day: take a place. With a list: who walks in at the door. */
function Event({ which }: { which: string }) {
  const all = useStore((s) => s.events), made = useNew((s) => s.events), w = which.toLowerCase(), e = made ?? all.find((x) => w && x.name.toLowerCase().includes(w)) ?? all.find((x) => x.place !== 'Online' && x.guests.length > 3) ?? all[0], [name, setName] = useState(''), [mine, setMine] = useState(''), [ids] = useState(() => e?.guests.filter((g) => !g.here).slice(0, 4).map((g) => g.contactId) ?? []); if (!e) return null;
  const n = e.guests.length, here = e.guests.filter((g) => g.here).length, list = !made && ids.length > 2;
  return <Sheet><p className="text-xl font-semibold leading-7">{e.name}</p><p className="mt-0.5 text-lg text-ink-muted first-letter:uppercase">{spoken(e.at)}</p>{list ? <><p className="mb-1 mt-3 flex items-baseline gap-2"><b className="text-[34px] font-semibold leading-10 tabular-nums">{here}</b><span className="text-lg text-ink-muted">of {n} are here</span></p>{ids.map((id) => { const g = e.guests.find((x) => x.contactId === id); return g && <Row key={id} id={id} head={named(id)} run={() => S().checkIn(e.id, id, !g.here)} right={<Dot on={!!g.here} />} />; })}</>
    : <><p className="mb-4 mt-3"><b className="text-[34px] font-semibold tabular-nums">{e.places - n}</b><span className="ml-2 text-lg text-ink-muted">places left</span></p>{!mine && <input aria-label="Your first name" placeholder="Your first name" value={name} onChange={(x) => setName(x.target.value)} className="mb-3 h-14 w-full rounded-xl border border-line-strong px-4 text-xl outline-none focus:border-brand" />}<Go off={!name.trim()} done={mine && `You're in, ${mine}`} run={() => { const c = guest(name); if (S().joinEvent(e.id, c.id)) setMine(c.firstName); }}>{e.price ? `Take a place, ${usd(e.price)}` : 'Take a place'}</Go></>}</Sheet>;
}
export const pieces: Piece[] = [
  { name: 'portal', label: 'Client portal', shows: 'what one customer sees after signing in: a bill, a paper, the next time', needs: { 'who?': 'the customer' }, at: '/memberships?tab=portal', wide: 375, draw: (a, k) => <Mine key={str(a.who)} who={a.who ? k.person(a.who).id : undefined} />,
    try: 'be the customer: press Pay', for: ['portal.*'], next: ['invoice.pay', 'book'] },
  { name: 'app', label: 'App for his customers', shows: "an app with his own name and sign on the customer's phone", needs: { 'who?': 'the customer' }, at: '/memberships?tab=portal', wide: 375, draw: (a, k) => <App key={str(a.who)} who={a.who ? k.person(a.who).id : undefined} />, try: 'tap the sign, it opens', next: ['portal', 'colors'] },
  { name: 'course', label: 'Courses', shows: 'one course with its lessons, and how far somebody is', needs: { 'which?': 'its name', 'who?': 'the learner' }, at: '/memberships?tab=courses', wide: 380, draw: (a, k) => <Course key={str(a.which) + str(a.who)} which={str(a.which)} who={a.who ? k.person(a.who).id : undefined} />,
    try: 'press the lessons, after the last one comes the certificate', for: ['course.*'], next: ['group', 'event'] },
  { name: 'group', label: 'Community', shows: 'what one customer wrote in the group, and the answers', needs: { 'which?': 'the group' }, at: '/memberships?tab=communities', wide: 380, draw: (a) => <Group which={str(a.which)} />, try: 'press the heart', for: ['group.*'], next: ['event'] },
  { name: 'event', label: 'Events', shows: 'an event: the places that are left, or who is at the door', needs: { 'which?': 'its name' }, at: '/memberships?tab=events', wide: 380, draw: (a) => <Event key={str(a.which)} which={str(a.which)} />, try: 'press a name, that guest is here', for: ['event.*'], next: ['text.many', 'group'] },
];
