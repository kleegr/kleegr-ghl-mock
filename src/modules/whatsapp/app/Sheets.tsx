/** The small windows of the app: pass on, tag, take back, a new chat, a new group. */
import { useMemo, useState } from 'react';
import { UsersRound } from 'lucide-react';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { clockTime, cx, fullName } from '@/utils';
import { Switch } from './Info';
import { Face, Find, GreenButton, Ico, listTime, LogoFace, Sheet, tagColor, Words } from './pieces';
import { Faces } from './Box';
import { callOn } from './CallPop';
import { answerInGroup } from './group';
import { useWa } from './state';
import { lineOf, useRows } from './talks';

const Check = ({ on }: { on: boolean }) => <span className={cx('grid h-6 w-6 shrink-0 place-items-center rounded-full border-2', on ? 'border-[#1daa61] bg-[#1daa61] text-white' : 'border-[#c5cfd3]')}>{on && <Ico d="check" size={15} />}</span>;
const line = 'flex w-full items-center gap-3.5 px-5 py-2 text-left hover:bg-[#f5f6f6]';

export function Sheets() {
  const pop = useWa((s) => s.pop), close = () => useWa.getState().set({ pop: null }); if (!pop) return null;
  switch (pop.kind) {
    case 'forward': return <PassOn ids={pop.ids} close={close} />;
    case 'tag': return <TagIt ids={pop.ids} close={close} />;
    case 'delete': return <Drop ids={pop.ids} close={close} />;
    case 'clear': return <Ask title="Clear this chat?" text="The messages leave WhatsApp here. In Conversations they're gone too." yes="Clear chat" close={close} on={() => useStore.getState().waClear(pop.chat)} />;
    case 'faces': return <Sheet title="React" onClose={close}><Faces className="p-3" onPick={(f) => { useStore.getState().react(pop.id, f); close(); }} /></Sheet>;
    case 'who': return <Who id={pop.id} close={close} />;
    case 'sent': return <Sent id={pop.id} close={close} />;
    case 'newchat': return <People title="New chat" close={close} on={(id) => useWa.getState().go(useStore.getState().waChatWith(id))} group />;
    case 'newcall': return <People title="New call" close={close} on={(id) => void callOn(id)} />;
    case 'newgroup': return <NewGroup close={close} />;
    case 'starred': return <Starred chat={pop.chat} close={close} />;
    case 'quick': return <Quick close={close} />;
  }
}

function Ask({ title, text, yes, on, close, also }: { title: string; text: string; yes: string; on: () => void; close: () => void; also?: [string, () => void] }) {
  return (
    <div className="absolute inset-0 z-50 grid place-items-center bg-black/40 p-6" onPointerDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div role="dialog" aria-label={title} className="wa-pop w-full max-w-[380px] rounded-2xl bg-white px-6 pb-3 pt-6 shadow-xl"><h3 className="text-[18px] text-[#111b21]">{title}</h3><p className="mt-1.5 text-[15px] text-[#667781]">{text}</p>
        <div className="mt-4 flex flex-col items-end text-[15px] font-medium text-[#008069]">{also && <button type="button" onClick={() => { also[1](); close(); }} className="h-11 rounded-full px-4 hover:bg-[#f0f2f5]">{also[0]}</button>}<button type="button" onClick={() => { on(); close(); }} className="h-11 rounded-full px-4 hover:bg-[#f0f2f5]">{yes}</button><button type="button" onClick={close} className="h-11 rounded-full px-4 hover:bg-[#f0f2f5]">Cancel</button></div>
      </div>
    </div>
  );
}
function Drop({ ids, close }: { ids: ID[]; close: () => void }) {
  const s = useStore.getState, ours = ids.every((id) => { const m = s().messages.find((x) => x.id === id); return m?.direction === 'outbound' && m.channel === 'whatsapp'; }), done = (all: boolean) => { s().dropMessages(ids, all); useWa.getState().set({ picked: [] }); };
  return <Ask title={ids.length === 1 ? 'Delete message?' : `Delete ${ids.length} messages?`} text={ours ? 'For everyone also takes it off their WhatsApp.' : 'It leaves this app for your team. Their WhatsApp keeps it.'} yes="Delete for me" also={ours ? ['Delete for everyone', () => done(true)] : undefined} on={() => done(false)} close={close} />;
}
function PassOn({ ids, close }: { ids: ID[]; close: () => void }) {
  const rows = useRows().filter((r) => !r.c.archived), contacts = useStore((s) => s.contacts), [q, setQ] = useState(''), [chats, setChats] = useState<ID[]>([]), [people, setPeople] = useState<ID[]>([]), [plain, setPlain] = useState(false), t = q.trim().toLowerCase(), n = chats.length + people.length;
  const flip = (l: ID[], set: (l: ID[]) => void, id: ID) => set(l.includes(id) ? l.filter((x) => x !== id) : n < 5 ? [...l, id] : l), more = t ? contacts.filter((c) => !c.dnd && fullName(c).toLowerCase().includes(t) && !rows.some((r) => r.c.contactId === c.id)).slice(0, 10) : [];
  const names = [...rows.filter((r) => chats.includes(r.c.id)).map((r) => r.name), ...contacts.filter((c) => people.includes(c.id)).map(fullName)];
  const send = () => { const s = useStore.getState(), first = s.messages.find((m) => m.id === ids[0]), k = s.passOn(ids, { chats, people }, plain); const one = chats[0] ?? (people[0] && s.waChatWith(people[0])); useWa.getState().set({ picked: [] }); close(); if (k === 1 && one) useWa.getState().go(one); chats.filter((id) => rows.find((r) => r.c.id === id)?.c.group).forEach((id) => { const m = useStore.getState().messages.filter((x) => x.conversationId === id).pop(); if (m && first) void answerInGroup(id, m.id, m.body); }); };
  return (
    <Sheet title="Forward to..." tall onClose={close} foot={<div className="flex items-center gap-3"><span className="min-w-0 flex-1 truncate text-[15px] text-[#54656f]">{names.length ? names.join(', ') : 'Up to 5 chats'}</span><button type="button" aria-label="Send" disabled={!n} onClick={send} className="grid h-12 w-12 place-items-center rounded-full bg-[#1daa61] text-white disabled:bg-[#dfe5e7]"><Ico d="send" /></button></div>}>
      <div className="px-4 pb-2"><Find value={q} onChange={setQ} placeholder="Search a name" /></div>
      <button type="button" onClick={() => setPlain(!plain)} className="flex w-full items-center gap-3 px-5 py-2.5 text-left text-[15px] text-[#54656f]"><span className="flex-1">Send without &quot;Forwarded&quot;</span><Switch on={plain} /></button>
      {rows.filter((r) => !t || r.name.toLowerCase().includes(t)).map((r) => <button type="button" key={r.c.id} data-id={r.c.id} onClick={() => flip(chats, setChats, r.c.id)} className={line}><Check on={chats.includes(r.c.id)} />{r.c.contactId === 'group_1' ? <LogoFace size={44} /> : <Face who={r.who} group={!!r.c.group} name={r.name} size={44} />}<span className="min-w-0"><span className="block truncate text-[16px] text-[#111b21]">{r.name}</span><span className="block truncate text-[13px] text-[#667781]">{r.c.group ? r.c.group.members.join(', ') : r.who?.phone}</span></span></button>)}
      {more.map((c) => <button type="button" key={c.id} data-id={c.id} onClick={() => flip(people, setPeople, c.id)} className={line}><Check on={people.includes(c.id)} /><Face who={c} size={44} /><span className="min-w-0"><span className="block truncate text-[16px] text-[#111b21]">{fullName(c)}</span><span className="block text-[13px] text-[#667781]">{c.phone}</span></span></button>)}
    </Sheet>
  );
}
function TagIt({ ids, close }: { ids: ID[]; close: () => void }) {
  const messages = useStore((s) => s.messages), contacts = useStore((s) => s.contacts), [t, setT] = useState(''), all = useMemo(() => { const n = new Map<string, number>(); contacts.forEach((c) => c.tags.forEach((x) => n.set(x, (n.get(x) ?? 0) + 1))); return ['urgent', 'to do', 'price', ...[...n].sort((a, b) => b[1] - a[1]).map(([x]) => x)].filter((x, i, l) => l.indexOf(x) === i).slice(0, 16); }, [contacts]);
  const mine = messages.filter((m) => ids.includes(m.id)), has = (x: string) => mine.length > 0 && mine.every((m) => m.tags?.includes(x)), flip = (x: string) => { const on = has(x); mine.forEach((m) => useStore.getState().markMessage(m.id, { tags: on ? m.tags?.filter((y) => y !== x) : Array.from(new Set([...(m.tags ?? []), x])) })); }, extra = Array.from(new Set(mine.flatMap((m) => m.tags ?? []))).filter((x) => !all.includes(x));
  return <Sheet title={ids.length === 1 ? 'Tag this message' : `Tag ${ids.length} messages`} onClose={() => { useWa.getState().set({ picked: [] }); close(); }} foot={<GreenButton className="w-full" onClick={() => { useWa.getState().set({ picked: [] }); close(); }}>Done</GreenButton>}>
    <form className="flex gap-2 px-5 pb-3" onSubmit={(e) => { e.preventDefault(); const x = t.trim().toLowerCase(); if (x && !has(x)) flip(x); setT(''); }}><input value={t} onChange={(e) => setT(e.target.value)} placeholder="New tag" aria-label="New tag" className="h-11 min-w-0 flex-1 rounded-full bg-[#f0f2f5] px-4 text-[16px] outline-none" /><GreenButton type="submit" disabled={!t.trim()}>Add</GreenButton></form>
    {[...extra, ...all].map((x) => <button type="button" key={x} onClick={() => flip(x)} className={line}><span className="h-4 w-4 rounded" style={{ background: tagColor(x) }} /><span className="flex-1 text-[16px] text-[#111b21]">{x}</span><Check on={has(x)} /></button>)}
  </Sheet>;
}
function nameBy(by: string) { const s = useStore.getState(), c = s.contacts.find((x) => x.id === by); return by === 'me' ? 'You' : c ? fullName(c).trim() : by; }
function Who({ id, close }: { id: ID; close: () => void }) {
  const m = useStore((s) => s.messages.find((x) => x.id === id)), contacts = useStore((s) => s.contacts); if (!m?.reactions?.length) return null;
  return <Sheet title={`${m.reactions.length} ${m.reactions.length === 1 ? 'reaction' : 'reactions'}`} onClose={close}><div className="pb-4">{m.reactions.map((r) => <button type="button" key={r.by} onClick={() => { if (r.by === 'me') { useStore.getState().react(id, r.emoji); if (m.reactions!.length < 2) close(); } }} className={line}>{r.by === 'me' ? <LogoFace size={42} /> : <Face who={contacts.find((c) => c.id === r.by)} name={r.by} size={42} />}<span className="min-w-0 flex-1"><span className="block text-[16px] text-[#111b21]">{nameBy(r.by)}</span>{r.by === 'me' && <span className="block text-[13px] text-[#667781]">Tap to take it off</span>}</span><span className="text-[24px]">{r.emoji}</span></button>)}</div></Sheet>;
}
function Sent({ id, close }: { id: ID; close: () => void }) {
  const m = useStore((s) => s.messages.find((x) => x.id === id)), users = useStore((s) => s.users), c = useStore((s) => s.conversations.find((x) => x.id === m?.conversationId)); if (!m) return null; const at = (ms: number) => `${listTime(m.createdAt) === 'Yesterday' ? 'Yesterday, ' : ''}${clockTime(new Date(+new Date(m.createdAt) + ms).toISOString())}`, by = m.auto ? `${m.auto}, by itself` : users.find((u) => u.id === m.by)?.name ?? 'You';
  return <Sheet title="Message info" onClose={close}><div className="px-5 pb-6"><div className="wa-wall -mx-5 mb-4 flex justify-end px-5 py-5"><span className="max-w-[85%] rounded-[7.5px] bg-[#d9fdd3] px-3 py-2 text-[15px] leading-5">{lineOf(m)}</span></div>{([['Written by', by], ['Delivered', m.status === 'sent' ? 'Not yet' : at(4000)], ['Read', m.status === 'read' ? (c?.group ? `By everybody, ${at(60_000)}` : at(40_000)) : 'Not yet']] as const).map(([k, v]) => <p key={k} className="flex justify-between border-b border-black/[.06] py-3 text-[16px]"><span className="text-[#667781]">{k}</span><span className="text-[#111b21]">{v}</span></p>)}</div></Sheet>;
}
function People({ title, close, on, group }: { title: string; close: () => void; on: (id: ID) => void; group?: boolean }) {
  const contacts = useStore((s) => s.contacts), [q, setQ] = useState(''), t = q.trim().toLowerCase(), digits = t.replace(/\D/g, ''), l = contacts.filter((c) => !c.dnd && (!t || fullName(c).toLowerCase().includes(t) || (digits.length > 2 && c.phone.replace(/\D/g, '').includes(digits)))).sort((a, b) => fullName(a).localeCompare(fullName(b)));
  return <Sheet title={title} tall onClose={close}><div className="px-4 pb-2"><Find auto value={q} onChange={setQ} placeholder="Name or number" /></div>
    {group && !t && <button type="button" onClick={() => useWa.getState().set({ pop: { kind: 'newgroup' } })} className={line}><span className="grid h-[46px] w-[46px] place-items-center rounded-full bg-[#1daa61] text-white"><UsersRound size={22} /></span><span className="text-[16px] font-medium text-[#111b21]">New group</span></button>}
    {l.map((c) => <button type="button" key={c.id} data-id={c.id} onClick={() => { close(); on(c.id); }} className={line}><Face who={c} size={46} /><span className="min-w-0"><span className="block truncate text-[16px] text-[#111b21]"><Words t={fullName(c)} mark={t} /></span><span className="block text-[14px] text-[#667781]">{c.phone}</span></span></button>)}
    {!l.length && <p className="px-6 pt-10 text-center text-[15px] text-[#667781]">Nobody with that name</p>}
  </Sheet>;
}
function NewGroup({ close }: { close: () => void }) {
  const users = useStore((s) => s.users), contacts = useStore((s) => s.contacts), [q, setQ] = useState(''), [who, setWho] = useState<string[]>([]), [name, setName] = useState(''), t = q.trim().toLowerCase();
  const all = [...users.filter((u) => !u.isCurrentUser).map((u) => ({ id: u.id, name: u.name, sub: u.title ?? 'Team', who: undefined })), ...contacts.filter((c) => !c.dnd).map((c) => ({ id: c.id, name: fullName(c).trim(), sub: c.phone, who: c }))].filter((x) => !t || x.name.toLowerCase().includes(t)), flip = (n: string) => setWho(who.includes(n) ? who.filter((x) => x !== n) : [...who, n]);
  return <Sheet title="New group" tall onClose={close} foot={<>{/* The picked ones stand down here, so the list never jumps under the finger. */}{who.length > 0 && <div className="flex flex-wrap gap-1.5 pb-2.5">{who.map((n) => <button type="button" key={n} onClick={() => flip(n)} className="flex h-8 items-center gap-1 rounded-full bg-[#d8fdd2] pl-3 pr-2 text-[14px] text-[#15603e]">{n}<Ico d="close" size={15} /></button>)}</div>}<div className="flex gap-2"><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name of the group" aria-label="Name of the group" className="h-11 min-w-0 flex-1 rounded-full bg-[#f0f2f5] px-4 text-[16px] outline-none" /><GreenButton disabled={!who.length} onClick={() => { const id = useStore.getState().waGroup(name || `${who[0].split(' ')[0]}${who.length > 1 ? ` and ${who.length - 1} more` : ''}`, who); close(); useWa.getState().go(id); }}>Create</GreenButton></div></>}>
    <div className="px-4 pb-2"><Find value={q} onChange={setQ} placeholder="Who should be in it?" /></div>
    {all.map((x) => <button type="button" key={x.id} onClick={() => flip(x.name)} className={line}><Check on={who.includes(x.name)} /><Face who={x.who} name={x.name} size={44} /><span className="min-w-0"><span className="block truncate text-[16px] text-[#111b21]">{x.name}</span><span className="block text-[13px] text-[#667781]">{x.sub}</span></span></button>)}
  </Sheet>;
}
function Starred({ chat, close }: { chat?: ID; close: () => void }) {
  const messages = useStore((s) => s.messages), rows = useRows(), l = messages.filter((m) => m.starred && !m.deleted && (!chat || m.conversationId === chat)).reverse();
  return <Sheet title="Starred messages" tall onClose={close}>{l.length ? l.map((m) => { const r = rows.find((x) => x.c.id === m.conversationId); return <button type="button" key={m.id} data-id={m.id} onClick={() => { close(); useWa.getState().go(m.conversationId); useWa.getState().jump(m.id); }} className="block w-full border-b border-black/[.05] px-5 py-3 text-left hover:bg-[#f5f6f6]"><span className="flex justify-between text-[13px] text-[#667781]"><b className="font-medium text-[#111b21]">{m.direction === 'outbound' ? `You, to ${r?.name}` : m.from ?? r?.name}</b>{listTime(m.createdAt)}</span><span className="mt-1.5 block w-fit max-w-full rounded-[7.5px] bg-[#f0f2f5] px-3 py-2 text-[15px] leading-5 text-[#111b21]">{m.voice && <Ico d="mic" size={15} className="mr-1 inline text-[#30a9e0]" />}{lineOf(m)}</span></button>; }) : <p className="px-8 pt-14 text-center text-[15px] text-[#667781]">Nothing with a star yet. Open the menu of a message and press Star.</p>}</Sheet>;
}
function Quick({ close }: { close: () => void }) {
  const snippets = useStore((s) => s.snippets), open = useWa((s) => s.open), who = useStore((s) => s.contacts.find((c) => c.id === s.conversations.find((x) => x.id === open)?.contactId));
  return <Sheet title="Quick replies" onClose={close}><div className="pb-4">{snippets.map((x) => { const words = x.body.replace(/\{\w*first\w*\}/g, who?.firstName || 'there'); return <button type="button" key={x.id} onClick={() => { close(); const s = useWa.getState(); if (open) { const m = useStore.getState().waSay(open, words, { replyTo: s.replyTo[open] }); s.set({ replyTo: { ...s.replyTo, [open]: undefined } }); if (m && useStore.getState().conversations.find((c) => c.id === open)?.group) void answerInGroup(open, m.id, words); } }} className="block w-full px-5 py-2.5 text-left hover:bg-[#f5f6f6]"><span className="block text-[15px] font-medium text-[#111b21]">{x.name}</span><span className="line-clamp-2 text-[14px] leading-[19px] text-[#667781]">{words}</span></button>; })}</div></Sheet>;
}
