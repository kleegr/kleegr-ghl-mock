import type { AiUsage, Channel, ChatAgent, Gap, ID, Knowledge, Message, OfficeAgent, VoiceAgent } from '@/types';
import { addDays, at, dayKey, MIN, startOfDay } from '@/data/hours';
import { reply, type Reply } from '@/data/answers';
import { newId, nowIso, replace, spoken, type Get, type Set } from './base';

export interface AiSlice {
  addChatAgent: (x?: Partial<ChatAgent>) => ChatAgent;
  updateChatAgent: (id: ID, patch: Partial<ChatAgent>) => void;
  removeChatAgent: (id: ID) => void;
  /** Tells the agent what to be, or what to change. It asks back when something's missing and says what it did. */
  tellAgent: (id: ID, words: string) => string;
  addVoiceAgent: (x?: Partial<VoiceAgent>) => VoiceAgent;
  updateVoiceAgent: (id: ID, patch: Partial<VoiceAgent>) => void;
  removeVoiceAgent: (id: ID) => void;

  addKnowledge: (q: string, a: string, from?: Knowledge['from']) => Knowledge;
  updateKnowledge: (id: ID, patch: Partial<Knowledge>) => void;
  removeKnowledge: (id: ID) => void;
  addGap: (q: string, from: string, agentId?: ID) => void;
  /** Type the answer once, and it knows it. */
  answerGap: (id: ID, a: string) => void;

  addOfficeAgent: (x: Pick<OfficeAgent, 'name' | 'about' | 'starts'> & { on?: boolean }) => OfficeAgent;
  updateOfficeAgent: (id: ID, patch: Partial<OfficeAgent>) => void;
  removeOfficeAgent: (id: ID) => void;
  setAiLimit: (n: number) => void;

  /** The AI in the chats had a message: it answers, writes a draft, or hands over. */
  agentTurn: (contactId: ID, m: Message) => void;
  /** What it would answer this customer now. */
  answerFor: (contactId: ID) => string | undefined;
  /** Try a question on an agent, chat or phone. history = everything said before, both sides. */
  tryAgent: (id: ID, words: string, history?: string[], contactId?: ID) => Reply;
  /** The next free times on a calendar. */
  freeTimes: (calendarId?: ID, count?: number, minutes?: number) => number[];
}
const onlyThanks = (t: string) => t.length < 90 && !t.includes('?') && /^c\b|\b(thanks?|thank you|perfect|great|wonderful|ok|okay|got it|see you|all good|noted|done)\b/i.test(t) && !/\b(need|want|call me|send me|change|cancel|can't|doesn't|don't|wrong|not)\b/i.test(t);
export const usedAi = (u: AiUsage) => Math.round(u.used.reduce((t, x) => t + x.amount, 0) * 100) / 100;

export const aiSlice = (set: Set, get: Get): AiSlice => {
  const known = (rules: string[], calendarId?: ID, contactId?: ID) => { const s = get(), his = contactId && s.appointments.filter((x) => x.contactId === contactId && x.status === 'confirmed' && +new Date(x.startTime) > Date.now()).sort((x, y) => +new Date(x.startTime) - +new Date(y.startTime))[0]; return { his: his ? spoken(his.startTime) : undefined, account: s.account, knowledge: s.knowledge, products: s.products, free: s.freeTimes(calendarId).slice(0, 2).map(spoken), rules }; };
  const timers = new Map<ID, ReturnType<typeof setTimeout>>();
  return {
    addChatAgent: (x = {}) => { const a: ChatAgent = { name: 'New agent', channels: ['webchat'], mode: 'off', delay: 5, role: `You answer for ${get().account.name}.`, goals: [], rules: [], examples: [], talk: [], calendarId: undefined, ...x, id: newId('ca'), updatedAt: nowIso() }; set((s) => ({ chatAgents: [a, ...s.chatAgents] })); return a; },
    updateChatAgent: (id, patch) => set((s) => ({ chatAgents: replace(s.chatAgents, id, { ...patch, updatedAt: nowIso() }) })),
    removeChatAgent: (id) => set((s) => ({ chatAgents: s.chatAgents.filter((a) => a.id !== id) })),
    tellAgent: (id, words) => {
      const s = get(), a = s.chatAgents.find((x) => x.id === id), w = words.trim(), low = w.toLowerCase(); if (!a || !w) return ''; const p: Partial<ChatAgent> = {}, last = a.talk[a.talk.length - 1], did: string[] = [];
      const cal = s.calendars.find((c) => low.includes(c.name.toLowerCase())), man = s.users.find((u) => low.includes(u.name.toLowerCase()) || low.split(/\W+/).includes(u.name.split(' ')[0].toLowerCase()));
      if (last?.who === 'ai' && /calendar/i.test(last.text) && cal) { p.calendarId = cal.id; did.push(`it books on ${cal.name}`); }
      else if (last?.who === 'ai' && /can't answer|who gets/i.test(last.text) && man) { p.handoverTo = man.id; did.push(`${man.name} gets what it can't answer`); }
      else if (/auto.?pilot|by itself|alone|turn (it )?on|switch (it )?on/.test(low)) { p.mode = 'auto'; did.push('it answers by itself now'); }
      else if (/turn (it )?off|switch (it )?off|stop answering/.test(low)) { p.mode = 'off'; did.push('it\'s off'); }
      else if (/suggest|draft|i (press )?send|show me first/.test(low)) { p.mode = 'suggest'; did.push('it writes the answer and you press send'); }
      else if (/short|concise/.test(low)) { p.role = `${a.role} Answer in one short sentence.`; did.push('its answers are short now'); }
      else if (/never|don'?t|not allowed|only|always|must|if somebody|when somebody|unless/.test(low)) { p.rules = [...a.rules, w[0].toUpperCase() + w.slice(1).replace(/[.!]+$/, '')]; did.push('that\'s one of its rules now'); }
      else if (/call (it|him|her) |name/.test(low) && w.length < 40) { p.name = w.replace(/.*\b(call (it|him|her)|name (it|is)|the name is)\s+/i, '').replace(/[."]/g, ''); did.push(`it's called ${p.name}`); }
      else { p.goals = [...a.goals, w[0].toUpperCase() + w.slice(1).replace(/[.!]+$/, '')]; did.push('that\'s its job now'); }
      const on = (['sms', 'instagram', 'facebook', 'webchat', 'email'] as Channel[]).filter((c) => low.includes(c === 'sms' ? 'text' : c === 'webchat' ? 'website' : c)); if (on.length) p.channels = Array.from(new Set([...a.channels, ...on]));
      const now = { ...a, ...p }, ask = !now.calendarId ? { text: 'Which calendar should it book on?', picks: s.calendars.map((c) => c.name) } : !now.handoverTo ? { text: 'Who gets the ones it can\'t answer?', picks: s.users.map((u) => u.name) } : null, done = did.length ? `Done: ${did.join(', ')}. ` : '', text = ask ? `${done}${ask.text}` : `${done}${now.mode === 'off' ? 'It\'s still off. Try it on the right, and turn it on when you like it.' : ''}`.trim();
      set((x) => ({ chatAgents: replace(x.chatAgents, id, { ...p, talk: [...a.talk, { who: 'you', text: w }, { who: 'ai', text, picks: ask?.picks }], updatedAt: nowIso() }) })); return text;
    },
    addVoiceAgent: (x = {}) => { const s = get(), a: VoiceAgent = { name: 'New phone agent', voice: 'Jessica', greeting: `Thanks for calling ${s.account.name}. How can I help?`, job: `You answer the phone for ${s.account.name}. ${s.account.trade}. Take the caller's name and what it's about, then offer a time.`, rules: [], published: false, answers: 'backup', calendarId: s.calendars[0]?.id, passTo: 'u_me', textAfter: true, ...x, id: newId('va'), updatedAt: nowIso() }; set((y) => ({ voiceAgents: [a, ...y.voiceAgents] })); return a; },
    updateVoiceAgent: (id, patch) => set((s) => ({ voiceAgents: replace(s.voiceAgents, id, { ...patch, updatedAt: nowIso() }) })),
    removeVoiceAgent: (id) => set((s) => ({ voiceAgents: s.voiceAgents.filter((a) => a.id !== id) })),

    addKnowledge: (q, a, from = 'faq') => { const k: Knowledge = { id: newId('kn'), q: q.trim(), a: a.trim(), from }; set((s) => ({ knowledge: [k, ...s.knowledge] })); return k; },
    updateKnowledge: (id, patch) => set((s) => ({ knowledge: replace(s.knowledge, id, patch) })),
    removeKnowledge: (id) => set((s) => ({ knowledge: s.knowledge.filter((k) => k.id !== id) })),
    addGap: (q, from, agentId) => set((s) => (s.gaps.some((g) => g.q.toLowerCase() === q.toLowerCase() && !g.answer) ? {} : { gaps: [{ id: newId('gap'), q, at: nowIso(), from, agentId } as Gap, ...s.gaps] })),
    answerGap: (id, a) => { const g = get().gaps.find((x) => x.id === id); if (!g || !a.trim()) return; get().addKnowledge(g.q, a); set((s) => ({ gaps: replace(s.gaps, id, { answer: a.trim() }) })); },

    addOfficeAgent: (x) => { const a: OfficeAgent = { on: false, ...x, id: newId('oa'), runs: [] }; set((s) => ({ officeAgents: [a, ...s.officeAgents] })); return a; },
    updateOfficeAgent: (id, patch) => set((s) => ({ officeAgents: replace(s.officeAgents, id, patch) })),
    removeOfficeAgent: (id) => set((s) => ({ officeAgents: s.officeAgents.filter((a) => a.id !== id) })),
    setAiLimit: (n) => set((s) => ({ aiUsage: { ...s.aiUsage, limit: Math.max(0, Math.round(n)) } })),

    agentTurn: (contactId, m) => {
      const s = get(), a = s.chatAgents.find((x) => x.mode !== 'off' && x.channels.includes(m.channel)); if (!a || m.channel === 'whatsapp' || m.channel === 'call' || usedAi(s.aiUsage) >= s.aiUsage.limit) return;
      const old = timers.get(contactId); if (old) clearTimeout(old);
      timers.set(contactId, setTimeout(() => {
        const n = get(), c = n.contacts.find((x) => x.id === contactId), now = n.chatAgents.find((x) => x.id === a.id), last = n.messages.filter((x) => x.conversationId === m.conversationId && !x.event && !x.draft).slice(-1)[0]; if (!c || !now || now.mode === 'off' || last?.id !== m.id) return;
        const said = n.messages.filter((x) => x.conversationId === m.conversationId && !x.event).slice(-6, -1).map((x) => x.body), r = n.tryAgent(a.id, m.body, said, contactId);
        if ((r.gap || r.hand) && r.takes === undefined && onlyThanks(m.body)) return; // "Ok, thank you" needs nobody
        if (r.gap) n.addGap(r.gap, 'Chat', a.id); if (r.gap || r.hand) n.tell({ type: 'task', title: `${now.name}: this one is for you`, body: `${c.firstName} ${c.lastName}: ${m.body.slice(0, 80)}`, link: '/conversations' });
        if (now.mode === 'suggest') { n.messages.filter((x) => x.draft && x.conversationId === m.conversationId).forEach((x) => n.dropDraft(x.id)); n.write(contactId, r.text, { auto: now.name, draft: true, channel: m.channel }); return; }
        if (r.takes !== undefined) { const t = n.freeTimes(now.calendarId)[r.takes]; if (t) n.addAppointment({ calendarId: now.calendarId ?? n.calendars[0].id, contactId, title: n.calendars.find((x) => x.id === now.calendarId)?.name ?? 'Appointment', startTime: new Date(t).toISOString(), endTime: new Date(t + 45 * MIN).toISOString() }); }
        n.write(contactId, r.text, { auto: now.name, channel: m.channel });
      }, Math.min(5, Math.max(0.4, a.delay * 0.4)) * 1000));
    },
    answerFor: (contactId) => { const s = get(), v = s.conversations.filter((x) => x.contactId === contactId).sort((a, b) => +new Date(b.lastMessageAt) - +new Date(a.lastMessageAt))[0], l = s.messages.filter((m) => m.conversationId === v?.id && !m.event && !m.draft), last = [...l].reverse().find((m) => m.direction === 'inbound' && m.channel !== 'call'); return last ? reply(last.body, known(s.chatAgents[0]?.rules ?? [], s.chatAgents[0]?.calendarId, contactId), l.slice(0, -1).map((m) => m.body)).text : undefined; },
    tryAgent: (id, words, history = [], contactId) => { const s = get(), a = s.chatAgents.find((x) => x.id === id) ?? s.voiceAgents.find((x) => x.id === id); return reply(words, known(a?.rules ?? [], a?.calendarId, contactId), history); },
    freeTimes: (calendarId, count = 4, minutes = 45) => {
      const s = get(), out: number[] = [], now = Date.now(); for (let i = 0; i < 14 && out.length < count; i++) { const day = addDays(startOfDay(now), i), h = s.account.hours[new Date(day).getDay()]; if (!h) continue; const busy = s.appointments.filter((a) => a.status !== 'cancelled' && dayKey(a.startTime) === dayKey(day) && (!calendarId || a.calendarId === calendarId || a.blocked)); for (const m of [540, 600, 660, 780, 840, 900, 960, 1020]) { const t = at(day, m); if (m < h[0] || m + minutes > h[1] || t < now + 60 * MIN || busy.some((a) => +new Date(a.startTime) < t + minutes * MIN && +new Date(a.endTime) > t)) continue; if (out.length && dayKey(out[out.length - 1]) === dayKey(t) && out.filter((x) => dayKey(x) === dayKey(t)).length > 1) break; out.push(t); if (out.length >= count) break; } } return out;
    },
  };
};
