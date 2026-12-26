/**
 * He himself is on the phone, with the AI or with a customer (Chaim, Dec 24: "He talks with the AI ... and then he comes back"). Until he hangs up nothing under the Kleegr goes on, in all
 * four ideas: his call is what's happening. A call that's only shown (low/one/rings.ts) and one that the AI has with a customer hold nothing.
 */
import { onlyShown, useCall } from '@/people/call';

export const onPhone = (): boolean => { const c = useCall.getState().call; return !!c && c.state !== 'over' && !onlyShown(c) && (c.guest || c.by === 'you'); };
/** So long, and then until he hung up. */
export const pause = async (ms: number): Promise<void> => { await new Promise<void>((r) => setTimeout(r, ms)); while (onPhone()) await new Promise<void>((r) => setTimeout(r, 250)); };
