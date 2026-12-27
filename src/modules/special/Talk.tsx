/** Lane 7. What went out, who's writing, what came back: in the card he pressed, on the screen without phones. */
import { useLayoutEffect } from 'react';
import { Check, CheckCheck } from 'lucide-react';
import { Avatar } from '@/components/ui/primitives';
import { takeOne, useLive } from '@/people/live';
import { useOnPage } from '@/people/onpage';
import { usePhonesOff } from '@/people/phones';
import { useStore } from '@/store/useStore';
import type { ID, Message } from '@/types';
import { clockTime, cx } from '@/utils';
import { pressMain } from './bits';
import { useTalk } from './begin';

const Writes = () => <span aria-label="is writing" className="inline-flex items-center gap-1 rounded-2xl rounded-bl-md bg-surface-panel px-3 py-2.5">{[0, 1, 2].map((i) => <i key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-subtle" style={{ animationDelay: `${i * 0.14}s` }} />)}</span>;
/** The one text to many that's running now, for a line that already stands there. */
export function useAsked(id?: ID, place?: ID): { words?: string; writes?: boolean; kind?: string; taken?: boolean; over?: boolean; every?: boolean } | undefined {
  const off = usePhonesOff(), /* what they were asked belongs to the card it was asked from: the same family stands on other houses too */ where = useTalk((t) => t.place), crowd = useLive((s) => (id && s.crowd?.ids.includes(id) && (!place || !where || where === place) ? s.crowd : null)), writes = useLive((s) => !!id && s.typing[id] !== undefined), last = useStore((s) => { if (!off || !crowd || !id) return undefined; const c = s.conversations.find((x) => x.contactId === id)?.id; for (let i = s.messages.length - 1; i >= Math.max(0, s.messages.length - 60); i--) { const m = s.messages[i]; if (m.conversationId === c && !m.event) return m.direction === 'inbound' ? m.body : undefined; } return undefined; });
  if (!off || !crowd || !id) return undefined; return { words: last, writes, kind: crowd.said[id], taken: crowd.taken === id || !!crowd.got?.includes(id), over: !!crowd.taken, every: crowd.every };
}
export function Take({ id, label = 'Take' }: { id: ID; label?: string }) { return <button type="button" data-press={label} onClick={(e) => { e.stopPropagation(); takeOne(id); }} className={cx(pressMain, 'h-8 animate-in px-3 text-xs')}>{label}</button>; }

/** With several people each one has a line: what he answered first is what counts, not the "thank you" after it. */
export function Talk({ place, open, there, lines = [], className }: { place?: ID; /** The card that's open takes what belongs to no card, or to one that's gone. */ open?: boolean; /** Is that card still on the page? */ there?: (id: ID) => boolean; /** Who has a line of his own on this card. */ lines?: unknown[]; className?: string }) {
  const off = usePhonesOff(), t = useTalk(), messages = useStore((s) => s.messages), conversations = useStore((s) => s.conversations), contacts = useStore((s) => s.contacts), typing = useLive((s) => s.typing), sheet = useLive((s) => s.sheet), live = useLive((s) => s.crowd);
  const here = off && t.ids.length > 0 && (t.place ? t.place === place || (!!open && !t.box && !!there && !there(t.place)) : !!open), crowd = live && (!place || !t.place || t.place === place || here) && live.ids.some((x) => (here && t.ids.includes(x)) || lines.includes(x)) ? live : null, shown = [...(here ? t.ids : []), ...(crowd && off && crowd.ids.every((x) => lines.includes(x)) ? crowd.ids : [])], key = shown.join();
  useLayoutEffect(() => { if (!key) return; const ids = key.split(','); useOnPage.setState({ ids }); return () => { if (useOnPage.getState().ids === ids) useOnPage.setState({ ids: [] }); }; }, [key]);
  if (!here) return null;
  const name = (id: ID) => { const c = contacts.find((x) => x.id === id); return `${c?.firstName ?? ''} ${c?.lastName ?? ''}`.trim(); }, first = (id: ID) => name(id).split(' ')[0], conv = new Map(conversations.map((c) => [c.id, c.contactId])), since = messages.slice(t.from).filter((m) => !m.event && !m.draft && m.channel !== 'call' && t.ids.includes(conv.get(m.conversationId) ?? '')), of = (id: ID) => since.filter((m) => conv.get(m.conversationId) === id);
  if (t.ids.length === 1) {
    const id = t.ids[0], l = of(id).slice(-4), last = l[l.length - 1], page = sheet[id]; if (!last) return null;
    return (
      <div data-talk-with={id} className={cx('w-full space-y-1.5', className)}>
        {l.map((m) => <Bubble key={m.id} m={m} who={first(id)} />)}
        {typing[id] !== undefined ? <div className="flex items-end gap-2"><Avatar name={name(id)} size="xs" /><Writes /></div> : page ? <p className="text-xs font-medium text-brand-link">{first(id)} {page.step === 2 ? ({ sign: 'signed it', pay: 'paid it' } as Record<string, string>)[page.kind] ?? 'did it' : 'has it open'}<span className="animate-pulse">{page.step === 2 ? '' : '...'}</span></p> : last.direction === 'outbound' && l.length < 2 && !t.note && <p className="text-xs text-ink-gray">{first(id)} has it. Waiting for the answer<span className="animate-pulse">...</span></p>}
        {t.note && <p className="text-xs text-ink-gray">{t.note}</p>}
      </div>
    );
  }
  const said = crowd ? Object.values(crowd.said) : [], n = (k: string) => said.filter((x) => x === k).length, can = n('yes') + n('maybe');
  const head = crowd ? crowd.taken ? `${first(crowd.taken)} has it, the others know` : said.length ? `${crowd.ids.length} asked, ${said.length} answered${can ? `, ${can} ${crowd.every ? (can === 1 ? 'comes' : 'come') : 'can'}` : ''}` : `${crowd.ids.length} have the text. The answers are on their way` : '';
  const inLines = !!crowd && crowd.ids.every((x) => lines.includes(x)), list = crowd?.taken ? t.ids.filter((x) => x === crowd.taken || crowd.got?.includes(x) || !crowd.ids.includes(x)) : inLines ? t.ids.filter((x) => !crowd!.ids.includes(x)) : t.ids;
  return (
    <div className={cx('w-full', className)}>
      {head && <p data-waits className={cx('text-xs', crowd?.taken ? 'font-semibold text-good' : 'text-ink-gray')}>{head}{!crowd?.taken && said.length < (crowd?.ids.length ?? 0) - 1 && <span className="animate-pulse">...</span>}</p>}
      {list.length > 0 && <ul className={cx('space-y-1', head && 'mt-1.5')}>{list.slice(0, 8).map((id) => <Person key={id} id={id} name={name(id)} last={of(id).slice(-1)[0]} answer={of(id).find((m) => m.direction === 'inbound')} writes={typing[id] !== undefined} />)}</ul>}
    </div>
  );
}
function Bubble({ m, who }: { m: Message; who: string }) {
  const his = m.direction === 'inbound', S = m.status === 'read' || m.status === 'delivered' ? CheckCheck : Check;
  return (
    <div className={cx('flex animate-in', his ? 'justify-start' : 'justify-end')}>
      <span className={cx('max-w-[88%] rounded-2xl px-3 py-2 text-left', his ? 'rounded-bl-md bg-surface-panel text-ink' : 'rounded-br-md bg-brand-soft text-ink')}>
        {his && <b className="block text-xs font-semibold text-brand-link">{who}</b>}
        <span className={cx('block whitespace-pre-line break-words', his ? 'text-sm font-medium' : 'line-clamp-3 text-13')}>{m.body}</span>
        <span className="mt-0.5 flex items-center justify-end gap-1 text-11 text-ink-subtle">{clockTime(m.createdAt)}{!his && <S className={cx('h-3.5 w-3.5', m.status === 'read' && 'text-brand')} />}</span>
      </span>
    </div>
  );
}
function Person({ id, name, last, answer, writes }: { id: ID; name: string; last?: Message; answer?: Message; writes: boolean }) {
  const a = useAsked(id), yes = a?.kind === 'yes' || a?.kind === 'maybe', dim = a?.over && !a.taken;
  return (
    <li data-id={`talk_${id}`} className={cx('flex items-center gap-2.5 rounded-lg py-1 transition-opacity', dim && 'opacity-50', (a?.taken || (yes && !a?.over)) && 'bg-good-soft px-2')}>
      <Avatar name={name} size="sm" /><span className="min-w-0 flex-1"><span className="block truncate text-13 font-semibold text-ink">{name}</span><Now words={answer?.body} writes={writes} read={last?.status === 'read'} /></span>
      {a?.taken ? <span className="shrink-0 text-xs font-semibold text-good">Taken</span> : yes && !a?.over && !a?.every ? <Take id={id} /> : null}
    </li>
  );
}
/** One line: what he wrote, that he's writing, or that he has it. */
export const Now = ({ words, writes, read }: { words?: string; writes?: boolean; read?: boolean }) => (words ? <span className="block animate-in break-words text-13 font-medium text-ink">“{words}”</span> : writes ? <span className="block text-xs font-medium text-brand-link">is writing<span className="animate-pulse">...</span></span> : <span className="block text-xs text-ink-gray">{read ? 'read it' : 'has the text'}</span>);
