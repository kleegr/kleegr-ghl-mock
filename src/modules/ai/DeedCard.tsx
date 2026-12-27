/** Something the AI wants to do. It waits here for a yes; the words can be changed first. */
import { useState } from 'react';
import { Check, CircleSlash, Hand } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { useStore } from '@/store/useStore';
import type { Deed, Go } from '@/types';
import { nameOf } from './askRead';
import { useOpen } from './parts';

const YES: Record<Deed['kind'], string> = { message: 'Yes, send it', remind: 'Yes, send them', review: 'Yes, ask', sendinvoice: 'Yes, send it', book: 'Yes, book it', move: 'Yes, move it', cancel: 'Yes, cancel it', task: 'Yes, add it', invoice: 'Yes, make it', paid: 'Yes, it\'s paid', contact: 'Yes, add', tag: 'Yes, tag', note: 'Yes, write it', step: 'Yes, move it', won: 'Yes, it\'s won', lost: 'Yes, it\'s lost', block: 'Yes, close it', limit: 'Yes, set it', agent: 'Yes, do it', do: 'Yes, do it', paper: 'Yes, make it' };
const TELLS: Deed['kind'][] = ['message', 'remind', 'review', 'sendinvoice', 'note', 'task'];

export function DeedCard({ deed, state, did, go, busy, onYes, onNo }: { deed: Deed; busy?: string; state: 'waiting' | 'done' | 'dropped'; did: string; go?: Go; onYes: (words?: string) => void; onNo: () => void }) {
  const s = useStore(), open = useOpen(), [words, setWords] = useState(deed.words ?? ''), first = deed.to[0] ? nameOf(s, deed.to[0]).split(' ')[0] : '';
  if (state !== 'waiting') return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-line bg-surface-sunken px-3.5 py-2.5 text-sm text-ink" data-tour="ask.did">
      {state === 'done' ? <Check size={16} className="shrink-0 text-good" /> : <CircleSlash size={16} className="shrink-0 text-ink-gray" />}<span className="min-w-0 flex-1">{did}</span>{state === 'done' && go && <button type="button" onClick={() => open(go)} className="font-semibold text-brand-link hover:underline">Open it</button>}
    </div>
  );
  return (
    <div className="rounded-lg border border-brand-line bg-surface shadow-card" data-tour="ask.waits">
      <p className="flex items-center gap-2 border-b border-line px-3.5 py-2 text-13 font-medium text-brand-link"><Hand size={14} />Waits for your yes</p>
      <div className="px-3.5 py-3">
        <p className="text-sm font-semibold text-ink">{deed.title}</p>
        {deed.kind === 'invoice' && <p className="mt-1 text-sm text-ink-muted">{deed.name}</p>}
        {(deed.kind === 'book') && <p className="mt-1 text-sm text-ink-muted">{deed.name}</p>}
        {deed.phone && <p className="mt-1 text-sm text-ink-muted">{deed.phone}</p>}
        {TELLS.includes(deed.kind) ? <label className="mt-2 block"><span className="sr-only">The words</span><textarea value={words} onChange={(e) => setWords(e.target.value)} rows={Math.min(5, Math.max(2, Math.ceil(words.length / 52)))} data-tour="ask.words" className="field h-auto py-2 leading-5" /></label> : deed.words && <p className="mt-1 text-sm text-ink-muted">{deed.words}</p>}
        {deed.to.length > 1 && <p className="mt-2 text-13 leading-5 text-ink-gray">{deed.to.map((id) => nameOf(s, id)).join(', ')}. Each one gets the text with the own name{/\{(amount|estimate)\}/.test(words) ? ' and amount' : /\{when\}/.test(words) ? ' and hour' : ''}.</p>}
      </div>
      <div className="flex justify-end gap-2 border-t border-line px-3.5 py-2.5"><Button size="sm" variant="secondary" disabled={!!busy} onClick={onNo} data-tour="ask.no">No, leave it</Button><Button size="sm" disabled={!!busy || (TELLS.includes(deed.kind) && !words.trim())} onClick={() => onYes(TELLS.includes(deed.kind) ? words : undefined)} data-tour="ask.yes" aria-label={`${YES[deed.kind]}${first ? `, ${first}` : ''}`}>{busy ?? YES[deed.kind]}</Button></div>
    </div>
  );
}
