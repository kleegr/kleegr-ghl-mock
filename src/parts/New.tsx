/** Something that wasn't there, made by hand: what it's called, what it is, where it stands and what stands in it. */
import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { cx } from '@/utils';
import { build, Unclear } from './make';

const KINDS: [string, string, string][] = [['list', 'A list', 'Permit; Customer; Runs out: date; Status: Applied, Approved'], ['board', 'A board', 'What; Customer; Status: New, In work, Done'], ['checklist', 'A checklist', 'What; Done: yes/no'], ['days', 'A calendar', 'What; Customer; Day: date'], ['sum', 'A sum', 'What; Amount: money'], ['form', 'A form', 'Name; Phone; What do you need'], ['field', 'A field', ''], ['button', 'A button', ''], ['note', 'A note', '']];

export function New({ onDone }: { onDone: (path?: string) => void }) {
  const lists = useStore((s) => s.lists), { pathname } = useLocation(), [name, setName] = useState(''), [kind, setKind] = useState('list'), [where, setWhere] = useState('menu'), [words, setWords] = useState(''), [bad, setBad] = useState(''), k = KINDS.find((x) => x[0] === kind)!, small = kind === 'field' || kind === 'button' || kind === 'note';
  const places = [...(kind === 'field' ? [] : [...(small ? [] : [['menu', 'In the menu, a page']]), ['dashboard', 'On the dashboard']]), ['on the customer', 'On every customer'], ...lists.map((l) => [`on the ${l.one}`, `On every ${l.one.toLowerCase()}`]), ['on the job', 'On every job'], ...(kind === 'field' || pathname === '/' ? [] : [[`on top of ${pathname}`, 'On top of this page']])];
  const at = places.some((p) => p[0] === where) ? where : places[0][0];
  const make = () => { try { const r = build(useStore.getState, { name, kind, where: at, ...(small ? { does: words, fields: kind === 'field' ? `${name}${words ? `: ${words}` : ''}` : undefined } : { fields: words || k[2].replace(/^[^;]*/, name) }) }); useStore.getState().pushToast({ title: `${name} is there`, variant: 'success' }); onDone(r.path); } catch (e) { setBad(e instanceof Unclear ? e.message : 'That didn\'t work.'); } };
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (name.trim()) make(); }} className="space-y-3 text-sm font-medium text-ink-strong">
      <label className="block">What do you call it?<input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Permits" className="field mt-1 h-9" /></label>
      <div><p className="mb-1.5">What is it?</p><div className="grid grid-cols-3 gap-1.5">{KINDS.map(([id, n]) => <button type="button" key={id} aria-pressed={kind === id} onClick={() => setKind(id)} className={cx('h-9 rounded-md border text-13', kind === id ? 'border-brand bg-brand-soft text-brand-link' : 'border-line-strong hover:bg-surface-sunken')}>{n.replace(/^An? (.)/, (_, x: string) => x.toUpperCase())}</button>)}</div></div>
      <label className="block">Where?<select value={at} onChange={(e) => setWhere(e.target.value)} className="field mt-1 h-9">{places.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></label>
      <label className="block">{kind === 'button' ? 'What does it do?' : kind === 'note' ? 'What does it say?' : kind === 'field' ? 'Kind, or its choices' : 'What stands in it?'}<textarea rows={small ? 2 : 4} value={small ? words : words.replace(/;\s*/g, '\n')} onChange={(e) => setWords(e.target.value)} placeholder={kind === 'button' ? 'Text: Hi {first}, we are on the way' : kind === 'note' ? 'Keys hang in the back office' : kind === 'field' ? 'date' : k[2].replace(/^[^;]*/, name || 'Permit').replace(/; /g, '\n')} className="field mt-1 h-auto py-2" /></label>
      {bad && <p className="text-13 text-bad">{bad}</p>}
      <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={() => onDone()}>Cancel</Button><Button type="submit" disabled={!name.trim()}>Make it</Button></div>
    </form>
  );
}
