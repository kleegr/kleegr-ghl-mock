/** Deeper in the numbers of the AI: ids, tokens, a talk found by a word in it, the hours of the day, and every charge in one list. */
import { useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { SelectField } from '@/components/ui/SelectField';

import { int } from '@/data/rand';
import { useStore, type StoreState } from '@/store/useStore';
import type { AgentSession, ID } from '@/types';
import { Table } from '../../office/kit';
import { onDate, useOpen } from '../parts';

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
/** The long number a thing has, always the same one. */
export function longId(id: ID, long = 20): string { let h = 2166136261; for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; let out = ''; for (let i = 0; i < long; i++) { h = (Math.imul(h ^ (h >>> 13), 1540483477) + i * 7919) >>> 0; out += LETTERS[h % LETTERS.length]; } return out; }
export const convId = (x: AgentSession) => longId(x.conversationId ?? x.callId ?? x.id);
export const tokensOf = (x: Pick<AgentSession, 'id' | 'messages' | 'minutes'>) => x.messages * 290 + x.minutes * 410 + int(`tok${x.id}`, 40, 260);
/** 12,480 is "12.5k", for a small place. */
export const brief = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1).replace(/\.0$/, '')}M` : n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k` : `${Math.round(n)}`);
/** Every word of that talk, wherever it stands. */
export const wordsIn = (s: Pick<StoreState, 'calls' | 'messages'>, x: AgentSession) => (x.lines ?? s.calls.find((c) => c.id === x.callId)?.lines ?? s.messages.filter((m) => m.conversationId === x.conversationId && !m.event).map((m) => ({ text: m.body }))).map((l) => l.text).join(' ');

/** Two filters one types into: a word that was said, and the number of the talk. */
export function useWords(l: AgentSession[]) {
  const s = useStore(), [said, setSaid] = useState(''), [conv, setConv] = useState(''), a = said.trim().toLowerCase(), b = conv.trim().toLowerCase(), F = [['Message content', said, setSaid], ['Conversation ID', conv, setConv]] as const, C = 'inline-flex h-7 items-center gap-1.5 rounded-full border border-line-strong bg-surface px-2.5 text-13 text-ink-strong';
  const chips: ReactNode = F.filter(([, v]) => v.trim()).map(([k, v, set]) => <span key={k} className={C}>{k} <b className="max-w-[140px] truncate font-medium text-ink">{v}</b><button type="button" aria-label={`Take out the filter ${k}`} onClick={() => set('')} className="-mr-1 grid h-5 w-5 place-items-center rounded-full text-ink-gray hover:bg-line"><X size={12} /></button></span>);
  const inputs: ReactNode = F.map(([k, v, set]) => <label key={k} className="block px-3 pb-2 pt-2 text-xs font-medium text-ink-gray">{k}<input value={v} onChange={(e) => set(e.target.value)} aria-label={k} data-tour={`logs.${k === 'Message content' ? 'said' : 'conv'}`} className="field mt-1 h-8 w-full text-sm font-normal text-ink" /></label>);
  return { l: l.filter((x) => (!a || wordsIn(s, x).toLowerCase().includes(a)) && (!b || convId(x).toLowerCase().includes(b))), chips, inputs };
}

/** What each hour of the day took: talks by the clock they came in, the rest over the working day. */
export function hoursOf(sessions: AgentSession[], names: string[], total: (name: string) => number, from: number): { t: number; label: string; of: Record<string, number> }[] {
  const l = sessions.filter((x) => +new Date(x.at) >= from), share: Record<string, number[]> = {}; for (const k of names) { const mine = k === 'Phone' ? l.filter((x) => x.channel === 'call') : k === 'Chats' ? l.filter((x) => x.channel !== 'call') : null; share[k] = Array.from({ length: 24 }, (_, h) => (mine ? mine.filter((x) => new Date(x.at).getHours() === h).length : h >= 8 && h < 18 ? int(`${k}${h}`, 1, 6) : 0)); }
  return Array.from({ length: 24 }, (_, h) => ({ t: h, label: `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`, of: Object.fromEntries(names.map((k) => { const all = share[k].reduce((a, b) => a + b, 0); return [k, all ? (total(k) * share[k][h]) / all : 0]; })) }));
}
/** A step for the lines behind the bars that reads well, however big it gets. */
export const niceStep = (top: number) => { const raw = top / 4, p = 10 ** Math.floor(Math.log10(Math.max(1, raw))); return [1, 2, 5, 10].map((x) => x * p).find((x) => x >= raw) ?? raw; };

interface Charge { id: ID; t: number; product: string; cost: number; tokens: number; events: number }
/** Every charge, day by day, and on which bill it went. */
export function Charges({ days }: { days: { t: number; of: Record<string, { cost: number; tokens: number; events: number }> }[] }) {
  const open = useOpen(), [only, setOnly] = useState('all'), rows: Charge[] = [...days].reverse().flatMap((d) => Object.entries(d.of).filter(([k, v]) => v.cost >= 0.005 && (only === 'all' || only === k)).map(([product, v]) => ({ id: `${d.t}${product}`, t: d.t, product, ...v }))), names = [...new Set(days.flatMap((d) => Object.keys(d.of)))], now = new Date(), next = (t: number) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth() + 1, 1); };
  return <section data-tour="usage.charges" className="mt-4 rounded-xl border border-line bg-surface p-5"><div className="mb-3 flex flex-wrap items-center gap-2.5"><h2 className="mr-auto text-15 font-semibold text-ink">Charges</h2><SelectField label="Product" className="w-44" value={only} onChange={setOnly} options={[{ value: 'all', label: 'All products' }, ...names.map((n) => ({ value: n, label: n }))]} /></div>
    <Table<Charge> rows={rows} empty="Nothing in these days" cols={[{ head: 'Date', cell: (x) => onDate(new Date(x.t).toISOString()) }, { head: 'Product', cell: (x) => x.product }, { head: 'Model', hide: 'md', cell: () => 'Kleegr AI' }, { head: 'Tokens', hide: 'sm', cell: (x) => <span className="tabular-nums">{x.tokens.toLocaleString('en-US')}</span> }, { head: 'Charge', cell: (x) => <span className="tabular-nums">${x.cost.toFixed(2)}</span> }, { head: 'Rebilled', cell: (x) => { const d = next(x.t); return d > now ? `On the bill of ${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}` : `Paid ${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`; } }, { head: 'Action', cell: (x) => <button type="button" onClick={() => open({ path: x.product === 'Phone' || x.product === 'Chats' ? '/ai/logs' : x.product === 'Writing' ? '/ai/content' : x.product === 'Office jobs' ? '/ai/managed' : '/ask-ai' })} className="whitespace-nowrap font-medium text-brand-link hover:underline">View details</button> }]} /></section>;
}
