/** His Kleegr being built, in one wide line from left to right (visit/walk.plan.ts knows what they are, and fills one only when it really stands in the Kleegr above): drops of the ball's own light. Each one it fills flies over from the ball. */
import type { CSSProperties } from 'react';
import { HOME_PLAN } from '@/data/business';
import { door } from '@/data/industries/made/link';
import { TEMPLATES } from '@/data/industries/templates';
import { useStore } from '@/store/useStore';
import { byPress } from '@/frame/steady';
import { usePlan, type Part } from '@/visit/walk.plan';
import { small } from '@/frame/pen';

/** The way through the five of them, a soft wave. In a box of 1000 x 100. */
const WAY = 'M100 62C150 62 150 38 200 38S250 38 300 38 350 62 400 62 450 62 500 62 550 38 600 38 650 38 700 38 750 62 800 62 850 62 900 62';
/** Before his plan stands there: whose business it is, that's the one that's missing. */
const NONE: Part[] = ([['business', 'Your business', '/'], ['team', 'Your team', '/settings/staff'], ['come', 'New ones', '/opportunities'], ['runs', 'Runs by itself', '/automations?tab=workflows'], ['paid', 'Getting paid', '/payments?tab=invoices']] as const).map(([key, label, path]) => ({ key, label, path, state: key === 'business' ? 'now' : 'open', lines: [] }));
/** `go` with no name: his business isn't there yet, and that's what he pressed. */
export function Build({ go, calls = '' }: { /** How he calls himself: "Plumber". */ calls?: string; go: (name: string, path: string) => void }) {
  const { on, parts } = usePlan(), his = useStore((s) => s.plan), nobody = his === HOME_PLAN, k = his.kit ?? '', name = door.name(k) || calls || TEMPLATES.find((x) => x.key === k || x.also?.some((a) => a.key === k))?.short || '', l = !on || !parts.length ? NONE : nobody ? [NONE[0], ...parts.slice(1)] /* he only looks around: whose business it is, he hasn't said */ : parts; let n = 0; for (const p of l) { if (p.state !== 'done') break; n++; }
  return (
    <div className="lo-build" data-tour="frame.build" role="list" aria-label="Your Kleegr so far">
      <svg className="lo-way" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden><defs><linearGradient id="lo-way" x1="0" x2="1000" y1="0" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#c08bff" /><stop offset=".55" stopColor="#7a6bff" /><stop offset="1" stopColor="#6cc4f5" /></linearGradient></defs><path d={WAY} pathLength={1} /><path d={WAY} pathLength={1} style={{ strokeDashoffset: 1 - Math.max(0, Math.min(1, (n - 1) / (l.length - 1))) }} /></svg>
      {l.map((p, i) => { const f = p.state === 'done', say = f ? (p.key === 'business' ? name : p.short) || (p.lines[0] ?? p.label) : p.label; /* one line each, so it stays clean: what it is, and once it's full what he has there */ return (
        <button key={p.key} type="button" role="listitem" data-piece={p.key} aria-label={f ? `${p.label}: ${say}` : p.label} data-full={f ? '' : undefined} data-now={p.state === 'now' || undefined} style={{ '--i': i } as CSSProperties} {...byPress(() => go(p.key === 'business' && !f ? '' : p.label, p.path ?? '/'))}>
          <i>{f && <><u key={`d${say}`} /><svg viewBox="0 0 24 24" aria-hidden><path d="M6 12.6 10.3 17 18 7.6" pathLength="1" /></svg></>}</i>{f ? <b key={say}>{p.key === 'business' || say === p.short ? say : small(say)}</b> : <span>{small(p.label)}</span>}
        </button>); })}
    </div>);
}
