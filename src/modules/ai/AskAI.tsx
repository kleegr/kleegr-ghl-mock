/** Ask AI, the page: the talks at the left, the one that's open in the middle. Answers are counted from the account, orders wait for a yes. */
import { useEffect, useMemo, useState } from 'react';
import { Archive, AudioLines, Check, ChevronDown, Clock3, FolderOpen, Hand, Home, LayoutGrid, MessageCirclePlus, MoreHorizontal, PanelLeft, Search, ShieldAlert, ShieldCheck } from 'lucide-react';
import { Stars } from '@/components/shell/TopBar';
import { usePagePath } from '@/components/shell/useShell';
import { cardTalks } from '@/components/shell/askAi';
import { useStore } from '@/store/useStore';
import { startOfDay, DAY } from '@/data/hours';
import { REAL } from '@/data/real';
import type { AskTalk, ID } from '@/types';
import { cx } from '@/utils';
import { framed } from '@/frame/parts';
import { starters } from './ask';
import { TRADE_ASKS } from './askTrade';
import { nowIndustry } from '@/store/industry';
import { AddedChips, AddMenu, MicButton } from './AskAdd';
import { answerOf, askNow, sayNo, sayYes, talksOf, type Added } from './askNow';
import { AskAnswer } from './AskAnswer';
import { DeedCard } from './DeedCard';
import { Connectors, MORE, Skills, Thumbs } from './more/AskMore';
import { nextRun } from './office';
import { FileFace } from './files/FilePick';
import { NewsBell, Today } from './room/News';
import { Archived, Projects } from './room/Projects';
import { archive, archivedOf, goesWith, projectsOf, putIn } from './room/room';
import { Chip, Menu, MenuRow, OnOff, Pill, TalkField, useBottom, useOpen } from './parts';

export const TEMPLATES: { group: string; ask: string[] }[] = [
  { group: 'Money', ask: ['Who owes me money?', 'Who owes me for more than 30 days?', 'What came in this month?', 'How was this week, and how was last week?', 'Which estimates are still open?'] },
  { group: 'Customers', ask: ['Who is my best customer?', 'How many new customers this month?', 'Where do my customers come from?', 'Who didn\'t come since the summer?'] },
  { group: 'Calendar and work', ask: ['What\'s on for tomorrow?', 'What\'s free tomorrow?', 'How many jobs this week?', 'What isn\'t on the calendar yet?', 'Who didn\'t show up this month?'] },
  { group: 'Messages and calls', ask: ['Who\'s waiting for an answer?', 'Who didn\'t answer me?', 'Which calls did we miss?', 'What do they say about us?'] },
  { group: 'Deals and to dos', ask: ['What\'s stuck on the board?', 'How much is out there all together?', 'What did we win this month?', 'What\'s on my list?', 'What sells best?'] },
  { group: 'What runs by itself', ask: ['What did the AI do this week?', 'What didn\'t the AI know?', 'What does the AI cost me?', 'Which automations are on?'] },
];
const MODES = [
  { id: 'ask', icon: Hand, label: 'Ask before changes', line: 'Always ask before editing contacts, sending messages or running workflows' },
  { id: 'most', icon: ShieldCheck, label: 'Approve for me', line: 'Only asks before deleting, payments or sending messages' },
  { id: 'full', icon: ShieldAlert, label: 'Full access', line: 'Never asks before acting, within your permissions' },
] as const;
/** Read since the page came up: no longer bold. */
const seen = new Set<string>();
type View = 'chats' | 'projects' | 'archived' | 'templates' | 'scheduled' | 'skills' | 'connectors';

export function AskAI() {
  const s = useStore(), [view, setView] = useState<View>('chats'), [list, setList] = useState(true), [find, setFind] = useState<string | null>(null), [room, setRoom] = useState<ID>(''); usePagePath('Ask AI');
  useEffect(() => { const f = () => setView('chats'); window.addEventListener('ask-anew', f); return () => window.removeEventListener('ask-anew', f); }, []); /* "Ask AI" pressed again, up in the bar */
  // on a glass one reads from three feet the answer gets the room, not the list of the old chats
  useEffect(() => { if (s.askOpen && framed()) setList(false); }, [s.askOpen]);
  const talks = useMemo(() => talksOf(s), [s.askTalks, s.demoRevision]), open = talks.find((t) => t.id === s.askOpen), ask = (q: string, add?: Added) => { askNow(q, open?.id, add); setView('chats'); }, fresh = () => { s.setAskOpen(''); setView('chats'); }, show = (id: ID) => { s.setAskOpen(id); setView('chats'); };
  const groups = useMemo(() => { const today = startOfDay(Date.now()), away = archivedOf(s), l = talks.filter((t) => !away.includes(t.id)).filter((t) => !find || `${t.title} ${t.turns.map((x) => x.text).join(' ')}`.toLowerCase().includes(find.toLowerCase())), when = (t: AskTalk) => +new Date(t.at); return [['Today', l.filter((t) => when(t) >= today)], ['Previous 7 days', l.filter((t) => when(t) < today && when(t) >= today - 7 * DAY)], ['Previous 30 days', l.filter((t) => when(t) < today - 7 * DAY)]] as [string, AskTalk[]][]; }, [talks, find, s.prefs]); // eslint-disable-line react-hooks/exhaustive-deps
  const strip: [View, string, typeof Home][] = [['chats', 'Chats', Home], ['projects', 'Projects', FolderOpen], ['templates', 'Templates', LayoutGrid], ['scheduled', 'Scheduled', Clock3], ...MORE, ['archived', 'Archived', Archive]];
  return (
    <div data-tour="askAi.page" className="flex h-full min-h-0 bg-surface">
      <nav aria-label="Ask AI" className="flex w-[63px] shrink-0 flex-col items-center gap-1 border-r border-line pb-4 pt-[18px]"><Stars size={22} className="mb-2.5 text-[#6938ef]" />{strip.map(([id, label, Icon]) => <button key={id} type="button" aria-label={label} title={label} aria-current={view === id} data-tour={`ask.${id}`} onClick={() => { setView(id); if (id === 'projects') setRoom(''); }} className={cx('grid h-9 w-9 place-items-center rounded-full', view === id ? 'bg-[#f2f2f3] text-ink' : 'text-ink-strong hover:bg-surface-sunken')}><Icon size={18} strokeWidth={1.8} /></button>)}<span className="mt-auto" /><NewsBell onTalk={show} /><span className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full bg-[#1a1a1c] text-xs font-bold italic text-white" title={s.account.owner}>{s.account.owner.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span></nav>
      {view === 'chats' && list && (
        <aside className="flex w-[262px] shrink-0 flex-col bg-[#f1f1f2]" data-tour="ask.list">
          <div className="flex items-center gap-1 px-4 pb-3 pt-2.5"><h1 className="min-w-0 flex-1 text-base font-semibold text-ink">Chats</h1><button type="button" aria-label="Search chats" onClick={() => setFind(find === null ? '' : null)} className="grid h-8 w-8 place-items-center rounded-md text-ink hover:bg-line"><Search size={17} /></button><button type="button" aria-label="Fold the list in" onClick={() => setList(false)} className="grid h-8 w-8 place-items-center rounded-md text-ink-strong hover:bg-line"><PanelLeft size={17} /></button></div>
          {find !== null && <div className="px-3 pb-2"><input autoFocus aria-label="Search chats" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search" className="field h-8" /></div>}
          <button type="button" onClick={fresh} data-tour="ask.new" className="mx-2 flex h-[34px] items-center gap-3 rounded-lg px-3 text-sm font-medium text-ink hover:bg-line"><MessageCirclePlus size={17} />New chat</button>
          <p className="flex items-center gap-2 px-5 pb-1 pt-4 text-sm font-semibold text-ink">Recents<ChevronDown size={14} /></p>
          <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3 pt-1">
            {groups.filter(([, l]) => l.length).map(([name, l]) => <div key={name}><p className="px-3 pb-1.5 pt-4 text-xs text-ink-muted">{name}</p>{l.map((t) => <div key={t.id} data-id={t.id} className={cx('flex items-center rounded-lg', t.id === open?.id ? 'bg-[#e2e2e4]' : 'hover:bg-line')}><button type="button" onClick={() => { seen.add(t.id); s.setAskOpen(t.id); }} aria-current={t.id === open?.id} className={cx('h-9 min-w-0 flex-1 truncate px-3 text-left text-sm text-ink', t.id === open?.id || seen.has(t.id) ? 'font-normal' : 'font-semibold')}>{t.title}</button></div>)}</div>)}
            {groups.every(([, l]) => !l.length) && <p className="px-2 py-6 text-center text-13 text-ink-gray">No chat with these words</p>}
          </div>
        </aside>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        {view === 'templates' ? <Templates onAsk={(q) => { s.setAskOpen(''); askNow(q); setView('chats'); }} /> : view === 'scheduled' ? <Scheduled /> : view === 'skills' ? <Skills onUsed={() => setView('chats')} /> : view === 'connectors' ? <Connectors /> : view === 'archived' ? <Archived onTalk={show} /> : view === 'projects' ? <Projects at={room} setAt={setRoom} onTalk={show} field={(id) => <Field short onAsk={(q, add) => { s.setAskOpen(''); askNow(q, undefined, { ...add, project: id }); setView('chats'); }} />} /> : open ? <Talk talk={open} onAsk={ask} onList={list ? undefined : () => setList(true)} onRoom={(id) => { setRoom(id); setView('projects'); }} /> : (
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 py-8">
            {!list && <button type="button" aria-label="Show the list" onClick={() => setList(true)} className="-mt-5 mb-2 grid h-8 w-8 place-items-center rounded-md text-ink-strong hover:bg-surface-sunken"><PanelLeft size={16} /></button>}
            <div className="m-auto w-full max-w-[760px]"><h2 className="text-center text-[28px] font-semibold leading-9 text-ink">What's on your mind, {s.account.owner.split(' ')[0]}?</h2><Field className="mt-[26px]" onAsk={ask} />{!REAL && <div className="mt-5 flex flex-wrap justify-center gap-2" data-tour="ask.starters">{starters(s).map((q) => <Pill key={q} onClick={() => ask(q)}>{q}</Pill>)}</div>}<Today onAsk={ask} /></div>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({ onAsk, className, short }: { onAsk: (q: string, add?: Added) => void; className?: string; short?: boolean }) {
  const mode = useStore((s) => s.askMode), setMode = useStore((s) => s.setAskMode), contacts = useStore((s) => s.contacts), deals = useStore((s) => s.opportunities), bills = useStore((s) => s.invoices), names = useMemo(() => [...new Set([...contacts.map((c) => `${c.firstName} ${c.lastName}`.trim()), ...deals.filter((o) => o.status === 'open').map((o) => o.name), ...bills.map((v) => v.number)])].filter(Boolean), [contacts, deals, bills]), now = MODES.find((m) => m.id === mode)!, [talks, setTalks] = useState(false), [add, setAdd] = useState<Added>({}), [why, setWhy] = useState('');
  // the talking assistant puts itself on the window a moment after the page
  useEffect(() => { const look = () => setTalks(cardTalks()); look(); const t = window.setTimeout(look, 900); return () => window.clearTimeout(t); }, []);
  return (
    <div className={className}>
      <TalkField label="Ask AI" className={short ? undefined : '!rounded-[24px] [&_textarea]:!text-base'} rows={short ? 1 : 2} onSend={(q) => { onAsk(q, add); setAdd({}); }} ready={!!(add.who || add.page || add.file)} above={<AddedChips add={add} onChange={setAdd} />} tail={(words, set) => <MicButton words={words} onWords={set} onWhy={setWhy} />} tour="ask.field" mentions={names} placeholder={short ? 'Ask anything...' : 'Ask anything, or type @ to bring in a contact, deal or invoice'} idle={talks && <button type="button" onClick={() => window.dispatchEvent(new Event('ask-ai'))} aria-label="Talk out loud" title="Talk out loud" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand text-white hover:bg-brand-link"><AudioLines size={18} /></button>}>
        <AddMenu onAdd={(x) => setAdd({ ...add, ...x })} />
        <div data-tour="ask.mode"><Menu up={short} width="w-[300px]" label={`How changes are approved: ${now.label}`} className={cx('inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-13 font-medium hover:bg-surface-sunken', mode === 'full' ? 'text-warn' : 'text-ink-muted')} face={<><now.icon size={14} />{now.label}<ChevronDown size={13} /></>}>{(close) => <>
          <p className="px-3.5 pb-1 pt-3 text-13 text-ink-gray">How should Ask AI actions be approved?</p>
          {MODES.map((m) => <button key={m.id} type="button" onClick={() => { setMode(m.id); close(); }} className="flex w-full items-start gap-2.5 px-3.5 py-2 text-left hover:bg-surface-sunken"><m.icon size={16} className={cx('mt-0.5 shrink-0', m.id === 'full' ? 'text-warn' : 'text-ink-strong')} /><span className="min-w-0 flex-1"><span className={cx('block text-sm font-medium', m.id === 'full' ? 'text-warn' : 'text-ink')}>{m.label}</span><span className={cx('block text-xs leading-[17px]', m.id === 'full' ? 'text-warn' : 'text-ink-gray')}>{m.line}</span></span>{mode === m.id && <Check size={15} className="mt-0.5 text-ink" />}</button>)}
        </>}</Menu></div>
      </TalkField>
      <p role={why ? 'status' : undefined} className="mt-2 text-center text-xs text-ink-gray">{why || 'Ask AI can make mistakes. Check important info.'}</p>
    </div>
  );
}

function Talk({ talk, onAsk, onList, onRoom }: { talk: AskTalk; onAsk: (q: string, add?: Added) => void; onList?: () => void; onRoom: (id: ID) => void }) {
  const s = useStore(), rooms = projectsOf(s), room = rooms.find((p) => p.id === goesWith(s, talk.id)), open = useOpen(), box = useBottom(`${talk.id}${talk.turns.length}${talk.turns[talk.turns.length - 1]?.busy ?? ''}`), [name, setName] = useState<string | null>(null), save = () => { if (name?.trim()) s.updateAskTalk(talk.id, { title: name.trim() }); setName(null); };
  return (
    <>
      <div className="flex h-12 shrink-0 items-center gap-2 px-5">{onList && <button type="button" aria-label="Show the list" onClick={onList} className="-ml-2 grid h-8 w-8 place-items-center rounded-md text-ink-strong hover:bg-surface-sunken"><PanelLeft size={16} /></button>}{name === null ? <h2 className="truncate text-sm font-semibold text-ink">{talk.title}</h2> : <input autoFocus aria-label="Name of the chat" value={name} onChange={(e) => setName(e.target.value)} onBlur={save} onKeyDown={(e) => e.key === 'Enter' && save()} className="field h-8 max-w-[320px]" />}{room && name === null && <button type="button" data-tour="ask.room" onClick={() => onRoom(room.id)} className="inline-flex h-7 min-w-0 items-center gap-1.5 rounded-full bg-ai-soft px-2.5 text-xs font-medium text-[#5925dc]"><FolderOpen size={13} className="shrink-0" /><span className="truncate">{room.name}</span></button>}{name === null && <Menu width="w-60" label="More for this chat" className="grid h-8 w-8 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken" face={<MoreHorizontal size={16} />}>{(close) => <>{talk.rev !== undefined && <MenuRow onClick={() => { close(); setName(talk.title); }}>Rename</MenuRow>}{rooms.filter((p) => p.id !== room?.id).slice(0, 5).map((p) => <MenuRow key={p.id} onClick={() => { close(); putIn(talk.id, p.id); }}>Put into {p.name}</MenuRow>)}{room && <MenuRow onClick={() => { close(); putIn(talk.id); }}>Take out of {room.name}</MenuRow>}<MenuRow onClick={() => { close(); archive(talk.id, !archivedOf(s).includes(talk.id)); }}>{archivedOf(s).includes(talk.id) ? 'Bring back from the archive' : 'Archive'}</MenuRow>{talk.rev !== undefined && <MenuRow bad onClick={() => { close(); s.removeAskTalk(talk.id); }}>Delete</MenuRow>}</>}</Menu>}</div>
      <div ref={box} className="min-h-0 flex-1 overflow-y-auto px-6 pb-4"><div className="mx-auto max-w-[620px] space-y-6 pt-2">
        {talk.turns.map((t, i) => {
          const last = i === talk.turns.length - 1, you = talk.turns[i - 1], q = you?.text ?? '', a = answerOf(talk, t, s);
          if (t.who === 'you') return <div key={t.id} className="animate-in ml-auto w-fit max-w-[80%]"><FileFace id={t.file} />{t.with && <p className="mb-1.5 flex flex-wrap justify-end gap-1.5">{t.with.map((x) => <Chip key={x}>{x}</Chip>)}</p>}<p className="ml-auto w-fit rounded-2xl bg-[#f2f2f3] px-4 py-2.5 text-[15px] leading-6 text-ink">{t.text}</p></div>;
          return <div key={t.id} data-id={t.id} className="animate-in">{t.busy !== undefined && !t.deed ? <Busy words={t.busy} /> : a ? <AskAnswer answer={a} last={last} onAsk={onAsk} foot={<Thumbs q={q} a={a.say} talkId={talk.id} turnId={t.id} />} onAgain={last ? () => onAsk(q, { who: you?.about, page: you?.page }) : undefined} /> : t.deed ? <DeedCard deed={t.deed} state={t.state ?? 'waiting'} did={t.text} go={t.go} busy={t.busy} onYes={(w) => sayYes(talk.id, t.id, w)} onNo={() => sayNo(talk.id, t.id)} /> : <div className="space-y-3"><p className="text-[15px] font-medium leading-6 text-ink whitespace-pre-line">{t.text}</p>{t.go && <button type="button" onClick={() => open(t.go!)} className="text-sm font-semibold text-brand-link hover:underline">Open it</button>}{last && !!t.picks?.length && <div className="flex flex-wrap gap-2">{t.picks.map((p) => <Pill key={p} onClick={() => onAsk(p)}>{p}</Pill>)}</div>}</div>}</div>;
        })}
      </div></div>
      <div className="px-6 pb-3 pt-1"><Field className="mx-auto max-w-[620px]" onAsk={onAsk} short /></div>
    </>
  );
}

/** It looks something up, and says where. */
const Busy = ({ words }: { words: string }) => <p role="status" data-tour="ask.busy" className="flex items-center gap-2.5 text-[15px] leading-6 text-ink-muted"><Stars size={18} className="animate-pulse text-[#6938ef]" />{words}<span aria-hidden className="inline-flex gap-1">{[0, 1, 2].map((i) => <i key={i} className="h-1 w-1 animate-bounce rounded-full bg-[#6938ef]" style={{ animationDelay: `${i * 140}ms` }} />)}</span></p>;

function Templates({ onAsk }: { onAsk: (q: string) => void }) {
  const [group, setGroup] = useState('All'), [q, setQ] = useState(''), kit = useStore((s) => s.plan.kit), mine = TRADE_ASKS[kit ?? ''], ALL = useMemo(() => (mine ? [{ group: nowIndustry()?.label ?? 'Your trade', ask: mine }, ...TEMPLATES] : TEMPLATES), [mine]), l = ALL.filter((g) => group === 'All' || g.group === group).flatMap((g) => g.ask.map((ask) => ({ ask, group: g.group }))).filter((x) => x.ask.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-7 py-6">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-semibold text-ink">Templates</h2><p className="mt-0.5 text-13 text-ink-gray">Start with a ready-made prompt. Pick one and Ask AI takes it from there.</p></div><label className="relative"><Search size={14} className="absolute left-2.5 top-2.5 text-ink-gray" /><input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search templates" placeholder="Search templates..." className="field h-9 w-56 rounded-lg pl-8" /></label></div>
      <div className="mt-4 flex flex-wrap gap-2">{[['All', ALL.reduce((n, g) => n + g.ask.length, 0)] as [string, number], ...ALL.map((g) => [g.group, g.ask.length] as [string, number])].map(([name, n]) => <button key={name} type="button" aria-pressed={group === name} onClick={() => setGroup(name)} className={cx('h-7 rounded-md px-2.5 text-13 font-medium', group === name ? 'bg-[#e2e2e4] text-ink' : 'bg-[#f2f2f3] text-ink-muted hover:bg-line')}>{name} <span className="text-ink-gray">{n}</span></button>)}</div>
      <ul className="mt-4 grid gap-1 sm:grid-cols-2 lg:grid-cols-3">{l.map((x) => <li key={x.ask}><button type="button" onClick={() => onAsk(x.ask)} className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left hover:bg-surface-sunken"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-ai-soft text-[#6938ef]"><Stars size={15} /></span><span className="min-w-0"><span className="block text-sm font-medium text-ink">{x.ask}</span><span className="block text-xs text-ink-gray">{x.group}</span></span></button></li>)}</ul>
      {!l.length && <p className="py-10 text-center text-sm text-ink-gray">Nothing with these words</p>}
    </div>
  );
}

const PROMPTS = [{ name: 'Morning mail', label: 'Daily brief', about: 'Every weekday at 8: today\'s appointments, who waits for an answer, who owes.', starts: 'Every weekday, 8:00 AM' }, { name: 'Weekly pipeline review', label: 'Weekly pipeline review', about: 'Every Monday tell me what\'s stuck on the board', starts: 'Every Monday, 8:00 AM' }, { name: 'Unanswered conversations check', label: 'Unanswered conversations check', about: 'Every day tell me who is waiting for an answer', starts: 'Every weekday, 12:00 PM' }];
/** The same office jobs as under Managed Agents, by the names they have here. */
function Scheduled() {
  const s = useStore(), open = useOpen(), l = PROMPTS.map((p) => ({ p, a: s.officeAgents.find((a) => a.name === p.name) }));
  const flip = (p: (typeof PROMPTS)[number], on: boolean) => { const a = useStore.getState().officeAgents.find((x) => x.name === p.name); if (a) s.updateOfficeAgent(a.id, { on }); else s.addOfficeAgent({ name: p.name, about: p.about, starts: p.starts, on }); };
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-7 py-6"><h2 className="text-lg font-semibold text-ink">Scheduled tasks</h2><p className="mt-0.5 text-13 text-ink-gray">Ask AI runs a question for you every day or every week, and tells you what came out.</p>
      <ul className="mt-5 max-w-[680px] space-y-3" data-tour="ask.scheduledList">{l.map(({ p, a }) => <li key={p.name} className="rounded-xl border border-line p-4"><div className="flex items-start gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-ai-soft text-[#6938ef]"><Clock3 size={17} /></span><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-ink">{p.label}</p><p className="mt-0.5 text-13 text-ink-gray">{(a?.starts ?? p.starts).replace(', ', ' at ')}. {p.about.replace(/^Every \w+(?: at 8)?:? (tell me )?/, '').replace(/^./, (x) => x.toUpperCase())}{/\.$/.test(p.about) ? '' : '.'}</p>{a?.on && <p className="mt-1 text-13 text-ink-muted">{nextRun(a, s)}{a.runs[0] ? `. Last time: ${a.runs[0].did}` : ''}</p>}{a && <button type="button" onClick={() => open({ path: `/ai/managed/${a.id}` })} className="mt-1.5 text-13 font-medium text-brand-link hover:underline">Open it</button>}</div><OnOff label={`${p.label} is on`} on={!!a?.on} onChange={(on) => flip(p, on)} /></div></li>)}</ul>
    </div>
  );
}
