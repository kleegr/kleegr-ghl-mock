/** What all the small screens are made of: a card with at most one question, a row that opens, a face. */
import { Check, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useVisitor } from '../../index';
import { isGeneral } from '@/data/general';
import { useStore } from '@/store/useStore';
import { play, useShow, type Card, type Who } from '../show';

const TINT = ['#155eef', '#0e9384', '#6938ef', '#c4320a', '#ba24d5', '#3b7c0f'];
const tint = (w: string) => TINT[[...w].reduce((n, c) => n + c.charCodeAt(0), 0) % TINT.length];
export const Face = ({ name, size = 44, color }: { name: string; size?: number; color?: string }) => <i className="tm-face" style={{ width: size, height: size, fontSize: size * 0.42, background: color ?? tint(name) }}>{name === 'You' ? 'You' : name.split(' ').map((x) => x[0]).slice(0, 2).join('')}</i>;

/** The name over his door: the one he said. Nobody makes one up for him. */
export const useName = () => { const n = useVisitor((s) => s.notes.name), a = useStore((s) => s.account.name); return n || (isGeneral(a) ? a : 'Your business'); };
export const Button = ({ on, children, kind = 'main', now, tour }: { on: () => void; children: ReactNode; kind?: 'main' | 'no' | 'small'; now?: boolean; tour?: string }) => <button type="button" className={`tm-b tm-${kind}`} data-now={now || undefined} data-tour={tour} onClick={on}>{children}</button>;

export function CaseCard({ c, small }: { c: Card; small?: boolean }) {
  const press = useShow((s) => s.press), stopped = useShow((s) => s.stopped);
  if (small) return <article className="tm-card" data-small data-state={c.state}><p className="tm-did" data-no={c.state === 'no' || undefined}>{c.state === 'no' ? <X aria-hidden /> : <Check aria-hidden />}<span>{c.title}<small>{c.did}</small></span></p></article>;
  return <article className="tm-card" data-state={c.state} data-tour="team.card">
    <p className="tm-tag">{c.tag}</p><h3>{c.title}</h3>{c.big && <p className="tm-big">{c.big}</p>}
    {c.rows && <dl>{c.rows.map(([k, v], i) => <div key={k} data-good={c.good === i || undefined}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}{c.line && <p className="tm-line">{c.line}</p>}
    {c.press && c.state === 'open' && <div className="tm-bs">{c.no && <Button kind="no" tour="team.no" on={() => play.press(c.scene!, false)}>{c.no}</Button>}<Button tour="team.yes" now={press === c.scene || undefined} on={() => play.press(c.scene!)}>{c.press}</Button></div>}
    {c.state !== 'open' && c.did && <p className="tm-did" data-no={c.state === 'no' || undefined}>{c.state === 'no' ? <X aria-hidden /> : <Check aria-hidden />}{c.did}</p>}
    {c.state === 'no' && c.scene && stopped && <div className="tm-bs"><Button kind="no" on={() => play.press(c.scene!)}>Yes after all</Button></div>}
  </article>;
}
export function Cards({ who }: { who: Who }) { const l = useShow((s) => s.cards).filter((c) => c.who === who.id); return <>{l.map((c, i) => <CaseCard key={c.id} c={c} small={i > 0 && c.state !== 'open'} />)}</>; }
export const Part = ({ title, children }: { title: string; children: ReactNode }) => <section className="tm-part"><h4>{title}</h4>{children}</section>;
export const Row = ({ a, b, c, on, off, children, tour }: { a: string; b?: string; c?: ReactNode; on?: () => void; /** Done with it. */ off?: boolean; children?: ReactNode; tour?: string }) => <div className="tm-row" data-off={off || undefined}>{on ? <button type="button" onClick={on} data-tour={tour}><span><b>{a}</b>{b && <small>{b}</small>}</span>{c && <em>{c}</em>}</button> : <p><span><b>{a}</b>{b && <small>{b}</small>}</span>{c && <em>{c}</em>}</p>}{children}</div>;
