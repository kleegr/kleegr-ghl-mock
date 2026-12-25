/**
 * What a visitor makes his own, big enough for a finger and one thing at a time: his list, his field, his colors, who may see
 * what, his menu. The same store and the same values as on the pages; what he presses here stands there too.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, ChevronLeft, ChevronRight, Lock, Plus, X } from 'lucide-react';
import type { Contact, ListField, Opportunity, User } from '@/types';
import { useStore, type StoreState } from '@/store/useStore';
import { isMade } from '@/store/base';
import { AREAS, rightsOf } from '@/store/settings';
import type { MadePart } from '@/store/parts';
import { Avatar } from '@/components/ui/primitives';
import { useAccount } from '@/components/shell/useMenu';
import { Sheet as Paper } from '@/modules/payments/components/Sheet';
import { COLORS } from '@/modules/payments/components/settings/Look';
import { dueOf } from '@/store/money';
import { cx, fullName } from '@/utils';
import { Input, toneOf } from './blocks';
import { icon } from './icons';
import { useHisMenu } from './his';
import { alike } from './near';
import { choices, show, source, titleField, titleOf, type Rec, type Source, type Value } from './source';

const CSS = '@keyframes own-in{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:none}}@keyframes own-lit{0%{background:rgb(var(--brand)/.2)}100%{background:transparent}}@keyframes own-new{0%{max-height:0;opacity:0}40%{max-height:64px;opacity:0}100%{max-height:64px;opacity:1}}@keyframes own-turn{from{opacity:0;transform:perspective(300px) rotateX(85deg)}to{opacity:1;transform:none}}';
/** The height never changes while something comes in: only the new thing moves. */
export function Sheet({ children, high, foot }: { children: ReactNode; high: number; foot?: ReactNode }) { return <div data-own-card className="flex flex-col bg-surface" style={{ height: high }}><style>{CSS}</style><div className="min-h-0 flex-1 overflow-hidden">{children}</div>{foot}</div>; }
const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;

// ── a list of his own ─────────────────────────────────────────────────────
/** The field a line goes on with: ordered, on the way, here. Not the one that says whose it is. */
export const mover = (src: Pick<Source, 'fields'>) => { const l = src.fields.filter((f) => f.type === 'choice'); return l.find((f) => /stands|status|state|step|stage|condition|is back/i.test(f.name)) ?? src.fields.find((f) => f.type === 'yesno') ?? l[l.length - 1]; };
/** The words of a yes or no, the way he'd say them: "Is back" is Back or Out. */
const yes = (f: ListField, on: boolean) => { const n = f.name.replace(/^(is|are|was|has|we have|have)\s+/i, '').trim(); return on ? n.charAt(0).toUpperCase() + n.slice(1) : `Not ${n.charAt(0).toLowerCase()}${n.slice(1)}`; };
export const listFor = (s: StoreState, name?: unknown) => { const w = String(name ?? '').trim(); if (w) return s.lists.find((l) => l.id === w) ?? [...s.lists].reverse().find((l) => alike(l.many, w) > 0.8 || alike(l.one, w) > 0.8); return [...s.lists].reverse().find((l) => isMade(l.id)) ?? s.lists.find((l) => mover(l)?.type === 'choice') ?? s.lists[0]; };

function Chip({ src, r, f }: { src: Source; r: Rec; f: ListField }) {
  const s = useStore(), v = r.get(f.id), all = f.type === 'yesno' ? ['', 'yes'] : choices(src, f), on = f.type === 'yesno' ? v === true || v === 'true' : false, words = f.type === 'yesno' ? yes(f, on) : show(s, f, v) || 'Not set';
  const next = () => { if (!src.set) return; if (f.type === 'yesno') src.set(r.id, f.id, !on); else src.set(r.id, f.id, all[(all.indexOf(String(v)) + 1) % all.length]); };
  return <button type="button" aria-label={`${titleOf(s, src, r)}: ${words}`} onClick={(e) => { e.stopPropagation(); next(); }} className={cx('flex h-10 max-w-[150px] shrink-0 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold transition-colors duration-300 active:scale-95', f.type === 'yesno' ? (on ? 'bg-good-soft text-good' : 'bg-warn-soft text-warn') : toneOf(src, f, v))}><span key={words} className="truncate" style={{ animation: 'own-in .3s ease-out both' }}>{words}</span><ChevronRight size={15} strokeWidth={2.6} className="-mr-1 shrink-0 opacity-60" /></button>;
}
/** One line by itself, in the same place: what it says, and its steps to press. */
function OneLine({ src, r, f, title, onBack }: { src: Source; r: Rec; f?: ListField; title: string; onBack: () => void }) {
  const s = useStore(), says = src.fields.filter((x) => x !== f && x.type !== 'picture' && x.type !== 'signature' && show(s, x, r.get(x.id)) && show(s, x, r.get(x.id)) !== title).slice(0, 2), more = f?.type === 'choice' && choices(src, f).length > 4 ? { ...f, options: around(choices(src, f), String(r.get(f.id))) } : f && { ...f, options: f.type === 'choice' ? choices(src, f) : f.options };
  return (
    <div style={{ animation: 'own-in .35s ease-out both' }}>
      <button type="button" onClick={onBack} aria-label="Back to the list" className="flex h-16 w-full items-center gap-2 border-b border-line pl-3 pr-4 text-left"><ChevronLeft size={26} strokeWidth={2.2} className="shrink-0 text-ink-gray" /><h2 className="min-w-0 flex-1 truncate text-[22px] font-semibold leading-9 tracking-tight text-ink">{title}</h2></button>
      <dl className="px-5 pt-3">{says.map((x) => <div key={x.id} className="flex h-10 items-center gap-4"><dt className="w-28 shrink-0 truncate text-[15px] text-ink-gray">{x.name}</dt><dd className="min-w-0 flex-1 truncate text-[17px] font-medium text-ink">{show(s, x, r.get(x.id))}</dd></div>)}</dl>
      {more && <div className="mt-3 px-5"><Finger f={more} value={r.get(more.id)} onChange={(v) => src.set?.(r.id, more.id, v)} /></div>}
    </div>
  );
}
/** Of many steps only the ones around where it stands. */
const around = (l: string[], now: string) => { const i = Math.max(0, Math.min(l.indexOf(now) - 1, l.length - 4)); return l.slice(i, i + 4); };
const ROW = 62, LINES = 4;
export function OwnListCard({ name }: { name?: unknown }) {
  const s = useStore(), list = listFor(s, name), src = list && source(s, list.id), [open, setOpen] = useState<string | null>(null), word = String(name ?? '').trim();
  const start = useRef({ had: !!list, at: 0, rows: new Map(list?.rows.map((r) => [r.id, r])) }), fresh = !start.current.had && !!list; if (fresh && !start.current.at) { start.current.at = 1; start.current.rows = new Map(list!.rows.map((r) => [r.id, r])); }
  const now = src?.rows ?? [], fresher = now.filter((r) => !start.current.rows.has(r.id)).reverse(), below4 = now.slice(LINES - fresher.length).filter((r) => start.current.rows.has(r.id) && start.current.rows.get(r.id) !== list!.rows.find((x) => x.id === r.id)), came = [...fresher, ...below4].slice(0, LINES), rows = [...came, ...now.filter((r) => !came.includes(r))].slice(0, LINES), f = src && mover(src), first = src && titleField(src), Sign = icon(list?.icon ?? 'list');
  const names = src && first ? now.map((r) => titleOf(s, src, r)) : [], twice = new Set(names).size < names.length * 0.7, title = src && first && twice ? src.fields.find((x) => x !== first && x.type === 'text') ?? first : first;
  const below = src?.fields.find((x) => x !== title && x !== f && (twice ? x === first : x.type === 'customer')) ?? src?.fields.find((x) => x !== title && x !== f && (x.type === 'date' || x.type === 'text'));
  const one = open && now.find((r) => r.id === open); if (one && src) return <Sheet high={64 + LINES * ROW + 10}><OneLine src={src} r={one} f={f} title={(title && show(s, title, one.get(title.id))) || titleOf(s, src, one)} onBack={() => setOpen(null)} /></Sheet>;
  return (
    <Sheet high={64 + LINES * ROW + 10}>
      <header className="flex h-16 items-center gap-3 px-4"><span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-soft text-brand"><Sign size={21} strokeWidth={1.8} /></span><h2 className={cx('min-w-0 flex-1 truncate font-semibold leading-9 tracking-tight text-ink', (list?.many ?? word).length > 17 ? 'text-xl' : 'text-2xl')}>{list?.many ?? (word ? word.charAt(0).toUpperCase() + word.slice(1) : 'Your list')}</h2>{!!now.length && <span className="text-xl font-medium tabular-nums text-ink-gray">{now.length}</span>}</header>
      <ul className="border-t border-line">{Array.from({ length: LINES }, (_, i) => { const r = rows[i]; return (
        <li key={r?.id ?? `none${i}`} data-id={r?.id} style={{ height: ROW }} className="border-b border-line last:border-0">
          {r && src && title && <div role="button" tabIndex={0} onClick={() => setOpen(r.id)} style={fresh ? { animation: `own-in .5s ease-out ${0.35 + i * 0.45}s both` } : came.includes(r) ? { animation: 'own-lit 2.4s ease-out both' } : undefined} className="flex h-full cursor-pointer items-center gap-3 px-4 active:bg-surface-sunken">
            <span className="min-w-0 flex-1"><span className="block truncate text-base font-semibold leading-6 text-ink">{show(s, title, r.get(title.id)) || titleOf(s, src, r)}</span>{below && <span className="block truncate text-sm leading-5 text-ink-gray">{show(s, below, r.get(below.id))}</span>}</span>
            {f && <Chip src={src} r={r} f={f} />}
          </div>}
        </li>); })}</ul>
    </Sheet>
  );
}

// ── a field of his own ────────────────────────────────────────────────────
/** A field one fills in with a finger: choices stand there to press, a yes or no is a switch, everything else is written. */
export function Finger({ f, value, onChange, lit }: { f: ListField; value: Value; onChange: (v: Value) => void; lit?: boolean }) {
  const name = <span className={cx('text-sm font-medium', lit ? 'text-brand-link' : 'text-ink-gray')}>{f.name}</span>;
  if (f.type === 'yesno') { const on = value === true || value === 'true'; return <button type="button" role="switch" aria-checked={on} aria-label={f.name} onClick={() => onChange(!on)} className="flex w-full items-center gap-3 text-left"><span className="min-w-0 flex-1 text-[17px] font-semibold text-ink">{f.name}</span><Knob on={on} /></button>; }
  if (f.type === 'choice' && (f.options?.length ?? 0) <= 8 && f.options?.length) return <div>{name}<div className="mt-2 flex flex-wrap gap-2">{f.options.map((o) => { const on = String(value) === o; return <button key={o} type="button" aria-pressed={on} onClick={() => onChange(on ? '' : o)} className={cx('flex h-10 items-center gap-1.5 rounded-full border px-4 text-[15px] font-semibold transition-colors active:scale-95', on ? 'border-brand bg-brand text-white' : 'border-line-strong bg-surface text-ink-strong')}>{on && <Check size={15} strokeWidth={3} />}{o}</button>; })}</div></div>;
  return <div className="[&_.field]:!mt-1.5 [&_.field]:!h-11 [&_.field]:!rounded-lg [&_.field]:!text-[17px] [&_.field]:!font-semibold">{name}<Input f={f} value={value} onChange={onChange} label={false} /></div>;
}
export const Knob = ({ on, big }: { on: boolean; big?: boolean }) => <span aria-hidden className={cx('relative shrink-0 rounded-full transition-colors duration-300', big ? 'h-10 w-[68px]' : 'h-8 w-14', on ? 'bg-brand' : 'bg-line-strong')}><span className={cx('absolute top-1 rounded-full bg-white shadow transition-[left] duration-300', big ? 'h-8 w-8' : 'h-6 w-6', on ? (big ? 'left-8' : 'left-7') : 'left-1')} /></span>;

const ON = (m: MadePart) => (m.place.startsWith('on:') ? m.place.slice(3) : undefined);
/** The field he means: one he made on a customer or a job, or one of a list of his. */
export function fieldFor(s: StoreState, name?: unknown): { on: string; id: string; f: ListField; made: boolean } | undefined {
  const w = String(name ?? '').replace(/:.*$/, '').trim(), made = s.made.filter((m) => m.kind === 'field' && ON(m)), hit = (w ? [...made].reverse().find((m) => alike(m.name, w) > 0.75) : made[made.length - 1]); if (hit) return { on: ON(hit)!, id: hit.id, made: true, f: { id: hit.id, name: hit.name, type: hit.field?.type ?? 'text', options: hit.field?.options } };
  const mine = [...s.lists].reverse().flatMap((l) => l.fields.map((f) => ({ l, f }))), x = w ? mine.find(({ f }) => alike(f.name, w) > 0.75) : mine.find(({ f }) => isMade(f.id)); return x && { on: x.l.id, id: x.f.id, f: x.f, made: false };
}
export function OwnFieldCard({ name, who, deal }: { name?: unknown; who: Contact; deal: Opportunity }) {
  const s = useStore(), hit = fieldFor(s, name), l = s.lists.find((x) => mover(x)), at = hit ?? (String(name ?? '').trim() || !l ? undefined : { on: l.id, id: mover(l)!.id, f: mover(l)!, made: false }), was = useRef(!!at), src = source(s, at?.on ?? 'customers')!;
  const rec = src.rows.find((r) => r.id === who.id) ?? src.rows.find((r) => r.id === deal.id) ?? src.rows.find((r) => r.contactId === who.id) ?? src.rows[0], word = String(name ?? '').replace(/:.*$/, '').trim(), first = titleField(src);
  const v = at && rec ? (at.made ? s.ownValues.find((x) => x.partId === at.id && x.recordId === rec.id)?.value ?? '' : rec.get(at.id)) : '', put = (x: Value) => { if (!at || !rec) return; if (at.made) s.setOwnValue(at.id, rec.id, x); else src.set?.(rec.id, at.id, x); };
  const usual = src.fields.filter((f) => f !== first && f.id !== at?.id && ['text', 'customer', 'date', 'money'].includes(f.type) && rec && show(s, f, rec.get(f.id)) && !/^(tags|email|e-mail)$/i.test(f.name)).slice(0, 2), title = rec ? titleOf(s, src, rec) : fullName(who);
  return (
    <Sheet high={300}>
      <header className="flex h-[72px] items-center gap-3 border-b border-line px-5"><Avatar name={title} size="md" /><h2 className="min-w-0 flex-1 truncate text-[21px] font-semibold leading-9 tracking-tight text-ink">{title}</h2></header>
      <dl className="px-5 pt-3">{usual.map((f) => <div key={f.id} className="flex h-10 items-center gap-4"><dt className="w-28 shrink-0 truncate text-[15px] text-ink-gray">{f.name}</dt><dd className="min-w-0 flex-1 truncate text-[15px] font-medium text-ink">{show(s, f, rec!.get(f.id))}</dd></div>)}</dl>
      <div className={cx('mx-4 mt-3 rounded-xl border-2 px-4 py-3.5 transition-colors duration-500', at ? 'border-brand-line bg-brand-soft/60' : 'border-dashed border-line-strong')}>
        {at ? <div style={was.current ? undefined : { animation: 'own-in .6s ease-out both' }}><Finger f={{ ...at.f, options: at.f.type === 'choice' ? choices(src, at.f) : at.f.options }} value={v} onChange={put} lit /></div> : <p className="flex h-11 items-center text-[17px] font-semibold text-ink-subtle">{word ? word.charAt(0).toUpperCase() + word.slice(1) : 'Your field'}</p>}
      </div>
    </Sheet>
  );
}

// ── his name, his logo, his color ─────────────────────────────────────────
/** The top of a real bill of his, and his color under it: the logo, the line and the button take it at once. What the customer doesn't look at first stays out. */
export function OwnLookCard() {
  const account = useStore((s) => s.account), set = useStore((s) => s.setAccount), v = useStore((s) => s.invoices.find((x) => x.status === 'sent') ?? s.invoices[0]), who = useStore((s) => s.contacts.find((c) => c.id === v?.contactId)), papers = account.billing?.papers;
  const now = (papers?.invoice?.pay ?? account.color).toLowerCase(), first = useRef(account.color.toLowerCase()), all = [...new Set([first.current, ...COLORS])].slice(0, 6); if (!v) return null;
  const pick = (color: string) => set({ color, ...(papers ? { billing: { ...account.billing, papers: Object.fromEntries(Object.entries(papers).map(([k, x]) => [k, x && { ...x, line: undefined, pay: undefined }])) } } : {}) });
  return (
    <Sheet high={386} foot={<div className="flex h-[84px] items-center justify-between border-t border-line px-5">{all.map((c) => <button key={c} type="button" aria-label={`Color ${c}`} aria-pressed={now === c} onClick={() => pick(c)} className="grid h-12 w-12 place-items-center rounded-full transition-transform active:scale-90" style={{ background: c, boxShadow: now === c ? `0 0 0 3px #fff,0 0 0 6px ${c}` : undefined }}>{now === c && <Check size={22} strokeWidth={3} className="text-white" />}</button>)}</div>}>
      <div className="own-paper"><style>{'.own-paper article{border:0!important;box-shadow:none!important;padding:14px 20px!important}.own-paper *{transition:background-color .45s,border-color .45s}.own-paper header+div p:nth-child(n+3),.own-paper header~div:nth-child(3)>div:not(:last-child),.own-paper table~*,.own-paper tbody tr:nth-child(n+2),.own-paper table span,.own-paper tr>:nth-child(n+2):not(:last-child){display:none!important}.own-paper header~div:nth-child(3){display:block!important;padding-top:14px}.own-paper header~div:nth-child(3) span{font-size:17px;padding:10px;border-radius:10px}.own-paper table{margin-top:14px!important}.own-paper td{font-size:16px;white-space:nowrap}.own-paper td:first-child{max-width:210px;overflow:hidden;text-overflow:ellipsis}.own-paper th{font-size:13px}.own-paper th:last-child{width:110px!important}.own-paper header+div p{font-size:15px}.own-paper header+div p:first-child{font-size:20px;font-weight:600}'}</style>
        <Paper narrow round account={account} bill={{ kind: 'invoice', number: v.number, name: v.name ?? '', contact: who, items: v.lineItems.map((l) => ({ ...l, about: undefined, photos: undefined })), subtotal: v.subtotal, tax: v.tax, total: v.total, issued: v.issuedAt, until: v.dueAt, came: v.total - dueOf(v), pay: true }} /></div>
    </Sheet>
  );
}

// ── who may see what ──────────────────────────────────────────────────────
/** The money is more than one area: invoices, reports, what a job is worth. */
const MONEY = ['invoices', 'reporting', 'opportunities.4', 'dashboard.3', 'field.3'];
export const workerFor = (s: StoreState, who?: unknown): User | undefined => { const all = s.users.filter((u) => !u.isCurrentUser && u.role !== 'admin'), w = String(who ?? '').toLowerCase().replace(/^(my|the|our)\s+/, '').trim(); return (w && (all.find((u) => u.id === who || u.name.toLowerCase().split(' ').includes(w) || u.name.toLowerCase() === w) ?? all.find((u) => alike(w, u.title ?? '') > 0.5) ?? (/secretary|office|girl|desk/.test(w) ? all.find((u) => !u.field) : undefined))) || all.find((u) => u.field && /luis|pedro/i.test(u.name)) || all.find((u) => u.field) || all[0]; };
export function WhoSeesCard({ who, about, fresh, does }: { who?: unknown; about?: unknown; /** Somebody new: the name that's being put in. */ fresh?: unknown; does?: unknown }) {
  const s = useStore(), anew = String(fresh ?? '').trim(), came = anew ? s.users.find((x) => x.name.toLowerCase() === anew.toLowerCase()) : undefined, u = anew ? came ?? { ...s.users[0], id: 'u_soon', name: anew.replace(/(^|\s)\p{L}/gu, (x) => x.toUpperCase()), title: String(does ?? '') || 'New on the team', isCurrentUser: false, role: 'user' as const, field: false, sees: 'no-money' as const } : workerFor(s, who), area = /money|price|profit|worth/i.test(String(about ?? '')) || !about ? undefined : AREAS.find((a) => alike(String(about), a.label) > 0.6 || a.label.toLowerCase().includes(String(about).toLowerCase())); if (!u) return null;
  const r = rightsOf(s, u), first = u.name.split(' ')[0], money = !['invoices', 'opportunities.4'].every((x) => r.off.includes(x)), on = area ? !r.off.includes(area.id) : money, ids = area ? [area.id] : MONEY;
  const flip = () => (anew && !came) || s.setRights(u.id, { off: on ? [...new Set([...r.off, ...ids])] : r.off.filter((x) => !ids.some((i) => x === i || x.startsWith(`${i}.`))) });
  const jobs = s.opportunities.filter((o) => o.status === 'open' && o.monetaryValue > 0).sort((a, b) => b.monetaryValue - a.monetaryValue).filter((o, i, l) => l.findIndex((x) => x.contactId === o.contactId || x.name.split(',')[0] === o.name.split(',')[0]) === i).slice(0, 3), shown = area ? [...new Set([AREAS.find((a) => a.id === 'calendars')!, AREAS.find((a) => a.id === 'conversations')!, area])] : [];
  return (
    <Sheet high={352}>
      <header key={u.id} style={came ? { animation: 'own-in .6s ease-out both' } : undefined} className={cx('flex h-[76px] items-center gap-3.5 px-5 transition-opacity', anew && !came && 'opacity-40')}><Avatar name={u.name} size="lg" /><span className="min-w-0"><h2 className="truncate text-[22px] font-semibold leading-7 tracking-tight text-ink">{first}</h2>{u.title && <p className="truncate text-[15px] leading-5 text-ink-gray">{u.title}</p>}</span></header>
      <ul className="mx-4 overflow-hidden rounded-xl border border-line">{area
        ? shown.map((a) => <li key={a.id} className="flex h-[54px] items-center border-b border-line px-4 text-[17px] font-medium last:border-0"><span className={cx('min-w-0 flex-1 truncate transition-opacity duration-500', a === area && !on ? 'text-ink-subtle opacity-60' : 'text-ink')}>{a.label}</span>{a === area && !on && <Lock size={18} className="text-ink-subtle" />}</li>)
        : jobs.map((o) => <li key={o.id} data-id={o.id} className="flex h-[54px] items-center gap-3 border-b border-line px-4 last:border-0"><span className="min-w-0 flex-1 truncate text-base font-medium text-ink">{o.name}</span><span aria-label={money ? undefined : 'covered'} className={cx('shrink-0 text-lg font-semibold tabular-nums transition-[filter,color] duration-500', money ? 'text-ink' : 'text-ink-subtle')}>{money ? usd(o.monetaryValue) : <Lock size={18} />}</span></li>)}</ul>
      <button type="button" role="switch" aria-checked={on} aria-label={`${first} sees ${area ? area.label : 'the money'}`} onClick={flip} className={cx('mx-4 mt-4 flex h-[68px] w-[calc(100%-32px)] items-center gap-3 rounded-xl px-4 text-left transition-colors duration-300', on ? 'bg-brand-soft' : 'bg-surface-sunken')}><span className="min-w-0 flex-1 truncate text-lg font-semibold text-ink">{first} sees {area ? area.label : 'the money'}</span><Knob on={on} big /></button>
    </Sheet>
  );
}

// ── his menu ──────────────────────────────────────────────────────────────
const MENU = 5, LINE = 46;
export function OwnMenuCard() {
  const { lines, more, put, take } = useHisMenu(), { name } = useAccount(), [came, setCame] = useState(''), n = Math.max(MENU, Math.min(lines.length, 7)), l = lines.slice(-n), high = Math.floor((MENU * LINE) / n);
  useEffect(() => { if (!came) return; const t = setTimeout(() => setCame(''), 1800); return () => clearTimeout(t); }, [came]);
  const row = (p: { path: string; label: string; icon?: React.ElementType }, its: boolean) => { const I = p.icon ?? icon('list'); return (
    <li key={p.path} data-id={p.path} style={{ height: its ? high : LINE, ...(came === p.path && its ? { animation: 'own-new .55s ease-out both,own-lit 1.8s ease-out both' } : {}) }} className="overflow-hidden rounded-lg"><button type="button" aria-label={its ? `Take ${p.label} out` : `Put ${p.label} in`} onClick={() => { if (its) take(p as never); else { put(p as never); setCame(p.path); } }} className="flex h-full w-full items-center gap-3.5 pl-3 text-left active:bg-surface-sunken"><I size={21} strokeWidth={1.8} className={cx('shrink-0', its ? 'text-ink-strong' : 'text-ink-subtle')} /><span key={p.label} style={its ? { animation: 'own-turn .6s ease-out both', transformOrigin: '50% 60%' } : undefined} className={cx('min-w-0 flex-1 truncate text-lg', its ? 'font-semibold text-ink' : 'font-medium text-ink-gray')}>{p.label}</span><span className={cx('grid h-9 w-9 shrink-0 place-items-center rounded-full', its ? 'text-ink-subtle' : 'bg-brand-soft text-brand')}>{its ? <X size={20} strokeWidth={2.2} /> : <Plus size={20} strokeWidth={2.4} />}</span></button></li>); };
  return (
    <Sheet high={64 + MENU * LINE + 2 * LINE + 26}>
      <header className="flex h-16 items-center px-6"><h2 className="truncate text-[22px] font-semibold leading-9 tracking-tight text-ink">{name}</h2></header>
      <ul className="px-3" style={{ height: MENU * LINE }}>{l.map((p) => row(p, true))}</ul>
      <ul className="mt-1.5 border-t border-line px-3 pt-2">{more.slice(0, 2).map((p) => row(p, false))}</ul>
    </Sheet>
  );
}
