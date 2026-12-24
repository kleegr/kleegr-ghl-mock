/** Opportunity settings: the smart tags (which there are, in which order, on or off, and making one), and the way to the fields of a card. */
import { useState } from 'react';
import { ChevronLeft, ChevronRight, Check, Pencil, Plus } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { howMany } from '@/store/cards';
import { COLORS, factsOf, labelTitle, nameFor, ready, rulesWords, say, type Color, type Cond, type Facts, type SmartTag } from '@/store/cardRules';
import type { Opportunity } from '@/types';
import { Button } from '@/components/ui/primitives';
import { Drawer, Field } from '@/components/ui/Drawer';
import { cx } from '@/utils';
import { CondRow, startOf } from './CondRow';
import { Label, Switch } from './Label';
import { Sorted } from './Sorted';

type Draft = Omit<SmartTag, 'id' | 'on'> & { id?: string };
/** `start`: a new one right away. */
export function DealSettings({ deals, start, onFields, onClose }: { /** The cards of this pipeline. */ deals: Opportunity[]; start?: 'new'; onFields: () => void; onClose: () => void }) {
  const s = useStore(), facts = factsOf(s), fresh = (): Draft => ({ name: '', color: (Object.keys(COLORS) as Color[]).find((c) => !s.smartTags.some((t) => t.color === c)) ?? 'blue', rules: [startOf(facts.field('value')!)] });
  const [draft, setDraft] = useState<Draft | null>(start ? fresh : null);
  const back = () => (start ? onClose() : setDraft(null)), names = s.cardLook[0].fields.map((id) => facts.field(id)?.name).filter(Boolean).join(', ');
  const save = () => {
    if (!draft) return; const name = draft.name.trim() || nameFor(draft.rules, facts), one = { name, color: draft.color, rules: draft.rules, any: draft.any };
    if (draft.id) s.updateSmartTag(draft.id, one); else s.addSmartTag(one);
    s.pushToast({ title: draft.id ? 'Smart tag saved' : 'Smart tag added', variant: 'success' }); setDraft(null);
  };
  const good = !!draft && draft.rules.length > 0 && draft.rules.every((c) => ready(c, facts));
  if (draft) return (
    <Drawer open width="lg" onClose={onClose} title={draft.id ? 'Edit smart tag' : 'New smart tag'} footer={<>
      {draft.id && <button onClick={() => { s.removeSmartTag(draft.id!); s.pushToast({ title: 'Smart tag deleted', variant: 'success' }); setDraft(null); }} className="mr-auto h-10 px-1 text-sm font-medium text-bad">Delete</button>}
      <Button variant="secondary" onClick={back}>Cancel</Button><Button data-tour="opportunities.saveTag" disabled={!good} onClick={save}>Save</Button></>}>
      <Editor draft={draft} set={setDraft} facts={facts} deals={deals} onBack={back} />
    </Drawer>
  );
  return (
    <Drawer open width="lg" onClose={onClose} title="Opportunity settings" footer={<Button onClick={onClose}>Done</Button>}>
      <div data-tour="opportunities.settings">
        <div className="flex items-start justify-between gap-3"><div><h3 className="text-base font-semibold text-ink">Smart tags</h3><p className="mt-0.5 text-13 text-ink-gray">Colored labels that come and go by themselves.</p></div><Button size="sm" className="!h-9" data-tour="opportunities.newTag" onClick={() => setDraft(fresh())}><Plus size={15} />New smart tag</Button></div>
        <div className="mt-3">{s.smartTags.length > 0 && <Sorted items={s.smartTags} name={(t) => labelTitle(t.name)} onMove={s.moveSmartTag} tour="opportunities.smartTags">{(t) => <>
          <button onClick={() => setDraft({ ...t })} className="flex h-full min-w-0 flex-1 items-center gap-2.5 text-left"><Label tag={t} className={cx('!shrink-0', !t.on && 'opacity-50')} /><span className="min-w-0 flex-1 truncate text-13 text-ink-gray">{rulesWords(t, facts)}</span></button>
          <span className="hidden w-14 shrink-0 text-right text-13 text-ink-muted sm:block">{t.on ? `${howMany(t, deals, facts).length} now` : 'Off'}</span>
          <Switch on={t.on} label={`${labelTitle(t.name)} on or off`} onChange={(on) => s.updateSmartTag(t.id, { on })} />
          <button aria-label={`Edit ${labelTitle(t.name)}`} onClick={() => setDraft({ ...t })} className="grid h-11 w-9 place-items-center rounded text-ink-gray hover:bg-surface-sunken hover:text-ink"><Pencil size={15} /></button>
        </>}</Sorted>}
          {s.smartTags.length === 0 && <p className="rounded-lg border border-line px-4 py-8 text-center text-sm text-ink-gray">No smart tag yet.</p>}</div>
        <h3 className="mt-7 text-base font-semibold text-ink">Cards</h3>
        <button data-tour="opportunities.settingsFields" onClick={onFields} className="mt-3 flex h-14 w-full items-center gap-3 rounded-lg border border-line px-3.5 text-left hover:bg-surface-sunken"><span className="min-w-0 flex-1"><span className="block text-sm font-medium text-ink">Manage fields</span><span className="block truncate text-13 text-ink-gray">{names || 'None'}</span></span><ChevronRight size={17} className="text-ink-gray" /></button>
      </div>
    </Drawer>
  );
}

function Editor({ draft, set, facts, deals, onBack }: { draft: Draft; set: (d: Draft) => void; facts: Facts; deals: Opportunity[]; onBack: () => void }) {
  const auto = nameFor(draft.rules, facts), typed = !!draft.name && draft.name !== auto;
  // as long as he gave it no name of his own, the name goes along with the rule
  const rules = (l: Cond[], more: Partial<Draft> = {}) => set({ ...draft, ...more, rules: l, name: typed ? draft.name : nameFor(l, facts) });
  const good = draft.rules.length > 0 && draft.rules.every((c) => ready(c, facts)), mine = good ? howMany(draft, deals, facts) : [], name = draft.name || auto;
  return (
    <div className="space-y-5" data-tour="opportunities.tagEditor">
      <button onClick={onBack} className="-ml-1 flex h-8 items-center gap-1 text-sm font-medium text-brand-link"><ChevronLeft size={16} />Smart tags</button>
      <div className="rounded-lg border border-line bg-surface-sunken p-3.5" data-tour="opportunities.tagPreview"><Label tag={{ id: draft.id ?? 'new', name, color: draft.color }} deal={mine[0]} className="!h-6 !text-13" /><p className="mt-2 text-13 text-ink-gray">{!good ? 'Fill in the rule below.' : mine.length ? `On ${mine.length} ${mine.length === 1 ? 'card' : 'cards'} now: ${mine.slice(0, 3).map((o) => o.name).join('; ')}${mine.length > 3 ? ' and more' : ''}` : 'On no card right now.'}</p></div>
      <div>
        <Field label="Name"><input value={draft.name} onChange={(e) => set({ ...draft, name: e.target.value })} placeholder={auto || 'Name on the label'} aria-label="Name" className="field !h-10" /></Field>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-13 text-ink-gray">Put in{[['{days} days', 'The days'], ['{value}', 'The value']].map(([w, l]) => <button key={w} type="button" onClick={() => set({ ...draft, name: `${draft.name}${draft.name && !draft.name.endsWith(' ') ? ' ' : ''}${w}` })} className="flex h-8 items-center gap-1 rounded-full border border-line-strong bg-surface px-2.5 font-medium text-ink-strong hover:bg-surface-sunken"><Plus size={13} />{l}</button>)}</div>
      </div>
      <div><p className="text-sm font-semibold text-ink-strong">Color</p><div role="radiogroup" aria-label="Color" className="mt-1.5 flex flex-wrap gap-2">{(Object.keys(COLORS) as Color[]).map((c) => <button key={c} type="button" role="radio" aria-checked={draft.color === c} aria-label={COLORS[c][2]} title={COLORS[c][2]} onClick={() => set({ ...draft, color: c })} style={{ backgroundColor: COLORS[c][0], color: COLORS[c][1] }} className={cx('grid h-10 w-10 place-items-center rounded-full', draft.color === c && 'ring-2 ring-ink ring-offset-2')}>{draft.color === c && <Check size={18} strokeWidth={2.6} />}</button>)}</div></div>
      <div>
        <div className="mb-1.5 flex min-h-[36px] items-center justify-between gap-3"><p className="text-sm font-semibold text-ink-strong">It stands on a card when</p>{draft.rules.length > 1 && <AndOr any={!!draft.any} onChange={(any) => set({ ...draft, any })} />}</div>
        <div className="space-y-2">{draft.rules.map((c, i) => <CondRow key={i} cond={c} facts={facts} onChange={(n) => rules(draft.rules.map((y, j) => (j === i ? n : y)))} onGone={draft.rules.length > 1 ? () => rules(draft.rules.filter((_, j) => j !== i)) : undefined} />)}</div>
        {draft.rules.length < 3 && <button type="button" onClick={() => rules([...draft.rules, startOf(facts.field(draft.rules.some((c) => c.field === 'days') ? 'owner' : 'days')!)])} className="mt-2 flex h-10 items-center gap-1.5 text-sm font-medium text-brand-link"><Plus size={15} />Add a rule</button>}
      </div>
      {mine[0] && draft.rules.length === 1 && draft.rules[0].field !== 'value' && <p className="text-13 text-ink-gray">{mine[0].name}: {facts.field(draft.rules[0].field)?.name.toLowerCase()} {say(facts.field(draft.rules[0].field)!, mine[0]) || 'empty'}</p>}
    </div>
  );
}
/** All of them have to fit, or one is enough. */
export function AndOr({ any, onChange }: { any: boolean; onChange: (any: boolean) => void }) {
  return <span role="radiogroup" aria-label="How they go together" className="flex h-9 overflow-hidden rounded border border-line-strong">{([[false, 'And'], [true, 'Or']] as const).map(([v, l]) => <button key={l} type="button" role="radio" aria-checked={any === v} title={v ? 'One of them is enough' : 'All of them have to fit'} onClick={() => onChange(v)} className={cx('min-w-12 px-3 text-13 font-semibold first:border-r first:border-line-strong', any === v ? 'bg-[#eff4ff] text-brand-link' : 'text-ink-strong hover:bg-surface-sunken')}>{l}</button>)}</span>;
}
