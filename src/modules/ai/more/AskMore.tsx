/** Ask AI, deeper down: skills it was taught once, connectors it may look into, both behind the + of the box, and a thumb under every answer. */
import { useState } from 'react';
import { BookMarked, Check, ChevronDown, Pencil, Play, Plug, Sparkles, ThumbsDown, ThumbsUp, Trash2, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Skill, Thumb } from '@/data/more/ai';
import { Button } from '@/components/ui/primitives';
import { nowIso } from '@/store/base';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { cx, fullName } from '@/utils';
import { APPS } from '@/modules/settings/Apps';
import { Drawer, Field, INPUT } from '../../office/kit';
import { atHour, Menu, onDate, OnOff } from '../parts';
import { needsWho, readSkill, stepKind, stepsOf, teach, useSkill as run } from './skills';
import { keyOf, OUTSIDE, sees, SOURCES } from './sources';

const S = () => useStore.getState(), KIND = { asks: 'Looks it up', does: 'Does it, after your yes', free: 'Looks it up' } as const;
/** Which customer it's about, before it starts. */
export function WhoFor({ skill, onWho, onNo }: { skill: Skill; onWho: (id: ID) => void; onNo: () => void }) {
  const contacts = useStore((s) => s.contacts), [q, setQ] = useState(''), l = contacts.filter((c) => fullName(c).toLowerCase().includes(q.trim().toLowerCase())).slice(0, 6);
  return <div data-tour="skill.who" className="rounded-lg border border-line bg-surface p-2"><p className="px-1 pb-1.5 text-13 font-medium text-ink">{skill.name}, for whom?</p><input autoFocus aria-label="Search customers" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search customers" className="field h-8" /><div className="mt-1">{l.map((c) => <button key={c.id} type="button" data-id={c.id} onClick={() => onWho(c.id)} className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm text-ink hover:bg-surface-sunken"><UserRound size={14} className="text-ink-gray" />{fullName(c)}</button>)}{!l.length && <p className="px-2 py-2 text-13 text-ink-gray">Nobody with these letters</p>}</div><button type="button" onClick={onNo} className="px-2 pt-1 text-13 font-medium text-ink-gray hover:text-ink">Not now</button></div>;
}
const stepsLine = (x: Pick<Skill, 'words'>) => stepsOf(x.words).map((w) => w.replace(/\{who\}/g, 'the customer'));

/** The page: teach it once, and every one it knows with its steps. */
export function Skills({ onUsed }: { onUsed: () => void }) {
  const s = useStore(), l = s.skills, [words, setWords] = useState(''), [who, setWho] = useState(''), [edit, setEdit] = useState<ID | null>(null), [fresh, setFresh] = useState(''), x = l.find((y) => y.id === edit), put = (p: Partial<Skill>) => x && s.changeIn('skills', x.id, p), now = words.trim().length > 12 ? readSkill(words) : undefined;
  const use = (y: Skill, c?: ID) => { const r = run(y.id, c); if (r.need) setWho(y.id); else { setWho(''); if (r.talkId) onUsed(); } }, learn = () => { if (!words.trim()) return; const y = teach(words); setFresh(y.id); setWords(''); };
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-7 py-6" data-tour="skills.page">
      <h2 className="text-lg font-semibold text-ink">Skills</h2><p className="mt-0.5 text-13 text-ink-gray">Teach Ask AI how you work, once, and it follows the same steps every time.</p>
      <div className="mt-5 max-w-[680px] rounded-xl border border-line-strong p-3 focus-within:border-brand">
        <textarea rows={2} value={words} onChange={(e) => setWords(e.target.value)} aria-label="Teach it once" data-tour="skill.teach" placeholder="When I say Friday round: who owes me money, what's on for Sunday, and who's waiting for an answer" className="w-full resize-none bg-transparent px-1 text-[15px] leading-6 text-ink outline-none placeholder:text-ink-subtle" />
        {now && <div className="mt-1 rounded-lg bg-surface-sunken px-3 py-2 text-13 text-ink-muted" data-tour="skill.heard"><b className="font-semibold text-ink">{now.name}</b>{now.kind === 'way' ? '. Every text and email it writes for you keeps to it.' : <ol className="mt-1 list-decimal space-y-0.5 pl-5">{stepsLine(now).map((w) => <li key={w}>{w}</li>)}</ol>}</div>}
        <div className="mt-2 flex justify-end"><Button size="sm" disabled={!words.trim()} onClick={learn} data-tour="skill.save"><Sparkles size={14} />Teach it</Button></div>
      </div>
      <ul className="mt-5 max-w-[680px] space-y-3" data-tour="skills.list">{l.map((y) => <li key={y.id} data-id={y.id} className={cx('rounded-xl border p-4', fresh === y.id ? 'border-brand' : 'border-line', !y.on && 'opacity-60')}>
        <div className="flex items-start gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-ai-soft text-[#6938ef]"><BookMarked size={17} /></span><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-ink">{y.name}</p>{y.kind === 'way' ? <p className="mt-0.5 text-13 leading-5 text-ink-muted">{y.words}</p> : <ol className="mt-1 list-decimal space-y-0.5 pl-4 text-13 text-ink-muted">{stepsLine(y).map((w, i) => <li key={i}>{w}</li>)}</ol>}<p className="mt-1.5 text-xs text-ink-gray">{y.kind === 'way' ? (y.on ? 'In every text and email it writes for you.' : 'Off. It writes the usual way.') : y.used ? `Used ${y.used} ${y.used === 1 ? 'time' : 'times'}${y.lastAt ? `, last on ${onDate(y.lastAt)}` : ''}` : 'Not used yet'}</p></div><OnOff label={`Skill: ${y.name}`} on={y.on} onChange={(on) => s.changeIn('skills', y.id, { on })} /></div>
        <div className="mt-3 flex flex-wrap items-center gap-2 pl-12">{y.kind === 'round' && <Button size="sm" disabled={!y.on} onClick={() => use(y)} data-tour="skill.use"><Play size={13} />Use it</Button>}<button type="button" onClick={() => setEdit(y.id)} className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-13 font-semibold text-ink-muted hover:bg-surface-sunken"><Pencil size={13} />Change</button><button type="button" aria-label={`Delete: ${y.name}`} onClick={() => s.dropFrom('skills', y.id)} className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-13 font-semibold text-ink-gray hover:bg-surface-sunken hover:text-bad"><Trash2 size={13} />Delete</button></div>
        {who === y.id && <div className="mt-2 pl-12"><WhoFor skill={y} onWho={(c) => use(y, c)} onNo={() => setWho('')} /></div>}
      </li>)}{!l.length && <li className="py-8 text-center text-sm text-ink-gray">Nothing taught yet. One sentence is enough.</li>}</ul>
      {x && <Drawer open width={460} tour="skill.edit" onClose={() => setEdit(null)} title="Skill" foot={<Button onClick={() => setEdit(null)}>Done</Button>}><div className="space-y-5"><Field label="Name"><input value={x.name} onChange={(e) => put({ name: e.target.value })} data-tour="skill.name" className={INPUT} /></Field><Field label={x.kind === 'way' ? 'How you write' : 'What it does, step by step'} hint={x.kind === 'round' ? '{who} is the customer you pick when you use it.' : 'Like: two sentences at most, no exclamation marks, sign with my name.'}><textarea rows={6} value={x.words} onChange={(e) => put({ words: e.target.value })} data-tour="skill.words" className="field h-auto py-2 leading-5" /></Field>
        {x.kind === 'round' && <ol className="space-y-1.5">{stepsOf(x.words).map((w, i) => <li key={i} className="flex items-center gap-2.5 rounded-lg border border-line px-3 py-2 text-sm text-ink"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-soft text-xs font-semibold text-brand-link">{i + 1}</span><span className="min-w-0 flex-1">{w.replace(/\{who\}/g, 'the customer')}</span><span className="shrink-0 text-xs text-ink-gray">{KIND[stepKind(w, s)]}</span></li>)}</ol>}</div></Drawer>}
    </div>
  );
}

/** The page: what it may look into. Off means off: it says so instead of answering. */
export function Connectors() {
  const s = useStore(), out = APPS.filter((a) => OUTSIDE.includes(a.id)), linked = (id: string) => s.connections.find((c) => c.id === id)?.on ?? false;
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-7 py-6" data-tour="connectors.page"><h2 className="text-lg font-semibold text-ink">Connectors</h2><p className="mt-0.5 text-13 text-ink-gray">What Ask AI may look into. What's off, it leaves alone, and says so.</p>
      <h3 className="mt-5 text-sm font-semibold text-ink">In your Kleegr</h3>
      <ul className="mt-2 max-w-[680px] divide-y divide-line rounded-xl border border-line" data-tour="connectors.inside">{SOURCES.map((x) => <li key={x.id} data-id={x.id} className="flex items-center gap-3 px-4 py-3"><span className="min-w-0 flex-1"><span className="block text-sm font-medium text-ink">{x.name}</span><span className="block text-13 text-ink-gray">{x.what}</span></span><OnOff label={`Ask AI sees: ${x.name}`} on={sees(s, x.id)} onChange={(on) => s.setPref(keyOf(x.id), on)} /></li>)}</ul>
      <h3 className="mt-6 text-sm font-semibold text-ink">Your other apps</h3>
      <ul className="mt-2 max-w-[680px] divide-y divide-line rounded-xl border border-line" data-tour="connectors.outside">{out.map((a) => { const I = a.sign, on = linked(a.id); return <li key={a.id} data-id={a.id} className="flex items-center gap-3 px-4 py-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-white" style={{ background: a.color }}><I size={17} /></span><span className="min-w-0 flex-1"><span className="block text-sm font-medium text-ink">{a.name}</span><span className="block text-13 leading-[18px] text-ink-gray">{a.line}</span></span>{on ? <Menu label={`${a.name} is connected`} right face={<span className="inline-flex items-center gap-1 whitespace-nowrap text-13 font-medium text-good"><Check size={14} />Connected<ChevronDown size={13} /></span>}>{(close) => <button type="button" onClick={() => { s.setConnection(a.id, false); close(); }} className="block w-full px-3.5 py-2 text-left text-sm text-bad hover:bg-surface-sunken">Disconnect</button>}</Menu> : <Button size="sm" variant="secondary" onClick={() => s.setConnection(a.id, true)}>Connect</Button>}</li>; })}</ul>
      <Link to="/settings/integrations" className="mt-3 inline-block text-13 font-medium text-brand-link hover:underline">All integrations</Link>
    </div>
  );
}

const ROW = 'flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm text-ink hover:bg-surface-sunken';
/** Two more lines behind the +: a skill, used right there, and the connectors with their switches. */
export function MoreAdds({ onDone }: { onDone: () => void }) {
  const s = useStore(), [side, setSide] = useState<'skill' | 'see' | null>(null), [who, setWho] = useState(''), l = s.skills.filter((x) => x.on && x.kind === 'round'), use = (x: Skill, c?: ID) => { if (run(x.id, c).need) setWho(x.id); else onDone(); }, asked = l.find((x) => x.id === who);
  return <>
    <button type="button" role="menuitem" aria-expanded={side === 'skill'} data-tour="ask.add.skill" onClick={() => setSide(side === 'skill' ? null : 'skill')} className={ROW}><BookMarked size={16} className="text-ink-gray" /><span className="flex-1">Use a skill</span><ChevronDown size={15} className={cx('text-ink-gray transition-transform', side === 'skill' && 'rotate-180')} /></button>
    {side === 'skill' && (asked ? <WhoFor skill={asked} onWho={(c) => use(asked, c)} onNo={() => setWho('')} /> : <div className="pb-1 pl-7">{l.map((x) => <button key={x.id} type="button" role="menuitem" data-id={x.id} onClick={() => use(x)} className={ROW}><span className="min-w-0 flex-1 truncate">{x.name}</span>{needsWho(x) && <span className="text-xs text-ink-gray">for a customer</span>}</button>)}{!l.length && <p className="px-2.5 py-2 text-13 text-ink-gray">Nothing taught yet</p>}</div>)}
    <button type="button" role="menuitem" aria-expanded={side === 'see'} data-tour="ask.add.connectors" onClick={() => setSide(side === 'see' ? null : 'see')} className={ROW}><Plug size={16} className="text-ink-gray" /><span className="flex-1">Connectors</span><ChevronDown size={15} className={cx('text-ink-gray transition-transform', side === 'see' && 'rotate-180')} /></button>
    {side === 'see' && <ul className="pb-1 pl-7">{SOURCES.map((x) => <li key={x.id} className="flex items-center justify-between gap-2 px-2.5 py-1.5 text-sm text-ink">{x.name}<OnOff label={`Ask AI sees: ${x.name}`} on={sees(s, x.id)} onChange={(on) => s.setPref(keyOf(x.id), on)} /></li>)}</ul>}
  </>;
}

/* ── the thumb ── */
export function rate(up: boolean, q: string, a: string, talkId?: ID, turnId?: ID, why?: string): Thumb { const s = S(), old = turnId ? s.thumbs.find((x) => x.turnId === turnId) : undefined, p = { up, ...(why !== undefined ? { why } : {}) }; if (old) { s.changeIn('thumbs', old.id, up ? { ...p, why: undefined } : p); return S().thumbs.find((x) => x.id === old.id)!; } return s.addTo('thumbs', { q, a, talkId, turnId, at: nowIso(), ...p }); }
/** Under an answer. The same thumb once more takes it back. */
export function Thumbs({ q, a, talkId, turnId }: { q: string; a: string; talkId: ID; turnId: ID }) {
  const mine = useStore((s) => s.thumbs.find((x) => x.turnId === turnId)), [why, setWhy] = useState<string | null>(null), press = (up: boolean) => { if (mine?.up === up) { S().dropFrom('thumbs', mine.id); setWhy(null); return; } rate(up, q, a, talkId, turnId); setWhy(up ? null : ''); }, B = 'grid h-8 w-8 place-items-center rounded-md hover:bg-surface-sunken', send = () => { rate(false, q, a, talkId, turnId, why?.trim() || undefined); setWhy(null); };
  return <><button type="button" aria-label="Good answer" title="Good answer" aria-pressed={mine?.up === true} data-tour="ask.up" onClick={() => press(true)} className={cx(B, mine?.up ? 'text-good' : 'text-ink-gray hover:text-ink')}><ThumbsUp size={15} fill={mine?.up ? 'currentColor' : 'none'} /></button><button type="button" aria-label="Not what I wanted" title="Not what I wanted" aria-pressed={mine?.up === false} data-tour="ask.down" onClick={() => press(false)} className={cx(B, mine && !mine.up ? 'text-bad' : 'text-ink-gray hover:text-ink')}><ThumbsDown size={15} fill={mine && !mine.up ? 'currentColor' : 'none'} /></button>
    {why !== null && <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex w-full max-w-[420px] gap-2 pt-1"><input autoFocus aria-label="What was missing" data-tour="ask.why" value={why} onChange={(e) => setWhy(e.target.value)} placeholder="What did you want instead?" className="field h-9 flex-1" /><Button size="sm" type="submit">Send</Button></form>}</>;
}
/** All of them in one place, under Agent Logs. */
export function ThumbList() {
  const s = useStore(), [only, setOnly] = useState<'all' | 'up' | 'down'>('all'), up = s.thumbs.filter((x) => x.up).length, l = s.thumbs.filter((x) => only === 'all' || x.up === (only === 'up')).sort((a, b) => +new Date(b.at) - +new Date(a.at));
  return <section data-tour="thumbs.list" className="mt-4 rounded-lg border border-line bg-surface p-4"><div className="flex flex-wrap items-center gap-2"><h3 className="mr-auto text-sm font-semibold text-ink">What people thought of the answers</h3>{([['all', `All ${s.thumbs.length}`], ['up', `Good ${up}`], ['down', `Not good ${s.thumbs.length - up}`]] as const).map(([k, w]) => <button key={k} type="button" aria-pressed={only === k} onClick={() => setOnly(k)} className={cx('h-7 rounded-md px-2.5 text-13 font-medium', only === k ? 'bg-brand-soft text-brand-link' : 'text-ink-muted hover:bg-surface-sunken')}>{w}</button>)}</div>
    <ul className="mt-3 divide-y divide-line">{l.slice(0, 40).map((x) => <li key={x.id} data-id={x.id} className="flex items-start gap-3 py-2.5"><span className={cx('mt-0.5 shrink-0', x.up ? 'text-good' : 'text-bad')}>{x.up ? <ThumbsUp size={15} /> : <ThumbsDown size={15} />}</span><span className="min-w-0 flex-1"><span className="block text-sm font-medium text-ink">{x.q}</span><span className="line-clamp-2 block text-13 text-ink-gray">{x.a}</span>{x.why && <span className="mt-0.5 block text-13 text-ink-muted">Wanted: {x.why}</span>}</span><span className="shrink-0 text-13 text-ink-gray">{onDate(x.at)}, {atHour(x.at)}</span><button type="button" aria-label={`Delete: ${x.q}`} onClick={() => s.dropFrom('thumbs', x.id)} className="grid h-7 w-7 shrink-0 place-items-center rounded text-ink-gray hover:bg-surface-sunken"><Trash2 size={14} /></button></li>)}{!l.length && <li className="py-6 text-center text-13 text-ink-gray">No thumb yet</li>}</ul></section>;
}
/** The two pages of the strip at the left. */
export const MORE: ['skills' | 'connectors', string, typeof Plug][] = [['skills', 'Skills', BookMarked], ['connectors', 'Connectors', Plug]];
