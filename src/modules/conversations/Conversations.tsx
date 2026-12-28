/**
 * Conversations: the inbox at the left, the talk in the middle, everything about
 * the customer at the right. On a small page one of them at a time.
 */
import { Safe } from '@/utils/Safe';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MessagesSquare } from 'lucide-react';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { useShell } from '@/components/shell/useShell';
import { ContactRail, RailPanel, type RailKey } from '@/components/contact/ContactRail';
import { TalkPane } from '@/components/talk/TalkPane';
import { useFocus } from '@/utils/useFocus';
import { cx } from '@/utils';
import { ConversationList, useRows, type Tab } from './ConversationList';
import { InboxFilter } from './InboxFilter';
import { ImportTalks, NewMessage } from './NewMessage';
import { TeamChat } from './TeamChat';
import { Ways } from './Ways';
import { inLook, lookNow, opens, setLook } from './more/inbox';
import { usePref } from '@/modules/settings/usePref';

export function Conversations() {
  const rows = useRows();
  const tiny = useShell((s) => s.tiny), narrow = useShell((s) => s.narrow);
  const markRead = useStore((s) => s.markConversationRead);
  const [first] = usePref('inbox.tab', 'all'), [tab, setTab] = useState<Tab>((opens.tab ?? first) as Tab);
  const [chosen, setChosen] = useState<ID | null>(null);
  const [small, setSmall] = useState<'list' | 'talk'>('list');
  const [win, setWin] = useState<'new' | 'import' | 'filter' | { view?: ID } | null>(null), [find, setFind] = useState<string | null>(null), [team, setTeam] = useState<ID | null>(null), look = useStore(lookNow), view = (id?: string) => setWin({ view: id });
  const [params, setParams] = useSearchParams();
  const wanted = params.get('panel');
  // Something stands beside the page (a call): the talk keeps its room, the customer's side comes with a press.
  const panel: RailKey | null = wanted === 'closed' ? null : (wanted as RailKey | null) ?? (narrow ? null : 'contact');
  const setPanel = (key: RailKey | null) => { const next = new URLSearchParams(params); next.set('panel', key ?? 'closed'); setParams(next, { replace: true }); };

  // The newest one is open at first; one that somebody asked for (search, assistant) goes before it.
  const newest = useMemo(() => [...rows].sort((a, b) => +new Date(b.talk.lastMessageAt) - +new Date(a.talk.lastMessageAt))[0]?.talk.id ?? null, []); // eslint-disable-line react-hooks/exhaustive-deps
  const row = rows.find((r) => r.talk.id === (chosen ?? newest)) ?? rows.reduce<(typeof rows)[number] | undefined>((a, b) => (!a || +new Date(b.talk.lastMessageAt) > +new Date(a.talk.lastMessageAt) ? b : a), undefined);
  // another inbox: what's open there comes out of it
  const was = useRef(look); useEffect(() => { if (was.current === look) return; was.current = look; if (look === 'chat') return; const s = useStore.getState(), here = rows.filter((r) => inLook(r, look, s)); if (row && here.some((r) => r.talk.id === row.talk.id)) return; const first = here.sort((a, b) => +new Date(b.talk.lastMessageAt) - +new Date(a.talk.lastMessageAt))[0]; if (first) setChosen(first.talk.id); }, [look]); // eslint-disable-line react-hooks/exhaustive-deps
  const choose = (id: ID) => { setChosen(id); setSmall('talk'); if (row?.talk.id === id) markRead(id); };

  useFocus(['conversation', 'message', 'call'], (id, kind) => {
    const s = useStore.getState();
    const found = kind === 'conversation' ? (s.conversations.find((c) => c.id === id) ?? s.conversations.find((c) => c.contactId === id))?.id
      : s.messages.find((m) => (kind === 'message' ? m.id : m.callId) === id)?.conversationId;
    if (found) { const s2 = useStore.getState(), r = rows.find((x) => x.talk.id === found); if (!r || !inLook(r, lookNow(s2), s2)) setLook('team'); setTab('all'); setChosen(found); setSmall('talk'); }
  });

  return (
    <div data-tour="conversations.page" className="h-full bg-surface">
      <div data-tour="conversations.inbox" className="flex h-full min-h-0">
        <Ways onNew={() => setWin('new')} onImport={() => setWin('import')} onView={view} find={find} onFind={setFind} />
        {look === 'chat' ? <Safe small name="team chat"><TeamChat open={team} onOpen={setTeam} onNew={() => setWin('new')} onView={view} className="flex" /></Safe> : <>
        <Safe small name="inbox list"><ConversationList rows={rows} chosen={row?.talk.id ?? null} onChoose={choose} onNew={() => setWin('new')} onFilter={() => setWin('filter')} onView={view} find={find} onFind={setFind} tab={tab} onTab={setTab} className={cx('md:flex md:w-auto', small === 'list' ? 'flex w-full' : 'hidden')} /></Safe>
        <div className={cx('min-w-0 flex-1 md:my-2 md:block md:overflow-hidden md:rounded-r-lg md:border md:border-line', small === 'talk' ? 'block' : 'hidden')}>
          {row
            ? <Safe small name="talk" at={row.contact.id}><TalkPane contact={row.contact} onBack={tiny && small === 'talk' ? () => setSmall('list') : undefined} onDeleted={() => { setChosen(null); setSmall('list'); }} /></Safe>
            : <div className="grid h-full place-items-center bg-surface-panel text-center text-sm text-ink-gray"><span><MessagesSquare size={28} className="mx-auto mb-2 text-ink-subtle" />No conversations yet.</span></div>}
        </div>
        {row && (
          <div data-tour="conversations.contactContext" className="hidden min-h-0 md:flex">
            {panel && <div className="my-2 ml-2 w-[214px] overflow-hidden rounded-lg border border-line xl:w-[300px]"><Safe small name="contact panel" at={`${row.contact.id} ${panel}`}><RailPanel contact={row.contact} active={panel} onClose={() => setPanel(null)} /></Safe></div>}
            <ContactRail withContact active={panel} onPick={setPanel} />
          </div>
        )}</>}
      </div>
      {win === 'new' ? <NewMessage onClose={() => setWin(null)} onOpen={(id) => { setWin(null); setLook('team'); setTab('all'); choose(id); }} onTeam={(id) => { setWin(null); setTeam(id); }} /> : win === 'import' ? <ImportTalks onClose={() => setWin(null)} /> : win === 'filter' ? <InboxFilter onClose={() => setWin(null)} /> : win ? <InboxFilter key={win.view ?? ''} view={win.view ?? ''} onClose={() => setWin(null)} /> : null}
    </div>
  );
}
