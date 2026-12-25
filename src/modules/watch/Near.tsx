import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import type { Step, Workflow } from '@/types';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { TILE, useWatch, type Thing, type Tile } from './director';
import { Side } from './Side';
import { Line, PLACE, TileCard } from './tiles';

/**
 * The same view in the wide middle of the tall screen, for somebody who stands two steps away: what just moves is one big card,
 * and everything it set off stands below it with a tick, all at once. Six small cards beside each other can't be read there.
 */
export function Near({ wf, done, next, tiles, steps }: { wf: Workflow; done: Thing[]; next?: Step; tiles: Tile[]; steps: ReactNode }) {
  const w = useWatch(), [big, show] = useBig(done, wf), all: Tile[] = ['talk', ...tiles], mine = (t: Tile) => done.filter((x) => x.tile === t);
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 px-4 pb-4">
      <div className="grid min-h-0 flex-1 grid-cols-[256px_1fr] gap-3">
        {steps}
        <Bigger by={big === 'talk' ? 1.12 : 1}>{big === 'talk' ? <Side done={done} next={!!next && TILE[next.kind] === 'talk'} /> : <TileCard key={big} tile={big} big mine={mine(big)} next={!!next && TILE[next.kind] === big} />}</Bigger>
      </div>
      {w.since > 0 && <div className={cx('grid shrink-0 gap-2', all.length > 6 ? 'grid-cols-4' : 'grid-cols-3')} data-tour="watch.chips">{all.slice(0, 8).map((t) => <Chip key={t} tile={t} mine={mine(t)} here={t === big} onPick={() => show(t)} />)}</div>}
    </div>
  );
}

/** Everything in it a bit bigger, in the same place. */
export function Bigger({ by, children }: { by: number; children: ReactNode }) {
  return <div className="relative min-h-0 min-w-0"><div className="absolute left-0 top-0" style={{ width: `${100 / by}%`, height: `${100 / by}%`, transform: by === 1 ? undefined : `scale(${by})`, transformOrigin: '0 0' }}>{children}</div></div>;
}

function Chip({ tile, mine, here, onPick }: { tile: Tile; mine: Thing[]; here: boolean; onPick: () => void }) {
  const p = PLACE[tile], Icon = p.icon, done = mine.length > 0, list = useStore((s) => (tile === 'list' ? s.lists.find((l) => l.rows.some((r) => r.id === mine[mine.length - 1]?.ref?.id))?.many : undefined));
  return (
    <button type="button" data-tile={tile} data-tour={`watch.chip.${tile}`} aria-pressed={here} onClick={onPick} className={cx('relative flex h-[52px] min-w-0 items-center gap-2 rounded-lg border bg-surface px-2.5 text-left transition-colors', here ? 'border-brand bg-brand-soft' : done ? 'border-brand-line' : 'border-line opacity-60')}>
      {done && <span key={mine.length} aria-hidden className="watch-ring pointer-events-none absolute inset-0 rounded-lg" />}
      <span className="min-w-0 flex-1"><span className="flex items-center gap-1 text-xs font-medium text-ink-gray"><Icon size={13} />{list ?? p.name}</span><span className={cx('block truncate text-[15px] font-semibold leading-5', done ? 'text-ink' : 'text-transparent')}>{done ? <Line tile={tile} mine={mine} /> : '.'}</span></span>
      {done && <Check key={mine.length} size={18} strokeWidth={3} className="watch-check shrink-0 text-good" />}
    </button>
  );
}

/** Which one is the big one: each thing that happens for a second, one after the other, also when they come faster. Then the one that waits for a hand. */
function useBig(done: Thing[], wf: Workflow): [Tile, (t: Tile) => void] {
  const { since, phase, slow, /** Somebody new: then his card is news. A note on one that's there isn't. */ fresh } = useWatch(), [at, setAt] = useState(0), [picked, setPicked] = useState<Tile>(), draft = useStore((s) => done.some((x) => x.tile === 'draft' && s.messages.find((m) => m.id === x.ref?.id)?.draft));
  const list = useMemo(() => done.map((x) => x.tile).filter((t) => fresh || t !== 'contacts').filter((t, i, a) => t !== a[i - 1]), [done, fresh]), end = at >= list.length - 1;
  useEffect(() => { setAt(0); setPicked(undefined); }, [since]);
  useEffect(() => { setPicked(undefined); }, [done.length, phase]);
  useEffect(() => { if (phase === 'pick') setAt(Math.max(0, list.length - 1)); }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (end) return; const t = setTimeout(() => setAt((x) => x + 1), slow ? 1900 : 950); return () => clearTimeout(t); }, [at, end, slow]);
  const now: Tile = !since ? 'talk' : phase === 'pick' ? (wf.show?.price ? 'papers' : 'crowd') : end && draft ? 'draft' : list[Math.min(at, list.length - 1)] ?? 'talk';
  return [picked ?? now, setPicked];
}
