/** The boss's phone: what needs a yes, what he wants to know in the morning (morning.ts), and what's under each number. Out of his real lists. */
import { useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { nowIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import type { ListField, ListRow, OwnList } from '@/types';
import { cell, contact, fullOf, num, usd, writes } from '../his';
import { useFree, useShow, type Who } from '../show';
import { Button, Cards, Part, Row } from './bits';
import { morning } from './morning';
import { RESTS } from '../end';

const YES = 'Needs your yes';
export const big = (n: number) => { const a = Math.abs(n), s = n < 0 ? '-' : ''; return a >= 1e6 ? `${s}$${(a / 1e6).toFixed(a >= 1e7 ? 1 : 2)}M` : a >= 1e4 ? `${s}$${(a / 1e3).toFixed(a >= 1e5 ? 0 : 1)}K` : `${s}$${Math.round(a).toLocaleString('en-US')}`; };
/** What a line is called: its job, its shop, what it is. */
export const nameOf = (l: OwnList, r: ListRow, not = ''): string => { for (const n of ['What', 'Job', 'Store', 'Shop', 'Order', 'Number']) { const v = n === not ? '' : cell(l, r, n); if (v) return v; } const f = l.fields.find((x) => x.type === 'customer'), c = f && contact(String(r.values[f.id])); return c ? fullOf(c) : String(r.values[l.fields[0].id] ?? ''); };
interface Num { name: string; sum: number; rows: { name: string; n: number; who?: string }[] }
function numbers(s: ReturnType<typeof useStore.getState>): Num[] {
  const x = nowIndustry(), deep = (x?.deep?.boss ?? []).filter((m) => m.field && !m.by), l = deep.flatMap((m): Num[] => { const o = s.lists.find((y) => y.many === m.list); if (!o) return []; const rows = o.rows.map((r) => { const f = o.fields.find((y) => y.type === 'customer'); return { name: nameOf(o, r), n: num(o, r, m.field!), who: f ? String(r.values[f.id]) : undefined }; }).filter((r) => r.n).sort((a, b) => b.n - a.n); return rows.length ? [{ name: m.name, sum: rows.reduce((t, r) => t + r.n, 0), rows }] : []; });
  if (l.length > 1) { const owe = l.find((m, i) => i && /owe/i.test(m.name)); return [...new Set([l[0], ...(owe ? [owe] : []), ...l.slice(1)])].slice(0, 3); }
  const open = s.invoices.filter((v) => v.status !== 'paid' && v.status !== 'draft' && !v.voidAt), paid = s.invoices.filter((v) => v.status === 'paid' && Date.now() - +new Date(v.issuedAt) < 30 * 864e5), of = (vs: typeof open) => vs.map((v) => ({ name: fullOf(contact(v.contactId)), n: v.total, who: v.contactId })).sort((a, b) => b.n - a.n);
  return [{ name: 'Came in this month', sum: paid.reduce((t, v) => t + v.total, 0), rows: of(paid) }, { name: 'Customers owe you', sum: open.reduce((t, v) => t + v.total, 0), rows: of(open) }].filter((m) => m.sum > 0);
}
/** Everything else that waits for a yes, in whatever list it stands. */
interface Wait { l: OwnList; r: ListRow; f?: ListField; yes: string; no: string; n: number }
function waits(lists: OwnList[]): Wait[] { return lists.flatMap((l) => { const f = l.fields.find((x) => x.options?.includes(YES)); if (!f) return []; const at = f.options!.indexOf(YES), yes = f.options![at + 1], no = f.options!.find((o) => /\bno\b|called off|sent back/i.test(o)) ?? f.options![Math.max(0, at - 1)]; return l.rows.filter((r) => r.values[f.id] === YES).map((r) => { const m = l.fields.find((x) => x.type === 'money'); return { l, r, f, yes, no, n: m ? Number(r.values[m.id]) || 0 : 0 }; }); }).filter((x) => x.yes); }
export function Boss({ who }: { who: Who }) {
  const s = useStore(), free = useFree(), [open, set] = useState(''), [said, says] = useState<Record<string, 'yes' | 'no'>>({}), [told, tell] = useState<string[]>([]), cards = useShow((x) => x.cards), nums = numbers(s), first = nums[0], mine = cards.filter((c) => c.who === who.id), asks = mine.some((c) => c.state === 'open');
  const l = waits(s.lists).filter((x) => !mine.some((c) => c.title === nameOf(x.l, x.r))), [kept] = useState(() => l.slice(0, 3).map((x) => x.r.id)), shown = kept.flatMap((id): Wait[] => { const x = l.find((y) => y.r.id === id); if (x) return [x]; const o = s.lists.find((y) => y.rows.some((r) => r.id === id)), r = o?.rows.find((y) => y.id === id); return o && r && said[id] ? [{ l: o, r, n: Number(r.values[o.fields.find((f) => f.type === 'money')?.id ?? '']) || 0, f: undefined, yes: '', no: '' }] : []; });
  const looks = morning(s, first && { name: first.name, big: big(first.sum), rows: first.rows.map((r) => ({ name: r.name, c: usd(r.n), n: r.n, who: r.who })) }), one = looks.find((x) => x.name === open), rests = useShow((x) => x.now?.id === RESTS);
  if (one) return <div className="tm-page"><button type="button" className="tm-back" onClick={() => set('')}><ChevronLeft aria-hidden />Back</button><h2>{one.name}</h2><p className="tm-sum">{one.big}</p><div className="tm-list">{one.rows.slice(0, 8).map((r, i) => <Row key={`${r.name}${i}`} a={r.name} c={r.c}>{/owe|late/i.test(one.name) && r.who && i < 3 ? <Button kind="small" on={() => { if (told.includes(r.name)) return; writes(r.who, `Hi ${contact(r.who!)?.firstName ?? ''}, there is still ${usd(r.n ?? 0)} open for ${r.name}. Can you look at it today?`); tell([...told, r.name]); }}>{told.includes(r.name) ? 'Reminder is out' : 'Remind'}</Button> : null}</Row>)}</div></div>;
  return <div className="tm-page"><h2>Good {rests || new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}</h2><Cards who={who} />
    {looks.length > 0 && <Part title="Your day"><div className="tm-nums">{looks.filter((x) => !rests || !/late|owe|open|yes/i.test(x.name)).map((x) => <button key={x.name} type="button" onClick={() => set(x.name)} data-tour="team.number"><small>{x.name}</small><b>{x.big}</b></button>)}</div></Part>}
    {!rests && shown.length > 0 && <Part title="Also needs your yes"><div className="tm-list">{shown.slice(0, asks ? 1 : mine.length > 1 ? 2 : 3).map(({ l: o, r, f, yes, no, n }) => { const did = said[r.id], say = (w: 'yes' | 'no') => { if (did || !f) return; says({ ...said, [r.id]: w }); s.updateRow(o.id, r.id, { [f.id]: w === 'yes' ? yes : no }); }; return <Row key={r.id} a={nameOf(o, r)} b={cell(o, r, 'Job') && cell(o, r, 'Job') !== nameOf(o, r) ? cell(o, r, 'Job') : o.many} c={n ? usd(n) : undefined} off={!!did}>{did ? <p className="tm-did" data-no={did === 'no' || undefined}>{did === 'yes' ? 'You said yes' : 'You said no'}</p> : free ? <div className="tm-bs"><Button kind="no" on={() => say('no')}>No</Button><Button on={() => say('yes')}>Yes</Button></div> : null}</Row>; })}</div></Part>}
  </div>;
}
