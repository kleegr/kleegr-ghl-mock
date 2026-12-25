/** The businesses: only words, in four quiet columns. They come up when somebody touches the line, or when the voice asks what he does. */
import { TEMPLATES } from '@/data/industries/templates';
import { Show, useShow } from '@/show/player';
import { useStore } from '@/store/useStore';
import { pickBusiness } from '@/templates/Row';

/** The show is about to press one of them (player.ts): they come up first, so the hand can. */
export const BRING = 'kl-bring';
const pick = (key: string) => { if (useShow.getState().mode === 'plays') void Show.stop(key); else pickBusiness(key); };

export function Names({ done }: { /** Also when it's the one that's open already: they go. */ done: () => void }) {
  const now = useStore((s) => s.plan.kit);
  return <div className="fr-names" role="group" aria-label="Pick your business" data-tour="templates">{TEMPLATES.map((x, i) => <button key={x.key} type="button" data-key={x.key} data-trade={x.key} aria-pressed={x.key === now || !!x.also?.some((a) => a.key === now)} style={{ animationDelay: `${(i % 4) * 30 + Math.floor(i / 4) * 55}ms` }} onClick={() => { pick(x.key); setTimeout(done, 300); }}>{x.short}</button>)}</div>;
}
