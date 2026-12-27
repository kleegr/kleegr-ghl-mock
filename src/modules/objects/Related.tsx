/** "Related objects": what belongs to this one, a part for every association, with + Add, the way the real one shows it at the side of a record. */
import { useState } from 'react';
import { ChevronDown, Copy, MoreVertical, Phone, Plus, Search, X } from 'lucide-react';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { useGo } from '@/components/shell/useGo';
import { Popover } from '@/modules/dashboard/Popover';
import { cx } from '@/utils';
import { say } from '../office/kit';
import { join, manyOf, oneOf, part, placeOf, records, related, stays, type Side } from './tie';

export function Related({ object, id, title = 'Related objects', skip }: { object: ID; id: ID; title?: string; /** Objects that stand somewhere else on this page already. */ skip?: ID[] }) {
  const s = useStore(), sides = related(s, object, id).filter((x) => !skip?.includes(x.to));
  return (
    <div data-tour="objects.related">
      {title && <p className="px-4 pb-3 pt-4 text-base font-semibold text-ink">{title}</p>}
      {sides.map((x) => <One key={x.tie.id} side={x} object={object} id={id} />)}
      {!sides.length && <p className="px-6 py-10 text-center text-sm text-ink-gray">Nothing is tied to {manyOf(s, object)} yet. Object Settings, Associations, is where it starts.</p>}
    </div>
  );
}

function One({ side, object, id }: { side: Side; object: ID; id: ID }) {
  const s = useStore(), go = useGo(), [shut, setShut] = useState(false), [add, setAdd] = useState(false), [q, setQ] = useState(''), [menu, setMenu] = useState(''), [all, setAll] = useState(false);
  const name = manyOf(s, side.to), pick = add ? records(s, side.to).filter((r) => !side.rows.some((x) => x.id === r.id) && (!q.trim() || `${r.name} ${r.line}`.toLowerCase().includes(q.trim().toLowerCase()))).slice(0, 8) : [], rows = all ? side.rows : side.rows.slice(0, 5);
  const open = (x: ID) => { const [p, f] = placeOf(side.to, x); go(p, f as Parameters<typeof go>[1]); };
  return (
    <section aria-label={name} data-id={side.tie.id} className="mb-1">
      <header className="flex h-11 items-center gap-2 bg-surface-sunken px-4 text-sm font-semibold text-ink"><button type="button" aria-expanded={!shut} onClick={() => setShut(!shut)} className="flex min-w-0 flex-1 items-center gap-2 text-left"><ChevronDown size={16} className={cx('shrink-0 text-ink-strong transition-transform', shut && '-rotate-90')} /><span className="truncate">{name} ({side.rows.length})</span></button><button type="button" aria-label={`Add to ${name}`} onClick={() => { setShut(false); setAdd(!add); setQ(''); }} className="flex h-8 items-center gap-1.5 rounded px-1.5 font-medium text-ink-strong hover:bg-line"><Plus size={16} />Add</button></header>
      {!shut && <div className="space-y-2.5 px-4 py-3">
        {add && <div className="rounded-lg border border-line p-2"><label className="flex h-9 items-center gap-2 rounded border border-line-strong px-2.5 text-ink-gray focus-within:border-brand"><Search size={15} /><input autoFocus aria-label={`Find in ${name}`} value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${name}`} className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-gray" /><button type="button" aria-label="Close the search" onClick={() => setAdd(false)}><X size={15} /></button></label>
          <div className="mt-1 max-h-56 overflow-y-auto">{pick.map((r) => <button key={r.id} type="button" data-id={r.id} onClick={() => { join(side.tie, object, id, r.id); if (!side.many) setAdd(false); setQ(''); say('Associated', `${r.name}, ${side.label}`); }} className="flex min-h-[40px] w-full flex-col justify-center rounded px-2.5 text-left hover:bg-surface-sunken"><span className="text-sm text-ink">{r.name}</span>{r.line && <span className="truncate text-xs text-ink-gray">{r.line}</span>}</button>)}{!pick.length && <p className="px-2.5 py-3 text-13 text-ink-gray">Nobody by that name here.</p>}</div></div>}
        {rows.map((r) => { const c = side.to === 'contacts' ? s.contacts.find((x) => x.id === r.id) : undefined, line = 'flex items-center gap-2 text-sm text-ink-muted'; return (
          <article key={r.id} data-id={r.id} className="rounded-lg border border-line px-3.5 py-3"><div className="flex items-start gap-2"><button type="button" onClick={() => open(r.id)} className="min-w-0 flex-1 truncate text-left text-sm font-semibold text-ink hover:text-brand">{r.name}</button><Popover open={menu === r.id} setOpen={(v) => setMenu(v ? r.id : '')} width="w-44" trigger={<button type="button" aria-label={`More about ${r.name}`} onClick={() => setMenu(menu === r.id ? '' : r.id)} className="grid h-6 w-6 place-items-center rounded text-ink-strong hover:bg-surface-sunken"><MoreVertical size={15} /></button>}><div className="py-1 text-sm"><button type="button" onClick={() => open(r.id)} className="block w-full px-3 py-2 text-left text-ink-strong hover:bg-surface-sunken">Open {oneOf(s, side.to).toLowerCase()}</button>{!stays(side.tie) && <button type="button" onClick={() => { setMenu(''); part(side.tie, object, id, r.id); say('Not associated any more'); }} className="block w-full px-3 py-2 text-left text-bad hover:bg-surface-sunken">Remove association</button>}</div></Popover></div>
            {c ? <>{c.email && <p className={cx(line, 'mt-1.5')}><span className="truncate">{c.email}</span><button type="button" aria-label="Copy the email" onClick={() => { void navigator.clipboard?.writeText(c.email).catch(() => undefined); say('Copied'); }} className="text-ink-gray hover:text-ink"><Copy size={14} /></button></p>}{c.phone && <p className={cx(line, 'mt-1')}>{c.phone}<button type="button" aria-label={`Call ${r.name}`} onClick={() => s.openDialer(c.phone)} className="text-ink-gray hover:text-ink"><Phone size={14} /></button></p>}</> : r.line && <p className="mt-1 truncate text-sm text-ink-muted">{r.line}</p>}
            <span className="mt-2 inline-block rounded-full bg-[#eff8ff] px-2.5 py-0.5 text-xs font-medium text-[#175cd3]">{side.label}</span></article>); })}
        {side.rows.length > 5 && <button type="button" onClick={() => setAll(!all)} className="text-13 font-medium text-brand-link hover:underline">{all ? 'Show fewer' : `Show all ${side.rows.length}`}</button>}
        {!side.rows.length && !add && <div className="py-5 text-center"><svg width="86" height="62" viewBox="0 0 86 62" aria-hidden className="mx-auto"><circle cx="43" cy="31" r="30" fill="#f2f4f7" /><rect x="20" y="18" width="22" height="28" rx="3" fill="#fff" stroke="#d0d5dd" transform="rotate(-10 31 32)" /><rect x="44" y="18" width="22" height="28" rx="3" fill="#fff" stroke="#d0d5dd" transform="rotate(10 55 32)" /><rect x="32" y="15" width="22" height="30" rx="3" fill="#fff" stroke="#d0d5dd" /></svg><p className="mt-1.5 text-sm text-ink-muted">No {name} associated</p></div>}
      </div>}
    </section>
  );
}
