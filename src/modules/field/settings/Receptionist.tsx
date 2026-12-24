/** The AI that answers for field services, made in five steps. What comes out is a real chat agent: it also stands under Conversation AI. */
import { useState, type ReactNode } from 'react';
import { ArrowRight, AudioLines, Check, FlaskConical, MessageSquareText, Phone, type LucideIcon } from 'lucide-react';
import type { Channel, ChatAgent, ID } from '@/types';
import { useGo } from '@/components/shell/useGo';
import { Button } from '@/components/ui/primitives';
import { useStore } from '@/store/useStore';
import { baseName } from '@/store/ai';
import { AGENT_CHANNELS, ChannelMark, channelName, Face, MODES, Switch as Choice, TalkField, useBottom } from '@/modules/ai/parts';
import { tryReply, tryWords } from '@/modules/ai/tries';
import { cx } from '@/utils';
import { box, Field } from '../bits';
import { act, useField } from '../useField';
import { Flip } from './kit';

const STEPS = [['Agent overview', 'Name the agent that answers questions about your services, prices and service areas.'], ['Business details', 'Your business identity, location, and contact details.'], ['Business skills', 'Pick how your agent should help customers, then teach it the details.'], ['Agent config', 'Customize agent behavior and chat handling.'], ['Review & configure channel', 'Confirm your setup, configure each channel, then save the agent.']] as const;
const TYPES: [string, string, LucideIcon, boolean][] = [['Chat only', 'AI handles SMS, web chat & social messages', MessageSquareText, true], ['Voice only', 'AI handles inbound & outbound calls', Phone, false], ['Voice + Chat', 'Full omnichannel — calls, SMS, chat & social', AudioLines, false]];
const NOPRICE = 'Never say a price', SHORT = 'Answer in one short sentence.', noPrice = (r: string) => /never.*pric/i.test(r) && !/isn't on/i.test(r);

interface Plan { name: string; business: string; phone: string; street: string; town: string; prices: boolean; books: boolean; calendarId: ID; hands: boolean; handoverTo: ID; kb: ID; short: boolean; delay: number; rules: string; channels: Channel[]; mode: ChatAgent['mode'] }
/** What stands on the agent now, or what a new one begins with. */
function planOf(a?: ChatAgent): Plan {
  const s = act(), office = s.users.find((u) => !u.field && !u.isCurrentUser) ?? s.users[0], x = s.account;
  return { name: a?.name ?? '', business: x.name, phone: x.phone, street: x.street, town: x.town, prices: !a?.rules.some(noPrice), books: a ? !!a.calendarId : true, calendarId: a?.calendarId ?? s.calendars[0]?.id ?? '', hands: a ? !!a.handoverTo : true, handoverTo: a?.handoverTo ?? office.id, kb: a?.kb ?? s.bases[0]?.id ?? '', short: a ? a.role.includes(SHORT) : true, delay: a?.delay ?? 5, rules: (a?.rules ?? ["Never give a price that isn't on the list", 'Somebody is angry: give it to a person right away']).filter((r) => !noPrice(r)).join('\n'), channels: a?.channels ?? ['sms', 'webchat'], mode: a?.mode ?? 'off' };
}

export function Receptionist() {
  const d = useField(), s = useStore(), go = useGo(), agent = s.chatAgents.find((a) => a.id === d.rules.receptionist), [step, setStep] = useState(0), [p, setP] = useState<Plan>(() => planOf(agent)), [done, setDone] = useState(false), put = (x: Partial<Plan>) => { setP((o) => ({ ...o, ...x })); setDone(false); };
  const was = planOf(agent), changed = !agent || JSON.stringify(was) !== JSON.stringify(p), ready = !!p.name.trim() && !!p.business.trim();
  const save = () => {
    const x = act(), a = x.account; if (p.business.trim() !== a.name || p.phone !== a.phone || p.street !== a.street || p.town !== a.town) x.setAccount({ ...(p.business.trim() !== a.name ? { name: p.business.trim() } : {}), phone: p.phone, street: p.street, town: p.town });
    const areas = x.areas.map((z) => z.name).join(', '), role = `You answer for ${p.business.trim()}. ${a.trade}.${areas ? ` We go to ${areas}.` : ''}${p.short ? ` ${SHORT}` : ''}`, patch: Partial<ChatAgent> = { name: p.name.trim(), role, calendarId: p.books ? p.calendarId || undefined : undefined, handoverTo: p.hands ? p.handoverTo : undefined, kb: p.kb || undefined, delay: p.delay, channels: p.channels, mode: p.mode, rules: [...p.rules.split('\n').map((r) => r.trim()).filter(Boolean), ...(p.prices ? [] : [NOPRICE])] };
    if (agent) x.updateChatAgent(agent.id, patch); else { const n = x.addChatAgent({ ...patch, goals: ['Find out what the customer needs', 'Answer questions about services, prices and service areas', ...(p.books ? ['Offer a time and book it'] : [])] }); x.setFieldRules({ receptionist: n.id }); }
  };
  const next = () => { save(); if (step < 4) setStep(step + 1); else setDone(true); };
  return (
    <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]" data-tour="field.receptionist">
      <section className="rounded-lg border border-line bg-surface shadow-card">
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4"><span><h2 className="text-base font-semibold text-ink">{agent ? agent.name : 'Create new agent'}</h2><p className="mt-0.5 text-13 text-ink-gray">Configure your AI agent's skills, identity, and settings.</p></span><Button variant="secondary" disabled={!agent} onClick={() => go('/ai/logs')}>Logs</Button></div>
        <div className="grid gap-6 p-5 sm:grid-cols-[210px_minmax(0,1fr)]">
          <ol>{STEPS.map(([t, line], i) => <li key={t} className="relative flex gap-3 pb-5 last:pb-0">{i < 4 && <i className={cx('absolute bottom-0 left-[11px] top-7 w-0.5', i < step ? 'bg-brand' : 'bg-line')} />}<button type="button" disabled={!agent && i > step} aria-current={i === step ? 'step' : undefined} data-tour={`field.receptionist.step.${i + 1}`} onClick={() => setStep(i)} className="flex items-start gap-3 text-left"><span className={cx('grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-semibold', i === step ? 'bg-brand text-white' : i < step || agent ? 'border border-brand text-brand' : 'border border-line-strong text-ink-gray')}>{i !== step && (i < step || agent) ? <Check size={14} /> : i + 1}</span><span><b className="block text-sm font-semibold text-ink">{t}</b><span className="mt-0.5 block text-13 text-ink-gray">{line}</span></span></button></li>)}</ol>
          <div className="min-w-0"><h3 className="text-[15px] font-semibold text-ink">{STEPS[step][0]}</h3><p className="mb-4 mt-0.5 text-13 text-ink-gray">{STEPS[step][1]}</p>
            {step === 0 ? <Overview p={p} put={put} /> : step === 1 ? <Business p={p} put={put} /> : step === 2 ? <Skills p={p} put={put} /> : step === 3 ? <Config p={p} put={put} /> : <Review p={p} put={put} />}
            {done && agent && <p role="status" className="mt-4 flex flex-wrap items-center gap-x-3 rounded-lg bg-good-soft px-3.5 py-2.5 text-sm text-good"><span className="flex-1">{agent.name} is saved. {MODES.find((m) => m.id === agent.mode)!.line}</span><button type="button" className="font-semibold hover:underline" data-tour="field.receptionist.open" onClick={() => go(`/ai/conversation/${agent.id}`)}>Open it</button></p>}</div>
        </div>
        <div className="flex items-center gap-2.5 border-t border-line px-5 py-3.5"><Button variant="secondary" disabled={!step} onClick={() => setStep(step - 1)}>Back</Button><Button variant="secondary" className="ml-auto" disabled={!ready || !changed} data-tour="field.receptionist.save" onClick={() => { save(); if (step === 4) setDone(true); }}>Save</Button><Button disabled={!ready || (step === 4 && !p.channels.length)} data-tour="field.receptionist.next" onClick={next}>{step < 4 ? <>Save & Next<ArrowRight size={15} /></> : 'Save agent'}</Button></div>
      </section>
      <Test agent={agent} named={!!p.name.trim()} />
    </div>
  );
}
type Step = { p: Plan; put: (x: Partial<Plan>) => void };
const Card = ({ children }: { children: ReactNode }) => <div className="space-y-4 rounded-lg border border-line p-4">{children}</div>;

const Overview = ({ p, put }: Step) => (
  <div className="space-y-4"><Card><Field label="Agent name" must><input className={box} data-tour="field.receptionist.name" value={p.name} placeholder="e.g. Aria, Alex, Riley" onChange={(e) => put({ name: e.target.value })} /></Field></Card>
    <Card><div><b className="block text-sm font-semibold text-ink">Agent type</b><span className="text-13 text-ink-gray">Which channels should the AI agent handle.</span></div>{TYPES.map(([name, line, Icon, can]) => <div key={name} aria-disabled={!can} className={cx('flex items-center gap-3 rounded-lg border p-3', can ? 'border-[#84adff] bg-[#f5f8ff]' : 'border-line opacity-50')}><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-soft text-brand"><Icon size={16} /></span><span className="min-w-0 flex-1"><b className="block text-sm font-medium text-ink">{name}</b><span className="block text-13 text-ink-gray">{line}</span></span><i className={cx('h-4 w-4 shrink-0 rounded-full border', can ? 'border-[5px] border-brand' : 'border-line-strong bg-[#f2f4f7]')} /></div>)}</Card></div>
);
const Business = ({ p, put }: Step) => <Card><Field label="Business name" must><input className={box} value={p.business} onChange={(e) => put({ business: e.target.value })} /></Field><Field label="Phone"><input className={box} value={p.phone} onChange={(e) => put({ phone: e.target.value })} /></Field><div className="grid gap-3 sm:grid-cols-2"><Field label="Street"><input className={box} value={p.street} onChange={(e) => put({ street: e.target.value })} /></Field><Field label="Town"><input className={box} value={p.town} onChange={(e) => put({ town: e.target.value })} /></Field></div><p className="text-13 text-ink-gray">The same as in your Business Profile. A change here changes it everywhere.</p></Card>;

function Skills({ p, put }: Step) {
  const s = useStore(), pick = (label: string, value: string, on: (v: string) => void, options: { id: string; name: string }[]) => <select aria-label={label} className={`${box} mb-2`} value={value} onChange={(e) => on(e.target.value)}>{options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select>;
  return (
    <Card>
      <Flip label="Say prices" line="From your price list. Off: it says that the office answers that." on={p.prices} tour="field.receptionist.prices" onChange={(prices) => put({ prices })} />
      <Flip label="Offer and book a time" line="Only hours that are free." on={p.books} onChange={(books) => put({ books })} />{p.books && pick('Calendar it books on', p.calendarId, (calendarId) => put({ calendarId }), s.calendars)}
      <Flip label="Hand over to a person" line="When it has no answer, or somebody isn't happy." on={p.hands} onChange={(hands) => put({ hands })} />{p.hands && pick('Who gets it', p.handoverTo, (handoverTo) => put({ handoverTo }), s.users)}
      {s.bases.length > 0 && <Field label="Knowledge base" hint="The questions and answers it knows.">{pick('Knowledge base', p.kb, (kb) => put({ kb }), s.bases.map((b) => ({ id: b.id, name: baseName(b, s) })))}</Field>}
    </Card>
  );
}
const Config = ({ p, put }: Step) => <Card><Flip label="Short answers" line="One sentence, nothing around it." on={p.short} onChange={(short) => put({ short })} /><Field label="Reply delay in seconds"><input type="number" min={0} max={600} className={`${box} !w-28`} value={p.delay} onChange={(e) => put({ delay: Math.max(0, Math.min(600, Number(e.target.value) || 0)) })} /></Field><Field label="Rules" hint="One in a line, in plain words."><textarea className={`${box} h-32 resize-none py-2`} data-tour="field.receptionist.rules" value={p.rules} onChange={(e) => put({ rules: e.target.value })} /></Field></Card>;

function Review({ p, put }: Step) {
  const s = useStore(), l: [string, string][] = [['Agent', p.name || 'No name yet'], ['Business', `${p.business}, ${p.town}`], ['Prices', p.prices ? 'Says them' : "Doesn't say them"], ['Books on', p.books ? s.calendars.find((c) => c.id === p.calendarId)?.name ?? 'Any calendar' : "Doesn't book"], ['Hands over to', p.hands ? s.users.find((u) => u.id === p.handoverTo)?.name ?? '' : 'Nobody']];
  return (
    <div className="space-y-4"><Card><dl className="space-y-2 text-sm">{l.map(([a, b]) => <div key={a} className="flex justify-between gap-4"><dt className="text-ink-gray">{a}</dt><dd className="text-right text-ink">{b}</dd></div>)}</dl></Card>
      <Card><div><b className="block text-sm font-semibold text-ink">Channels</b><span className="text-13 text-ink-gray">Where it answers.</span></div><div className="flex flex-wrap gap-2">{AGENT_CHANNELS.map((c) => { const on = p.channels.includes(c); return <button key={c} type="button" aria-pressed={on} data-tour={`field.receptionist.channel.${c}`} onClick={() => put({ channels: on ? p.channels.filter((x) => x !== c) : [...p.channels, c] })} className={cx('inline-flex h-9 items-center gap-2 rounded-md border pl-1.5 pr-3 text-13 font-medium', on ? 'border-[#84adff] bg-brand-soft text-brand-link' : 'border-line-strong text-ink-muted hover:bg-surface-sunken')}><ChannelMark channel={c} size={22} />{channelName(c)}</button>; })}</div>
        <div><Choice label="Mode" value={p.mode} onChange={(mode) => put({ mode })} options={MODES} tour="field.receptionist.mode" /><p className="mt-2 text-13 text-ink-gray">{MODES.find((m) => m.id === p.mode)!.line}</p></div></Card></div>
  );
}

/** Him as the customer. It answers out of the services, the hours and the knowledge base. Nothing goes out. */
function Test({ agent, named }: { agent?: ChatAgent; named: boolean }) {
  const said = agent?.tries ?? [], ref = useBottom(said.length), { services } = useField(), one = services.find((s) => s.price > 0), ask = (w: string) => { if (agent) { tryWords(agent.id, w); tryReply(agent.id); } };
  return (
    <section className="flex min-h-[420px] flex-col rounded-lg border border-line bg-surface shadow-card" data-tour="field.receptionist.test">
      <p className="flex items-center gap-2 border-b border-line px-4 py-4 text-sm font-semibold text-ink"><FlaskConical size={16} className="text-ink-gray" />Test your agent</p>
      {!agent ? <div className="flex flex-1 flex-col items-center justify-center gap-1 px-5 py-10 text-center"><span className="mb-3 grid h-11 w-11 place-items-center rounded-lg bg-[#f2f4f7] text-ink-gray"><FlaskConical size={20} /></span><b className="text-base font-semibold text-ink">Add agent details to start testing</b><span className="text-13 text-ink-gray">Complete these items to start testing.</span><span className="mt-4 flex w-full max-w-[260px] items-center gap-3 rounded-lg border border-line px-3 py-2.5 text-left text-sm text-ink"><span className={cx('grid h-6 w-6 place-items-center rounded-full text-xs font-semibold', named ? 'bg-good-soft text-good' : 'bg-brand-soft text-brand')}>{named ? <Check size={14} /> : 1}</span>{named ? 'Press Save & Next' : 'Add agent name'}</span></div> : <>
        <div ref={ref} className="max-h-[440px] min-h-0 flex-1 space-y-3 overflow-y-auto p-4">{!said.length && <p className="py-4 text-center text-13 text-ink-gray">Write to it the way a customer does. Nothing goes out.</p>}{said.map((t, i) => (t.who === 'you' ? <p key={i} className="ml-auto w-fit max-w-[88%] rounded-lg bg-brand px-3 py-2 text-sm text-white">{t.text}</p> : <div key={i}><p className="flex items-start gap-2"><Face name={agent.name} size={22} /><span className="rounded-lg bg-[#f2f4f7] px-3 py-2 text-sm text-ink">{t.text}</span></p>{t.note && <p className="ml-7 mt-1 text-xs text-ink-gray">{t.note}</p>}</div>))}
          {!said.length && <div className="flex flex-wrap justify-center gap-2">{[one && `How much is ${one.name}?`, 'Can somebody come tomorrow?'].filter((x): x is string => !!x).map((q) => <button key={q} type="button" onClick={() => ask(q)} className="rounded-full border border-line-strong px-3 py-1.5 text-13 font-medium text-ink-strong hover:bg-surface-sunken">{q}</button>)}</div>}</div>
        <div className="p-3"><TalkField label="Write as a customer" placeholder="Write as a customer..." onSend={ask} tour="field.receptionist.ask" /></div></>}
    </section>
  );
}
