/** One phone agent, over the whole window: its job in plain words, what it may do, and a call to try it. Deploy says when it picks up. */
import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, CalendarDays, ChevronDown, Clock, MessageSquareText, Mic, Pencil, PhoneCall, Plus, Rocket, ScrollText, Wrench } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { usePagePath } from '@/components/shell/useShell';
import { useStore } from '@/store/useStore';
import { useFocus } from '@/utils/useFocus';
import type { Hours, ID, VoiceAgent } from '@/types';
import { cx } from '@/utils';
import { Chip, OnOff, Switch, useOpen, Whole } from './parts';
import { KnowledgePick } from './knowledge/Pick';
import { AfterCall, NewAction, Spam, Texts, Tongues, Transfers } from './more/Phone';
import { TalkDrawer } from './TalkDrawer';
import { TestCall } from './TestCall';
import { HOME, picksNow, ZONES, zoneName } from './zone';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const hhmm = (m: number) => `${String(Math.floor((m % 1440) / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`, minutes = (v: string) => { const [h, m] = v.split(':').map(Number); return h * 60 + m; };

export function VoiceAgentPage({ agent }: { agent: VoiceAgent }) {
  const s = useStore(), navigate = useNavigate(), [part, setPart] = useState<'build' | 'deploy'>('build'), [read, setRead] = useState<ID | null>(null), set = (p: Partial<VoiceAgent>) => s.updateVoiceAgent(agent.id, p), session = s.sessions.find((x) => x.callId === read);
  usePagePath('Voice AI');
  useFocus('voice', (id) => { if (id) navigate(`/ai/voice/${id}`); }); useFocus('call', (id) => setRead(id ?? null));
  return (
    <Whole label={agent.name} tour="voice.editor" className="flex-col bg-surface-behind">
      <div className="flex h-14 shrink-0 items-center gap-3 px-4">
        <button type="button" onClick={() => navigate('/ai/voice?tab=agents')} aria-label="Back" data-tour="voice.back" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-ink-strong hover:bg-line"><ArrowLeft size={18} /></button>
        <label className="flex min-w-0 flex-1 items-center gap-1.5"><span className="sr-only">Name of the agent</span><input value={agent.name} onChange={(e) => set({ name: e.target.value })} style={{ width: `${Math.min(34, Math.max(8, agent.name.length + 1))}ch` }} className="min-w-0 max-w-full truncate rounded bg-transparent px-1 text-base font-semibold text-ink outline-none focus:bg-surface" /><Pencil size={14} className="shrink-0 text-ink-gray" /></label>
        <div className="flex shrink-0 overflow-hidden rounded-lg bg-line p-0.5" role="tablist">{([['build', 'Build', Wrench], ['deploy', 'Deploy', Rocket]] as const).map(([id, label, Icon]) => <button key={id} type="button" role="tab" aria-selected={part === id} data-tour={`voice.${id}`} onClick={() => setPart(id)} className={cx('inline-flex h-8 items-center gap-1.5 rounded-md px-4 text-sm font-medium', part === id ? 'bg-surface text-brand-link shadow-xs' : 'text-ink-muted')}><Icon size={14} />{label}</button>)}</div>
        <div className="flex flex-1 items-center justify-end gap-3"><span className={cx('text-13', agent.published ? 'text-good' : 'text-ink-gray')}>{agent.published ? 'It\'s on' : 'It\'s off'}</span><Button className="rounded-lg" variant={agent.published ? 'secondary' : 'primary'} onClick={() => set({ published: !agent.published })} data-tour="voice.publish">{agent.published ? 'Turn off' : 'Publish'}</Button></div>
      </div>
      {part === 'deploy' ? <Deploy agent={agent} set={set} /> : (
        <div className="grid min-h-0 flex-1 gap-2.5 overflow-y-auto px-2.5 pb-2.5 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)_minmax(0,1fr)] md:overflow-hidden lg:grid-cols-[minmax(0,1.9fr)_minmax(0,0.85fr)_minmax(0,1.1fr)] lg:grid-rows-1">
          <Job agent={agent} set={set} /><Actions agent={agent} set={set} /><div className="min-h-[460px] md:min-h-0"><TestCall agent={agent} onCall={setRead} /></div>
        </div>
      )}
      {session && <TalkDrawer key={session.id} session={session} onClose={() => setRead(null)} />}
    </Whole>
  );
}
type Set = (p: Partial<VoiceAgent>) => void;

function Job({ agent, set }: { agent: VoiceAgent; set: Set }) {
  const s = useStore(), tell = s.tellVoice, [words, setWords] = useState(''), last = agent.talk?.[agent.talk.length - 1];
  return (
    <div className="flex min-h-0 flex-col overflow-y-auto rounded-lg bg-surface md:row-span-2 lg:row-span-1">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-4 py-2.5 text-13"><label className="flex items-center gap-2 font-semibold text-ink">Voice<Mic size={14} className="text-ink-gray" /><SelectField label="Voice" className="w-32" value={agent.voice} onChange={(voice) => set({ voice })} options={Array.from(new Set(['Jessica', 'Sarah', 'Daniel', 'Michael', agent.voice])).map((v) => ({ value: v, label: v }))} /></label><label className="flex items-center gap-2 text-ink-muted"><Clock size={14} /><SelectField label="Time zone" className="w-44" value={agent.zone ?? (s.account.timezone || HOME)} onChange={(zone) => set({ zone })} options={ZONES.map(([value, label]) => ({ value, label }))} /></label></div>
      <div className="space-y-4 p-4">
        <label className="block"><span className="text-13 font-semibold text-ink">Its job, in plain words</span><textarea value={agent.job} onChange={(e) => set({ job: e.target.value })} rows={6} data-tour="voice.job" className="field mt-1.5 h-auto py-2.5 leading-[22px]" /></label>
        <div><p className="text-13 font-semibold text-ink">Rules</p><div className="mt-1.5 space-y-2" data-tour="voice.rules">{agent.rules.map((r) => <div key={r}><Chip label={`Take out: ${r}`} onRemove={() => set({ rules: agent.rules.filter((x) => x !== r) })}>{r}</Chip></div>)}{!agent.rules.length && <p className="text-13 text-ink-gray">None yet.</p>}</div></div>
        <form className="rounded-lg border border-line bg-surface-sunken p-3" onSubmit={(e) => { e.preventDefault(); if (words.trim()) { tell(agent.id, words); setWords(''); } }}>
          <label className="block text-13 font-semibold text-ink">Tell it how to behave<span className="mt-2 flex gap-2"><input value={words} onChange={(e) => setWords(e.target.value)} data-tour="voice.tell" placeholder='Like "only at night" or "never say a price"' className="field h-9 font-normal" /><Button type="submit" disabled={!words.trim()} aria-label="Tell it"><Plus size={15} />Tell it</Button></span></label>
          {last?.who === 'ai' && <p className="mt-2 text-13 text-ink-muted" role="status">{last.text}</p>}
        </form>
        <label className="block"><span className="text-13 font-semibold text-ink">Welcome Message <span className="text-bad">*</span></span><span className="mt-1.5 block rounded-t border border-b-0 border-line-strong bg-surface-sunken px-3 py-2 text-13 text-ink-muted">AI speaks first</span><textarea value={agent.greeting} maxLength={190} onChange={(e) => set({ greeting: e.target.value })} rows={2} data-tour="voice.greeting" className="field h-auto rounded-t-none py-2 leading-5" /><span className="mt-1 block text-right text-xs text-ink-gray">{agent.greeting.length} / 190</span></label>
      </div>
    </div>
  );
}

function Fold({ title, line, children, open: first = false }: { title: string; line: string; children: ReactNode; open?: boolean }) {
  const [open, setOpen] = useState(first); return <div className="border-b border-line px-4 py-3.5 last:border-0"><button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-start justify-between gap-2 text-left"><span><span className="block text-sm font-semibold text-ink">{title}</span><span className="block text-13 text-ink-gray">{line}</span></span><ChevronDown size={16} className={cx('mt-0.5 shrink-0 text-ink-gray transition-transform', open && 'rotate-180')} /></button>{open && <div className="mt-3">{children}</div>}</div>;
}
const Act = ({ icon, name, tour, children }: { icon: ReactNode; name: string; tour?: string; children: ReactNode }) => <div className="rounded-lg border border-line p-2.5" data-tour={tour}><span className="inline-flex items-center gap-1.5 rounded bg-brand-soft px-1.5 py-0.5 text-13 font-medium text-brand-link">{icon}{name}</span><div className="mt-2">{children}</div></div>;

function Actions({ agent, set }: { agent: VoiceAgent; set: Set }) {
  const s = useStore(), open = useOpen(), calls = s.sessions.filter((x) => x.agentId === agent.id).length;
  return (
    <div className="min-h-0 overflow-y-auto rounded-lg bg-surface">
      <Fold open title="Actions" line="What your agent can do">
        <p className="mb-2 text-xs font-semibold uppercase text-ink-gray">During the call</p>
        <div className="space-y-2">
          <Act icon={<CalendarDays size={13} />} name="Appointment Booking" tour="voice.booking"><SelectField label="Calendar it books on" className="w-full" value={agent.calendarId ?? ''} onChange={(v) => set({ calendarId: v || undefined })} options={[{ value: '', label: 'Any calendar' }, ...s.calendars.map((c) => ({ value: c.id, label: c.name }))]} /></Act>
          <Transfers agentId={agent.id} />
          <Texts agentId={agent.id} />
          <Act icon={<ScrollText size={13} />} name="Take a message" tour="voice.message"><SelectField label="Who calls back" className="w-full" value={agent.passTo ?? 'u_me'} onChange={(passTo) => set({ passTo })} options={s.users.map((u) => ({ value: u.id, label: `${u.name} calls back` }))} /></Act>
          <Spam agent={agent} set={set} />
          <NewAction />
        </div>
        <p className="mb-2 mt-4 text-xs font-semibold uppercase text-ink-gray">After the call</p>
        <div className="flex items-center justify-between gap-2 rounded-lg border border-line p-2.5 text-sm text-ink"><span className="inline-flex items-center gap-2"><MessageSquareText size={14} className="text-brand" />Text the caller the time</span><OnOff label="Text the caller after the call" on={agent.textAfter} onChange={(textAfter) => set({ textAfter })} tour="voice.textAfter" /></div>
      </Fold>
      <Fold title="Knowledge Base" line="What it answers from"><KnowledgePick agent={agent} onChange={(kb) => set({ kb })} /></Fold>
      <Fold title="Translation" line="Which languages it speaks"><Tongues agent={agent} set={set} /></Fold>
      <Fold title="Post-Call" line="What's left of a call"><AfterCall agent={agent} set={set} /><p className="text-13 leading-5 text-ink-muted">Every word, a summary and what it did stand in the inbox with the customer, and in the logs.</p><button type="button" onClick={() => open({ path: '/ai/logs' })} className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-brand-link hover:underline"><ScrollText size={15} />{calls} {calls === 1 ? 'call' : 'calls'} so far</button></Fold>
    </div>
  );
}

function Deploy({ agent, set }: { agent: VoiceAgent; set: Set }) {
  const s = useStore(), open = useOpen(), now = picksNow(agent, s.account.timezone || HOME), widgets = s.chats, hours: Hours = agent.hours ?? s.account.hours, night: Hours = s.account.hours.map((h, i) => (h && i < 5 ? [h[1], 1440] : null)), day = (i: number, v: [number, number] | null) => set({ hours: hours.map((h, k) => (k === i ? v : h)) });
  return (
    <div className="mx-2.5 mb-2.5 min-h-0 flex-1 overflow-y-auto rounded-lg bg-surface p-6"><div className="mx-auto max-w-[1140px]"><p className="mb-5 text-sm font-medium text-ink-muted">Configure channels, call routing, and working hours.</p><div className="grid items-start gap-4 lg:grid-cols-2"><section className="rounded-lg border border-line"><h2 className="flex items-center gap-2 border-b border-line px-4 py-3 text-sm font-semibold text-ink"><PhoneCall size={16} className="text-brand" />Phone</h2><div className="space-y-5 p-4">
      <div><p className="mb-1.5 text-sm font-medium text-ink-strong">Numbers</p><SelectField tall label="Numbers" className="w-full" value={agent.numberId ?? s.phoneNumbers[0]?.id ?? ''} onChange={(numberId) => set({ numberId })} options={s.phoneNumbers.map((x) => ({ value: x.id, label: `${x.number}, ${x.label}` }))} /><p className="mt-3 flex flex-wrap items-center gap-4 text-sm font-medium"><button type="button" onClick={() => open({ path: '/settings/phones' })} className="flex h-9 items-center gap-1.5 rounded bg-brand-soft px-3 text-brand-link"><Plus size={15} />Buy new number</button><button type="button" onClick={() => open({ path: '/settings/phones' })} className="flex items-center gap-1.5 text-ink-muted hover:text-brand-link">Manage numbers<ArrowUpRight size={14} /></button></p></div>
      <div><h2 className="text-base font-semibold text-ink">Call Routing</h2><p className="mt-0.5 text-13 text-ink-gray">When does it pick up?</p><div className="mt-2.5 grid gap-3 sm:grid-cols-2">{([['always', 'Answer Calls Directly', 'It picks up every call, right away.'], ['backup', 'Use as Backup', 'It picks up when nobody of yours does.']] as const).map(([id, a, b]) => <button key={id} type="button" aria-pressed={agent.answers === id} data-tour={`voice.answers.${id}`} onClick={() => set({ answers: id })} className={cx('rounded-lg border p-3.5 text-left', agent.answers === id ? 'border-brand bg-brand-soft' : 'border-line-strong hover:bg-surface-sunken')}><span className="block text-sm font-semibold text-ink">{a}</span><span className="mt-0.5 block text-13 text-ink-gray">{b}</span></button>)}</div></div>
      <div><h2 className="text-base font-semibold text-ink">Working Hours</h2><div className="mt-2.5"><Switch label="Working Hours" value={agent.hours ? 'own' : 'all'} onChange={(v) => set({ hours: v === 'all' ? undefined : [...s.account.hours] })} options={[{ id: 'all', label: 'All Hours' }, { id: 'own', label: 'Custom Schedule' }]} tour="voice.hours" /></div><label className="mt-3 flex flex-wrap items-center gap-2 text-sm font-medium text-ink-strong">Time zone<SelectField label="Time zone of the hours" className="w-48" value={agent.zone ?? (s.account.timezone || HOME)} onChange={(zone) => set({ zone })} options={ZONES.map(([value, label]) => ({ value, label }))} /></label><p data-tour="voice.now" className={cx('mt-2 text-13', now.on ? 'text-good' : 'text-ink-gray')}>{now.line}{agent.hours ? ` The hours below are ${zoneName(agent.zone ?? s.account.timezone)}.` : ''}</p>
        {agent.hours && <><div className="mt-3 flex flex-wrap gap-2"><Button size="sm" variant="secondary" onClick={() => set({ hours: night })}>Only after you close</Button><Button size="sm" variant="secondary" onClick={() => set({ hours: [...s.account.hours] })}>While you're open</Button></div>
          <ul className="mt-3 divide-y divide-line rounded-lg border border-line">{DAYS.map((name, i) => { const h = hours[i]; return <li key={name} className="flex h-12 items-center gap-3 px-3.5 text-sm"><OnOff on={!!h} label={`${name}: it picks up`} onChange={(on) => day(i, on ? s.account.hours[i] ?? [540, 780] : null)} /><span className="w-24 text-ink">{name}</span>{h ? <span className="flex items-center gap-2 text-ink-muted"><input type="time" aria-label={`${name}, from`} value={hhmm(h[0])} onChange={(e) => e.target.value && day(i, [minutes(e.target.value), h[1]])} className="field w-32" />to{h[1] >= 1440 ? <span className="w-32 px-2.5">midnight</span> : <input type="time" aria-label={`${name}, until`} value={hhmm(h[1])} onChange={(e) => e.target.value && day(i, [h[0], minutes(e.target.value)])} className="field w-32" />}</span> : <span className="text-ink-gray">It doesn't pick up</span>}</li>; })}</ul></>}
      </div>
    </div></section>
      <section className="rounded-lg border border-line"><h2 className="flex items-center gap-2 border-b border-line px-4 py-3 text-sm font-semibold text-ink"><MessageSquareText size={16} className="text-good" />Widgets</h2><div className="p-4"><p className="mb-1.5 text-sm font-medium text-ink-strong">Chat widgets</p><p className="mb-3 text-13 text-ink-gray">Whoever is on your website presses Call and talks with it right there.</p><div className="divide-y divide-line rounded-lg border border-line">{widgets.map((w) => { const on = w.kind === 'voice' || w.kind === 'all'; return <label key={w.id} className="flex min-h-[46px] items-center gap-3 px-3.5 text-sm text-ink-strong"><span className="min-w-0 flex-1 truncate">{w.name}</span><OnOff on={on} label={`${w.name}: it answers calls`} onChange={(v) => s.changeIn('chats', w.id, { kind: v ? 'all' : 'live' })} /></label>; })}{!widgets.length && <p className="px-3.5 py-4 text-sm text-ink-gray">No chat widgets connected</p>}</div><p className="mt-3 flex flex-wrap items-center gap-4 text-sm font-medium"><button type="button" onClick={() => open({ path: '/sites?tab=chat-widget' })} className="flex h-9 items-center gap-1.5 rounded bg-brand-soft px-3 text-brand-link"><Plus size={15} />Create new widget</button><button type="button" onClick={() => open({ path: '/sites?tab=chat-widget' })} className="flex items-center gap-1.5 text-ink-muted hover:text-brand-link">Manage widgets<ArrowUpRight size={14} /></button></p></div></section>
    </div></div></div>
  );
}
