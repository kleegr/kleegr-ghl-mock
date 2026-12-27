/** What stands behind the three dots of the schedule: whose clock, how fine the rows are, gray outside the hours, drive times, the colors, tips, and the day as a file. */
import { Ban, CalendarDays, Check, FileDown, FileSpreadsheet, Hand, Lightbulb, Palette, Pointer, Route, Search, Smartphone, type LucideIcon } from 'lucide-react';
import type { User } from '@/types';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { cx } from '@/utils';
import { Face, Items, Pop, Tick } from '../bits';
import { act } from '../useField';
import { ROWS, ZONES, type useLook } from './look';

export const SWATCHES: [string, string][] = [['#166cbf', 'blue'], ['#0e9384', 'teal'], ['#3b7c0f', 'green'], ['#ca8504', 'yellow'], ['#e04f16', 'orange'], ['#c4320a', 'red'], ['#dd2590', 'pink'], ['#6e54a4', 'purple'], ['#4e5ba6', 'navy'], ['#8396c3', 'light blue'], ['#7a5539', 'brown'], ['#344054', 'black']];
const PICK = 'h-9 rounded-md border border-line-strong bg-surface px-2 text-sm text-ink';

export function MoreMenu({ look, button, onBlock, onPhone, onColors, onTips, onSave }: { look: ReturnType<typeof useLook>; button: (toggle: () => void) => React.ReactNode; onBlock: () => void; onPhone: () => void; onColors: () => void; onTips: () => void; onSave: (as: 'pdf' | 'csv') => void }) {
  return (
    <Pop label="More" align="right" width={300} button={button}>
      {(close) => <>
        <div className="space-y-2 border-b border-line px-2.5 pb-3 pt-2">
          <label className="flex items-center justify-between gap-3 text-sm text-ink-strong">Time zone<select aria-label="Time zone" data-tour="field.more.zone" className={cx(PICK, 'w-[168px]')} value={look.zone} onChange={(e) => look.setZone(e.target.value)}>{ZONES.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}</select></label>
          <label className="flex items-center justify-between gap-3 text-sm text-ink-strong">Minutes per row<select aria-label="Minutes per row" data-tour="field.more.rows" className={PICK} value={look.grid.minutes} onChange={(e) => look.setMinutes(Number(e.target.value))}>{ROWS.map((m) => <option key={m} value={m}>{m} minutes</option>)}</select></label>
          <Tick on={look.grid.gray} onChange={look.setGray} tour="field.more.gray">Gray out hours outside working time</Tick>
          <Tick on={look.drives} onChange={look.setDrives} tour="field.more.drives">Show drive time and travel buffers</Tick>
        </div>
        <div className="pt-1"><Items close={close} items={[{ label: 'Staff colors', icon: Palette, tour: 'field.more.colors', onPick: onColors }, { label: 'Scheduling tips', icon: Lightbulb, tour: 'field.more.tips', onPick: onTips }, { label: 'Export as PDF', about: 'To print, or to send along', icon: FileDown, tour: 'field.more.pdf', onPick: () => onSave('pdf') }, { label: 'Export as CSV', about: 'A table for Excel', icon: FileSpreadsheet, tour: 'field.more.csv', onPick: () => onSave('csv') }, { label: "A worker's phone", about: 'What the staff see on the road', icon: Smartphone, tour: 'field.more.phone', line: true, onPick: onPhone }, { label: 'Block off time', about: "Close a stretch of somebody's day", icon: Ban, onPick: onBlock }]} /></div>
      </>}
    </Pop>
  );
}

/** Everybody has a color: on the board, on the map, in the month. */
export function Colors({ crew, onClose }: { crew: User[]; onClose: () => void }) {
  return (
    <Modal open onClose={onClose} title="Staff colors" footer={<Button onClick={onClose}>Done</Button>}>
      <ul className="divide-y divide-line" data-tour="field.colors">{crew.map((u) => <li key={u.id} data-id={u.id} className="flex flex-wrap items-center gap-3 py-3"><span className="flex w-[150px] items-center gap-2 text-sm font-medium text-ink"><Face user={u} size={28} />{u.name}</span><Swatches value={u.avatarColor} onPick={(c) => act().updateStaff(u.id, { avatarColor: c })} who={u.name} /></li>)}</ul>
    </Modal>
  );
}
export const Swatches = ({ value, onPick, who, big }: { value?: string; onPick: (color: string) => void; who: string; big?: boolean }) => <span className={cx('flex flex-wrap', big ? 'gap-2.5' : 'gap-1.5')}>{SWATCHES.map(([c, name]) => <button key={c} type="button" aria-label={`${who} in ${name}`} aria-pressed={c === value} title={name} onClick={() => onPick(c)} className={cx('grid place-items-center rounded-full text-white', big ? 'h-11 w-11' : 'h-7 w-7', c === value && 'ring-2 ring-offset-2')} style={{ background: c, ['--tw-ring-color' as string]: c }}>{c === value && <Check size={big ? 22 : 14} strokeWidth={3} />}</button>)}</span>;

export const TIPS: [LucideIcon, string, string][] = [
  [Hand, 'Pull a visit', 'Hold it, and pull it to another hour, another person or another day.'], [CalendarDays, 'Pull a job in', 'Open Unscheduled, and pull a job onto somebody’s day.'], [Pointer, 'Press a name', 'The best route, their phone, and “Isn’t coming”.'],
  [Search, 'Find a time', 'It offers who does that work, goes to that town, is free, and has the shortest drive.'], [Route, 'Route optimization', 'Unlock the visits that may move. Nothing changes until you apply it.'],
];
export const Tips = ({ onClose }: { onClose: () => void }) => <Modal open onClose={onClose} title="Scheduling tips" footer={<Button onClick={onClose}>Got it</Button>}><ul className="space-y-4" data-tour="field.tips">{TIPS.map(([Icon, head, line]) => <li key={head} className="flex gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand"><Icon size={18} /></span><span><b className="block text-sm font-semibold text-ink">{head}</b><span className="text-sm text-ink-muted">{line}</span></span></li>)}</ul></Modal>;
