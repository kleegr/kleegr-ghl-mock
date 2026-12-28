/**
 * WHAT THE LOOK KNOWS (show-demo/MIND-TOOLS.md): the card, the line under it, what it does right now, what it says in writing and how loud it is come from the one mind (src/mind) and from nowhere else; the button and the
 * writing go to it. `isNew`: the new look stands there, that's as long as the mind leads (mind/on.ts; ?old brings the old way back).
 */
import { mind, useMind, type Now, type State } from '@/mind/mind';
import { MIND } from '@/mind/on';
import type { Him } from '@/mind/types';
import type { Page } from '@/versions/page';

export type { Him, Now, State };
export const useNow = useMind;
export const isNew = (): boolean => MIND;
export const press = (): void => { if (useMind.getState().hears) mind.stop(); else void mind.press(); };
export const write = (w: string): void => { void mind.write(w); };
/** How loud it talks, how loud he talks. */
export const loud = (): number => (useMind.getState().state === 'talks' ? useMind.getState().level : 0);
export const hears = (p: Page) => (): number => (useMind.getState().hears && useMind.getState().state !== 'talks' ? p.hears() : 0);
/** Why it can't talk or hear, in one line he can do something with. */
export const WHY: Record<string, string> = { mic: 'The microphone is off, so I can\u2019t hear you. Write to me, or touch anything.', device: 'I can\u2019t talk on this screen yet. Touch anything, it\u2019s all real.', none: 'I can\u2019t talk on this screen yet. Touch anything, it\u2019s all real.', gone: '' };
export const whyNot = (why: string): string => (why ? WHY[why] ?? 'I can\u2019t talk right now. Write to me, or touch anything.' : '');
if (typeof window !== 'undefined') Object.assign(window, { klNow: ({ him, ...x }: Partial<Omit<Now, 'him'>> & { him?: Partial<Him> }) => useMind.setState((s) => ({ ...x, him: { ...s.him, ...him } })) }); // only to look at it: klNow({ state: 'listens', hears: true, him: { does: 'Cell phone shop' } })
