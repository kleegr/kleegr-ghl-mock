/** A call written up, on its page: next steps, key points, concerns, the score with its tips, how it ended, and what goes onto the customer when he presses Save Updates. */
import { ArrowRight, Check, CircleAlert, Lightbulb, ListChecks } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { cx } from '@/utils';
import { atHour, onDate } from '../parts';
import { noteOf, outcomes, readCall, saveUpdates, touch } from './callNotes';

const colorOf = (n: number) => (n >= 8.5 ? '#12b76a' : n >= 7 ? '#f79009' : '#f04438');
/** The score as a ring. */
export function Ring({ n, size = 64, line = 6 }: { n: number; size?: number; line?: number }) {
  const r = (size - line) / 2, all = 2 * Math.PI * r; return <span className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }} role="img" aria-label={`${n} out of 10`}><svg width={size} height={size} className="absolute inset-0 -rotate-90"><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#eaecf0" strokeWidth={line} /><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={colorOf(n)} strokeWidth={line} strokeLinecap="round" strokeDasharray={`${(n / 10) * all} ${all}`} /></svg><b className="font-semibold tabular-nums text-ink" style={{ fontSize: size * 0.32 }}>{n.toFixed(1)}</b></span>;
}
const List = ({ title, items, icon }: { title: string; items: string[]; icon: React.ReactNode }) => <div><p className="text-13 font-semibold text-ink-strong">{title}</p><ul className="mt-1.5 space-y-1">{items.map((x) => <li key={x} className="flex items-start gap-2 text-sm leading-5 text-ink"><span className="mt-0.5 shrink-0">{icon}</span>{x}</li>)}</ul></div>;

export function WriteUp({ callId }: { callId: ID }) {
  const s = useStore(), call = s.calls.find((c) => c.id === callId); if (!call) return null; const w = readCall(s, call), n = noteOf(s, callId), off = new Set(n?.off ?? []), outcome = n?.outcome ?? w.outcome, list = outcomes(s), left = w.changes.filter((x) => !off.has(x.key)).length, tips = w.marks.filter((m) => m.tip);
  const flip = (key: string) => touch(callId, { off: off.has(key) ? [...off].filter((x) => x !== key) : [...off, key] });
  return (
    <div className="mb-4 space-y-4 rounded-lg border border-line p-3.5" data-tour="call.writeup">
      <div className="flex items-center gap-3.5">{w.score !== undefined && <Ring n={w.score} />}<div className="min-w-0 flex-1"><p className="text-13 font-semibold text-ink-strong">{w.score === undefined ? 'Call' : 'Call score'}</p><p className="text-13 text-ink-gray">{w.score === undefined ? 'Nobody recorded this one, so there\'s no score.' : 'Out of 10, for how it was handled'}</p></div>
        <SelectField label="Call outcome" className="w-44" value={outcome} onChange={(v) => touch(callId, { outcome: v })} options={[...new Set([outcome, ...list])].map((v) => ({ value: v, label: v }))} /></div>
      <List title="Next steps" items={w.next} icon={<ArrowRight size={14} className="text-brand" />} /><List title="Key points" items={w.points} icon={<ListChecks size={14} className="text-ink-gray" />} /><List title="Concerns" items={w.concerns} icon={<CircleAlert size={14} className={/^None/.test(w.concerns[0]) ? 'text-good' : 'text-warn'} />} />
      {w.marks.length > 0 && <div data-tour="call.score"><p className="text-13 font-semibold text-ink-strong">Scorecard</p><ul className="mt-2 space-y-1.5">{w.marks.map((m) => <li key={m.part} className="flex items-center gap-3 text-13 text-ink"><span className="w-[150px] shrink-0">{m.part}</span><span className="h-1.5 flex-1 overflow-hidden rounded-full bg-line"><span className="block h-full rounded-full" style={{ width: `${m.n * 10}%`, background: colorOf(m.n) }} /></span><b className="w-5 text-right font-semibold tabular-nums">{m.n}</b></li>)}</ul>
        {tips.map((m) => <p key={m.part} className="mt-2 flex items-start gap-2 rounded-md bg-[#fffaeb] px-2.5 py-2 text-13 leading-[18px] text-[#93370d]"><Lightbulb size={14} className="mt-0.5 shrink-0" /><span><b className="font-semibold">{m.part}.</b> {m.tip}</span></p>)}</div>}
      <div data-tour="call.updates"><p className="text-13 font-semibold text-ink-strong">Suggested updates</p>
        {n?.savedAt ? <><p role="status" className="mt-1.5 flex items-center gap-1.5 text-13 font-medium text-good"><Check size={14} />Saved {onDate(n.savedAt)}, {atHour(n.savedAt)}</p><ul className="mt-1 space-y-0.5 text-13 text-ink-muted">{(n.did ?? []).map((d) => <li key={d}>{d}</li>)}</ul></> : <>
          <ul className="mt-1.5 divide-y divide-line rounded-lg border border-line">{w.changes.map((x) => { const on = !off.has(x.key), v = n?.words?.[x.key] ?? x.value, put = (t: string) => touch(callId, { words: { ...(n?.words ?? {}), [x.key]: t } }); return <li key={x.key} className={cx('flex items-start gap-2.5 px-3 py-2', !on && 'opacity-50')}><input type="checkbox" className="tick mt-2" aria-label={`Save: ${x.label}`} checked={on} onChange={() => flip(x.key)} /><span className="mt-1.5 w-[72px] shrink-0 text-13 text-ink-gray">{x.label}</span>{v.length > 44 ? <textarea aria-label={x.label} rows={Math.min(5, Math.ceil(v.length / 40))} value={v} onChange={(e) => put(e.target.value)} className="field h-auto flex-1 py-1.5 text-13 leading-[18px]" /> : <input aria-label={x.label} value={v} onChange={(e) => put(e.target.value)} className="field h-8 flex-1 text-13" />}</li>; })}</ul>
          <Button className="mt-2.5 w-full rounded-lg" disabled={!left} onClick={() => saveUpdates(callId)} data-tour="call.save"><Check size={15} />Save Updates</Button></>}
      </div>
    </div>
  );
}
