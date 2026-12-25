/** "Start a new conversation": with customers or with the team, and then with whom. And "Import": talks out of a file. */
import { useMemo, useRef, useState, type ReactNode } from 'react';
import { FileUp, Search, X } from 'lucide-react';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { knownAs } from '@/store/base';
import { out } from '@/canvas/home';
import { Avatar } from '@/components/ui/primitives';
import { OldFoot, Win } from '@/components/ui/Pop';
import { Few } from '@/utils/Few';
import { cx, fullName } from '@/utils';
import { setLook } from './more/inbox';

/** The plain windows of the inbox: a small head, a blurred dark page behind. A press beside it doesn't close them. */
function Plain({ title, line, width, onClose, children, footer }: { title: string; line?: string; width: number; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  return out(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c111d]/70 p-3 backdrop-blur-[4px]" role="dialog" aria-modal="true" aria-label={title}>
      <div style={{ maxWidth: width }} className="animate-pop flex max-h-full w-full flex-col rounded bg-surface shadow-pop">
        <header className="flex shrink-0 items-start gap-3 px-4 pt-4"><span className="min-w-0 flex-1"><h2 className="text-15 font-semibold leading-6 text-ink">{title}</h2>{line && <p className="mt-1 text-sm text-ink-strong">{line}</p>}</span><button type="button" onClick={onClose} aria-label="Close" className="grid h-7 w-7 shrink-0 place-items-center text-ink"><X size={18} /></button></header>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 pt-4">{children}</div>
        {footer && <footer className="flex shrink-0 justify-end gap-3 border-t border-line px-4 py-3">{footer}</footer>}
      </div>
    </div>);
}

/** Two who talk, or three at a table, in a few lines. */
const Head = ({ x, y, gray }: { x: number; y: number; gray?: boolean }) => <g stroke="currentColor" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={`M${x - 23} ${y + 58}v-9a19 19 0 0 1 19-19h8a19 19 0 0 1 19 19v9z`} fill={gray ? '#d0d5dd' : '#fff'} /><circle cx={x} cy={y + 12} r="12" fill="#fff" /><path d={`M${x - 12} ${y + 10}c1-13 22-15 24 0-7-1-10-3-13-6-2 4-6 6-11 6z`} fill="currentColor" /><path d={`M${x - 4} ${y + 17}q4 3 8 0`} /></g>;
const Bubble = ({ x, y, w }: { x: number; y: number; w: number }) => <path d={`M${x + 8} ${y}h${w - 16}a8 8 0 0 1 8 8v8a8 8 0 0 1-8 8h-${w - 30}l-6 7v-7h0a8 8 0 0 1-8-8v-8a8 8 0 0 1 8-8z`} fill="#fff" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />;
const Drawn = ({ three }: { three?: boolean }) => <svg viewBox="0 0 170 116" aria-hidden className="mx-auto h-[116px] w-[170px] text-ink-strong">{three ? <><Bubble x={12} y={6} w={40} /><Bubble x={62} y={0} w={48} /><Bubble x={122} y={8} w={36} /><Head x={32} y={50} gray /><Head x={138} y={50} gray /><Head x={85} y={42} /></> : <><Bubble x={22} y={8} w={52} /><Bubble x={100} y={14} w={46} /><Head x={48} y={50} gray /><Head x={122} y={50} /></>}</svg>;

const FIELD = 'flex min-h-[36px] w-full flex-wrap items-center gap-1.5 rounded border border-line-strong bg-surface px-2.5 py-1 focus-within:border-[#528bff] focus-within:ring-2 focus-within:ring-[#d1e0ff]';
interface Pick1 { id: ID; name: string; line: string; sub: string }
/** A field with everybody under it; who's chosen stands in it. */
function Who({ hint, all, picked, many, onPick }: { hint: string; all: Pick1[]; picked: ID[]; many?: boolean; onPick: (ids: ID[]) => void }) {
  const [q, setQ] = useState(''), w = q.trim().toLowerCase(), left = useMemo(() => all.filter((x) => !picked.includes(x.id) && (!w || `${x.line} ${x.sub}`.toLowerCase().includes(w))), [all, picked, w]), done = !many && picked.length > 0;
  return (
    <div>
      <label className={FIELD}><Search size={15} className="text-ink-strong" />{picked.map((id) => { const x = all.find((y) => y.id === id); return <span key={id} className="flex h-6 max-w-full items-center gap-1 rounded bg-[#eff4ff] px-2 text-13 text-brand-link"><span className="truncate">{x?.name}</span><button type="button" aria-label={`Take ${x?.name} out`} onClick={() => onPick(picked.filter((y) => y !== id))}><X size={12} /></button></span>; })}{!done && <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={hint} aria-label={hint} className="h-6 min-w-[120px] flex-1 bg-transparent text-sm text-ink outline-none" />}</label>
      {!done && <div role="listbox" aria-label={hint} className="mt-1 max-h-[212px] overflow-y-auto rounded border border-line shadow-xs">
        <Few of={left} id={(x) => x.id}>{(x) => <button key={x.id} type="button" role="option" aria-selected="false" data-id={x.id} onClick={() => { onPick([...picked, x.id]); setQ(''); }} className="flex h-[48px] w-full items-center gap-2.5 px-2.5 text-left hover:bg-surface-sunken"><Avatar name={x.name} size="xs" /><span className="min-w-0 flex-1"><span className="block truncate text-sm text-ink">{x.line}</span><span className="block truncate text-xs text-ink-gray">{x.sub}</span></span></button>}</Few>
        {!left.length && <p className="px-3 py-4 text-sm text-ink-gray">Nobody with that name.</p>}
      </div>}
    </div>);
}

export function NewMessage({ onClose, onOpen, onTeam }: { onClose: () => void; onOpen: (talkId: ID) => void; onTeam: (chatId: ID) => void }) {
  const [part, setPart] = useState<'start' | 'contacts' | 'team'>('start'), [group, setGroup] = useState(false), [ids, setIds] = useState<ID[]>([]), [name, setName] = useState('');
  const contacts = useStore((s) => s.contacts), users = useStore((s) => s.users), chats = useStore((s) => s.teamChats), s = useStore.getState();
  const people = useMemo(() => contacts.map((c): Pick1 => ({ id: c.id, name: fullName(c), line: [fullName(c), c.email, c.phone].filter(Boolean).join(' | '), sub: [c.phone, c.email].filter(Boolean).join(' | ') })), [contacts]), team = useMemo(() => users.filter((u) => !u.isCurrentUser).map((u): Pick1 => ({ id: u.id, name: u.name, line: u.name, sub: u.email || u.title || '' })), [users]);
  if (part === 'start') return (
    <Plain title="Start a new conversation" line="Initiate and manage conversations to streamline communication, reduce response times, and keep your workflow on track." width={730} onClose={onClose}>
      <div className="grid gap-2.5 sm:grid-cols-2">{([['contacts', 'Message one or more contacts', 'Message Contacts'], ['team', 'Message one or more teammates', 'Message Teammates']] as const).map(([k, words, press]) => <div key={k} className="rounded border border-line px-4 pb-8 pt-7 text-center shadow-xs"><Drawn three={k === 'team'} /><p className="mb-5 mt-6 text-sm text-ink-muted">{words}</p><button type="button" onClick={() => setPart(k)} className="h-[38px] rounded border border-[#84adff] px-3.5 text-sm font-medium text-brand-link hover:bg-brand-soft">{press}</button></div>)}</div>
    </Plain>);
  if (part === 'team') {
    const go = () => { const same = chats.find((c) => c.with.length === ids.length && ids.every((id) => c.with.includes(id))); setLook('chat'); onTeam(same?.id ?? s.addTo('teamChats', { with: ids, said: [] }).id); };
    return <Plain title="Conversation With Teammates" width={450} onClose={onClose} footer={<><OldFoot onClick={onClose}>Cancel</OldFoot><OldFoot main off={!ids.length} onClick={go}>Start Conversation</OldFoot></>}><Who hint="Search Participants" all={team} picked={ids} many onPick={setIds} /></Plain>;
  }
  const start = () => onOpen(group ? s.waGroup(name || ids.map((id) => people.find((p) => p.id === id)?.name.split(' ')[0]).join(', '), ids.map((id) => people.find((p) => p.id === id)?.name ?? '')) : s.waChatWith(ids[0], 'sms'));
  return (
    <Plain title="Conversation With Contacts" width={500} onClose={onClose} footer={<><OldFoot onClick={onClose}>Cancel</OldFoot><OldFoot main off={group ? ids.length < 2 : !ids.length} onClick={start}>Start Conversation</OldFoot></>}>
      <p className="mb-2 text-sm text-ink-strong">I want to have a <span className="text-bad">*</span></p>
      <div className="mb-4 flex flex-wrap gap-x-8 gap-y-2">{([[false, 'Single Contact Conversation'], [true, 'Group Conversation']] as const).map(([v, words]) => <label key={words} className="flex cursor-pointer items-center gap-2 text-sm text-ink-strong"><input type="radio" name="kl-kind" checked={group === v} onChange={() => { setGroup(v); setIds(v ? ids : ids.slice(0, 1)); }} className="h-4 w-4 accent-[#155eef]" />{words}</label>)}</div>
      {group && <label className="mb-4 block text-sm text-ink-strong">Group name<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter group name" className={cx(FIELD, 'mt-1.5 text-sm outline-none')} /></label>}
      <p className="mb-1.5 text-sm text-ink-strong">Select Contact <span className="text-bad">*</span></p>
      <Who key={String(group)} hint="Select Contact" all={people} picked={ids} many={group} onPick={setIds} />
    </Plain>);
}

/** Talks out of a file: one line for every message, with a name, a phone and the words. */
export function ImportTalks({ onClose }: { onClose: () => void }) {
  const file = useRef<HTMLInputElement>(null), [rows, setRows] = useState<{ name: string; phone: string; words: string }[] | null>(null), [bad, setBad] = useState(''), [title, setTitle] = useState('');
  const take = async (f?: File) => {
    if (!f) return; setTitle(f.name); const lines = (await f.text()).split(/\r?\n/).filter((l) => l.trim()).map((l) => [...l.matchAll(/("([^"]|"")*"|[^,;\t]*)([,;\t]|$)/g)].map((m) => m[1].replace(/^"|"$/g, '').replace(/""/g, '"').trim()));
    const head = lines[0]?.map((h) => h.toLowerCase()) ?? [], at = (re: RegExp) => head.findIndex((h) => re.test(h)), n = at(/name/), p = at(/phone|number|mobile/), w = at(/message|text|words|body/); if (n < 0 || w < 0) { setRows(null); setBad('The first line needs the words Name, Phone and Message.'); return; }
    setBad(''); setRows(lines.slice(1).filter((l) => l[n] && l[w]).map((l) => ({ name: l[n], phone: p < 0 ? '' : l[p] ?? '', words: l[w] })));
  };
  const go = () => { const s = useStore.getState(); for (const r of rows ?? []) { const [a, ...b] = r.name.split(/\s+/), c = knownAs(useStore.getState().contacts, r.name, r.phone) ?? s.addContact({ firstName: b.length ? a : '', lastName: b.length ? b.join(' ') : a, email: '', phone: r.phone, source: 'Import', tags: [] }); s.hear(c.id, r.words, { channel: 'sms' }); } s.pushToast({ title: `${rows?.length} messages imported`, variant: 'success' }); onClose(); };
  return (
    <Win title="Import conversations" line="Bring your messages from another system, in a CSV file." width={520} onClose={onClose} footer={<><OldFoot onClick={onClose}>Cancel</OldFoot><OldFoot main off={!rows?.length} onClick={go}>{rows?.length ? `Import ${rows.length}` : 'Import'}</OldFoot></>}>
      <button type="button" onClick={() => file.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void take(e.dataTransfer.files[0]); }} className="block w-full rounded-lg border border-dashed border-line-strong px-4 py-9 text-center hover:bg-surface-sunken"><FileUp size={26} strokeWidth={1.6} className="mx-auto text-ink-gray" /><span className="mt-2 block text-sm font-medium text-brand-link">{title || 'Choose a file or drop it here'}</span><span className="mt-1 block text-13 text-ink-gray">Name, Phone, Message in the first line</span></button>
      <input ref={file} type="file" accept=".csv,text/csv" hidden onChange={(e) => { void take(e.target.files?.[0]); e.target.value = ''; }} />
      {bad && <p className="mt-3 text-sm text-bad">{bad}</p>}{rows && <p className="mt-3 text-sm text-ink-strong">{rows.length} messages from {new Set(rows.map((r) => r.name)).size} people.</p>}
    </Win>);
}
