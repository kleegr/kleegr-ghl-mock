/** Getting started with the AI: hear it once, three agents to begin with, and a person beside the AI in numbers that are counted out of what stands here. */
import { CalendarCheck, Check, Handshake, PhoneCall, Star, type LucideIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/primitives';
import { useStore, type StoreState } from '@/store/useStore';
import { buildOffice } from '../office';
import { TONGUES } from '../more/tongues';
import { take, tplOf } from '../Templates';
import { takenAt, tookIt } from '../taken';

type S = StoreState;
const DAY = 864e5, usd2 = (n: number) => `$${n.toFixed(2)}`;
/** How long somebody who wrote waited until a person answered. The middle one of the last month, so one long night doesn't count for all. */
function waited(s: S): number | undefined {
  const from = Date.now() - 30 * DAY, open = new Map<string, number>(), l: number[] = []; for (const m of [...s.messages].filter((x) => !x.event && !x.draft && +new Date(x.createdAt) > from).sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt))) { const t = +new Date(m.createdAt), was = open.get(m.conversationId); if (m.direction === 'inbound') { if (!was) open.set(m.conversationId, t); } else { if (was && !m.auto) l.push(t - was); open.delete(m.conversationId); } }
  return l.length ? l.sort((a, b) => a - b)[Math.floor(l.length / 2)] / 6e4 : undefined;
}
const long = (m: number) => (m < 1 ? 'less than a minute' : m < 90 ? `${Math.round(m)} minutes` : m < 48 * 60 ? `${Math.round(m / 60)} hours` : `${Math.round(m / 1440)} days`);
export function against(s: S): { what: string; person: string; ai: string }[] {
  const week = s.account.hours.reduce((n, h) => n + (h ? h[1] - h[0] : 0), 0) / 60, month = new Date(new Date().getFullYear(), new Date().getMonth(), 1), calls = s.sessions.filter((x) => x.channel === 'call' && +new Date(x.at) >= +month).length, spent = s.aiUsage.used.find((u) => u.name === 'Phone')?.amount ?? 0, w = waited(s), a = s.chatAgents[0], lately = s.calls.filter((c) => Date.now() - +new Date(c.createdAt) < 30 * DAY), missed = lately.filter((c) => c.direction === 'missed').length, took = lately.filter((c) => c.ai).length;
  return [
    { what: 'Hours', person: `When you're open: ${Math.round(week)} hours a week`, ai: 'All 168 hours of the week, or only the ones you set' },
    { what: 'Languages', person: 'The ones that person speaks', ai: `On the phone English and ${TONGUES.length} more: ${TONGUES.join(', ')}. Not Yiddish or Hebrew` },
    { what: 'Price of a call', person: 'Paid by the hour, also when nobody calls', ai: calls && spent ? `By use. In this demo ${usd2(spent)} for ${calls} calls this month, about ${usd2(spent / calls)} a call. Your real price our team tells you` : 'By use, only when somebody calls. The price our team tells you' },
    { what: 'How fast it answers', person: w === undefined ? 'When there\'s a minute' : `Here somebody who writes waits about ${long(w)}`, ai: `In a chat after ${a?.delay ?? 5} seconds, you set it. On the phone right away, or when nobody of yours picks up` },
    { what: 'Calls in the last 30 days', person: `${missed} ${missed === 1 ? 'was' : 'were'} missed`, ai: `It picked up ${took}` },
    { what: 'Somebody is upset, or it\'s a hard one', person: 'Better at it', ai: 'It passes that to a person, and it says so' },
  ];
}
const THREE: { id: string; name: string; line: string; does: string[]; sign: LucideIcon }[] = [
  { id: 'sales', name: 'Sales Agent', line: 'Answers whoever asks, finds out what they need, and offers a time.', does: ['Asks what, when and where', 'Offers two free times', 'Leaves the price to you'], sign: Handshake },
  { id: 'desk', name: 'Appointment Scheduler', line: 'Picks up the phone and books on your own calendar.', does: ['Picks up when nobody else does', 'Books one of your free times', 'Sends a text after the call'], sign: CalendarCheck },
  { id: 'reviews', name: 'AI Reputation Manager', line: 'Asks for a review when a job is done, after your yes.', does: ['Starts when a job is marked complete', 'Asks once, never the same one twice in a month', 'Shows it to you first'], sign: Star },
];
/** Made once; pressed again it's opened. Gives back where it stands. */
export function begin(id: string): string { const s = useStore.getState(), was = takenAt(s, id); if (was) return was; if (id !== 'reviews') return take(tplOf(id)!); const b = buildOffice('When a job is done, ask for a review', s), path = `/ai/managed/${s.addOfficeAgent({ ...b.make!, name: 'AI Reputation Manager', on: true }).id}`; tookIt(id, path); return path; }
export function Start() {
  const s = useStore(), nav = useNavigate(), v = s.voiceAgents.find((a) => a.published) ?? s.voiceAgents[0], rows = against(s);
  return (
    <div data-tour="start.page" className="mt-5 space-y-8">
      <section className="flex flex-wrap items-center gap-4 rounded-xl bg-gradient-to-br from-[#ebe9fe] to-[#d9d6fe] p-6"><span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-white text-[#5925dc]"><PhoneCall size={24} /></span><div className="min-w-[220px] flex-1"><h2 className="text-lg font-semibold text-[#42307d]">Hear how it picks up the phone</h2><p className="mt-1 text-sm text-[#53389e]">{v ? `${v.name} answers for ${s.account.name}. Somebody calls, and you read along.` : 'Make a phone agent, and call it once.'}</p></div><Button data-tour="start.call" onClick={() => nav(v ? `/ai/voice/${v.id}` : `/ai/voice/${s.addVoiceAgent({}).id}`)}><PhoneCall size={15} />Start test call</Button></section>
      <section><h2 className="text-lg font-semibold text-ink">Three to begin with</h2><ul className="mt-3 grid gap-4 md:grid-cols-3" data-tour="start.three">{THREE.map((x) => { const at = takenAt(s, x.id); return <li key={x.id} data-id={x.id} className="flex flex-col rounded-xl border border-line p-5 shadow-card"><span className="grid h-10 w-10 place-items-center rounded-lg bg-ai-soft text-[#6938ef]"><x.sign size={20} /></span><b className="mt-3 text-base font-semibold text-ink">{x.name}</b><p className="mt-1 text-sm leading-5 text-ink-muted">{x.line}</p><ul className="mb-4 mt-3 flex-1 space-y-1.5">{x.does.map((w) => <li key={w} className="flex items-start gap-2 text-13 text-ink-strong"><Check size={14} className="mt-0.5 shrink-0 text-good" />{w}</li>)}</ul><Button variant={at ? 'secondary' : 'primary'} aria-label={`${at ? 'Open' : 'Use'} the ${x.name}`} onClick={() => nav(begin(x.id))}>{at ? 'Open it' : 'Use this one'}</Button></li>; })}</ul></section>
      <section><h2 className="text-lg font-semibold text-ink">A person and the AI, side by side</h2><p className="mt-0.5 text-13 text-ink-gray">Counted out of what stands here in {s.account.name}.</p><div className="mt-3 overflow-x-auto rounded-xl border border-line"><table data-tour="start.table" className="w-full text-sm"><thead><tr>{['', 'A person', 'The AI'].map((h) => <th key={h} className="h-10 border-b border-line bg-surface-sunken px-4 text-left font-semibold text-ink-strong">{h}</th>)}</tr></thead><tbody>{rows.map((r) => <tr key={r.what} className="border-b border-line align-top last:border-0"><td className="w-[22%] px-4 py-3 font-medium text-ink">{r.what}</td><td className="w-[33%] px-4 py-3 leading-5 text-ink-muted">{r.person}</td><td className="px-4 py-3 leading-5 text-ink">{r.ai}</td></tr>)}</tbody></table></div></section>
    </div>
  );
}
