/** The same on a glass that's wider than high (a computer, a phone held sideways): the desktop fills it, and the talk is one slim line under it. */
import { Ellipsis, FastForward, Keyboard, PenLine, Pause, Plus, RotateCcw, Eye, Undo2, X, type LucideIcon } from 'lucide-react';
import { BuiltLine } from '@/canvas/Foot';
import { Pick } from '@/canvas/look';
import { small } from '@/frame/pen';
import { Place } from '@/frame/Place';
import { byPress } from '@/frame/steady';
import { closing } from '@/modules/close';

const SIGN: Record<string, LucideIcon> = { more: Plus, faster: FastForward, slower: Pause, 'show again': Eye, type: Keyboard, 'start over': RotateCcw, 'sign up': PenLine }, FREE = /^free demo$/i, cap = (x: string) => x[0].toUpperCase() + x.slice(1);
interface P { first: boolean; asks: string; picks: string[]; tap: boolean; note: string; more: boolean; setMore: (x: boolean) => void; acts: [string, () => void][]; goesBack: boolean; back: () => void; start: () => void; pick: (x: string) => void; say: (x: string) => void }
export function Strip({ first, asks, picks, tap, note, more, setMore, acts, goesBack, back, start, pick, say }: P) {
  const demo = picks.some((x) => FREE.test(x)), l = demo ? [...picks.filter((x) => !FREE.test(x)), ...picks.filter((x) => FREE.test(x))] : picks;
  return (<>
    <BuiltLine />
    <Place part="talk" className="fr-low">
      {first && !more && <button type="button" data-tour="frame.talk" className="fr-first" onClick={start}>talk to me.</button>}
      {!first && !more && asks && <p className="fr-asks" key={asks}><span>{small(asks)}</span></p>}
      {!first && !more && l.length > 0 && <div className="fr-picks" data-n={l.length} data-demo={demo || undefined}>{l.map((x) => <Pick key={x} say={x} go={tap ? say : pick} free={FREE.test(x)} />)}</div>}
      {!first && !more && !l.length && note && <p className="fr-note fr-in">{small(note)}</p>}
      {more && <div className="fr-acts">{[['sign up', () => void closing.open()] as [string, () => void], ...acts].map(([x, f]) => { const Icon = SIGN[x] ?? Eye; return <button key={x} type="button" data-tour={x === 'sign up' ? 'frame.sign_up' : undefined} onClick={() => { setMore(false); f(); }} className="fr-act fr-in"><i><Icon size={46} strokeWidth={1.8} /></i>{cap(x)}</button>; })}</div>}
      {!more && goesBack && <button type="button" data-tour="frame.back" aria-label="Back" {...byPress(back)} className="fr-dots fr-back fr-in"><Undo2 size={38} strokeWidth={1.9} /></button>}
      <button type="button" data-tour="frame.more" aria-label="More to press" aria-expanded={more} onClick={() => setMore(!more)} className="fr-dots">{more ? <X size={34} strokeWidth={1.7} /> : <Ellipsis size={36} strokeWidth={2} />}</button>
    </Place></>);
}
