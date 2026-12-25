import { useMemo, useState } from 'react';
import { Check, Search } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { useStore } from '@/store/useStore';
import type { Campaign, ID } from '@/types';
import { cx } from '@/utils';
import { MiniFlow } from './shared';
import { already, makeStarter, starters } from './starters';

/** An empty one, open at once. */
export const newEmpty = (about?: string): ID => { const s = useStore.getState(), name = about ? `${about} workflow` : 'New workflow', n = s.workflows.filter((w) => w.name.startsWith(name)).length; return s.addWorkflow({ name: n ? `${name} ${n + 1}` : name }).id; };
/** The words of a campaign as the first step. */
export const fromCampaign = (c: Campaign): ID => useStore.getState().addWorkflow({ name: c.name, steps: [{ id: 's1', kind: c.type, label: c.type === 'sms' ? 'Send SMS' : 'Send Email', text: c.content.body }] }).id;
/** "Select from Template": the ready ones. From scratch, by AI and the others stand in the menu of "Create workflow". */
export function NewWorkflow({ onClose, onOpen }: { onClose: () => void; onOpen: (id: ID) => void }) {
  const s = useStore.getState(), workflows = useStore((x) => x.workflows), account = useStore((x) => x.account), lists = useStore((x) => x.lists), pipelines = useStore((x) => x.pipelines);
  const all = useMemo(() => starters(s), [account, lists, pipelines]); // eslint-disable-line react-hooks/exhaustive-deps
  const [group, setGroup] = useState(''), [words, setWords] = useState(''), groups = [...new Set(all.map((x) => x.group))];
  const rows = all.filter((x) => (!group || x.group === group) && `${x.name} ${x.about} ${x.trigger.label}`.toLowerCase().includes(words.trim().toLowerCase()));

  return (
    <Modal open onClose={onClose} title="Select from Template" size="lg">
      <div data-tour="automations.create">
        <div className="flex flex-wrap items-center gap-2">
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
