/** The deeper parts of customers, big, for the empty screen: points, a column the AI fills, colors by a rule, who belongs to whom, how the page looks, a deleted one that comes back. */
import { useState } from 'react';
import { ArchiveRestore, Building2, Eye, EyeOff, Sparkles, Trash2 } from 'lucide-react';
import type { Contact, ID } from '@/types';
import { useStore, type StoreState } from '@/store/useStore';
import { Avatar } from '@/components/ui/primitives';
import { cx, fullName } from '@/utils';
import { Go, Row, Sheet } from '../../office/Big';
import { BOXES, nameOf, orderOf, viewNow } from './boxes';
import { Points, Why } from './OnCard';
import { cellOf, fitting, TINTS, tintsOf } from './reads';
import { scores } from './score';
import { nameOf as whoIs, tie, tiesOf } from './tied';
import { bringBack } from './trash';
import { makeColumn } from './Look';

const Person = ({ c, big }: { c: Contact; big?: boolean }) => <Avatar name={fullName(c)} size={big ? 'lg' : 'md'} />;
/** The highest first; a press shows where they come from, and he gives some himself. */
export function BigScore({ who }: { who?: ID }) {
  const s = useStore(), [open, setOpen] = useState<ID | undefined>(who), m = scores(s), c = s.contacts.find((x) => x.id === open), top = [...s.contacts].sort((a, b) => (m.get(b.id)?.total ?? 0) - (m.get(a.id)?.total ?? 0)).slice(0, 4);
  if (c) return <Sheet><p className="flex items-center gap-4 pb-3"><Person c={c} big /><b className="min-w-0 flex-1 truncate text-2xl font-semibold leading-8">{fullName(c)}</b><Points contact={c} big /></p><Why contact={c} big /><button type="button" onClick={() => setOpen(undefined)} className="mt-2 h-12 w-full text-base font-medium text-ink-muted">Everybody</button></Sheet>;
  return <Sheet>{top.map((x) => <button key={x.id} type="button" data-id={x.id} data-tour="score.who" onClick={() => setOpen(x.id)} className="flex min-h-[68px] w-full items-center gap-3.5 border-b border-line text-left last:border-0"><Person c={x} /><span className="min-w-0 flex-1 truncate text-xl font-medium">{fullName(x)}</span><Points contact={x} big /></button>)}</Sheet>;
}
const THREE = [['What do they want next?', 'Next'], ['Who has kids?', 'Kids'], ['How likely are they to buy?', 'Will buy?']] as const;
/** One question, and an answer at every name. */
export function BigColumn({ name }: { name?: string }) {
  const s = useStore(), at = s.aiColumns.find((x) => name && x.name.toLowerCase() === name.toLowerCase()) ?? s.aiColumns[0], full = at ? s.contacts.map((c) => ({ c, v: cellOf(s, at, c) })).sort((a, b) => +/^(Not said|Nothing)/.test(a.v) - +/^(Not said|Nothing)/.test(b.v)).slice(0, 4) : [];
  return <Sheet>{at ? <><p className="mb-1 flex items-center gap-2.5 text-lg font-semibold"><Sparkles size={22} className="shrink-0 text-ai" /><span className="truncate">{at.asks}</span></p>{full.map(({ c, v }, i) => <p key={`${at.id}${c.id}`} data-id={c.id} className="flex min-h-[68px] items-center gap-3 border-b border-line py-2 last:border-0" style={{ animation: `fade-in .35s ${i * 0.14}s both` }}><Person c={c} /><span className="min-w-0 flex-1"><b className="block truncate text-lg font-medium leading-6">{fullName(c)}</b><span className="line-clamp-2 text-base leading-5 text-ink-muted">{v}</span></span></p>)}</> : <p className="py-10 text-center text-xl text-ink-muted">What do you want to know about every customer?</p>}
    <div className="mt-3 flex flex-wrap gap-2">{THREE.filter(([q]) => q !== at?.asks).map(([q, n]) => <button key={q} type="button" onClick={() => { const old = s.aiColumns.find((x) => x.asks === q); if (old) useStore.setState({ aiColumns: [old, ...s.aiColumns.filter((x) => x !== old)] }); else makeColumn(q, n); }} className="h-12 flex-1 whitespace-nowrap rounded-full bg-surface-sunken px-4 text-base font-semibold text-ink-strong">{n}</button>)}</div></Sheet>;
}
/** Four customers in their colors, and three rules to press. */
export function BigColors() {
  const s = useStore(), map = tintsOf(s), l = [...s.contacts].sort((a, b) => +map.has(b.id) - +map.has(a.id)).slice(0, 4), PICK = [['owes us', TINTS[1][0], 'Owes us'], ['vip', TINTS[0][0], 'VIP'], ['quiet for 30 days', TINTS[7][0], 'Quiet']].filter(([w]) => fitting(s, w).length) as [string, string, string][], word = (c: Contact) => s.colorRules.find((r) => r.on && r.color === map.get(c.id))?.words ?? c.town ?? '';
  const flip = (w: string, color: string) => { const old = s.colorRules.find((r) => r.words === w); if (old) s.dropFrom('colorRules', old.id); else s.addTo('colorRules', { words: w, color, on: true }); };
  return <Sheet><div className="space-y-1.5">{l.map((c) => <p key={c.id} data-id={c.id} className="flex min-h-[60px] items-center gap-3 rounded-xl px-3 transition-colors duration-500" style={{ backgroundColor: map.get(c.id) ?? '#f9fafb' }}><Person c={c} /><span className="min-w-0 flex-1"><b className="block truncate text-lg font-medium leading-6">{fullName(c)}</b><span className="block truncate text-base leading-5 text-ink-muted first-letter:uppercase">{word(c)}</span></span></p>)}</div>
    <div className="mt-4 flex gap-2">{PICK.map(([w, color, n]) => { const on = s.colorRules.some((r) => r.words === w && r.on); return <button key={w} type="button" aria-pressed={on} onClick={() => flip(w, color)} className={cx('flex h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-3 text-base font-semibold', on ? 'bg-ink text-white' : 'bg-surface-sunken text-ink-strong')}><i className="h-4 w-4 rounded-full border border-line" style={{ background: color }} />{n}</button>; })}</div></Sheet>;
}
/** Somebody in the middle, and who belongs to him. */
export function BigTies({ who }: { who: ID }) {
  const s = useStore(), [at, setAt] = useState(who), c = s.contacts.find((x) => x.id === at), l = c ? tiesOf(s, c.id) : [], co = c && s.companies.find((x) => x.id === c.companyId), had = new Set([at, ...l.map((x) => x.id)]), free = s.contacts.find((x) => x.phone && !had.has(x.id) && x.town === c?.town) ?? s.contacts.find((x) => !had.has(x.id)); if (!c) return null;
  const rows = [...(co ? [{ id: co.id, name: co.name, is: 'Company', firm: true }] : []), ...l.map((x) => ({ id: x.id, name: x.name, is: x.is, firm: x.company }))].slice(0, 4);
  return <Sheet><p className="flex items-center gap-4 pb-3"><Person c={c} big /><b className="min-w-0 flex-1 truncate text-2xl font-semibold leading-8">{fullName(c)}</b></p>
    {rows.map((x) => <button key={x.id} type="button" data-id={x.id} disabled={x.firm} onClick={() => setAt(x.id)} className="animate-in ml-6 flex min-h-[66px] w-[calc(100%-24px)] items-center gap-3 border-l-2 border-line-strong pl-5 text-left">{x.firm ? <span className="grid h-10 w-10 place-items-center rounded-full bg-surface-sunken"><Building2 size={20} /></span> : <Avatar name={x.name} size="md" />}<span className="min-w-0 flex-1"><b className="block truncate text-lg font-medium leading-6">{x.name}</b><span className="block truncate text-base leading-5 text-ink-muted first-letter:uppercase">{x.is}</span></span></button>)}
    {!rows.length && <p className="py-6 text-lg text-ink-muted">Nobody linked yet.</p>}{free && l.length < 3 && <div className="mt-4"><Go run={() => tie(c.id, free.id, 'neighbor')}>{whoIs(s, free.id)} is a neighbor</Go></div>}</Sheet>;
}
/** Somebody deleted, and back with one press. Nobody deleted yet: he deletes one himself. */
export function BigGone({ kind }: { kind: 'contact' | 'deal' }) {
  const s = useStore(), l = s.gone.filter((g) => g.kind === kind).slice(0, 3), few = kind === 'contact' ? s.contacts.slice(0, 3).map((c) => ({ id: c.id, name: fullName(c), sub: c.town ?? '' })) : s.opportunities.filter((o) => o.status === 'open').slice(0, 3).map((o) => ({ id: o.id, name: o.name, sub: `$${o.monetaryValue.toLocaleString('en-US')}` }));
  return <Sheet>{l.map((g) => <Row key={g.id} id={g.id} head={g.name} sub="Deleted just now" run={() => bringBack([g.id])} right={<span className="flex h-11 shrink-0 items-center gap-2 rounded-xl bg-[#6d28d9] px-4 text-base font-semibold text-white"><ArchiveRestore size={18} />Restore</span>} />)}{l.length > 0 && <p className="py-2.5 text-base text-ink-muted">They come back whole{kind === 'contact' ? ', with every message' : ''}.</p>}
    {few.slice(0, l.length ? 4 - l.length : 3).map((x) => <Row key={x.id} id={x.id} head={x.name} sub={x.sub} right={<button type="button" aria-label={`Delete ${x.name}`} onClick={() => (kind === 'contact' ? s.removeContacts([x.id]) : s.removeOpportunity(x.id))} className="grid h-11 w-11 place-items-center rounded-xl bg-bad-soft text-bad"><Trash2 size={20} /></button>} />)}</Sheet>;
}
/** The boxes of a customer's page, an eye at each. */
export function BigFaces() {
  const s = useStore(), v = viewNow(s) ?? s.customerViews[0], all = (x: Pick<StoreState, 'customerViews'>) => x.customerViews.find((y) => y.id === v?.id) ?? v; if (!v) return null; const now = all(s)!, l = orderOf(now).filter((id) => BOXES.find((b) => b[0] === id)?.[2] === 'right').slice(0, 5);
  return <Sheet>{l.map((id) => { const off = now.hidden.includes(id); return <Row key={id} id={id} head={<span className={cx(off && 'text-ink-subtle line-through')}>{nameOf(id)}</span>} run={() => s.changeIn('customerViews', now.id, { hidden: off ? now.hidden.filter((x) => x !== id) : [...now.hidden, id] })} right={off ? <EyeOff size={26} className="text-ink-subtle" /> : <Eye size={26} className="text-ink-strong" />} />; })}</Sheet>;
}
