/** "Agent Logs" at the side of a customer: does the AI answer here, and everything it said and did with this one, with a search. */
import { useState } from 'react';
import { Bot, Phone, RefreshCw, X } from 'lucide-react';
import type { Contact } from '@/types';
import { useStore } from '@/store/useStore';
import { dayTime, Find, INPUT, say, Switch } from '../../office/kit';
import { aiFor, aiOn } from './switches';

export function AgentLogs({ contact, label, onClose }: { contact: Contact; label: string; onClose?: () => void }) {
  const s = useStore(), [q, setQ] = useState(''), [who, setWho] = useState(''), on = aiOn(s, contact.id), first = contact.firstName || contact.lastName, talks = new Set(s.conversations.filter((v) => v.contactId === contact.id).map((v) => v.id)), agent = (id?: string) => [...s.chatAgents, ...s.voiceAgents].find((a) => a.id === id)?.name ?? 'AI';
  const rows = [...s.messages.filter((m) => talks.has(m.conversationId) && m.auto && m.direction === 'outbound' && !m.draft && !m.event).map((m) => ({ id: m.id, at: m.createdAt, who: m.auto!, words: m.body, call: m.channel === 'call' })), ...s.sessions.filter((x) => x.contactId === contact.id && x.did.length).map((x) => ({ id: x.id, at: x.at, who: agent(x.agentId), words: x.did.join('. '), call: x.channel === 'call' }))].sort((a, b) => +new Date(b.at) - +new Date(a.at)), names = [...new Set(rows.map((r) => r.who))], w = q.trim().toLowerCase(), shown = rows.filter((r) => (!w || `${r.words} ${r.who}`.toLowerCase().includes(w)) && (!who || r.who === who));
  return (
    <>
      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-line px-4"><h2 className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{label} ({rows.length})</h2><button onClick={() => { setQ(''); setWho(''); say('Up to date'); }} aria-label="Refresh" className="grid h-7 w-7 place-items-center rounded text-ink hover:bg-surface-behind"><RefreshCw size={14} /></button>{onClose && <button onClick={onClose} aria-label="Close" className="grid h-7 w-7 place-items-center rounded text-ink hover:bg-surface-behind"><X size={16} /></button>}</header>
      <div className="shrink-0 space-y-2.5 border-b border-line p-3.5"><p className="flex items-center justify-between text-sm font-medium text-ink">Turn on AI Agent<Switch label="Turn on AI Agent" on={on} onChange={(v) => { aiFor([contact.id], v); say(v ? `The AI answers ${first} again` : `Only a person answers ${first}`); }} /></p><Find value={q} onChange={setQ} label="Search messages or agent" />{names.length > 1 && <select aria-label="Which agent" value={who} onChange={(e) => setWho(e.target.value)} className={INPUT}><option value="">Every agent and automation</option>{names.map((n) => <option key={n}>{n}</option>)}</select>}</div>
      <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto p-3.5">{shown.slice(0, 40).map((r) => <div key={r.id} data-id={r.id} className="rounded border border-line bg-surface p-3 text-sm"><p className="flex items-center gap-1.5 text-13 text-ink-gray">{r.call ? <Phone size={13} /> : <Bot size={13} />}<span className="min-w-0 flex-1 truncate font-medium">{r.who}</span>{dayTime(r.at)}</p><p className="mt-1 line-clamp-3 text-ink">{r.words}</p></div>)}{!shown.length && <p className="px-4 py-14 text-center text-sm text-ink-gray">{rows.length ? 'Nothing with these words.' : `The AI had nothing to do with ${first} yet.`}</p>}</div>
    </>
  );
}
