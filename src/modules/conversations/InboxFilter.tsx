/** The side for the filter of the inbox, and for a list of his own ("Create view"): what, is, which one, and the next one with AND or OR. */
import { Fragment, useEffect, useState } from 'react';
import { ListFilter, PencilLine, X } from 'lucide-react';
import type { ID } from '@/types';
import type { InboxRule } from '@/data/more/people';
import { useStore } from '@/store/useStore';
import { out } from '@/canvas/home';
import { Choose, OldFoot } from '@/components/ui/Pop';
import { cx } from '@/utils';
import { fieldOf, FIELDS, rulesNow, setLook, setRules, whole } from './more/inbox';

const EMPTY: InboxRule = { field: '', value: '' }, BOX = '[&>button]:h-9 [&>button]:rounded [&>button]:border-line-strong [&>button]:text-sm';

/** `view`: undefined = the filter of the page, '' = a new list, otherwise the one with this id. */
export function InboxFilter({ view, onClose }: { view?: ID | ''; onClose: () => void }) {
  const s = useStore(), own = view !== undefined, was = s.inboxViews.find((v) => v.id === view), [name, setName] = useState(was?.name ?? 'New View');
  const [l, setL] = useState<InboxRule[]>(() => { const x = own ? was?.rules ?? [] : rulesNow(s); return x.length ? x : [EMPTY]; });
  useEffect(() => { const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key); }, [onClose]);
  const put = (i: number, p: Partial<InboxRule>) => setL(l.map((x, n) => (n === i ? { ...x, ...p } : x))), ready = whole(l).length === l.length && !!name.trim(), last = l[l.length - 1], full = !!last.field && !!last.value;
  const apply = () => {
    if (!own) setRules(l); else if (was) { s.changeIn('inboxViews', was.id, { name: name.trim(), rules: whole(l) }); setLook(`view:${was.id}`); } else setLook(`view:${s.addTo('inboxViews', { name: name.trim(), rules: whole(l) }).id}`);
    onClose();
  };
  const title = !own ? 'Filters' : was ? 'Edit View' : 'Create View', join = (or: boolean) => cx('h-7 px-3 text-xs font-medium', full ? 'text-ink-strong hover:bg-surface-sunken' : 'text-ink-subtle', or && 'border-l border-line');
  return out(
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={title}>
      <button aria-label="Close" tabIndex={-1} className="absolute inset-0 cursor-default bg-[#0c111d]/70" onClick={onClose} />
      <div data-tour="conversations.filterSide" className="animate-side relative flex h-full w-full max-w-[360px] flex-col bg-surface shadow-pop">
        <header className="flex h-[41px] shrink-0 items-center gap-2.5 border-b border-line px-3"><ListFilter size={17} /><h2 className="flex-1 text-sm font-semibold text-ink">{title}</h2><button type="button" onClick={() => { setL([EMPTY]); if (!own) setRules([]); }} className="text-[12.5px] font-medium text-[#b42318] hover:underline">Clear filters</button><button type="button" onClick={onClose} aria-label="Close" className="grid h-8 w-8 place-items-center text-ink"><X size={18} /></button></header>
        <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-6 pt-4">
          {own && <label className="mb-4 block border-b border-line pb-4"><span className="flex h-[34px] items-center gap-1.5 rounded border border-line-strong px-2 focus-within:border-[#528bff]"><PencilLine size={14} className="text-ink-gray" /><input autoFocus={matchMedia('(pointer: fine)').matches} value={name} onChange={(e) => setName(e.target.value)} aria-label="Name of the view" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none" /></span></label>}
          {l.map((x, i) => { const f = fieldOf(x.field); return (
            <Fragment key={i}>
              {i > 0 && <p className="flex justify-center py-2"><button type="button" aria-label="How they go together" onClick={() => put(i, { or: !x.or })} className="h-7 rounded border border-line bg-surface px-3 text-xs font-medium text-brand-link hover:bg-surface-sunken">{x.or ? 'OR' : 'AND'}</button></p>}
              <div className="relative space-y-1.5 rounded-lg bg-[#f8f9fc] p-2">
                {(x.field || l.length > 1) && <button type="button" aria-label="Take this filter off" onClick={() => setL(l.length > 1 ? l.filter((_, n) => n !== i) : [EMPTY])} className="absolute -right-0.5 -top-2 z-10 grid h-[18px] w-[18px] place-items-center rounded-full border border-line bg-surface text-ink-gray hover:text-ink"><X size={11} /></button>}
                <Choose label="Filter Type" className={BOX} value={x.field} hint="Filter Type" options={FIELDS.map((o) => ({ value: o.id, label: o.name }))} onPick={([v]) => put(i, { field: v, value: '' })} />
                <Choose label="Is" className={cx(BOX, !f && 'pointer-events-none opacity-60')} value={f ? (x.not ? 'not' : 'is') : ''} hint="Is" options={[{ value: 'is', label: 'Is' }, { value: 'not', label: 'Is not' }]} onPick={([v]) => put(i, { not: v === 'not' || undefined })} />
                <Choose label="Value" className={cx(BOX, !f && 'pointer-events-none opacity-60')} value={x.value} hint="Value" options={(f?.options(s) ?? []).map(([value, label]) => ({ value, label }))} onPick={([v]) => put(i, { value: v })} />
              </div>
            </Fragment>); })}
          <p className="mt-4 flex justify-center"><span className="flex overflow-hidden rounded border border-line"><button type="button" disabled={!full} onClick={() => setL([...l, EMPTY])} className={join(false)}>AND</button><button type="button" disabled={!full} onClick={() => setL([...l, { ...EMPTY, or: true }])} className={join(true)}>OR</button></span></p>
        </div>
        <footer className="flex h-[61px] shrink-0 items-center justify-end gap-3 border-t border-line px-4"><OldFoot onClick={onClose}>Cancel</OldFoot><OldFoot main off={!ready} tour="conversations.filterApply" onClick={apply}>{!own ? 'Apply' : was ? 'Save' : 'Create view'}</OldFoot></footer>
      </div>
    </div>);
}
