/** The knowledge base: first all of them, then one. `?base=` opens one, `?part=` a part of it, `?tab=gaps` the questions without an answer. */
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { ID } from '@/types';
import { usePagePath } from '@/components/shell/useShell';
import { baseOf, gapBase } from '@/store/ai';
import { useStore } from '@/store/useStore';
import { useFocus } from '@/utils/useFocus';
import { Base, PARTS } from './knowledge/Base';
import { Bases } from './knowledge/Bases';

const TABS = [{ id: 'sources', label: 'Knowledge sources' }, { id: 'gaps', label: 'Knowledge gaps' }];
type At = { base: ID; side: string; part: string; mark: ID | null };

export function Knowledge() {
  const [params] = useSearchParams(), bases = useStore((s) => s.bases), one = params.get('base'), [at, setAt] = useState<At | null>(() => (one || params.get('tab') ? { base: bases.find((b) => b.id === one)?.id ?? bases[0]?.id ?? '', side: params.get('tab') === 'gaps' ? 'gaps' : 'sources', part: PARTS.find((p) => p.id === params.get('part'))?.id ?? 'all', mark: null } : null)), base = at && bases.find((b) => b.id === at.base);
  /** The base, and in it the part where that question, text, table or file stands. */
  const open = (id: ID, entry?: ID) => { const s = useStore.getState(), k = s.knowledge.find((x) => x.id === entry), d = s.baseDocs.find((x) => x.id === entry); setAt({ base: id, side: 'sources', part: k ? (k.from === 'website' ? 'web' : 'faq') : d ? { text: 'text', table: 'tables', file: 'files' }[d.kind] : 'all', mark: entry ?? null }); };
  useFocus(['gap', 'knowledge'], (id, kind) => {
    const s = useStore.getState(), g = s.gaps.find((x) => x.id === id), k = s.knowledge.find((x) => x.id === id), d = s.baseDocs.find((x) => x.id === id), first = s.bases[0]?.id ?? '';
    if (kind === 'gap') setAt({ base: (g && gapBase(s, g)) ?? first, side: 'gaps', part: 'all', mark: id ?? null }); else if (!id) setAt(null); else if (s.bases.some((b) => b.id === id)) open(id); else open(k ? baseOf(k) : d?.base ?? first, id);
  });
  usePagePath('Knowledge Base', base ? TABS : [], base ? at!.side : null, (side) => setAt((x) => x && { ...x, side, mark: null }));
  if (!base) return <Bases onOpen={open} />;
  return <Base key={base.id} base={base} side={at!.side} onSide={(side) => setAt({ ...at!, side, mark: null })} part={at!.part} onPart={(part) => setAt({ ...at!, part, mark: null })} mark={at!.mark} onBack={() => setAt(null)} onOpen={open} />;
}
