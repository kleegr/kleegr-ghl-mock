/**
 * He's the customer. His words come in on the left, the business answers on the right a second or two later, and what came of it stands under
 * the talk: the hour, the card, the to-do. One thing for the finger: his next words stand ready in the box, Send sends them. Two hours offered:
 * two buttons. He writes something else, or says it out loud: the same thing happens with that (his.ts).
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp, CalendarDays, Check, ChevronRight, FileText, KanbanSquare, ListChecks, Mail, MessageCircle, MessageCircleMore, Mic, Sparkles } from 'lucide-react';
import type { Message } from '@/types';
import { useStore } from '@/store/useStore';
import { usePress } from '@/frame/steady';
import { cx } from '@/utils';
import { HIGH, type Go } from './BigCall';
import { BigVoice } from './BigTalk';
import { cameOf, type Came, type Kind } from './came';
import { asCall, hisNext, says, useHis } from './his';
import './big.css';

const LABEL: Record<string, [string, typeof Mail, string]> = { sms: ['Text', MessageCircleMore, 'text-[#155eef]'], whatsapp: ['WhatsApp', MessageCircle, 'text-[#16a34a]'], email: ['Email', Mail, 'text-[#155eef]'] };
const ICON: Partial<Record<Kind, typeof Check>> = { when: CalendarDays, card: KanbanSquare, todo: ListChecks, paper: FileText };

function Chip({ x, go, late }: { x: Came; go?: Go; late: number }) {
  const I = ICON[x.kind] ?? Check, press = usePress(() => { if (x.piece) go?.(x.piece, x.args ?? {}); });
  return <button type="button" data-came={x.kind} className="big-come flex h-[48px] min-w-0 items-center gap-2 rounded-2xl bg-good-soft px-3.5 text-[17px] font-semibold text-good active:scale-[.98]" style={{ animationDelay: `${late * 320}ms` }} {...press}><I size={22} className="shrink-0" /><span className="truncate">{x.words}</span>{x.piece && <ChevronRight size={20} className="-mr-1 shrink-0" />}</button>;
}
const Dots = ({ ai }: { ai: boolean }) => <div aria-label="is writing" className="big-come flex items-center justify-end gap-2">{ai && <Sparkles size={19} className="text-ai" />}<span className="flex h-[44px] items-center gap-1.5 rounded-2xl rounded-tr-none bg-[#eaeffc] px-4">{[0, 1, 2].map((n) => <span key={n} className="kl-dot h-2.5 w-2.5 rounded-full bg-ink-gray" style={{ animationDelay: `${n * 0.15}s` }} />)}</span></div>;

export function MyTalk({ words, go }: { /** His first words, when he said them already. */ words?: string; go?: Go }) {
  const his = useHis(), { channel, voice } = his, talks = useStore((s) => s.conversations), all = useStore((s) => s.messages), s = useStore(), box = useRef<HTMLDivElement>(null), field = useRef<HTMLTextAreaElement>(null), [own, setOwn] = useState<string | null>(null);
  const l = useMemo(() => { const ids = new Set(talks.filter((c) => c.contactId === his.id).map((c) => c.id)); return all.filter((m) => ids.has(m.conversationId) && !m.draft && !m.event && m.channel !== 'call' && +new Date(m.createdAt) >= his.at - 400).sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt)); }, [talks, all, his.id, his.at]);
  const wa = channel === 'whatsapp', mail = channel === 'email', [name, Icon, tone] = LABEL[channel] ?? LABEL.sms, ai = s.chatAgents.some((a) => a.mode !== 'off' && a.channels.includes(channel)), next = hisNext(), two = next.length > 1 ? next : [], first = !l.length, ready = two.length ? '' : first && words ? words : next[0] ?? '', text = own ?? ready;
  const call = asCall(), came = (his.done || his.booked) && call && !his.answers ? cameOf(call, s).filter((x) => /^(when|card|todo|paper)$/.test(x.kind)).slice(0, 2) : [], signed = l.find((m) => m.direction === 'outbound');
  const send = (w: string) => { if (!w.trim() || !his.id) return; setOwn(null); field.current?.blur(); void says(w); };
  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight, behavior: 'smooth' }); }, [l.length, his.answers, came.length, two.length]);
  useEffect(() => { setOwn(null); }, [ready]);
  // as high as what stands in it, four lines at most
  useLayoutEffect(() => { const f = field.current; if (!f) return; f.style.height = 'auto'; f.style.height = `${Math.min(f.scrollHeight + 3, 129)}px`; }, [text]);
  const body = (m: Message) => (mail && m.direction === 'outbound' ? m.body.replace(/^Hi[^\n]*\n\n/, '').replace(/\n\n[^\n]+\n[^\n]+$/, '') : m.body);
  return (
    <section data-tour="conversations.thread" aria-label="You're the customer" className="flex w-full flex-col bg-surface text-ink" style={{ height: HIGH }}>
      <header className="flex h-[54px] shrink-0 items-center gap-3 border-b border-line px-5"><b className="min-w-0 flex-1 truncate text-[22px] font-semibold leading-9">You're the customer</b><span className={cx('flex items-center gap-2 text-[17px] font-medium', tone)}><Icon size={23} />{name}</span></header>
      <div ref={box} className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 pb-2 pt-3"><span className="flex-1" />
        <div className="space-y-2.5">
          {l.map((m) => { const ours = m.direction === 'outbound', w = body(m), who = s.users.find((u) => u.id === m.by)?.name.split(' ')[0]; return (
            <div key={m.id} className={cx('big-come flex flex-col', ours ? 'items-end' : 'items-start')}>
              {ours && m === signed && <span className={cx('mb-1 flex items-center gap-1.5 text-[15px] font-medium leading-5', m.auto ? 'text-ai' : 'text-ink-muted')}>{m.auto ? <><Sparkles size={17} />Your AI</> : `${who ?? 'Somebody'} in your office`}</span>}
              <div className={cx('max-w-[88%] rounded-2xl px-4 py-2.5', w.length > 110 ? 'text-[17px] leading-6' : 'text-[19px] leading-[26px]', ours ? cx('rounded-tr-none', wa ? 'bg-[#dcf5e3]' : 'bg-[#eaeffc]') : 'rounded-tl-none bg-surface-behind')}>{m.voice ? <span className="block w-[270px]"><BigVoice words={w} seconds={m.voice} self /></span> : <span className="whitespace-pre-wrap break-words">{w}</span>}</div>
            </div>); })}
          {first && <p className="pb-1 text-[20px] leading-[27px] text-ink-muted">{voice ? 'Say what you need. It goes as a voice note.' : 'Send it. Or say it your way.'}</p>}
          {his.answers && <Dots ai={ai} />}
          {!!came.length && <div data-tour="talk.came" className="flex flex-wrap gap-2 pb-1 pt-1">{came.map((x, i) => <Chip key={x.key} x={x} go={go} late={i + 1} />)}</div>}
        </div>
      </div>
      {!!two.length && <div className="flex shrink-0 gap-2.5 px-5 pt-1">{two.map((w) => <Hour key={w} words={w} go={() => send(`${w} is good.`)} />)}</div>}
      <form className="flex shrink-0 items-end gap-2.5 px-5 pb-4 pt-2.5" onSubmit={(e) => { e.preventDefault(); send(text); }}>
        <textarea ref={field} value={text} rows={1} onChange={(e) => setOwn(e.target.value)} onFocus={(e) => e.target.select()} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(text); } }} aria-label="Write as the customer" placeholder={two.length ? 'Or write something else' : 'Write as the customer'} autoComplete="off" className={cx('min-w-0 flex-1 resize-none rounded-2xl border-[1.5px] bg-surface px-4 py-[11px] text-[18px] leading-[26px] text-ink outline-none placeholder:text-ink-gray focus:border-brand', text ? 'border-brand' : 'border-line-strong')} />
        <button type="submit" aria-label="Send" className={cx('grid h-[52px] w-[52px] shrink-0 place-items-center rounded-2xl text-white active:scale-95', text.trim() ? cx(wa ? 'bg-[#16a34a]' : 'bg-brand') : 'bg-ink-subtle')}>{voice ? <Mic size={26} strokeWidth={2.4} /> : <ArrowUp size={26} strokeWidth={2.6} />}</button>
      </form>
    </section>);
}
function Hour({ words, go }: { words: string; go: () => void }) { const press = usePress(go); return <button type="button" className="h-[52px] min-w-0 flex-1 truncate rounded-2xl bg-brand px-2 text-[17px] font-semibold text-white active:scale-[.98]" {...press}>{words.replace(/ at /, ', ')}</button>; }
