/** "Associations" in the settings of an object: what may be tied to what, and the drawer that makes a new tie, as in the real one (FACTS.md 3.7b). */
import { useState } from 'react';
import { ArrowLeftRight, Plus, Trash2, Waypoints } from 'lucide-react';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { dayYear } from '@/components/talk/channels';
import { BOX, Choose, Find, Sign } from '../settings/ui';
import { say } from '../office/kit';
import { cx } from '@/utils';
import { SideWindow } from './Side';
import { allObjects, dropTie, limitOf, makeTie, manyOf, oneOf, tiesOf } from './tie';

export function Associations({ object }: { object: ID }) {
  const s = useStore(), [q, setQ] = useState(''), [make, setMake] = useState(false), all = tiesOf(s, object), l = all.filter((t) => `${t.label} ${t.other ?? ''}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div data-tour="objects.associations" className="mt-6">
      <div className="flex flex-wrap items-start justify-between gap-3"><p className="max-w-[560px] text-sm text-ink-muted">Use associations to identify and track the connections between your objects</p><Button data-tour="objects.addAssociation" onClick={() => setMake(true)}><Plus size={16} />Create association</Button></div>
      <section aria-label="Association details" className="mt-5 overflow-hidden rounded-lg border border-line">
        <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"><h2 className="text-base font-semibold text-ink">Association details ({all.length})</h2><Find value={q} onChange={setQ} placeholder="Search label" /></header>
        <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-sm text-ink-strong"><thead className="bg-surface-sunken text-left text-13 font-semibold text-ink-gray"><tr>{['Label', 'Limit', 'Associated objects', 'Created', 'Action'].map((h) => <th key={h} className="h-10 border-y border-line px-4 font-semibold">{h}</th>)}</tr></thead>
          <tbody>{l.map((t) => { const to = t.a === object ? t.b : t.a; return <tr key={t.id} data-id={t.id} className="[&>td]:border-b [&>td]:border-line [&>td]:px-4 [&>td]:py-3"><td><span className="block font-medium text-ink">{object === t.a ? t.label : t.other ?? t.label}</span>{t.other && <span className="block text-13 text-ink-gray">{object === t.a ? t.other : t.label}</span>}</td><td>{limitOf(t, object)}</td><td>{manyOf(s, object)} <ArrowLeftRight size={13} className="mx-1 inline text-ink-gray" aria-label="and" /> {manyOf(s, to)}</td><td className="text-ink-gray">{t.at ? dayYear(t.at) : t.base ? 'Kleegr' : t.field ? 'With the field' : ''}</td><td><Sign bad disabled={!!t.base} label={t.base ? 'This one belongs to Kleegr and stays' : `Delete the association ${t.label}`} onPress={() => { dropTie(t); say('Association deleted'); }}><Trash2 size={15} /></Sign></td></tr>; })}</tbody></table></div>
        {!l.length && <div className="px-6 py-14 text-center"><span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brand-soft text-brand"><Waypoints size={22} /></span><p className="mt-3 text-base font-semibold text-ink">{q ? 'No label like that' : 'No associations yet'}</p><p className="mt-1 text-sm text-ink-gray">{q ? 'Try another word.' : `What belongs to ${manyOf(s, object)}? Tie it here once, and both sides show it.`}</p></div>}
        <footer className="px-4 py-2.5 text-13 text-ink-gray">Page 1 of 1</footer>
      </section>
      {make && <MakeTie object={object} onClose={() => setMake(false)} />}
    </div>
  );
}

function MakeTie({ object, onClose }: { object: ID; onClose: () => void }) {
  const s = useStore(), others = allObjects(s), [to, setTo] = useState(''), [pair, setPair] = useState(false), [a, setA] = useState(''), [b, setB] = useState(''), [mineMany, setMine] = useState(true), [itsMany, setIts] = useState(true), [wrong, setWrong] = useState('');
  const me = oneOf(s, object), it = to ? oneOf(s, to) : 'record', ready = !!to && !!a.trim() && (!pair || !!b.trim());
  const save = () => { const r = makeTie({ a: object, b: to, label: a.trim(), other: pair ? b.trim() : undefined, manyA: mineMany, manyB: itsMany }); if (!r) { setWrong('These two have an association by that name already.'); return; } say('Association created', `${manyOf(s, object)} and ${manyOf(s, to)}`); onClose(); };
  const kind = (on: boolean, title: string, line: string) => <button key={title} type="button" role="radio" aria-checked={pair === on} onClick={() => setPair(on)} className={cx('flex-1 rounded-lg border p-3 text-left', pair === on ? 'border-brand bg-brand-soft' : 'border-line hover:bg-surface-sunken')}><b className="block text-sm font-semibold text-ink">{title}</b><span className="mt-0.5 block text-13 text-ink-gray">{line}</span></button>;
  const how = (id: ID, v: boolean, set: (x: boolean) => void, label: string) => <Choose label={label} value={v ? 'many' : 'one'} onChange={(x) => set(x === 'many')} options={[['many', `Many ${id ? manyOf(s, id) : 'records'}`], ['one', `One ${id ? oneOf(s, id) : 'record'}`]]} />;
  const can = (x: string, y: ID, many: boolean) => <p className="flex items-start gap-2 text-sm text-ink-strong"><Waypoints size={15} className="mt-0.5 shrink-0 text-brand" /><span>{/^[aeiou]/i.test(x) ? 'An' : 'A'} <b>{x}</b> can be associated to {many ? 'many' : 'one'} <b>{y ? (many ? manyOf(s, y) : oneOf(s, y)) : 'records'}</b>.</span></p>;
  return (
    <SideWindow tour="objects.newAssociation" title="Create association" onClose={onClose} foot={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!ready} onClick={save}>Save</Button></>}>
      <div className="space-y-6 px-5 py-5">
        <div><p className="mb-1.5 text-sm font-medium text-ink-strong">Select an object to associate with <span className="text-bad">*</span></p><Choose label="Select an object to associate with" value={to} onChange={(v) => { setTo(v); setWrong(''); }} options={[['', 'Select an object'], ...others.map((x): [string, string] => [x, manyOf(s, x)])]} /></div>
        <div><p className="mb-1.5 text-sm font-medium text-ink-strong">Name the association</p><div role="radiogroup" aria-label="Name the association" className="flex gap-3">{kind(false, 'A single label', 'Relate objects with same label')}{kind(true, 'A pair of labels', 'Each side has its own word')}</div>
          <div className="mt-3 flex gap-3"><input aria-label={pair ? 'First label' : 'Label'} className={BOX} value={a} placeholder={pair ? 'Eg: Buyer' : 'Eg: Owner'} onChange={(e) => { setA(e.target.value); setWrong(''); }} />{pair && <input aria-label="Second label" className={BOX} value={b} placeholder="Eg: Seller" onChange={(e) => setB(e.target.value)} />}</div></div>
        <div><p className="mb-1.5 text-sm font-medium text-ink-strong">Set the limit</p><div className="flex items-center gap-3"><span className="flex-1">{how(object, mineMany, setMine, 'How many of this one')}</span><span className="text-sm text-ink-gray">to</span><span className="flex-1">{how(to, itsMany, setIts, 'How many of the other one')}</span></div></div>
        <div className="space-y-2 rounded-lg bg-surface-sunken p-4"><p className="text-13 font-semibold text-ink-gray">Preview</p>{can(me, to, itsMany)}{can(it, object, mineMany)}</div>
        {wrong && <p role="alert" className="text-sm text-bad">{wrong}</p>}
      </div>
    </SideWindow>
  );
}
