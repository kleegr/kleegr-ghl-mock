/** The AI, cut into pieces: the one that answers his customers, under his own rule. */
import { useState } from 'react';
import { ArrowUp, ShieldCheck, X } from 'lucide-react';
import type { ChatAgent, ID } from '@/types';
import type { Args, Kit, Piece } from '@/canvas/types';
import { useStore } from '@/store/useStore';
import { Go } from '../office/Big';
import { Face, useBottom } from './parts';
import { noPrice, useAsk } from './tries';

const S = () => useStore.getState(), low = (x: unknown) => String(x ?? '').trim().toLowerCase();
/** The agent he names, else the first one. */
const which = (a: Args, k: Kit): ChatAgent | undefined => { const w = low(a.which), l = k.s.chatAgents; return (w && l.find((x) => x.name.toLowerCase().includes(w))) || l[0]; };

/** One line to write in, and it goes with Enter or the arrow. */
export function Say({ label, onSend, off, tour }: { label: string; onSend: (words: string) => void; off?: boolean; tour?: string }) {
  const [words, setWords] = useState(''), send = () => { const w = words.trim(); if (!w || off) return; setWords(''); onSend(w); };
  return <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex h-14 items-center gap-2 rounded-full border border-line-strong bg-surface pl-5 pr-2 focus-within:border-brand"><input value={words} onChange={(e) => setWords(e.target.value)} data-tour={tour} aria-label={label} placeholder={label} className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-gray" /><button type="submit" aria-label="Send" disabled={!words.trim() || off} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand text-white disabled:bg-brand-off"><ArrowUp size={22} /></button></form>;
}

/** His rule on top, and under it the talk: he asks as the customer, it answers and keeps to the rule. */
function Answers({ id }: { id: ID }) {
  const s = useStore(), agent = s.chatAgents.find((x) => x.id === id)!, { busy, ask } = useAsk(id), [from] = useState(() => (S().chatAgents.find((x) => x.id === id)?.tries ?? []).length), said = (agent.tries ?? []).slice(from), box = useBottom(`${said.length}${busy}`);
  const rule = agent.rules.find(noPrice), paid = s.products.find((p) => p.price > 0), asks = [paid && `How much is ${paid.name}?`, 'Just roughly, a number?'].filter((x): x is string => !!x), next = asks.find((q) => !said.some((t) => t.who === 'you' && t.text === q));
  return (
    <div className="flex flex-col gap-3 bg-surface p-5 transition-[height] duration-500" style={{ height: rule || said.length ? 372 : 228 }}>
      {rule ? <p className="flex items-center gap-3"><Face name={agent.name} size={42} /><span data-tour="ai.rules" className="animate-in flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-xl bg-good-soft pl-4 pr-1 text-lg font-semibold text-good"><ShieldCheck size={22} className="shrink-0" /><span className="min-w-0 flex-1 truncate">{rule}</span><button type="button" aria-label={`Take out: ${rule}`} onClick={() => s.updateChatAgent(id, { rules: agent.rules.filter((x) => x !== rule) })} className="grid h-11 w-10 shrink-0 place-items-center"><X size={20} /></button></span></p>
        : <><p className="flex items-center gap-3"><Face name={agent.name} size={42} /><b className="min-w-0 flex-1 truncate text-xl font-semibold text-ink">{agent.name}</b></p><Go tour="ai.newRule" run={() => s.tellAgent(id, 'Never say a price')}>Never say a price</Go></>}
      <div ref={box} className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto">
        {said.map((t, i) => <p key={i} className={`animate-in w-fit max-w-[90%] shrink-0 rounded-2xl px-4 py-2.5 text-base leading-[22px] ${t.who === 'you' ? 'ml-auto bg-brand text-white' : 'bg-[#f2f4f7] text-ink'}`}>{t.text}</p>)}
        {busy && <p role="status" className="text-base text-ink-gray">Writing...</p>}
        {rule && next && !busy && <button type="button" onClick={() => ask(next)} className="animate-in mt-auto min-h-12 w-fit shrink-0 self-end rounded-full border-2 border-brand px-5 py-2 text-left text-base font-semibold leading-5 text-brand-link">{next}</button>}
      </div>
      <Say label="Write as a customer" onSend={ask} off={busy} tour="ai.test" />
    </div>
  );
}

/** In his own Kleegr at the end: which AI he has, and that it's on. Nothing else of that page. */
const AGENTS = '[data-tour="ai.agentsList"]', LIST = { hide: `[data-tour="aiAgents.page"] :is([role="tablist"],[data-tour="ai.knowledge"],[data-tour="ai.agentsList.foot"]),[data-tour="aiAgents.page"] div:has(> [aria-label="Search agents"]),[data-tour="aiAgents.page"] div:has(> div > [aria-label="As a list"]),${AGENTS} :is(th,td):is(:first-child,:nth-child(n+4))`, look: { [`${AGENTS} :is(td,th)`]: 'height:52px;font-size:16px;line-height:22px' } };
export const pieces: Piece[] = [
  { name: 'agent.talk', shows: 'the AI that answers his customers: his rule on top, and a talk with it where he plays the customer', needs: { 'which?': 'its name' }, at: '/ai/conversation?tab=agents', wide: 380,
    draw: (a, k) => { const g = which(a, k); return g ? <Answers key={g.id} id={g.id} /> : <p className="p-10 text-center text-lg text-ink-muted">No AI for the chats yet.</p>; },
    try: 'press Never say a price, then ask it for a price as the customer', end: LIST, for: ['agent.set', 'agent.try', 'agent.new', 'agent.*'], next: ['knowledge.gap', 'agent.log'] },
];
