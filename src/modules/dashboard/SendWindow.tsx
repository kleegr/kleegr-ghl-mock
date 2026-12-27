/** "Send this dashboard": to whom, which day and what hour. It's kept and stands here again; "send it once now" goes at once. */
import { useState } from 'react';
import { Send } from 'lucide-react';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { keepPlan, nextSend, planOf, planWords, sendBoard, type BoardPlan } from '@/store/boards';
import { spoken } from '@/store/base';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { cx } from '@/utils';

const BOX = 'field h-10 rounded-lg px-3', DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], two = (n: number) => String(n).padStart(2, '0');
export function SendWindow({ id, name, onClose }: { id: ID; name: string; onClose: () => void }) {
  const s = useStore(), was = planOf(s, id), [p, setP] = useState<BoardPlan>(() => was ?? { on: true, how: 'week', day: 1, date: 1, at: 480, to: s.users.filter((u) => u.isCurrentUser).map((u) => u.id).slice(0, 1) }), put = (x: Partial<BoardPlan>) => setP({ ...p, ...x }), same = !!was?.on && JSON.stringify({ ...was, last: 0 }) === JSON.stringify({ ...p, on: true, last: 0 });
  const now = () => { const r = sendBoard(useStore.getState, id, p.to); if (r) s.pushToast({ title: `${name} sent`, description: `To ${r.names}. It stands in the bell.`, variant: 'success' }); }, save = () => { keepPlan(useStore.getState(), id, { ...p, on: true }); s.pushToast({ title: `${name} goes out by itself`, description: `${planWords(p)[0].toUpperCase()}${planWords(p).slice(1)}. The next one: ${spoken(nextSend(p))}.`, variant: 'success' }); onClose(); };
  return (
    <Modal open onClose={onClose} title={`Send "${name}"`} size="sm" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={save} disabled={!p.to.length || same} data-tour="dashboard.sendSave">Save</Button></>}>
      <div data-tour="dashboard.send" className="space-y-5">
        {was?.on && <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg bg-brand-soft/60 px-3 py-2.5 text-sm text-ink"><span className="min-w-0 flex-1 basis-[200px]">Goes out {planWords(was)}. The next one: {spoken(nextSend(was))}.{was.last && ` Last sent ${new Date(was.last).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}.`}</span><button type="button" onClick={() => { keepPlan(s, id); s.pushToast({ title: 'It doesn\'t go out by itself any more', variant: 'success' }); onClose(); }} className="h-8 text-sm font-semibold text-bad">Stop it</button></div>}
        <div><p className="mb-1.5 text-sm font-medium text-ink-strong">To</p>{s.users.filter((u) => u.status !== 'disabled').map((u) => <label key={u.id} className="flex h-9 cursor-pointer items-center gap-2.5 text-sm text-ink-strong"><input type="checkbox" className="tick" checked={p.to.includes(u.id)} onChange={() => put({ to: p.to.includes(u.id) ? p.to.filter((x) => x !== u.id) : [...p.to, u.id] })} />{u.name}{u.isCurrentUser && <span className="text-ink-gray">(you)</span>}</label>)}{!p.to.length && <p className="text-13 text-bad">Pick at least one person.</p>}</div>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm font-medium text-ink-strong">How often<select aria-label="How often" value={p.how} onChange={(e) => put({ how: e.target.value as BoardPlan['how'] })} className={cx(BOX, 'mt-1.5 w-full font-normal')}><option value="day">Every day</option><option value="week">Every week</option><option value="month">Every month</option></select></label>
          <label className="text-sm font-medium text-ink-strong">At<input type="time" step={900} aria-label="At what hour" value={`${two(Math.floor(p.at / 60))}:${two(p.at % 60)}`} onChange={(e) => { const [h, m] = e.target.value.split(':').map(Number); if (!Number.isNaN(h)) put({ at: h * 60 + (m || 0) }); }} className={cx(BOX, 'mt-1.5 w-full font-normal')} /></label>
          {p.how === 'week' && <label className="col-span-2 text-sm font-medium text-ink-strong">On<select aria-label="Which day" value={p.day} onChange={(e) => put({ day: Number(e.target.value) })} className={cx(BOX, 'mt-1.5 w-full font-normal')}>{DAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}</select></label>}
          {p.how === 'month' && <label className="col-span-2 text-sm font-medium text-ink-strong">On the<select aria-label="Which day of the month" value={p.date} onChange={(e) => put({ date: Number(e.target.value) })} className={cx(BOX, 'mt-1.5 w-full font-normal')}>{Array.from({ length: 31 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select></label>}
        </div>
        <p className="text-13 text-ink-gray">{p.how === 'day' ? 'Not on Saturday.' : ''} The next one goes out {spoken(nextSend(p))}.</p>
        <button type="button" data-tour="dashboard.sendNow" disabled={!p.to.length} onClick={now} className="flex h-10 items-center gap-2 text-sm font-semibold text-brand-link disabled:text-ink-subtle"><Send size={15} />Send it once now</button>
      </div>
    </Modal>);
}
