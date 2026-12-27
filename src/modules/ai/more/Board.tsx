/** What the two boards of the agents have deeper down: who called and from which number, what it did, how they felt about it, and each number against the month before. */
import { useState } from 'react';
import { SelectField } from '@/components/ui/SelectField';
import { int } from '@/data/rand';
import { isMade } from '@/store/base';
import { useStore, type StoreState } from '@/store/useStore';
import type { AgentSession, Call } from '@/types';
import { nameOf } from '../askRead';
import { SearchBox } from '../parts';

export type Mood = 'good' | 'fine' | 'bad';
/** How the caller felt, out of what was said. */
export function moodOf(c?: Pick<Call, 'lines' | 'did' | 'summary'>): Mood {
  const his = (c?.lines ?? []).filter((l) => l.who !== 'us').map((l) => ('en' in l && l.en) || l.text).join(' '), did = (c?.did ?? []).join(' '); if (/not happy|terrible|angry|unacceptable|worst|nobody (came|called)|waited (two|three|all|\d)/i.test(his)) return 'bad';
  return /thank|great|perfect|good, |so much|wonderful/i.test(his) || /book|moved/i.test(did) ? 'good' : 'fine';
}
export const MOOD: Record<Mood, string> = { good: 'Happy', fine: 'Neutral', bad: 'Not happy' };
export const DEEDS: [id: string, label: string, r: RegExp][] = [['book', 'Appointment Booking', /book|moved/i], ['text', 'Send SMS', /text|sent/i], ['pass', 'Call transfer', /passed|through|hand/i], ['message', 'Take a message', /message|call back|task|list/i], ['field', 'Update contact field', /filled|added|address|customer/i], ['answer', 'Answered a question', /answer/i]];
/** "12 more than the month before". The month before is made up out of this one, and doesn't move while somebody plays. */
export function against(l: AgentSession[], of: (x: AgentSession) => number, key: string): string {
  const now = l.reduce((n, x) => n + of(x), 0), was = Math.round(l.filter((x) => !isMade(x.id)).reduce((n, x) => n + of(x), 0) * (int(`before${key}`, 74, 94) / 100)), d = now - was; return !now && !was ? 'Nothing yet' : d === 0 ? 'The same as the month before' : `${Math.abs(d)} ${d > 0 ? 'more' : 'fewer'} than the month before`;
}
export const numberFrom = (s: Pick<StoreState, 'contacts'>, x: AgentSession) => s.contacts.find((c) => c.id === x.contactId)?.phone || 'Hidden number';
export function useCalls(l: AgentSession[]) {
  const s = useStore(), [q, setQ] = useState(''), [deed, setDeed] = useState('all'), [mood, setMood] = useState('all'), r = DEEDS.find((d) => d[0] === deed)?.[2], call = (x: AgentSession) => s.calls.find((c) => c.id === x.callId), w = q.trim().toLowerCase(), digits = w.replace(/\D/g, ''), on = !!q || deed !== 'all' || mood !== 'all';
  const shown = l.filter((x) => (!w || nameOf(s, x.contactId).toLowerCase().includes(w) || (digits.length > 2 && numberFrom(s, x).replace(/\D/g, '').includes(digits))) && (!r || x.did.some((d) => r.test(d)) || (deed === 'answer' && !x.did.length)) && (mood === 'all' || moodOf(call(x)) === mood)), happy = shown.filter((x) => moodOf(call(x)) === 'good').length;
  const ui = <><SearchBox label="Contact name" value={q} onChange={setQ} className="w-48" tour="voice.who" /><SelectField label="Action type" className="w-48" value={deed} onChange={setDeed} options={[{ value: 'all', label: 'Action type' }, ...DEEDS.map(([value, label]) => ({ value, label }))]} /><SelectField label="Sentiment" className="w-40" value={mood} onChange={setMood} options={[{ value: 'all', label: 'Sentiment' }, ...Object.entries(MOOD).map(([value, label]) => ({ value, label }))]} />{on && <button type="button" data-tour="voice.reset" onClick={() => { setQ(''); setDeed('all'); setMood('all'); }} className="px-1 text-13 font-semibold text-brand-link hover:underline">Reset Filters</button>}</>;
  return { l: shown, ui, mood: (x: AgentSession) => moodOf(call(x)), happy, share: shown.length ? Math.round((happy / shown.length) * 100) : 0 };
}
/** One customer's talks only. */
export function useContact(l: AgentSession[]) {
  const s = useStore(), [who, setWho] = useState('all'), ids = [...new Set(l.map((x) => x.contactId))].map((id) => ({ value: id, label: nameOf(s, id) })).sort((a, b) => a.label.localeCompare(b.label));
  return { l: who === 'all' ? l : l.filter((x) => x.contactId === who), ui: <SelectField label="Select Contact" className="w-48" value={ids.some((x) => x.value === who) ? who : 'all'} onChange={setWho} options={[{ value: 'all', label: 'Select Contact' }, ...ids]} /> };
}
