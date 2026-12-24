import { useState } from 'react';
import { ChevronRight, Search } from 'lucide-react';
import { STEP_LABEL, TRIGGERS } from '@/data/rules';
import { useStore } from '@/store/useStore';
import type { StepKind, TriggerKind } from '@/types';
import { KindIcon, STEP_GROUPS, STEP_LOOK } from '../kinds';
import { Panel } from '../shared';

const Row = ({ icon, label, about, beta, onPick }: { icon: React.ReactNode; label: string; about?: string; beta?: boolean; onPick: () => void }) => (
  <button type="button" onClick={onPick} className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-surface-sunken">
    {icon}<span className="min-w-0 flex-1"><span className="block truncate text-sm text-ink">{label}</span>{about && <span className="block truncate text-xs text-ink-gray">{about}</span>}</span>
    {beta && <span className="rounded-full bg-[#f4ebff] px-2 text-xs font-medium leading-5 text-ai">Beta</span>}<ChevronRight size={15} className="shrink-0 text-ink-subtle" />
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

export function PickStep({ onPick, onClose }: { onPick: (kind: StepKind) => void; onClose: () => void }) {
  const [words, setWords] = useState(''), q = words.trim().toLowerCase();
  return <Panel title="Add a step" onClose={onClose} tour="automations.pickStep"><Groups words={words} setWords={setWords} what="steps" groups={STEP_GROUPS.map(([name, kinds]) => [name, kinds.filter((k) => `${STEP_LABEL[k]} ${STEP_LOOK[k].about}`.toLowerCase().includes(q)).map((k) => <Row key={k} icon={<KindIcon step={k} size={32} />} label={STEP_LABEL[k]} about={STEP_LOOK[k].about} onPick={() => onPick(k)} />)])} /></Panel>;
}

export function PickTrigger({ onPick, onClose }: { onPick: (kind: TriggerKind) => void; onClose: () => void }) {
  const [words, setWords] = useState(''), q = words.trim().toLowerCase(), field = useStore((s) => s.users.some((u) => u.field)), dates = useStore((s) => s.lists.some((l) => l.fields.some((f) => f.type === 'date')));
  const can = TRIGGERS.filter((t) => (field || t.group !== 'Field service') && (dates || t.kind !== 'list.date')), groups = [...new Set(can.map((t) => t.group))];
  return <Panel title="Add trigger" onClose={onClose} tour="automations.pickTrigger"><Groups words={words} setWords={setWords} what="triggers" groups={groups.map((g) => [g, can.filter((t) => t.group === g && `${t.label} ${g}`.toLowerCase().includes(q)).map((t) => <Row key={t.kind} icon={<KindIcon trigger={t.kind} size={32} />} label={t.label} beta={t.beta} onPick={() => onPick(t.kind)} />)])} /></Panel>;
}
