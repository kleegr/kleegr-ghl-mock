/** Who it is, beside the chat: the picture, what was sent, the tags, and what stands about him in Kleegr. */
import { useState } from 'react';
import { Archive, Bell, BellOff, CalendarDays, ChevronRight, FileText, Heart, Star, UserRound, UserPlus } from 'lucide-react';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { spoken, usd } from '@/store/base';
import { useGo } from '@/components/shell/useGo';
import { fullName } from '@/utils';
import { callOn } from './CallPop';
import { Face, Ico, LogoFace, Round, TagChip } from './pieces';
import { useWa } from './state';
import { nameOfChat, useChat } from './talks';

const Row = ({ icon, children, more, onClick, data }: { icon: React.ReactNode; children: React.ReactNode; more?: React.ReactNode; onClick?: () => void; data?: ID }) => <button type="button" data-id={data} onClick={onClick} className="flex min-h-[50px] w-full items-center gap-4 px-5 py-2 text-left text-[16px] text-[#111b21] hover:bg-[#f5f6f6]"><span className="grid w-6 shrink-0 place-items-center text-[#54656f]">{icon}</span><span className="min-w-0 flex-1">{children}</span>{more ?? <ChevronRight size={18} className="text-[#8696a0]" />}</button>;
const Card = ({ children }: { children: React.ReactNode }) => <div className="mt-2 bg-white py-1.5">{children}</div>;

export function Info({ id }: { id: ID }) {
  const c = useStore((s) => s.conversations.find((x) => x.id === id)), who = useStore((s) => s.contacts.find((x) => x.id === c?.contactId)), users = useStore((s) => s.users), appointments = useStore((s) => s.appointments), invoices = useStore((s) => s.invoices), opportunities = useStore((s) => s.opportunities), pipelines = useStore((s) => s.pipelines), contacts = useStore((s) => s.contacts), list = useChat(id), go = useGo(), s = useStore.getState, set = useWa((x) => x.set), [tag, setTag] = useState('');
  if (!c) return null; const name = nameOfChat(c, who), next = appointments.filter((a) => a.contactId === who?.id && a.status === 'confirmed' && !a.blocked && +new Date(a.startTime) > Date.now()).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime))[0], open = invoices.filter((v) => v.contactId === who?.id && (v.status === 'sent' || v.status === 'overdue')), deal = opportunities.find((o) => o.contactId === who?.id && o.status === 'open'), step = deal && pipelines.find((p) => p.id === deal.pipelineId)?.stages.find((x) => x.id === deal.stageId)?.name, stars = list.filter((m) => m.starred).length, files = list.flatMap((m) => m.attachments ?? []);
  const add = (e: React.FormEvent) => { e.preventDefault(); if (who && tag.trim()) s().addTagToContacts([who.id], tag.trim().toLowerCase()); setTag(''); };
  return (
    <aside data-tour="whatsapp.contact" aria-label={`About ${name}`} className="flex h-full min-h-0 flex-col bg-[#f0f2f5]">
      <div className="flex h-[60px] shrink-0 items-center gap-2 bg-white px-2"><Round label="Close" onClick={() => set({ info: false })}><Ico d="close" /></Round><h3 className="text-[17px] font-medium text-[#111b21]">{c.group ? 'Group info' : 'Contact info'}</h3></div>
      <div className="min-h-0 flex-1 overflow-y-auto pb-8">
        <div className="flex flex-col items-center bg-white px-5 pb-5 pt-4 text-center">
          {c.contactId === 'group_1' ? <LogoFace size={128} /> : <Face who={who} group={!!c.group} name={name} size={128} />}
          <p className="mt-3 text-[22px] leading-7 text-[#111b21]">{name}</p><p className="text-[15px] text-[#667781]">{c.group ? `Group · ${c.group.members.length + 1} people` : who?.phone}</p>{c.group?.about && <p className="mt-1.5 text-[14px] text-[#667781]">{c.group.about}</p>}
          <div className="mt-4 flex gap-3">{([...(who ? [['Call', 'call', () => void callOn(who.id)] as const] : []), ['Search', 'search', () => set({ look: '', info: false })] as const, ...(who ? [['Open', 'person', () => go('/contacts', ['contact', who.id])] as const] : [])]).map(([l, d, f]) => <button type="button" key={l} onClick={f} className="flex h-[62px] w-[88px] flex-col items-center justify-center gap-1 rounded-xl border border-black/10 text-[14px] font-medium text-[#111b21] hover:bg-[#f5f6f6]"><Ico d={d} size={22} className="text-[#1daa61]" />{l}</button>)}</div>
        </div>
        {who && <Card><p className="px-5 pb-1 pt-1.5 text-[14px] text-[#667781]">In Kleegr</p>
          {next && <Row data={next.id} icon={<CalendarDays size={21} />} onClick={() => go('/calendars', ['appointment', next.id])}><span className="block truncate">{next.title}</span><span className="block text-[14px] text-[#667781]">{spoken(next.startTime)}</span></Row>}
          {open.slice(0, 2).map((v) => <Row key={v.id} data={v.id} icon={<FileText size={21} />} onClick={() => go('/payments?tab=invoices', ['invoice', v.id])}><span className="block truncate">{v.name ?? v.number}</span><span className="block text-[14px] text-[#667781]">{usd(v.total)}, not paid yet</span></Row>)}
          {deal && <Row data={deal.id} icon={<Ico d="bolt" size={21} />} onClick={() => go('/opportunities', ['opportunity', deal.id])}><span className="block truncate">{deal.name}</span><span className="block text-[14px] text-[#667781]">{step}{deal.monetaryValue ? `, ${usd(deal.monetaryValue)}` : ''}</span></Row>}
          <Row icon={<UserRound size={21} />} onClick={() => go('/contacts', ['contact', who.id])}>Open the whole page</Row></Card>}
        {who && <Card><p className="px-5 pb-2 pt-1.5 text-[14px] text-[#667781]">Tags</p><div className="flex flex-wrap items-center gap-2 px-5 pb-2">{who.tags.map((t) => <button type="button" key={t} aria-label={`Take the tag ${t} off`} title="Tap to take it off" onClick={() => s().removeTagFromContacts([who.id], t)}><TagChip t={t} className="px-2.5 py-1 text-[14px] leading-5" /></button>)}<form onSubmit={add}><input value={tag} onChange={(e) => setTag(e.target.value)} placeholder="+ Tag" aria-label="New tag" className="h-7 w-20 rounded bg-[#f0f2f5] px-2 text-[14px] outline-none focus:w-32" /></form></div></Card>}
        <Card>
          <Row icon={<FileText size={21} />} more={<span className="text-[14px] text-[#667781]">{files.length}</span>} onClick={() => { const m = [...list].reverse().find((x) => x.attachments?.length); if (m) useWa.getState().jump(m.id); }}>Media, links and docs</Row><Row icon={<Star size={21} />} more={<span className="text-[14px] text-[#667781]">{stars}</span>} onClick={() => set({ pop: { kind: 'starred', chat: id } })}>Starred messages</Row>
          <Row icon={c.muted ? <BellOff size={21} /> : <Bell size={21} />} onClick={() => s().markChat(id, { muted: !c.muted })} more={<Switch on={!!c.muted} />}>Mute notifications</Row><Row icon={<Heart size={21} className={c.favorite ? 'fill-[#ea0038] text-[#ea0038]' : ''} />} onClick={() => s().markChat(id, { favorite: !c.favorite })} more={<Switch on={!!c.favorite} />}>Favorite</Row><Row icon={<Archive size={21} />} onClick={() => s().markChat(id, { archived: !c.archived })} more={<Switch on={!!c.archived} />}>Archived</Row>
        </Card>
        {c.group && <Card><p className="px-5 pb-1 pt-1.5 text-[14px] text-[#667781]">{c.group.members.length + 1} people</p>{c.group.members.map((m) => { const p = contacts.find((x) => fullName(x) === m), u = users.find((x) => x.name === m); return <Row key={m} icon={<Face who={p} name={m} size={40} />} more={u ? <span className="rounded bg-[#e7f8ee] px-1.5 py-px text-[12px] text-[#15603e]">Team</span> : undefined} onClick={() => p && go('/contacts', ['contact', p.id])}><span className="block truncate pl-2">{m}</span><span className="block truncate pl-2 text-[14px] text-[#667781]">{u?.title ?? p?.phone}</span></Row>; })}<Row icon={<LogoFace size={40} />} more={<span />}><span className="block pl-2">You</span></Row><Row icon={<UserPlus size={21} />} onClick={() => set({ pop: { kind: 'newgroup' } })}>New group</Row></Card>}
      </div>
    </aside>
  );
}
export const Switch = ({ on }: { on: boolean }) => <span role="switch" aria-checked={on} className={`relative h-[22px] w-[38px] shrink-0 rounded-full transition-colors ${on ? 'bg-[#1daa61]' : 'bg-[#c5cfd3]'}`}><span className={`absolute top-[3px] h-4 w-4 rounded-full bg-white transition-all ${on ? 'left-[19px]' : 'left-[3px]'}`} /></span>;
