/** The two who are out all day: the one on the site or at the customer, and the one who drives. One thing after the other, one big button, no prices. */
import { useState } from 'react';
import { Check, MapPin, Phone } from 'lucide-react';
import { place } from '@/channels/photos';
import { wordOf, rulesOf } from '@/store/fieldRules';
import { over, visitsOn } from '@/store/fieldMath';
import { useStore } from '@/store/useStore';
import type { Contact } from '@/types';
import { cell, change, contact, dayIn, fullOf, listOf, put, S, today } from '../his';
import { of, show, useFree, useShow, type Who } from '../show';
import { Button, Cards, Part, Row } from './bits';

const hour = (t: string) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), WAY = ['Somebody is missing', 'The material didn\'t come', 'It rains'], ROAD = ['I\'m running late', 'Nobody is home', 'I need something'];
/** Who isn't out all day: what's in the calendar, and what's still to do. */
function Day({ who }: { who: Who }) {
  const s = useStore(), now = +new Date(new Date().toDateString()), day = new Date().toDateString(), mine = s.appointments.filter((a) => a.status !== 'cancelled' && +new Date(a.startTime) >= now).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime)), l = (mine.filter((a) => a.userId === who.user).length > 1 ? mine.filter((a) => a.userId === who.user) : mine).slice(0, 3), [kept] = useState(() => { const t = s.tasks.filter((x) => x.status === 'open' && !/\$\d|your yes/i.test(x.title)), his = t.filter((x) => x.assigneeId === who.user); return (his.length ? his : t).slice(0, 3).map((x) => x.id); }), tasks = kept.flatMap((id) => s.tasks.find((x) => x.id === id) ?? []);
  return <>{l.length > 0 && <Part title="Coming up"><div className="tm-list">{l.map((a) => <Row key={a.id} a={fullOf(contact(a.contactId))} b={a.title} c={`${new Date(a.startTime).toDateString() === day ? 'Today' : new Date(a.startTime).toLocaleDateString('en-US', { weekday: 'short' })}, ${hour(a.startTime)}`} />)}</div></Part>}
    {tasks.length > 0 && <Part title="To do"><div className="tm-list">{tasks.map((t) => { const done = t.status !== 'open'; return <Row key={t.id} a={t.title} off={done}>{done ? <p className="tm-did">Done</p> : <Button kind="small" on={() => S().toggleTask(t.id)}>Done</Button>}</Row>; })}</div></Part>}{!l.length && !tasks.length && <p className="tm-none">Nothing else today.</p>}</>;
}
/** Somebody from outside, who comes when he's asked: only his own days. */
function Week() { const has = useShow((s) => s.done.includes('takes')), c = useShow((s) => s.cards.find((x) => x.who === 'site')); return <Part title="This week"><div className="tm-list">{[1, 2, 3].map((i) => <Row key={i} a={dayIn(i)} b={i > 1 ? 'Where you were last week' : has ? c?.title ?? 'New' : 'Free'} c={i > 1 || has ? '6 AM to 2 PM' : undefined} />)}</div></Part>; }
const bare = (w: string) => w.replace(/, it's in the price$/i, '');
/** The place he goes to next, at a glance: when, where, what it looks like, and one big button. */
function Place({ c, when, what, say, on, here, calm }: { c?: Contact; when: string; what: string; say?: string; on: () => void; /** He's there. */ here?: boolean; /** Something else on this phone waits for a press. */ calm: boolean }) {
  const pics = place.of(what).slice(0, 2), at = [c?.street, c?.town].filter(Boolean).join(', ');
  return <article className="tm-card tm-place"><p className="tm-tag">{when}</p><h3>{fullOf(c)}</h3><p className="tm-line">{what}</p><div className="tm-more">{at && <p><MapPin aria-hidden />{at}</p>}{c?.phone && <p><Phone aria-hidden />{c.phone}</p>}</div>
    {pics.length > 0 && <div className="tm-pics">{pics.map((x) => <img key={x} src={x} alt="" />)}</div>}{here && <p className="tm-did"><Check aria-hidden />You're there. The office sees it.</p>}{say && <div className="tm-bs"><Button kind={calm || here ? 'no' : 'main'} on={on}>{say}</Button></div>}</article>;
}
interface Stop { id: string; c?: Contact; when: string; what: string; word?: string; off?: boolean; here?: boolean; say?: string; on: () => void }
export function Site({ who }: { who: Who }) {
  const s = useStore(), free = useFree(), now = useShow((x) => x.now?.id), cards = useShow((x) => x.cards).filter((c) => c.who === who.id), [at, set] = useState(''), [there, goes] = useState<string[]>([]), [told, tell] = useState(''), office = of('office'), waits = cards.some((c) => c.press && c.state === 'open');
  const l = visitsOn(s, Date.now(), who.user), all = l.length ? l : visitsOn(s, Date.now()).slice(0, 3), day = new Date().toDateString(), meets = s.appointments.filter((a) => a.status !== 'cancelled' && new Date(a.startTime).toDateString() === day).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime)), own = meets.filter((a) => a.userId === who.user);
  const stops: Stop[] = all.length ? all.map((v) => { const c = contact(s.jobs.find((x) => x.id === v.jobId)?.contactId ?? ''), here = v.status === 'checkedin'; return { id: v.id, c, when: v.anytime ? 'Any time today' : `Today, ${hour(v.start)}`, what: bare(v.title), word: wordOf(rulesOf(s), v), off: over(v), here, say: over(v) ? undefined : here ? 'Done' : 'I\'m here', on: () => S().setVisitStatus(v.id, here ? 'completed' : 'checkedin') }; })
    : (own.length > 1 ? own : meets).slice(0, 4).map((a) => ({ id: a.id, c: contact(a.contactId), when: `Today, ${hour(a.startTime)}`, what: a.title, here: there.includes(a.id), say: there.includes(a.id) ? undefined : 'I\'m here', on: () => goes((x) => [...x, a.id]) }));
  const next = stops.find((x) => x.id === at) ?? stops.find((x) => !x.off), rest = stops.filter((x) => x !== next).slice(0, free ? 6 : 2);
  const says = (w: string) => { if (told) return; tell(w); put('Daily logs', { Job: who.place ?? '', Day: today(), 'Who wrote it': who.name, 'What\'s in the way': w }); if (office) show.card({ who: office.id, tag: `${who.name}, from the site`, title: w, line: who.place, did: 'It\'s in today\'s log' }); };
  return <div className="tm-page"><h2>Hello, {who.name}</h2><Cards who={who} />{free && !who.user && now === 'missing' ? <Week /> : <>
    {next && <Place c={next.c} when={next.when} what={next.what} say={next.say} on={next.on} here={next.here} calm={waits} />}
    {rest.length > 0 && <Part title="Also today"><div className="tm-list">{rest.map((v) => <Row key={v.id} a={fullOf(v.c)} b={`${v.when.replace(/^Today, /, '')}, ${v.what}`} c={v.word} off={v.off} on={() => set(v.id)} />)}</div></Part>}
    {!next && !rest.length && free && <Day who={who} />}
    {free && <Part title="Something in the way?">{told ? <p className="tm-did">{told}. {office ? `${office.name} knows.` : 'The office knows.'}</p> : <div className="tm-chips">{(listOf('Daily logs') ? WAY : ROAD).map((w) => <Button key={w} kind="no" on={() => says(w)}>{w}</Button>)}</div>}</Part>}</>}
  </div>;
}
export function Van({ who }: { who: Who }) {
  useStore((s) => s.lists); const free = useFree(), l = listOf('Between the stores'), its = useShow((s) => s.cards).some((c) => c.who === who.id), [kept] = useState(() => (l ? l.rows.filter((r) => /Packed|On the van/.test(cell(l, r, 'Stands at'))).slice(0, 4).map((r) => r.id) : [])), rows = kept.slice(0, free ? 4 : 2).flatMap((id) => l?.rows.find((r) => r.id === id) ?? []);
  return <div className="tm-page"><h2>Hello, {who.name}</h2><Cards who={who} /><Part title={its ? 'The other stops' : 'Your stops today'}>{l && rows.length ? <div className="tm-list">{rows.map((r) => { const done = !/Packed|On the van/.test(cell(l, r, 'Stands at')), many = cell(l, r, 'How many'); return <Row key={r.id} a={`${cell(l, r, 'From')} to ${cell(l, r, 'To')}`} b={`${many === '1' ? '' : `${many} x `}${cell(l, r, 'What')}`} off={done}>{done ? <p className="tm-did">It's there</p> : <Button kind="small" on={() => change('Between the stores', r.id, { 'Stands at': 'Here' })}>It's there</Button>}</Row>; })}</div> : <p className="tm-none">Nothing yet.</p>}</Part></div>;
}
