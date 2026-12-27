/** One chat agent, over the whole window. Left: tell it what to do, or try it as a customer. Right: what it is now. */
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Check, ChevronDown, FlaskConical, Inbox, MessageSquareText, Pencil, Plus, RotateCcw, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { Modal } from '@/components/ui/Modal';
import { Popover } from '@/modules/dashboard/Popover';
import { usePagePath } from '@/components/shell/useShell';
import { useStore } from '@/store/useStore';
import { useFocus } from '@/utils/useFocus';
import type { Channel, ChatAgent, ID } from '@/types';
import { cx } from '@/utils';
import { useAnswers } from './answers';
import { waiting } from './ask';
import { nameOf } from './askRead';
import { Acts, Boundaries, FlowList, Starters } from './more/Chat';
import { isNever } from './more/mind';
import { noPrice, tryReply, tryWords, useAsk } from './tries';
import { KnowledgePick } from './knowledge/Pick';
import { AGENT_CHANNELS, ChannelMark, channelName, Chip, Face, MODES, Pill, Switch, TalkField, useBottom, useOpen, Whole } from './parts';

/** Opens on what was done last: told something, or tried. */
const last = (a: ChatAgent) => { const t = a.tries?.[a.tries.length - 1]; return t && +new Date(a.updatedAt) - +new Date(t.at) < 1500 ? 'test' : 'change'; };

export function ChatAgentPage({ agent }: { agent: ChatAgent }) {
  const s = useStore(), navigate = useNavigate(), [side, setSide] = useState<'change' | 'test'>(last(agent)), [recent, setRecent] = useState(false), tried = agent.tries?.length ?? 0, told = agent.talk.length, was = useRef({ tried, told });
  useEffect(() => { if (tried > was.current.tried) setSide('test'); else if (told > was.current.told) setSide('change'); was.current = { tried, told }; }, [tried, told]);
  usePagePath('Conversation AI');
  useFocus('agent', (id) => { if (id) navigate(`/ai/conversation/${id}`); });
  return (
    <Whole label={agent.name} tour="ai.agentEditor" className="flex-col overflow-y-auto md:flex-row md:overflow-hidden">
      <div className="flex min-h-[560px] flex-col md:min-h-0 md:w-1/2 md:border-r md:border-line">
        <div className="flex h-[60px] shrink-0 items-center justify-between gap-3 px-5">
          <button type="button" onClick={() => navigate('/ai/conversation?tab=agents')} data-tour="ai.back" className="-ml-2 inline-flex h-9 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-ink-strong hover:bg-surface-sunken"><ArrowLeft size={16} />Back</button>
          <Popover open={recent} setOpen={setRecent} width="w-64" trigger={<Button variant="secondary" className="rounded-lg" onClick={() => setRecent(!recent)}>Recent agents<ChevronDown size={15} /></Button>}>
            {s.chatAgents.map((a) => <button key={a.id} type="button" onClick={() => { setRecent(false); navigate(`/ai/conversation/${a.id}`); }} className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm text-ink-strong hover:bg-surface-sunken"><Face name={a.name} size={22} /><span className="min-w-0 flex-1 truncate">{a.name}</span>{a.id === agent.id && <Check size={15} className="text-brand" />}</button>)}
          </Popover>
        </div>
        <div className="flex justify-center px-5 pb-2"><Switch label="Change it or test it" value={side} onChange={setSide} tour="ai.sides" options={[{ id: 'change', label: 'Tell it what to do' }, { id: 'test', label: 'Test agent' }]} /></div>
        {side === 'change' ? <Change agent={agent} onTest={() => setSide('test')} /> : <Test agent={agent} onTell={() => setSide('change')} />}
      </div>
      <Settings agent={agent} onTest={() => setSide('test')} />
    </Whole>
  );
}

/** The talk that makes it. It asks back when something's missing. */
function Change({ agent, onTest }: { agent: ChatAgent; onTest: () => void }) {
  const tell = useStore((s) => s.tellAgent), box = useBottom(agent.talk.length), last = agent.talk[agent.talk.length - 1], say = (w: string) => tell(agent.id, w);
  return (
    <>
      <div ref={box} className="min-h-0 flex-1 overflow-y-auto px-5 py-3"><div className="mx-auto max-w-[420px] space-y-4">
        {agent.talk.map((t, i) => t.who === 'you'
          ? <p key={i} className="ml-auto w-fit max-w-[88%] rounded-lg bg-[#f2f4f7] px-3.5 py-2.5 text-sm leading-[21px] text-ink">{t.text}</p>
          : <div key={i} className="text-sm leading-[22px] text-ink">{t.picks?.length ? <div className="rounded-lg border border-line p-3"><p className="font-medium">{t.text}</p><div className="mt-2.5 flex flex-wrap gap-2">{t.picks.map((p) => <button key={p} type="button" disabled={i !== agent.talk.length - 1} onClick={() => say(p)} className="min-h-7 rounded-md border border-line-strong bg-surface px-2.5 py-1 text-left text-13 text-ink-strong hover:bg-surface-sunken disabled:border-line disabled:text-ink-gray disabled:hover:bg-surface">{p}</button>)}</div></div> : t.text}</div>)}
        {!last?.picks?.length && <div className="flex flex-wrap gap-2 pt-1">
          <Pill onClick={onTest} icon={<FlaskConical size={14} />} tour="ai.testPill">Test agent</Pill>
          {agent.mode !== 'auto' && <Pill onClick={() => say('Turn on auto-pilot')}>Turn on auto-pilot</Pill>}
          {agent.mode !== 'suggest' && <Pill onClick={() => say('Write the answer, and I press send')}>Write it, and I press send</Pill>}
          {!agent.rules.some(noPrice) && <Pill onClick={() => say('Never say a price')}>Never say a price</Pill>}
          {!/one short sentence/.test(agent.role) && <Pill onClick={() => say('Keep the answers short')}>Set replies to concise</Pill>}
        </div>}
      </div></div>
      <div className="px-5 pb-5 pt-2"><TalkField className="mx-auto max-w-[460px]" label="What to change" placeholder="Describe what you want to change..." onSend={say} tour="ai.tell" rows={2} /></div>
    </>
  );
}

/** Him as the customer. It answers for real, out of the services, the hours and the answers in here. Nothing is sent to anybody. */
function Test({ agent, onTell }: { agent: ChatAgent; onTell: () => void }) {
  const s = useStore(), { busy, ask } = useAsk(agent.id), said = agent.tries ?? [], box = useBottom(`${said.length}${busy}`);
  const paid = s.products.find((p) => p.price > 0), again = [...said].reverse().find((x) => x.who === 'you')?.text, tries = [paid && `How much is ${paid.name}?`, 'Can I come in tomorrow?', s.gaps.find((g) => !g.answer)?.q, 'I want to talk to a person'].filter((x): x is string => !!x);
  return (
    <>
      <div ref={box} className="min-h-0 flex-1 overflow-y-auto px-5 py-3"><div className="mx-auto max-w-[420px] space-y-3">
        {!said.length && <p className="py-3 text-center text-sm text-ink-gray">Write to it the way a customer does. It answers as it would answer them, and nothing goes out.</p>}
        {said.map((t, i) => t.who === 'you' ? <p key={i} className="ml-auto w-fit max-w-[88%] rounded-lg bg-brand px-3.5 py-2.5 text-sm leading-[21px] text-white">{t.text}</p> : (
          <div key={i} className="max-w-[92%]">
            <p className="flex items-start gap-2"><Face name={agent.name} size={24} /><span className="rounded-lg bg-[#f2f4f7] px-3.5 py-2.5 text-sm leading-[21px] text-ink">{t.text}</span></p>
            {t.note && <p className="ml-8 mt-1.5 text-13 text-ink-gray">{t.note}</p>}
            {t.gap && <Teach gapId={t.gap} onKnown={() => ask(said[i - 1]?.text ?? '')} />}
          </div>))}
        {busy && <p className="ml-8 text-sm text-ink-gray" role="status">Writing...</p>}
        <div className="flex flex-wrap gap-2 pt-1">
          {said.length ? <>{again && !busy && <Pill onClick={() => ask(again)} icon={<RotateCcw size={13} />} tour="ai.askAgain">Ask that again</Pill>}<Pill onClick={onTell} icon={<Pencil size={13} />}>Tell it how to behave</Pill><Pill onClick={() => s.updateChatAgent(agent.id, { tries: [] })}>Start over</Pill></> : tries.map((q) => <Pill key={q} onClick={() => ask(q)}>{q}</Pill>)}
        </div>
      </div></div>
      <div className="px-5 pb-5 pt-2"><TalkField className="mx-auto max-w-[460px]" label="Write as a customer" placeholder="Write as a customer..." onSend={ask} disabled={busy} tour="ai.test" rows={2} /></div>
    </>
  );
}
function Teach({ gapId, onKnown }: { gapId: ID; onKnown: () => void }) {
  const gap = useStore((s) => s.gaps.find((g) => g.id === gapId)), answer = useStore((s) => s.answerGap), [words, setWords] = useState(''), [now, setNow] = useState(false); if (!gap) return null;
  if (gap.answer) return <p className="ml-8 mt-1.5 text-13 text-ink-gray">Now it knows: "{gap.answer}" {now && <button type="button" onClick={() => { setNow(false); onKnown(); }} className="font-medium text-brand-link hover:underline">Ask again</button>}</p>;
  return (
    <form className="ml-8 mt-2 rounded-lg border border-line p-3" onSubmit={(e) => { e.preventDefault(); if (words.trim()) { answer(gapId, words); setNow(true); } }}>
      <label className="block text-13 text-ink-muted">It doesn't know this one. Type the answer once, and it knows it everywhere.<input value={words} onChange={(e) => setWords(e.target.value)} className="field mt-2" data-tour="ai.teach" placeholder="The answer" /></label>
      <Button type="submit" size="sm" className="mt-2" disabled={!words.trim()}>Teach it</Button>
    </form>
  );
}

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => <div className="flex flex-col gap-2 py-3 lg:flex-row lg:gap-4"><span className="w-[110px] shrink-0 pt-1.5 text-13 font-semibold text-ink">{label}</span><div className="min-w-0 flex-1">{children}</div></div>;

function Settings({ agent, onTest }: { agent: ChatAgent; onTest: () => void }) {
  const s = useStore(), open = useOpen(), set = (p: Partial<ChatAgent>) => s.updateChatAgent(agent.id, p), [rule, setRule] = useState(''), [ask, setAsk] = useState(false), [more, setMore] = useState(false);
  const flip = (c: Channel) => set({ channels: agent.channels.includes(c) ? agent.channels.filter((x) => x !== c) : [...agent.channels, c] });
  const drafts = s.messages.filter((m) => m.draft && m.auto === agent.name), drafted = new Set(drafts.map((m) => m.conversationId)), wait = waiting(s).filter((x) => agent.channels.includes(x.last.channel) && !drafted.has(x.talk.id)), writes = useAnswers(agent.id), answerAll = () => { setAsk(false); writes.go(); };
  return (
    <div className="flex min-h-0 flex-1 flex-col bg-surface-sunken md:w-1/2">
      <div className="flex h-[60px] shrink-0 items-center justify-between gap-3 px-5"><span className="inline-flex items-center gap-1.5 text-13 text-ink-gray"><Check size={14} className="text-good" />Saved as you go</span><Button variant="secondary" className="rounded-lg border-brand text-brand-link" onClick={onTest} data-tour="ai.testAgent"><FlaskConical size={15} />Test agent</Button></div>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-10">
        <div className="flex items-center gap-3 border-b border-line pb-4"><Face name={agent.name} size={44} /><label className="min-w-0 flex-1"><span className="sr-only">Name of the agent</span><input value={agent.name} onChange={(e) => set({ name: e.target.value })} data-tour="ai.agentName" className="w-full rounded bg-transparent px-1 text-2xl font-semibold text-ink outline-none focus:bg-surface" /></label></div>

        <Row label="Outbound"><Starters agentId={agent.id} /></Row>
        <div className="border-t border-line" />
        <Row label="Inbound"><div className="flex flex-wrap gap-2">{AGENT_CHANNELS.map((c) => { const on = agent.channels.includes(c); return <button key={c} type="button" aria-pressed={on} onClick={() => flip(c)} data-tour={`ai.channel.${c}`} className={cx('inline-flex h-8 items-center gap-1.5 rounded-md pl-1.5 pr-3 text-13 font-medium', on ? 'bg-brand-soft text-brand-link' : 'text-ink-gray hover:bg-line/60')}><ChannelMark channel={c} size={20} />{channelName(c)}</button>; })}</div></Row>
        <div className="border-t border-line" />
        <Row label="Mode">
          <Switch label="Mode" value={agent.mode} onChange={(mode) => set({ mode })} options={MODES} tour="ai.mode" /><p className="mt-2 text-13 text-ink-gray">{MODES.find((m) => m.id === agent.mode)?.line}</p>
          {agent.mode !== 'off' && (drafts.length > 0 || wait.length > 0 || writes.done.length > 0) && <div className="mt-2.5 space-y-2 rounded-lg border border-line bg-surface p-3 text-13 text-ink-muted">
            {drafts.length > 0 && <div className="flex flex-wrap items-center gap-x-3 gap-y-1"><Inbox size={15} className="text-brand" /><span className="min-w-0 flex-1">{drafts.length} {drafts.length === 1 ? 'answer waits' : 'answers wait'} in the inbox for your press on send: {drafts.slice(0, 3).map((m) => nameOf(s, s.conversations.find((c) => c.id === m.conversationId)?.contactId)).join(', ')}</span><button type="button" data-tour="ai.drafts" onClick={() => open({ path: '/conversations', focus: ['conversation', drafts[drafts.length - 1].conversationId] })} className="font-semibold text-brand-link hover:underline">Open the inbox</button></div>}
            {(writes.now || writes.done.length > 0) && <ol data-tour="ai.written" className="space-y-1.5">{writes.done.map((d) => <li key={d.id} className="animate-in rounded-md bg-surface-sunken px-3 py-2"><button type="button" onClick={() => open({ path: '/conversations', focus: ['conversation', d.id] })} className="block w-full text-left"><b className="font-semibold text-ink">{d.name}</b><span className="line-clamp-2 text-ink-muted">{d.text}</span></button></li>)}{writes.now && <li role="status" className="animate-pulse px-3 py-1 text-ink-gray">Writing to {writes.now}...</li>}</ol>}
            {wait.length > 0 && !writes.now && <div className="flex flex-wrap items-center gap-x-3 gap-y-1"><MessageSquareText size={15} className="text-ink-gray" /><span className="min-w-0 flex-1">{wait.length} {wait.length === 1 ? 'customer still waits' : 'customers still wait'} for an answer here.</span><button type="button" data-tour="ai.answerWaiting" onClick={() => (agent.mode === 'auto' && wait.length > 1 ? setAsk(true) : answerAll())} className="font-semibold text-brand-link hover:underline">{agent.mode === 'auto' ? 'Let it answer them' : 'Let it write the answers'}</button></div>}
          </div>}
          {agent.mode === 'suggest' && !drafts.length && !wait.length && <button type="button" onClick={() => open({ path: '/conversations' })} className="mt-1 text-13 font-medium text-brand-link hover:underline">Its answers wait in the inbox</button>}
        </Row>
        <Row label="Actions"><div className="space-y-3">
          <div><p className="flex items-center gap-2 text-sm text-ink"><CalendarDays size={15} className="text-brand" />Appointment Booking</p><SelectField label="Calendar it books on" className="ml-6 mt-1.5 w-56" value={agent.calendarId ?? ''} onChange={(v) => set({ calendarId: v || undefined })} options={[{ value: '', label: 'It doesn\'t book' }, ...s.calendars.map((c) => ({ value: c.id, label: `Books on ${c.name}` }))]} /></div>
          <div><p className="flex items-center gap-2 text-sm text-ink"><UserRound size={15} className="text-brand" />Human Handover</p><SelectField label="Who gets what it can't answer" className="ml-6 mt-1.5 w-56" value={agent.handoverTo ?? ''} onChange={(v) => set({ handoverTo: v || undefined })} options={[{ value: '', label: 'Nobody yet' }, ...s.users.map((u) => ({ value: u.id, label: `Goes to ${u.name}` }))]} /></div>
          <Acts agentId={agent.id} />
        </div></Row>
        <Row label="Reply delay"><label className="inline-flex items-center gap-2 text-sm text-ink-muted"><input type="number" min={0} max={600} value={agent.delay} onChange={(e) => set({ delay: Math.max(0, Math.min(600, Number(e.target.value) || 0)) })} className="field w-20" aria-label="Reply delay in seconds" />Seconds</label></Row>
        <Row label="Knowledge base"><KnowledgePick agent={agent} onChange={(kb) => set({ kb })} /></Row>
        <div className="border-t border-line" />
        <Row label="Primary goals"><ol className="list-decimal space-y-1.5 pl-4 text-sm text-ink">{agent.goals.map((g) => <li key={g}><span className="flex items-start justify-between gap-2"><span>{g}</span><button type="button" onClick={() => set({ goals: agent.goals.filter((x) => x !== g) })} className="shrink-0 text-13 text-ink-gray hover:text-bad">Take out</button></span></li>)}</ol>{!agent.goals.length && <p className="text-13 text-ink-gray">None yet. Tell it on the left what it should do.</p>}</Row>
        <Row label="Conversation flow"><FlowList agent={agent} /></Row>
        <Row label="Boundaries"><div className="space-y-2" data-tour="ai.rules"><Boundaries agent={agent} onTry={(w) => { onTest(); tryWords(agent.id, w); window.setTimeout(() => tryReply(agent.id), 650); }} />
          <p className="pt-2 text-13 font-semibold text-ink">Rules</p>
          {agent.rules.filter((r) => !isNever(r)).map((r) => <div key={r}><Chip label={`Take out: ${r}`} onRemove={() => set({ rules: agent.rules.filter((x) => x !== r) })}>{r}</Chip></div>)}
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (rule.trim()) { const w = rule.trim(); s.tellAgent(agent.id, /never|don'?t|only|always|if |when |ask |not /i.test(w) ? w : `Always: ${w}`); setRule(''); } }}><input value={rule} onChange={(e) => setRule(e.target.value)} aria-label="A new rule" data-tour="ai.newRule" placeholder='Like "never say a price" or "ask for the address first"' className="field" /><Button type="submit" size="sm" variant="secondary" disabled={!rule.trim()}><Plus size={14} />Add</Button></form>
        </div></Row>
        <button type="button" onClick={() => setMore(!more)} aria-expanded={more} className="mt-1 inline-flex items-center gap-1.5 text-13 font-semibold text-ink-strong hover:text-ink">Additional settings<ChevronDown size={14} className={cx('transition-transform', more && 'rotate-180')} /></button>
        {more && <><Row label="Role"><label><span className="sr-only">Role</span><textarea value={agent.role} onChange={(e) => set({ role: e.target.value })} rows={4} className="field h-auto py-2 leading-5" /></label></Row>
          <Row label="Example replies"><label><span className="sr-only">Example replies, one in a line</span><textarea value={agent.examples.join('\n')} onChange={(e) => set({ examples: e.target.value.split('\n') })} rows={3} className="field h-auto py-2 leading-5" placeholder="One in a line" /></label></Row></>}
      </div>
      <Modal open={ask} onClose={() => setAsk(false)} title={`Answer ${wait.length} customers now?`} size="sm" footer={<><Button variant="secondary" onClick={() => setAsk(false)}>Cancel</Button><Button onClick={answerAll}>Yes, answer them</Button></>}><p className="text-sm text-ink-muted">On auto-pilot the answers go out right away: {wait.slice(0, 5).map((x) => nameOf(s, x.talk.contactId)).join(', ')}{wait.length > 5 ? ' and others' : ''}.</p></Modal>
    </div>
  );
}
