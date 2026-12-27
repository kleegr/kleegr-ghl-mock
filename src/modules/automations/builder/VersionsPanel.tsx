/** "Version history": every kept version with who and when, what it does in words, and back to it with one press. */
import { useState } from 'react';
import { ChevronDown, ChevronRight, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { useStore } from '@/store/useStore';
import type { ID, Workflow } from '@/types';
import { longDate, Panel, StatusPill } from '../shared';
import { nameVersion, restoreVersion, shotOf, useVersions } from '../versions';
import { linesOf, plain } from '../words';

export function VersionsPanel({ workflow: w, onClose }: { workflow: Workflow; onClose: () => void }) {
  const l = useVersions(w.id), users = useStore((s) => s.users), [open, setOpen] = useState<ID | null>(null), now = JSON.stringify(shotOf(w)), at = l.findIndex((v) => JSON.stringify(v.shot) === now);
  const back = (id: ID, when: string) => { restoreVersion(w.id, id); useStore.getState().pushToast({ title: `Back to the version of ${when}`, variant: 'success' }); setOpen(null); };
  return (
    <Panel title="Version history" line="Each time it's published, or left after a change" onClose={onClose} tour="automations.versions">
      <ol className="p-3">
        {at < 0 && <li className="mb-2 rounded-lg border border-brand-line bg-brand-soft px-3 py-2.5 text-sm"><span className="font-medium text-ink">The way it stands now</span><span className="block text-13 text-ink-gray">Changed since the last version. It's kept when you publish or leave.</span></li>}
        {l.map((v, i) => { const on = open === v.id, steps = linesOf({ ...w, ...v.shot }, { users }); return (
          <li key={v.id} data-id={v.id} className="mb-2 rounded-lg border border-line">
            <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : v.id)} className="flex w-full items-center gap-2 px-3 py-2.5 text-left hover:bg-surface-sunken">{on ? <ChevronDown size={16} className="text-ink-gray" /> : <ChevronRight size={16} className="text-ink-gray" />}<span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-ink">{v.name ?? longDate(v.at)}</span><span className="block truncate text-13 text-ink-gray">{i === at ? 'Current version' : v.what}{v.by ? ` · ${v.by}` : ''}{v.name ? ` · ${longDate(v.at)}` : ''}</span></span><StatusPill on={v.on} small /></button>
            {on && <div className="border-t border-line px-3 py-3">
              <input aria-label="Name of this version" value={v.name ?? ''} placeholder="Give it a name" onChange={(e) => nameVersion(w.id, v.id, e.target.value)} className="field h-9" />
              <p className="mt-3 text-13 text-ink-gray">{v.shot.triggers?.length ? `Starts when: ${v.shot.triggers.map((t) => t.label).join(', or: ')}` : 'Nothing starts it'}</p>
              <ol className="mt-1.5 space-y-1 text-13 text-ink-muted">{steps.map((x, n) => <li key={n} className="flex gap-2"><span className="w-4 shrink-0 text-right tabular-nums text-ink-gray">{n + 1}</span><span className="min-w-0 break-words">{plain(x)}</span></li>)}{!steps.length && <li>No steps yet</li>}</ol>
              {i !== at && <Button variant="secondary" size="sm" className="mt-3" data-tour="automations.restoreVersion" onClick={() => back(v.id, longDate(v.at))}><RotateCcw size={14} />Restore this version</Button>}
            </div>}
          </li>); })}
        {!l.length && at < 0 && <li className="py-8 text-center text-sm text-ink-gray">The first one is kept as soon as you change or publish it.</li>}
      </ol>
    </Panel>);
}
