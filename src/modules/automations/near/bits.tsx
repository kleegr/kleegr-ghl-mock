/** What the big pieces of an automation have in common. Everything is made for 350 points: on the tall screen that's nearly three times as big (canvas/Win.tsx). */
import { Minus, Plus } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { useCanvas } from '@/canvas/state';
import type { Step, Trigger, Workflow } from '@/types';
import { allSteps, spell } from '@/data/rules';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { byPress } from '@/frame/steady';
import { boxWords, triggerLine, upper } from '../words';

export const WIDE = 350;
/** The ground of the real builder. */
export const GROUND = { backgroundColor: '#f8f9fb', backgroundImage: 'linear-gradient(#eef0f4 1px, transparent 1px), linear-gradient(90deg, #eef0f4 1px, transparent 1px)', backgroundSize: '20px 20px' };

export interface Part { id: string; trigger?: Trigger; step?: Step; /** Inside of a condition: which way. */ way?: 'Yes' | 'No'; /** The wait for an answer and the question behind it are one box: "No answer for 2 days". */ quiet?: Step }
/** "Wait for an answer, 2 days" and right behind it "The customer didn't answer", with nothing for the other case: nobody says that in two pieces. */
const quietOf = (s: Step, next?: Step) => (s.kind === 'wait.reply' && !s.off && next?.kind === 'if' && next.test?.of === 'answered' && next.test.not && !next.no?.length && !!next.yes?.length ? next : undefined);
const flat = (l: Step[] = [], way?: Part['way']): Part[] => l.flatMap((s, i) => {
  if (i && quietOf(l[i - 1], s)) return flat(s.yes); const quiet = quietOf(s, l[i + 1]); return [{ id: s.id, step: s, way: i ? undefined : way, quiet }, ...flat(s.yes, 'Yes'), ...flat(s.no, 'No')];
});
export const partsOf = (w?: Workflow): Part[] => (w ? [...(w.triggers ?? []).slice(0, 1).map((t) => ({ id: t.id, trigger: t })), ...flat(w.steps)] : []);

const AHEAD = /^(\d+|an?|one|two|three|the) \w+ before/i;
/** "A deal moves to Estimate is out" is "Estimate is out", as short as somebody says it. */
export function startWords(t: Trigger): string {
  if (t.kind === 'deal.stage' && t.only) return upper(t.only); const said = upper(t.label) || triggerLine(t); return t.minutes ? said.replace(AHEAD, 'Before') : said;
}
export const partWords = (p: Part): { title: string; line: string } => {
  if (p.trigger) return { title: startWords(p.trigger), line: '' }; const s = p.step!; if (s.kind === 'wait' || s.kind === 'wait.reply') return { title: p.quiet ? 'No answer for' : s.kind === 'wait' ? (s.before ? 'Wait until before it' : 'Wait') : 'Wait for an answer', line: '' };
  const b = boxWords(s, useStore.getState()); return { title: b.title, line: s.kind === 'if' ? '' : b.line };
};
export const minutesOf = (p: Part) => (p.trigger ? (/^(appointment\.before|list\.date|deal\.still|birthday)$/.test(p.trigger.kind) || (p.trigger.minutes ?? 0) > 0 ? p.trigger.minutes : undefined) : p.step!.kind.startsWith('wait') ? p.step!.minutes ?? 1440 : undefined);
/** One less, one more, in what it's counted in: days stay days. */
export const other = (m: number, by: 1 | -1): number => { const u = m % 1440 === 0 ? 1440 : m % 60 === 0 ? 60 : 5, n = Math.round(m / u) + by; return Math.max(1, Math.min(u === 1440 ? 60 : u === 60 ? 48 : 12, n)) * u; };
export const long = (m: number) => { const [n, ...unit] = (m % 1440 === 0 ? `${m / 1440} day${m === 1440 ? '' : 's'}` : spell(m)).split(' '); return { n, unit: unit.join(' ') }; };
/** Changes how long that box waits, wherever the time stands. */
export function setTime(w: Workflow, p: Part, minutes: number) {
  const s = useStore.getState(); if (p.step) { s.updateStep(w.id, p.step.id, { minutes }); return; }
  s.updateWorkflow(w.id, { triggers: (w.triggers ?? []).map((t) => { if (t.id !== p.id) return t; const next = { ...t, minutes }; return { ...next, label: (AHEAD.test(t.label) ? t.label.replace(AHEAD, `${spell(minutes)} before`) : t.label.replace(spell(t.minutes ?? 1440), spell(minutes))) || triggerLine(next) }; }) });
}
/** Something he can change: when it changes, he sees it work. */
export const sign = (w?: Workflow) => (w ? JSON.stringify([(w.triggers ?? []).map((t) => [t.kind, t.minutes, t.only]), allSteps(w.steps).map((s) => [s.kind, s.minutes, s.text, s.userId, s.test?.value])]) : '');

export function Round({ less, on, off, label, calls }: { less?: boolean; on: () => void; off?: boolean; label: string; calls?: boolean }) {
  const I = less ? Minus : Plus; return <button type="button" aria-label={label} disabled={off} {...byPress(() => { if (!off) on(); })} className={cx('grid h-11 w-11 shrink-0 touch-manipulation place-items-center rounded-full bg-brand text-white disabled:bg-brand-off', calls && 'near-calls')}><I size={24} strokeWidth={2.6} /></button>;
}
/** Another piece lies in front now: whatever ran in this one is over, and it's today again before that one begins. */
export function useBehind(name: string, over: () => void) { const front = useCanvas((s) => !s.on || !s.stands.some((x) => x.name === name) || s.stands.some((x) => x.name === name && x.where === 'big')); useEffect(() => { if (!front) over(); }, [front]); } // eslint-disable-line react-hooks/exhaustive-deps
/** The one big button of a piece. */
export function Big({ children, on, soft }: { children: ReactNode; on: () => void; soft?: boolean }) { return <button type="button" {...byPress(on)} className={cx('flex h-12 w-full touch-manipulation items-center justify-center gap-2 rounded-xl px-4 text-[17px] font-semibold', soft ? 'bg-brand-soft text-brand-link' : 'bg-brand text-white')}>{children}</button>; }
export const Head = ({ children }: { children: ReactNode }) => <h2 className="px-4 pb-2 pt-3.5 text-[19px] font-semibold leading-6 tracking-[-0.01em] text-ink">{children}</h2>;
/** On a box one reads the point of it: whole sentences, about a dozen words, and no address of a website. The panel has all of it. */
export function brief(text: string, most = 13): string {
  const l = text.replace(/:?\s*(https?:\/\/|www\.)\S+/g, '.').replace(/\.{2,}/g, '.').split(/(?<=[.!?])\s+/); let out = ''; for (const x of l) { if (out && `${out} ${x}`.split(/\s+/).length > most) break; out = out ? `${out} ${x}` : x; } return out;
}
