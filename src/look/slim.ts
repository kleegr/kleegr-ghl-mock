/** Kleegr on a glass that one holds in the hand (Chaim's closed Samsung, 345 wide): no menu beside the page, his few lines stand in one row over it, and a page shows what counts, big enough to read (slim.css). */
import { create } from 'zustand';
export const useSlim = create<{ on: boolean }>()(() => ({ on: false }));
export const slim = { is(on: boolean): void { if (useSlim.getState().on === on) return; if (typeof document !== 'undefined') document.documentElement?.classList?.toggle('kl-slim', on); queueMicrotask(() => useSlim.setState({ on })); } };
