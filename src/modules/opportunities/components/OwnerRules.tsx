/** CRM > Opportunities > Opportunity Settings, like the real page. Below it the smart tags and the fields of a card. */
import { useState, type ReactNode } from 'react';
import { ChevronRight, Info } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { usePref } from '@/modules/settings/usePref';
import { OWNERS } from '@/store/owners';
import { useStore } from '@/store/useStore';
import { Label, Switch } from './Label';

const Tick = ({ on, set, title, line, hint }: { on: boolean; set: (v: boolean) => void; title: string; line: string; hint: string }) => (
  <label className="flex cursor-pointer items-start gap-2 text-sm"><input type="checkbox" className="tick mt-0.5" checked={on} onChange={() => set(!on)} /><span><span className="flex items-center gap-1 font-semibold text-ink">{title}<Info size={14} className="text-ink-strong" aria-label={hint}><title>{hint}</title></Info></span><span className="mt-px block text-ink-gray">{line}</span></span></label>
);
const Way = ({ title, line, onPress, children, tour }: { title: string; line: string; onPress: () => void; children?: ReactNode; tour: string }) => (
  <button type="button" onClick={onPress} data-tour={tour} className="flex w-full items-center gap-4 rounded-lg border border-line bg-surface px-[18px] py-4 text-left shadow-card hover:border-line-strong"><span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-ink">{title}</span><span className="block text-sm text-ink-gray">{line}</span>{children}</span><ChevronRight size={18} className="shrink-0 text-ink-gray" /></button>
);

export function OwnerRules({ onTags, onFields }: { onTags: () => void; onFields: () => void }) {
  const tags = useStore((s) => s.smartTags), toast = useStore((s) => s.pushToast), [two, keepTwo] = usePref(OWNERS.two, true), [a, keepA] = usePref(OWNERS.contact, true), [b, keepB] = usePref(OWNERS.deals, true), [twice, keepTwice] = usePref(OWNERS.twice, true), [now, setNow] = useState({ two, a, b, twice });
  const same = now.two === two && now.a === a && now.b === b && now.twice === twice, save = () => { keepTwo(now.two); keepA(now.a); keepB(now.b); keepTwice(now.twice); toast({ title: 'Saved', variant: 'success' }); };
  return (
    <div className="h-full overflow-y-auto px-5 pb-10 pt-6 md:px-[30px]" data-tour="opportunities.ownerRules">
      <h1 className="text-[28px] font-semibold leading-9 text-ink">Customize opportunity settings</h1>
      <div className="mt-8 max-w-[650px] space-y-5">
        <section className="rounded-lg border border-line bg-surface shadow-card">
          <div className="space-y-5 p-[18px]">
            <div className="flex items-start gap-3 border-b border-line pb-5 text-sm [&>button]:-ml-1 [&>button]:-mt-1.5"><Switch on={now.twice} onChange={(v) => setNow({ ...now, twice: v })} label="Allow duplicate opportunities" /><div><p className="font-semibold text-ink">Allow duplicate opportunities</p><p className="text-ink-gray">{now.twice ? 'One contact can have more than one open opportunity in the same pipeline.' : 'A contact stands in a pipeline only once. A second opportunity for the same one doesn\'t get in.'}</p></div></div>
            <div className="flex items-start gap-3 text-sm [&>button]:-ml-1 [&>button]:-mt-1.5"><Switch on={now.two} onChange={(v) => setNow({ ...now, two: v })} label="Allow different owners for primary contacts and opportunities" /><div><p className="font-semibold text-ink">Allow different owners for primary contacts and opportunities</p><p className="text-ink-gray">{now.two ? 'Note: If setting is ON, workflows might stop assigning owners to opportunities.' : 'A contact and its open opportunities always have the same owner. Change one, and the other goes along.'}</p></div></div>
            {now.two && <><Tick on={now.a} set={(v) => setNow({ ...now, a: v })} title="Automatically make opportunity owner a follower of the primary contact" line="When an opportunity owner changes, the new owner is added as a follower of the opportunity's primary contact." hint="A follower sees everything that happens with the contact" /><Tick on={now.b} set={(v) => setNow({ ...now, b: v })} title="Automatically make primary contact owner a follower of their opportunities" line="When a primary contact owner changes, the new owner is added as a follower of all opportunities where that contact is the primary contact." hint="A follower sees everything that happens with the opportunity" /></>}
          </div>
          <footer className="flex justify-end border-t border-line px-[18px] py-3"><Button size="lg" disabled={same} onClick={save} data-tour="opportunities.saveOwners">Save changes</Button></footer>
        </section>
        <Way title="Smart tags" line="Colored labels that come and go by themselves." onPress={onTags} tour="opportunities.toTags"><span className="mt-2.5 flex flex-wrap gap-1.5">{tags.filter((t) => t.on).map((t) => <Label key={t.id} tag={t} />)}</span></Way>
        <Way title="Card fields" line="What stands on a card, and in which order." onPress={onFields} tour="opportunities.toFields" />
      </div>
    </div>
  );
}
