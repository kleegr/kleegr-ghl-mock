import { useMemo, useState } from 'react';
import { Check, Plus, Search } from 'lucide-react';
import { Stars } from '@/components/shell/TopBar';
import { Modal } from '@/components/ui/Modal';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { cx } from '@/utils';
import { MiniFlow } from './shared';
import { already, makeStarter, starters } from './starters';

/** From nothing, by saying it, or one of the ready ones. */
export function NewWorkflow({ onClose, onOpen, onAi }: { onClose: () => void; onOpen: (id: ID) => void; onAi: () => void }) {
  const s = useStore.getState(), workflows = useStore((x) => x.workflows), account = useStore((x) => x.account), lists = useStore((x) => x.lists), pipelines = useStore((x) => x.pipelines);
  const all = useMemo(() => starters(s), [account, lists, pipelines]); // eslint-disable-line react-hooks/exhaustive-deps
  const [group, setGroup] = useState(''), [words, setWords] = useState(''), groups = [...new Set(all.map((x) => x.group))];
  const rows = all.filter((x) => (!group || x.group === group) && `${x.name} ${x.about} ${x.trigger.label}`.toLowerCase().includes(words.trim().toLowerCase()));
  const empty = () => { const names = workflows.filter((w) => w.name.startsWith('New workflow')).length, w = s.addWorkflow({ name: names ? `New workflow ${names + 1}` : 'New workflow' }); onClose(); onOpen(w.id); };
  const card = 'flex min-h-[64px] items-center gap-3 rounded-lg border p-3 text-left';

  return (
    <Modal open onClose={onClose} title="Create workflow" size="lg">
      <div data-tour="automations.create">
        <div className="grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={empty} className={cx(card, 'border-line-strong hover:border-brand hover:bg-brand-soft')}><span className="grid h-9 w-9 place-items-center rounded-md bg-brand-soft text-brand"><Plus size={18} /></span><span><span className="block text-sm font-semibold text-ink">Start from scratch</span><span className="block text-[13px] text-ink-gray">Put the boxes in yourself</span></span></button>
          <button type="button" onClick={onAi} className={cx(card, 'border-[#d6bbfb] bg-[#faf5ff] hover:bg-[#f4ebff]')}><span className="grid h-9 w-9 place-items-center rounded-md bg-[#f4ebff] text-ai"><Stars size={20} /></span><span><span className="block text-sm font-semibold text-ink">Build using AI</span><span className="block text-[13px] text-ink-gray">Say what should happen, in one sentence</span></span></button>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {['', ...groups].map((g) => <button key={g || 'all'} type="button" aria-pressed={g === group} onClick={() => setGroup(g)} className={cx('h-8 rounded-full border px-3 text-[13px] font-medium', g === group ? 'border-brand-line bg-brand-soft text-brand-link' : 'border-line text-ink-muted hover:bg-surface-sunken')}>{g || 'All ready ones'}</button>)}
          <label className="relative ml-auto w-full sm:w-52"><span className="sr-only">Search the ready ones</span><Search size={15} className="pointer-events-none absolute left-2.5 top-2 text-ink-gray" /><input value={words} onChange={(e) => setWords(e.target.value)} placeholder="Search" className="field pl-8" /></label>
        </div>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {rows.map((x) => {
            const have = already(x, workflows);
            return (
              <li key={x.id}>
                <button type="button" onClick={() => { const id = have?.id ?? makeStarter(x.id)?.id; onClose(); if (id) onOpen(id); }} className="flex h-full w-full flex-col rounded-lg border border-line p-3 text-left shadow-card hover:border-brand-line hover:bg-surface-sunken">
                  <span className="flex w-full items-start gap-2"><span className="min-w-0 flex-1 text-sm font-semibold text-ink">{x.name}</span>{have && <span className="inline-flex h-5 shrink-0 items-center gap-1 rounded-full bg-good-soft px-1.5 text-xs font-medium text-good"><Check size={12} />You have it</span>}</span>
                  <span className="mb-3 mt-0.5 text-[13px] leading-[18px] text-ink-gray">{x.about}</span>
                  <span className="mt-auto"><MiniFlow workflow={{ triggers: [x.trigger], steps: x.steps }} /></span>
                </button>
              </li>
            );
          })}
        </ul>
        {!rows.length && <p className="py-8 text-center text-sm text-ink-gray">Nothing fits "{words}". Say it to the AI, it builds that one for you.</p>}
      </div>
    </Modal>
  );
}
