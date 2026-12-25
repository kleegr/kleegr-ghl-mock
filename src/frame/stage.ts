/**
 * What stands on the tall screen right now (Chaim, Dec 24, 9:07 PM: "I want it to build it for me. It should be a blank screen: Tell me what you want.").
 * Nothing first, then one real piece of Kleegr after the other, and the whole Kleegr only at the very end. The newest piece is the big one, the ones before
 * it get small and stay. It knows nothing about how it looks: that's Stage.tsx. window.kleegrStage has the same calls.
 */
import { create } from 'zustand';
import { useStore } from '@/store/useStore';
import { openIndustry } from '@/store/industry';
import { useLive } from '@/people/live';
import { closing } from '@/modules/close';

export type Kind = 'card' | 'talk' | 'paper' | 'board' | 'call';
/** `of` is the deal for a card and a board, the customer for a talk and a call. `steps`: only these steps of the board stand there. */
export interface Piece { id: string; kind: Kind; of: string; steps?: string[] }
/** One of the two or three big things to pick. */
export interface Pick { words: string; go?: () => void }
interface Stage { pieces: Piece[]; /** The big one. */ now?: string; /** The end: everything there is, his pieces in it. */ whole: boolean; picks: Pick[]; /** He had his finger on a piece: from then on he knows that it's real. */ touched: boolean }

export const START: Pick[] = [{ words: 'Get paid' }, { words: 'Stop losing customers' }, { words: 'Get my day under control' }];
export const useStage = create<Stage>(() => ({ pieces: [], whole: false, picks: START, touched: false }));
const set = useStage.setState, get = useStage.getState;

export const Stage = {
  /** Empty again, for the next one. */
  clear(picks: Pick[] = START) { set({ pieces: [], now: undefined, whole: false, picks, touched: false }); },
  /** The next piece comes and is the big one. The same one again only gets big. */
  show(p: Omit<Piece, 'id'>) { const id = `${p.kind}:${p.of}`; set((s) => ({ whole: false, picks: [], now: id, pieces: s.pieces.some((x) => x.id === id) ? s.pieces : [...s.pieces.filter((x) => !(p.kind === 'board' && x.kind === 'card' && x.of === p.of)), { ...p, id }] })); },
  focus(id: string) { if (get().pieces.some((x) => x.id === id)) set({ now: id }); },
  /** Two or three big things to pick, below what stands there. */
  ask(picks: Pick[]) { set({ picks: picks.slice(0, 3) }); },
  /** The whole Kleegr, with its menu. */
  all(picks: Pick[] = []) { set({ whole: true, picks }); },
  touched() { if (!get().touched) set({ touched: true }); },
};

/** Laid out by hand, to be looked at and touched, until the pieces come from src/canvas: a contractor whose customer disappeared (TROUBLES.md, 1). Every step is the real thing in the store. */
let step = 0;
/** What he can pick with a piece there. From the third one on the free demo stands there too, always as the last one. */
const after = (next: string): Pick[] => [{ words: next, go: () => visit() }, { words: 'Something else', go: () => Stage.clear() }, { words: 'Free demo', go: () => void closing.open({ way: 'type' }) }];
export function visit(to?: number): void {
  const S = useStore.getState; step = to ?? step + 1;
  if (step === 1) { openIndustry('construction'); const o = S().opportunities.find((x) => x.name.startsWith('Coleman')); if (!o) return; Stage.show({ kind: 'card', of: o.id }); const off = useStage.subscribe((s) => { if (s.now !== `card:${o.id}`) off(); else if (s.touched) { off(); setTimeout(() => { if (useStage.getState().now === `card:${o.id}`) Stage.ask([{ words: 'Write to her', go: () => visit(2) }, after('')[1]]); }, 1200); } }); return; }
  const o = S().opportunities.find((x) => x.name.startsWith('Coleman')); if (!o) return;
  const who = o.contactId;
  if (step === 2) { useLive.setState({ hush: true }); Stage.show({ kind: 'talk', of: who }); setTimeout(() => S().write(who, 'Hi Diane, any questions on the estimate?', { channel: 'sms' }), 1200); setTimeout(() => useLive.setState((x) => ({ typing: { ...x.typing, [who]: '' } })), 2600); setTimeout(() => { useLive.setState((x) => { const typing = { ...x.typing }; delete typing[who]; return { typing }; }); S().hear(who, 'Looks good. Where do I sign?', { channel: 'sms' }); }, 4600); setTimeout(() => { if (useStage.getState().now === `talk:${who}`) Stage.ask([{ words: 'Let her sign', go: () => visit(3) }, after('')[1]]); }, 6400); }
  if (step === 3) { const d = S().addPaper({ contactId: who, title: 'Attic, two bedrooms, $31,500', body: 'First payment when you sign. The rest when it\u2019s done.', value: 31500 }); useStore.setState((s) => ({ papers: s.papers.map((x) => (x.id === d.id ? { ...x, status: 'waiting' } : x)) })); Stage.show({ kind: 'paper', of: who }); Stage.ask(after('Go on')); const off = useStore.subscribe((s) => { if (s.papers.find((x) => x.id === d.id)?.signedAt) { off(); setTimeout(() => { if (useStage.getState().now === `paper:${who}`) visit(4); }, 2200); } }); }
  if (step === 4) { const p = S().pipelines.find((x) => x.id === o.pipelineId), i = [...(p?.stages ?? [])].sort((a, b) => a.order - b.order), at = i.findIndex((x) => /estimate is out/i.test(x.name)), yes = i.find((x) => x.name === 'Signed'); Stage.show({ kind: 'board', of: o.id, steps: [i[at].id, yes?.id ?? i[at + 1].id] }); Stage.ask(after('Show me all')); if (yes) setTimeout(() => S().moveOpportunity(o.id, yes.id), 1800); }
  if (step === 5) { useLive.setState({ hush: false }); (window as { kleegrGo?: (p: string) => void }).kleegrGo?.('/opportunities'); Stage.all([{ words: 'Show me more', go: () => Stage.clear() }, after('')[2]]); setTimeout(() => document.querySelector(`#root [data-tour="opportunities.card"][data-id="${o.id}"]`)?.scrollIntoView({ block: 'center', inline: 'center' }), 900); }
}
if (typeof window !== 'undefined') Object.assign(window, { kleegrStage: Stage, kleegrVisit: visit });
