/** The one big list: what he gets (it's named, line by line), and at the end the same list with every line ticked. */
import { useEffect } from 'react';
import { Bell, CalendarCheck, Check } from 'lucide-react';
import { create } from 'zustand';
import { usePlanView } from '@/acts/build/Plan';
import { calledOf } from '@/assistant/along';
import type { Part } from '@/assistant/plan';
import { director } from '@/director/director';
import { Code } from '@/frame/Code';
import { useFrame } from '@/frame/parts';
import { byPress } from '@/frame/steady';
import { CREDIT, LINK } from '@/modules/close/offer';
import { useStore } from '@/store/useStore';

const WHAT: Record<Part['kind'], string> = { pipeline: 'you see which one is stuck', object: 'a page only you have', automation: 'runs by itself', calendar: 'who goes where, and when', form: 'on the phone, no paper', agent: 'when nobody picks up', bill: 'nobody has to chase', sees: 'everybody his own work', report: 'one page for the boss' };
/** What was built stays known until the end, also when that act is over. */
export const useBuilt = create<{ parts: Part[] }>()(() => ({ parts: [] }));
usePlanView.subscribe((s) => { if (s.parts.length) useBuilt.setState({ parts: s.parts }); });
interface Row { id: string; name: string; what: string }
function Rows({ rows, shown, done }: { rows: Row[]; shown: number; done: boolean }) {
  return <ol className="v2-rows" data-done={done || undefined}>{rows.map((r, i) => <li key={r.id} data-on={i < shown || undefined} style={{ '--n': i } as React.CSSProperties}><i>{done ? <Check /> : i + 1}</i><span><b>{r.name}</b><em>{r.what}</em></span></li>)}</ol>;
}
/** Under each one why it's there: his own words, when he said it. */
const rowsOf = (l: Part[]): Row[] => l.map((p) => ({ id: p.id, name: calledOf(p), what: p.because && p.because.length < 44 ? `You said \u201c${p.because}\u201d` : WHAT[p.kind] }));

export function Plan({ stop, view }: { stop: string; view: string }) {
  const { parts, shown, name } = usePlanView(); if (view !== 'own' || !parts.length) return null;
  return <div className="v2-list" data-n={parts.length}><h2>{name || 'Your business'}</h2><Rows rows={rowsOf(parts)} shown={shown} done={stop === 'whole'} /></div>;
}
const n = (x: number, one: string, many: string) => `${x.toLocaleString('en-US')} ${x === 1 ? one : many}`;
export function End() {
  const s = useStore(), built = useBuilt((x) => x.parts), signs = useFrame((x) => x.signs), name = director.knows.name || s.account.name; useEffect(() => () => undefined, []); if (signs) return null;
  const rows = built.length ? rowsOf(built).slice(0, 6) : [{ id: 'i', name: 'One inbox', what: n(s.conversations.length, 'talk', 'talks') }, { id: 'c', name: 'Calendar', what: n(s.calendars.length, 'calendar', 'calendars') }, { id: 'p', name: s.pipelines[0]?.name ?? 'Jobs', what: n(s.opportunities.length, 'job', 'jobs') }, { id: 'a', name: 'By itself', what: n(s.workflows.length, 'automation', 'automations') }, { id: 'b', name: 'Getting paid', what: n(s.invoices.length, 'invoice', 'invoices') }];
  const pick = (w: string) => byPress(() => director.answer(w));
  return <div className="v2-list v2-end" data-n={rows.length}><h2>{name}</h2><Rows rows={rows} shown={rows.length} done />
    <div className="v2-ways"><button type="button" className="v2-demo" data-tour="end.demo" {...pick('A demo, right here')}><CalendarCheck /><span><b>Book a free demo</b><small>With your {CREDIT} credit.</small></span></button><button type="button" data-tour="end.remind" {...pick('Remind me')}><Bell /><span><b>Remind me</b><small>Leave your number.</small></span></button><button type="button" className="v2-code" data-tour="end.code" {...pick('The code')}><Code words={LINK} size={236} color="#26215c" /><small>Or scan me</small></button></div>
  </div>;
}
