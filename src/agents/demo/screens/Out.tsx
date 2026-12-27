/** The two who are out all day: the one on the site or at the customer, and the one who drives. One thing after the other, one big button, no prices. */
import { useState } from 'react';
import { MapPin, Phone } from 'lucide-react';
import { wordOf, rulesOf } from '@/store/fieldRules';
import { over, visitsOn } from '@/store/fieldMath';
import { NEXT } from '@/modules/field/Status';
import { useStore } from '@/store/useStore';
import { cell, change, contact, fullOf, listOf, put, S, today } from '../his';
import { of, show, useFree, useShow, type Who } from '../show';
import { Button, Cards, Part, Row } from './bits';

const hour = (t: string) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), WAY = ['Somebody is missing', 'The material didn\'t come', 'It rains'];
const bare = (w: string) => w.replace(/, it's in the price$/i, '');
export function Site({ who }: { who: Who }) {
  const s = useStore(), free = useFree(), its = useShow((x) => x.cards).some((c) => c.who === who.id), [open, set] = useState(''), [told, tell] = useState(''), l = visitsOn(s, Date.now(), who.user), all = l.length ? l : visitsOn(s, Date.now()).slice(0, 3), word = (v: (typeof all)[number]) => wordOf(rulesOf(s), v), office = of('office');
  const says = (w: string) => { if (told) return; tell(w); put('Daily logs', { Job: who.place ?? '', Day: today(), 'Who wrote it': who.name, 'What\'s in the way': w }); if (office) show.card({ who: office.id, tag: `${who.name}, from the site`, title: w, line: who.place, did: 'It\'s in today\'s log' }); };
  return <div className="tm-page"><h2>Hello, {who.name}</h2><Cards who={who} />{!its && !free && <p className="tm-none">Nothing new for you.</p>}{free && <>
    <Part title="Today">{all.length ? <div className="tm-list">{all.map((v) => { const j = s.jobs.find((x) => x.id === v.jobId), c = contact(j?.contactId ?? ''), n = NEXT[v.status]; return <Row key={v.id} a={fullOf(c)} b={`${v.anytime ? 'Any time' : hour(v.start)}, ${bare(v.title)}`} c={word(v)} off={over(v)} on={() => set(open === v.id ? '' : v.id)}>{open === v.id && <div className="tm-more"><p><MapPin aria-hidden />{[c?.street, c?.town].filter(Boolean).join(', ') || 'No address yet'}</p>{c?.phone && <p><Phone aria-hidden />{c.phone}</p>}{n && <Button on={() => S().setVisitStatus(v.id, n.to)}>{n.say}</Button>}</div>}</Row>; })}</div> : <p className="tm-none">Nothing else today.</p>}</Part>
    <Part title="Something in the way?">{told ? <p className="tm-did">{told}. {office ? `${office.name} knows.` : 'The office knows.'}</p> : <div className="tm-chips">{WAY.map((w) => <Button key={w} kind="no" on={() => says(w)}>{w}</Button>)}</div>}</Part></>}
  </div>;
}
export function Van({ who }: { who: Who }) {
  useStore((s) => s.lists); const free = useFree(), l = listOf('Between the stores'), its = useShow((s) => s.cards).some((c) => c.who === who.id), [kept] = useState(() => (l ? l.rows.filter((r) => /Packed|On the van/.test(cell(l, r, 'Stands at'))).slice(0, 4).map((r) => r.id) : [])), rows = kept.slice(0, free ? 4 : 2).flatMap((id) => l?.rows.find((r) => r.id === id) ?? []);
  return <div className="tm-page"><h2>Hello, {who.name}</h2><Cards who={who} /><Part title={its ? 'The other stops' : 'Your stops today'}>{l && rows.length ? <div className="tm-list">{rows.map((r) => { const done = !/Packed|On the van/.test(cell(l, r, 'Stands at')), many = cell(l, r, 'How many'); return <Row key={r.id} a={`${cell(l, r, 'From')} to ${cell(l, r, 'To')}`} b={`${many === '1' ? '' : `${many} x `}${cell(l, r, 'What')}`} off={done}>{done ? <p className="tm-did">It's there</p> : <Button kind="small" on={() => change('Between the stores', r.id, { 'Stands at': 'Here' })}>It's there</Button>}</Row>; })}</div> : <p className="tm-none">Nothing yet.</p>}</Part></div>;
}
