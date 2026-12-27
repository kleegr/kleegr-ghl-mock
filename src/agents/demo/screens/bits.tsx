/** What all the small screens are made of: a card with at most one question, a row that opens, a face. */
import { Check, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useVisitor } from '../../index';
import { doesOf } from '../said';
import { play, useShow, type Card, type Who } from '../show';

const TINT = ['#155eef', '#0e9384', '#6938ef', '#c4320a', '#ba24d5', '#3b7c0f'];
const tint = (w: string) => TINT[[...w].reduce((n, c) => n + c.charCodeAt(0), 0) % TINT.length];
export const Face = ({ name, size = 44, color }: { name: string; size?: number; color?: string }) => <i className="tm-face" style={{ width: size, height: size, fontSize: size * 0.42, background: color ?? tint(name) }}>{name === 'You' ? 'You' : name.split(' ').map((x) => x[0]).slice(0, 2).join('')}</i>;

/** A small drawing instead of a photo: what was made, in its place. */
export function Shot({ of }: { of: string }) {
  return <svg className="tm-shot" viewBox="0 0 320 170" aria-label="Photo from the site"><rect width="320" height="170" fill="#e9e2d6" /><rect y="138" width="320" height="32" fill="#c9b79c" /><path d="M0 138h320" stroke="#a8957a" strokeWidth="2" />
    {of === 'door' ? <><rect x="112" y="22" width="86" height="116" rx="2" fill="#fff" stroke="#8b7a63" strokeWidth="5" /><rect x="120" y="30" width="70" height="104" fill="#7b5b3e" /><rect x="129" y="39" width="52" height="38" fill="#69492e" /><rect x="129" y="85" width="52" height="40" fill="#69492e" /><circle cx="182" cy="86" r="4" fill="#f0c75e" /></>
      : of === 'pipe' ? <><path d="M20 70h120M180 70h120" stroke="#c07a45" strokeWidth="18" /><path d="M96 70v68" stroke="#c07a45" strokeWidth="18" /><rect x="136" y="52" width="48" height="36" rx="6" fill="#d8b04c" stroke="#a07c22" strokeWidth="3" /><path d="M160 52V34" stroke="#7d8794" strokeWidth="8" /><rect x="128" y="24" width="64" height="13" rx="6" fill="#d92d20" /><circle cx="250" cy="112" r="22" fill="#fff" stroke="#7d8794" strokeWidth="5" /><path d="M250 112l10-10" stroke="#d92d20" strokeWidth="4" strokeLinecap="round" /></>
      : of === 'work' ? <><rect x="58" y="92" width="204" height="46" rx="6" fill="#d92d20" /><rect x="58" y="84" width="204" height="16" rx="5" fill="#b42318" /><path d="M124 84V66q0-8 8-8h56q8 0 8 8v18" fill="none" stroke="#475467" strokeWidth="9" /><rect x="148" y="106" width="24" height="14" rx="3" fill="#fde38a" /><circle cx="264" cy="44" r="24" fill="#079455" /><path d="M253 45l8 8 15-17" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></>
      : of === 'sink' ? <><rect x="40" y="86" width="240" height="52" fill="#f7f7f5" stroke="#b9b2a5" strokeWidth="2" /><path d="M100 86v52M160 86v52M220 86v52" stroke="#d5cfc3" strokeWidth="2" /><rect x="34" y="76" width="252" height="12" fill="#5d6470" /><rect x="116" y="78" width="88" height="22" rx="5" fill="#dfe5ec" stroke="#8a94a3" strokeWidth="2" /><path d="M160 78V48q0-12 14-12t14 12v8" fill="none" stroke="#8a94a3" strokeWidth="7" strokeLinecap="round" /></>
        : <><rect x="66" y="20" width="188" height="104" fill="#fff" stroke="#8b7a63" strokeWidth="6" /><rect x="74" y="28" width="172" height="88" fill="#bfe0f7" /><circle cx="216" cy="50" r="11" fill="#fde38a" /><path d="M74 104q30-24 58-8t60-10 54 4v26H74z" fill="#8fc08a" /><path d="M160 28v88M74 72h172" stroke="#fff" strokeWidth="6" /></>}</svg>;
}
/** The name over his door: the one he said. Nobody makes one up for him. */
export const useName = () => { const n = useVisitor((s) => s.notes.name), d = useVisitor((s) => doesOf(s.notes)); return n || (/\bstores?\b|\bshops?\b|market/i.test(d) ? 'Your store' : /\bschool|\boffice|\bclinic|\bfirm\b/i.test(d) ? 'Your office' : 'Your business'); };
export const Button = ({ on, children, kind = 'main', now, tour }: { on: () => void; children: ReactNode; kind?: 'main' | 'no' | 'small'; now?: boolean; tour?: string }) => <button type="button" className={`tm-b tm-${kind}`} data-now={now || undefined} data-tour={tour} onClick={on}>{children}</button>;

export function CaseCard({ c, small }: { c: Card; small?: boolean }) {
  const press = useShow((s) => s.press), stopped = useShow((s) => s.stopped);
  if (small) return <article className="tm-card" data-small data-state={c.state}><p className="tm-did" data-no={c.state === 'no' || undefined}>{c.state === 'no' ? <X aria-hidden /> : <Check aria-hidden />}<span>{c.title}<small>{c.did}</small></span></p></article>;
  return <article className="tm-card" data-state={c.state} data-tour="team.card">
    <p className="tm-tag">{c.tag}</p><h3>{c.title}</h3>{c.big && <p className="tm-big">{c.big}</p>}
    {c.rows && <dl>{c.rows.map(([k, v], i) => <div key={k} data-good={c.good === i || undefined}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}{c.line && <p className="tm-line">{c.line}</p>}{c.pic && (c.who === 'boss' || c.state !== 'open') && <Shot of={c.pic} />}
    {c.press && c.state === 'open' && <div className="tm-bs">{c.no && <Button kind="no" tour="team.no" on={() => play.press(c.scene!, false)}>{c.no}</Button>}<Button tour="team.yes" now={press === c.scene || undefined} on={() => play.press(c.scene!)}>{c.press}</Button></div>}
    {c.state !== 'open' && c.did && <p className="tm-did" data-no={c.state === 'no' || undefined}>{c.state === 'no' ? <X aria-hidden /> : <Check aria-hidden />}{c.did}</p>}
    {c.state === 'no' && c.scene && stopped && <div className="tm-bs"><Button kind="no" on={() => play.press(c.scene!)}>Yes after all</Button></div>}
  </article>;
}
export function Cards({ who }: { who: Who }) { const l = useShow((s) => s.cards).filter((c) => c.who === who.id); return <>{l.map((c, i) => <CaseCard key={c.id} c={c} small={i > 0 && c.state !== 'open'} />)}</>; }
export const Part = ({ title, children }: { title: string; children: ReactNode }) => <section className="tm-part"><h4>{title}</h4>{children}</section>;
export const Row = ({ a, b, c, on, off, children, tour }: { a: string; b?: string; c?: ReactNode; on?: () => void; /** Done with it. */ off?: boolean; children?: ReactNode; tour?: string }) => <div className="tm-row" data-off={off || undefined}>{on ? <button type="button" onClick={on} data-tour={tour}><span><b>{a}</b>{b && <small>{b}</small>}</span>{c && <em>{c}</em>}</button> : <p><span><b>{a}</b>{b && <small>{b}</small>}</span>{c && <em>{c}</em>}</p>}{children}</div>;
