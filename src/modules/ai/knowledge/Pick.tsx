/** Which knowledge base an agent answers from, on the page of the agent. */
import { BookOpen } from 'lucide-react';
import type { ChatAgent, ID, VoiceAgent } from '@/types';
import { SelectField } from '@/components/ui/SelectField';
import { baseFor } from '@/store/ai';
import { useStore } from '@/store/useStore';
import { useOpen } from '../parts';
import { inBase, named, openGaps } from './look';

export function KnowledgePick({ agent, onChange }: { agent: ChatAgent | VoiceAgent; onChange: (kb: ID) => void }) {
  const s = useStore(), open = useOpen(), id = baseFor(s, agent), k = id ? inBase(s, id) : null, all = k ? k.knowledge.length + k.texts.length + k.tables.length + k.files.length : 0, gaps = id ? openGaps(s, id).length : 0, link = 'font-medium text-brand-link hover:underline';
  return (
    <div data-tour="agent.knowledge">
      {id ? <SelectField label="Knowledge base it answers from" className="w-full max-w-[280px]" value={id} onChange={onChange} options={s.bases.map((b) => ({ value: b.id, label: named(s, b) }))} /> : <p className="text-13 text-ink-muted">There's no knowledge base. It answers from your price list and your hours.</p>}
      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-13 text-ink-gray"><button type="button" onClick={() => open({ path: id ? `/ai/knowledge?base=${id}` : '/ai/knowledge' })} className={`inline-flex items-center gap-1.5 ${link}`}><BookOpen size={14} />{id ? `${all} ${all === 1 ? 'answer' : 'answers'} in it` : 'Make one'}</button>{gaps > 0 && <button type="button" onClick={() => open({ path: `/ai/knowledge?base=${id}&tab=gaps` })} className={link}>{gaps} it couldn't answer</button>}<span>And {s.products.length} prices</span></p>
    </div>
  );
}
