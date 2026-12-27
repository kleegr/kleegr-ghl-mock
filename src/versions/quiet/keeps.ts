/**
 * The talk is saved, and he knows it (Chaim, Dec 27, 1:25 PM: keep what he said, who he is when he says it, never a sound). One small quiet line under the bar from his first word on, and beside it "Don't save".
 * LEARN reads it: `keeps.on()` before anything is written, and `useKeeps.subscribe` for the moment he says no. Somebody new: it's on again.
 */
import { create } from 'zustand';
import { useStore } from '@/store/useStore';

export const useKeeps = create<{ on: boolean }>()(() => ({ on: true }));
export const keeps = { on: (): boolean => useKeeps.getState().on, no(): void { useKeeps.setState({ on: false }); } };
useStore.subscribe((s, o) => { if (s.visitor !== o.visitor) useKeeps.setState({ on: true }); });
if (typeof window !== 'undefined') Object.assign(window, { klKeeps: keeps });
