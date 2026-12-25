import { useState } from 'react';
import { ChevronRight, CircleDollarSign, Search } from 'lucide-react';
import { ACTIONS } from '@/data/moreSteps';
import { STEP_LABEL } from '@/data/rules';
import { STARTS, type Start } from '@/data/starts';
import { useStore } from '@/store/useStore';
import type { Step, StepKind, TriggerKind } from '@/types';
import { KindIcon, STEP_LOOK } from '../kinds';
import { Panel } from '../shared';

const Row = ({ icon, label, about, beta, costs, off, onPick }: { icon: React.ReactNode; label: string; about?: string; beta?: boolean; costs?: boolean; off?: boolean; onPick: () => void }) => (
  <button type="button" onClick={onPick} disabled={off} className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-surface-sunken disabled:opacity-55">
    {icon}<span className="min-w-0 flex-1"><span className="block truncate text-sm text-ink">{label}</span>{about && <span className="block truncate text-xs text-ink-gray">{about}</span>}</span>
    {beta && <span className="rounded-full bg-[#f4ebff] px-2 text-xs font-medium leading-5 text-ai">Beta</span>}{costs && <CircleDollarSign size={15} aria-label="A small charge each time" className="shrink-0 text-ink-gray" />}<ChevronRight size={15} className="shrink-0 text-ink-subtle" />
  </button>
);
function Groups({ words, setWords, what, groups }: { words: string; setWords: (w: string) => void; what: string; groups: [string, React.ReactNode[]][] }) {
  const some = groups.filter(([, l]) => l.length);
  return (
    <div className="p-4">
      <label className="relative block"><span className="sr-only">Search {what}</span><Search size={16} className="pointer-events-none absolute left-3 top-2.5 text-ink-gray" /><input value={words} onChange={(e) => setWords(e.target.value)} placeholder={`Search ${what}`} className="field h-9 rounded-md pl-9" /></label>
      {some.map(([name, l]) => <section key={name} className="mt-4 overflow-hidden rounded-lg border border-line"><h3 className="border-b border-line px-3 py-2.5 text-sm font-medium text-ink">{name}</h3><div className="py-1">{l}</div></section>)}
      {!some.length && <p className="py-10 text-center text-sm text-ink-gray">Nothing is called "{words}".</p>}
    </div>
  );
}

const base = (x: Start) => x.real.replace(/,.*$/, '');
const fitsWords = (q: string, ...l: (string | undefined)[]) => q.split(/\s+/).every((w) => l.join(' ').toLowerCase().includes(w));

/** Every step there is, in the groups and with the names of the real one, and under each what it does in plain words. */
export function PickStep({ onPick, onClose }: { onPick: (kind: StepKind, fill?: Partial<Step>) => void; onClose: () => void }) {
  const [words, setWords] = useState(''), q = words.trim().toLowerCase();
  return <Panel title="Actions" onClose={onClose} tour="automations.pickStep"><Groups words={words} setWords={setWords} what="actions" groups={ACTIONS.map(([name, l]) => [name, l.filter((x) => fitsWords(q, x.real, name, STEP_LABEL[x.kind], STEP_LOOK[x.kind].about)).map((x) => <Row key={x.real} icon={<KindIcon step={x.kind} size={32} />} label={x.real} about={x.with?.label ?? STEP_LOOK[x.kind].about} beta={x.beta} costs={x.costs} onPick={() => onPick(x.kind, x.with)} />)])} /></Panel>;
}

/** Everything it can start from. What only a filter tells apart ("Appointment status": cancelled, didn't come, done) stands here once, like in the real one. */
export function PickTrigger({ onPick, onClose }: { onPick: (kind: TriggerKind, only?: string) => void; onClose: () => void }) {
  const [words, setWords] = useState(''), q = words.trim().toLowerCase(), field = useStore((s) => s.users.some((u) => u.field)), dates = useStore((s) => s.lists.some((l) => l.fields.some((f) => f.type === 'date')));
  const can = STARTS.filter((t) => (field || !t.field) && (dates || t.kind !== 'list.date')), groups = [...new Set(can.map((t) => t.group))];
  const rows = (g: string) => { const seen = new Set<string>(); return can.filter((t) => t.group === g && fitsWords(q, t.real, g, t.line) && !seen.has(base(t)) && !!seen.add(base(t))).map((t) => <Row key={t.real} icon={<KindIcon trigger={t.kind} size={32} />} label={base(t)} about={t.needs ? `Needs ${t.needs}` : t.line} beta={t.beta} costs={t.costs} off={!!t.needs} onPick={() => onPick(t.kind, t.only)} />); };
  return <Panel title="Add trigger" onClose={onClose} tour="automations.pickTrigger"><Groups words={words} setWords={setWords} what="triggers" groups={groups.map((g) => [g, rows(g)])} /></Panel>;
}
