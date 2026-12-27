/** Jobs, visits and requests > General, and Preferences and features. */
import { useGo } from '@/components/shell/useGo';
import { Button } from '@/components/ui/primitives';
import { useField } from '../useField';
import { Flip, Part, Pick, Rounds, Row, Sheet, type Draft } from './kit';

export function General({ r, set }: Draft) {
  return (
    <Sheet title="General" sub="How your team works on jobs, visits and requests." tour="field.general">
      <Part title="Arrival time" sub="What the customer hears about when somebody comes.">
        <Rounds name="Arrival time" tour="field.rules.window" value={r.window ? 'window' : 'time'} onChange={(v) => set({ window: v === 'window' ? 30 : 0 })} options={[
          { value: 'window', label: 'Arrival window', line: '"Between 9:00 AM and 9:30 AM". Easier to keep.', more: <Row label="Length of the window" line="How long after the start somebody may still arrive."><Pick label="Length of the window" tour="field.general.window" value={r.window} options={[15, 30, 60, 120, 180]} onChange={(window) => set({ window })} /></Row> },
          { value: 'time', label: 'Exact time', line: '"At 9:00 AM".' },
        ]} />
      </Part>
      <Part title="Visits"><Flip label="Required items first" line={'On the phone, "Done" only works when every required item of the checklist is done.'} on={r.mustFirst} tour="field.general.must" onChange={(mustFirst) => set({ mustFirst })} /></Part>
      <Part title="Jobs"><Flip label="Create the invoice when the work is done" line="After the last visit it stands there as a draft. You look at it and send it." on={r.billDone} tour="field.general.bill" onChange={(billDone) => set({ billDone })} /></Part>
    </Sheet>
  );
}

export function Preferences({ r, set }: Draft) {
  const { account } = useField(), go = useGo();
  return (
    <Sheet title="Preferences and features" sub="What field services counts with." tour="field.preferences">
      <Part title="Working hours" sub="Nothing is offered outside of them."><div className="flex flex-wrap items-end justify-between gap-4"><ul className="space-y-1 text-sm text-ink">{hourWords(account.hours).map((x) => <li key={x}>{x}</li>)}</ul><Button variant="secondary" data-tour="field.preferences.hours" onClick={() => go('/settings/staff')}>Hours of each person</Button></div></Part>
      <Part title="Scheduling"><Flip label="Drive time" line="The drive between two visits is kept free when times are offered." on={r.travel} tour="field.preferences.travel" onChange={(travel) => set({ travel })} /></Part>
      <Part title="Time tracking"><Flip label="Start the clock at check-in" line="It starts when somebody checks in and stops when the visit is done. Off: your staff starts it by hand." on={r.clock} tour="field.preferences.clock" onChange={(clock) => set({ clock })} /></Part>
    </Sheet>
  );
}
function hourWords(h: ([number, number] | null)[]) {
  const D = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], t = (m: number) => new Date(2026, 0, 5, 0, m).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), say = (x: [number, number] | null) => (x ? `${t(x[0])} – ${t(x[1])}` : 'Closed'), out: string[] = [];
  for (let i = 0; i < 7;) { let j = i; while (j < 6 && say(h[j + 1]) === say(h[i])) j++; out.push(`${D[i]}${j > i ? ` – ${D[j]}` : ''}: ${say(h[i])}`); i = j + 1; } return out;
}
