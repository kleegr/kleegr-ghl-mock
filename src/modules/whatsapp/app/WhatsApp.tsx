/** Kleegr's WhatsApp: every chat of the business in one place, for the whole team. It runs on the same talks as Conversations. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CircleDashed, MessageCircle, MessageSquarePlus, Phone, UsersRound } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { usePagePath } from '@/components/shell/useShell';
import { useFocus } from '@/utils/useFocus';
import { cx } from '@/utils';
import { Statuses } from '../Statuses';
import { useAfter } from './after';
import { AiChat } from './AiChat';
import { CallPop } from './CallPop';
import { Calls } from './Calls';
import { ChatList } from './ChatList';
import { ChatView } from './ChatView';
import { Info } from './Info';
import { AiFace, AppBox, CSS } from './pieces';
import { silence, warm } from './player';
import { Sheets } from './Sheets';
import { AI, useWa, type Tab } from './state';
import { useRows } from './talks';

const TABS: [Tab, string, React.ElementType][] = [['chats', 'Chats', MessageCircle], ['updates', 'Updates', CircleDashed], ['calls', 'Calls', Phone]];

export function WhatsApp() {
  const { tab, open, info, set, go } = useWa(), rows = useRows(), box = useRef<HTMLDivElement>(null), [W, setW] = useState(1200), unread = rows.filter((r) => r.unread && !r.c.archived && !r.c.muted).length, there = useStore((s) => open === AI || s.conversations.some((c) => c.id === open));
  usePagePath('WhatsApp', TABS.map(([id, label]) => ({ id, label })), tab, (id) => set({ tab: id as Tab }));
  useLayoutEffect(() => { const e = box.current; if (!e) return; const read = () => setW(e.offsetWidth || 1200); read(); if (typeof ResizeObserver === 'undefined') return; const o = new ResizeObserver(read); o.observe(e); return () => o.disconnect(); }, []);
  useEffect(() => { warm(); return silence; }, []); useAfter();
  useEffect(() => { if (open && !there) go(null); }, [open, there, go]);
  useFocus(['conversation', 'message'], (id, kind) => { if (id === AI) return go(AI); const s = useStore.getState(), m = kind === 'message' ? s.messages.find((x) => x.id === id) : undefined, c = m?.conversationId ?? id; if (c && s.conversations.some((x) => x.id === c)) { go(c); if (m) useWa.getState().jump(m.id); } });
  useFocus('contact', (id) => { if (id && useStore.getState().contacts.some((c) => c.id === id)) go(useStore.getState().waChatWith(id)); });
  const wide = W >= 768, beside = W >= 1180, chat = open && there ? (open === AI ? <AiChat wide={wide} /> : <ChatView key={open} id={open} wide={wide} />) : null, side = info && open && open !== AI && there, bar = (id: Tab, label: string, I: React.ElementType) => (
    <button type="button" role="tab" key={id} aria-selected={tab === id} data-tour={`whatsapp.tab.${id}`} onClick={() => set({ tab: id })} className={cx('flex flex-col items-center gap-1', wide ? 'w-full py-2' : 'flex-1 pb-2 pt-2.5')}><span className={cx('relative flex h-8 items-center justify-center rounded-full transition-colors', wide ? 'w-12' : 'w-16', tab === id ? 'bg-[#d8fdd2] text-[#15603e]' : 'text-[#54656f] hover:bg-black/5')}><I size={22} strokeWidth={tab === id ? 2.4 : 2} />{id === 'chats' && unread > 0 && <span className="absolute -top-1 left-[56%] min-w-[20px] rounded-full bg-[#1daa61] px-1.5 text-center text-[11.5px] font-semibold leading-[20px] text-white">{unread}</span>}</span><span className={cx(wide ? 'text-[11.5px]' : 'text-[13px]', tab === id ? 'font-semibold text-[#111b21]' : 'font-medium text-[#54656f]')}>{label}</span></button>
  );
  return (
    <div ref={box} data-tour="whatsapp.page" data-wa-app data-keep className="wa relative h-full min-h-0 overflow-hidden bg-white text-[#111b21]">
      <style>{CSS}</style>
      <AppBox value={box}>
        <div className={cx('flex h-full min-h-0', wide ? 'flex-row' : 'flex-col-reverse')}>
          {(wide || tab !== 'chats' || !chat) && <nav role="tablist" aria-label="WhatsApp" className={cx('flex shrink-0 bg-white', wide ? 'w-[72px] flex-col gap-1 border-r border-black/[.08] pt-2' : 'border-t border-black/[.06]')}>{TABS.map(([id, label, I]) => bar(id, label, I))}</nav>}
          <div className="flex min-h-0 min-w-0 flex-1">
            {tab === 'updates' ? <div className="min-w-0 flex-1"><Statuses /></div> : tab === 'calls' ? <><div className={cx('min-w-0', wide ? 'w-[min(400px,42%)] shrink-0 border-r border-black/[.08]' : 'flex-1')}><Calls /></div>{wide && <Nothing icon={<Phone size={34} />} title="Call anyone on WhatsApp" text="The call stays on top as a small card, so you can keep writing while you talk." />}</> : (
              <>
                {(wide || !chat) && <div className={cx('min-w-0', wide ? 'w-[min(400px,42%)] shrink-0 border-r border-black/[.08]' : 'flex-1')}><ChatList /></div>}
                {chat ? <div className={cx('relative min-w-0 flex-1', side && !beside && 'hidden')}>{chat}</div> : wide && <Start />}
                {side && <div className={cx('min-w-0', beside ? 'w-[360px] shrink-0 border-l border-black/[.08]' : 'flex-1')}><Info id={open} /></div>}
              </>
            )}
          </div>
        </div>
        {!wide && tab === 'chats' && !chat && <button type="button" aria-label="New chat" onClick={() => set({ pop: { kind: 'newchat' } })} className="absolute bottom-[86px] right-4 grid h-14 w-14 place-items-center rounded-2xl bg-[#1daa61] text-white shadow-[0_3px_10px_rgba(11,20,26,.3)]"><MessageSquarePlus size={24} /></button>}
        <Sheets /><CallPop />
      </AppBox>
    </div>
  );
}
const Nothing = ({ icon, title, text, children }: { icon: React.ReactNode; title: string; text: string; children?: React.ReactNode }) => <div className="flex min-w-0 flex-1 flex-col items-center justify-center bg-[#f0f2f5] px-8 text-center"><span className="grid h-20 w-20 place-items-center rounded-full bg-white text-[#1daa61]">{icon}</span><h3 className="mt-5 text-[22px] text-[#111b21]">{title}</h3><p className="mt-1.5 max-w-[380px] text-[15px] leading-[21px] text-[#667781]">{text}</p>{children}</div>;
function Start() {
  const { set, go } = useWa(), tile = (label: string, icon: React.ReactNode, on: () => void) => <button type="button" key={label} onClick={on} className="flex h-[92px] w-[124px] flex-col items-center justify-center gap-2 rounded-2xl bg-white text-[14px] font-medium text-[#54656f] hover:bg-[#fafbfb]">{icon}{label}</button>;
  return <Nothing icon={<MessageCircle size={36} />} title="Pick a chat, or start something new" text="Every chat of the business is here, and everybody on the team sees who wrote what."><div className="mx-auto mt-6 grid w-fit grid-cols-2 gap-3 lg:grid-cols-4">{tile('Ask AI', <AiFace size={30} />, () => go(AI))}{tile('New chat', <MessageSquarePlus size={24} className="text-[#1daa61]" />, () => set({ pop: { kind: 'newchat' } }))}{tile('New group', <UsersRound size={24} className="text-[#1daa61]" />, () => set({ pop: { kind: 'newgroup' } }))}{tile('Calls', <Phone size={24} className="text-[#1daa61]" />, () => set({ tab: 'calls' }))}</div></Nothing>;
}
