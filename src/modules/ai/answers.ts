/** "Let it write the answers": whoever still waits gets one, one after the other, so one sees it happen. They stand in the inbox, to be sent by a person, or they go out when it answers by itself. */
import { useRef, useState } from 'react';
import { newId, nowIso } from '@/store/base';
import { ownThing } from '@/store/ai';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { waiting } from './ask';
import { nameOf } from './askRead';

const S = () => useStore.getState();
/** Who waits on the channels of this agent and has no answer lying there yet. */
export function whoWaits(agentId: ID) { const s = S(), a = s.chatAgents.find((x) => x.id === agentId), has = new Set(s.messages.filter((m) => m.draft).map((m) => m.conversationId)); return a ? waiting(s).filter((x) => a.channels.includes(x.last.channel) && !has.has(x.talk.id) && !x.talk.aiOff && s.contacts.find((c) => c.id === x.talk.contactId)?.customFields.ai_off !== true) : []; }
/** One answer, to one of them. What it doesn't know it doesn't make up: it says that somebody gets back, and the question goes on the list. */
export function answerOne(agentId: ID, talk: ID): string | undefined {
  const s = S(), a = s.chatAgents.find((x) => x.id === agentId), x = whoWaits(agentId).find((y) => y.talk.id === talk); if (!a || !x || a.mode === 'off') return undefined; const c = x.talk.contactId, first = s.contacts.find((y) => y.id === c)?.firstName, said = s.messages.filter((m) => m.conversationId === talk && !m.event && m.id !== x.last.id && !m.draft).slice(-6).map((m) => m.body);
  const r = s.tryAgent(a.id, x.last.body, said, c), known = r.text && !r.gap ? r.text : ownThing.about?.(c, x.last.body), text = known || `Thanks${first ? `, ${first}` : ''}. I pass this on right now, and you hear from us today.`; if (!known && /\?/.test(x.last.body)) s.addGap(x.last.body, 'Chat', a.id);
  const m = s.write(c, text, { auto: a.name, draft: a.mode === 'suggest', channel: x.last.channel }); if (!m) return undefined; s.spendAi('Chats', 0.03);
  useStore.setState((n) => ({ sessions: [{ id: newId('ses'), agentId: a.id, contactId: c, channel: x.last.channel, at: nowIso(), minutes: 1, messages: 2, did: [a.mode === 'suggest' ? 'Wrote an answer' : 'Answered'], conversationId: talk }, ...n.sessions] })); return text;
}
/** All of them, with a moment between two. `now`: whom it's writing to. */
export function useAnswers(agentId: ID) {
  const [now, setNow] = useState(''), [done, setDone] = useState<{ id: ID; name: string; text: string }[]>([]), on = useRef(false);
  const go = () => { if (on.current) return; on.current = true; setDone([]); const v = S().visitor; const l = whoWaits(agentId).map((x) => ({ id: x.talk.id, name: nameOf(S(), x.talk.contactId) })), next = (i: number) => { if (i >= l.length || S().visitor !== v) { on.current = false; setNow(''); return; } setNow(l[i].name); window.setTimeout(() => { const text = S().visitor === v ? answerOne(agentId, l[i].id) : undefined; if (text) setDone((d) => [...d, { ...l[i], text }]); next(i + 1); }, 900); }; next(0); };
  return { now, done, go };
}
/** The same at once, for an order. */
export const answerAll = (agentId: ID) => whoWaits(agentId).flatMap((x) => { const name = nameOf(S(), x.talk.contactId), text = answerOne(agentId, x.talk.id); return text ? [{ name, text }] : []; });
