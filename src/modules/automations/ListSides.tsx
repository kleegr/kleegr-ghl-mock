/** What comes over the list of workflows: "Advanced filters", a smart list with its name, and the window that moves some into a folder. */
import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Choose, OldFoot, OldSide, Win } from '@/components/ui/Pop';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { FLOW_FIELDS, whole, type FlowRule } from './listRules';

const EMPTY: FlowRule = { field: '', op: '', value: [] }, BOX = '[&>button]:!min-h-[40px] [&>button]:!border-line-strong [&>button]:!px-3 [&>button]:!text-sm', IN = 'h-10 w-full min-w-0 rounded-lg border border-line-strong bg-surface px-3 text-sm text-ink outline-none placeholder:text-ink-gray focus:border-[#84adff]';

/** `name` stands there for a smart list. */
export function FlowFilter({ title, rules, name: was, onApply, onDrop, onClose }: { title: string; rules: FlowRule[]; name?: string; onApply: (l: FlowRule[], name: string) => void; onDrop?: () => void; onClose: () => void }) {
  const flows = useStore((s) => s.workflows), own = was !== undefined, [name, setName] = useState(was ?? ''), [l, setL] = useState<FlowRule[]>(rules.length ? rules : [EMPTY]), put = (i: number, r: FlowRule) => setL(l.map((x, n) => (n === i ? r : x)));
  const some = l.filter((r) => r.field), ready = whole(some).length === some.length && (!own || (!!name.trim() && some.length > 0));
  return (
    <OldSide title={title} width={500} tour="automations.filterSide" onClose={onClose} footer={<><OldFoot onClick={onClose}>Cancel</OldFoot><OldFoot main off={!ready} onClick={() => onApply(whole(some), name.trim())}>{!own ? 'Apply' : was ? 'Save' : 'Create'}</OldFoot></>}>
      {own && <label className="mb-5 block text-sm font-medium text-ink-strong">Name<input autoFocus={matchMedia('(pointer: fine)').matches} value={name} onChange={(e) => setName(e.target.value)} aria-label="Name of the list" placeholder="Everything about calls" className={cx(IN, 'mt-1.5 font-normal')} /></label>}
      {l.map((r, i) => { const f = FLOW_FIELDS.find((x) => x.id === r.field); return (
        <div key={i}>{i > 0 && <p className="py-2 text-center text-13 font-semibold text-ink-gray">AND</p>}
          <div className="space-y-2.5 rounded-lg border border-line bg-[#f9fafb] p-3">
            <div className="grid grid-cols-[1fr_1fr_36px] gap-2">
              <Choose label="Field" className={BOX} hint="Please Select" value={r.field} options={FLOW_FIELDS.map((x) => ({ value: x.id, label: x.name }))} onPick={([v]) => v !== r.field && put(i, { field: v, op: FLOW_FIELDS.find((x) => x.id === v)!.ops[0][0], value: [] })} />
              <Choose label="Rule" className={cx(BOX, !f && 'pointer-events-none opacity-60')} hint="Please Select" value={r.op} options={(f?.ops ?? []).map(([value, label]) => ({ value, label }))} onPick={([op]) => put(i, { ...r, op })} />
              <button type="button" onClick={() => setL(l.length > 1 ? l.filter((_, n) => n !== i) : [EMPTY])} aria-label="Take this filter off" className="grid h-10 place-items-center rounded text-ink-gray hover:text-bad"><Trash2 size={17} /></button>
            </div>
            {f?.asks === 'pick' ? <Choose many label="Value" className={BOX} hint="Please Select" value={r.value} options={f.options!(flows).map(([value, label]) => ({ value, label }))} onPick={(value) => put(i, { ...r, value })} /> : <input type={f?.asks === 'day' ? 'date' : 'text'} disabled={!f} aria-label="Value" placeholder="Please Input" value={r.value[0] ?? ''} onChange={(e) => put(i, { ...r, value: [e.target.value] })} className={cx(IN, !f && 'opacity-60')} />}
          </div>
        </div>); })}
      <button type="button" onClick={() => setL([...l, EMPTY])} className="mt-3 flex h-10 items-center gap-1.5 text-sm font-semibold text-brand-link"><Plus size={16} />Add filter</button>
      {onDrop && <button type="button" onClick={onDrop} className="mt-5 flex h-9 items-center gap-1.5 text-sm font-medium text-[#b42318]"><Trash2 size={15} />Delete this list</button>}
    </OldSide>);
}
export function MoveWindow({ many, folders, now, onMove, onClose }: { many: number; folders: string[]; now: string; onMove: (folder: string) => void; onClose: () => void }) {
  const [to, setTo] = useState<string>(now), [fresh, setFresh] = useState(folders.length ? '' : ' '), making = fresh !== '', name = making ? fresh.trim() : to;
  return (
    <Win title="Move to folder" line={many > 1 ? `${many} workflows go there together.` : 'Pick where it should stand.'} width={480} onClose={onClose} footer={<><OldFoot onClick={onClose}>Cancel</OldFoot><OldFoot main off={making ? !name : to === now} onClick={() => onMove(name)}>Move</OldFoot></>}>
      {making ? <label className="block text-sm font-medium text-ink-strong">Name of the new folder<input autoFocus value={fresh.trimStart()} onChange={(e) => setFresh(e.target.value || ' ')} aria-label="Name of the new folder" placeholder="New customers" className={cx(IN, 'mt-1.5 font-normal')} /></label>
        : <><Choose label="Folder" className={BOX} value={to || '/'} options={[{ value: '/', label: 'Home' }, ...folders.map((f) => ({ value: f, label: f }))]} onPick={([v]) => setTo(v === '/' ? '' : v)} /><button type="button" onClick={() => setFresh(' ')} className="mt-3 flex h-9 items-center gap-1.5 text-sm font-semibold text-brand-link"><Plus size={16} />Create folder</button></>}
    </Win>);
}
