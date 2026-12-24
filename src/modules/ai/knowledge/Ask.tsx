/** Asks the knowledge itself, one base or all of them: the answer, and where it stands. */
import { useState } from 'react';
import { ArrowRight, FileQuestion } from 'lucide-react';
import type { ID } from '@/types';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { useStore } from '@/store/useStore';
import { named } from './look';

type Out = ReturnType<ReturnType<typeof useStore.getState>['askBases']> & { q: string };
export function Ask({ base, start = '', onClose, onOpen }: { base?: ID; start?: string; onClose: () => void; onOpen: (base: ID, entry?: ID) => void }) {
  const s = useStore(), look = (w: string): Out | null => (w.trim() ? { q: w.trim(), ...s.askBases(w.trim(), base) } : null), [q, setQ] = useState(start), [out, setOut] = useState<Out | null>(() => look(start)), at = out?.from && s.bases.find((b) => b.id === out.from!.base);
  const ask = () => { const r = look(q); if (!r) return; if (!r.known && base) s.addGap(r.q, 'Tried by you', undefined, base); setOut(r); };
  return (
    <Modal open onClose={onClose} title={base ? 'Test retrieval' : 'AI Search'}>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); ask(); }}><input autoFocus aria-label="Ask a question" data-tour="knowledge.ask.words" value={q} onChange={(e) => setQ(e.target.value)} placeholder={base ? 'Ask anything your customers might ask' : 'Ask a question'} className="field h-10" /><Button type="button" size="lg" disabled={!q.trim()} data-tour="knowledge.ask.go" onClick={ask}>Ask</Button></form>
      {!out ? <p className="mt-4 text-13 text-ink-gray">You see the answer, and where it comes from.</p> : (
        <div className="mt-4 rounded-lg bg-surface-sunken p-4" data-tour="knowledge.ask.answer"><p className="text-13 text-ink-gray">{out.q}</p>
          {out.known ? <p className="mt-1.5 text-sm leading-[21px] text-ink">{out.text}</p> : <p className="mt-1.5 flex items-start gap-2 text-sm leading-[21px] text-ink"><FileQuestion size={17} className="mt-0.5 shrink-0 text-warn" />{base ? 'It has no answer. The question stands under Knowledge gaps now.' : `None of your ${s.bases.length === 1 ? 'answers fits' : 'knowledge bases has an answer to'} this question.`}</p>}
          {out.known && <p className="mt-2.5 flex flex-wrap items-center gap-x-3 text-13 text-ink-gray">{at ? <>From {named(s, at)}: “{out.from!.what}”<button type="button" data-tour="knowledge.ask.open" onClick={() => onOpen(at.id, out.from!.entry)} className="inline-flex items-center gap-1 font-medium text-brand-link hover:underline">Open it<ArrowRight size={13} /></button></> : out.from ? `From your price list: ${out.from.what}` : 'From your calendar and your hours.'}</p>}</div>)}
    </Modal>
  );
}
