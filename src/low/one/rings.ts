/**
 * Somebody calls just when he can't pick up, and Kleegr does. The call stands where the real one stands, at the top right of his Kleegr (people/CallWindow.tsx), with our own words: no number is dialed, nothing rings aloud
 * in the hall, and no voice that costs money speaks. What's left of it is real: the call with every word in the customer's talk, a line for whoever calls back, and the text that goes out.
 */
import { useCall, type Line } from '@/people/call';
import { useStore } from '@/store/useStore';

export interface Ring { /** Contact. */ id: string; lines: Line[]; /** In one line, for the list of calls. */ about: string; /** What stands under the call when it's over. */ did: string[] }
const S = useStore.getState, sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms)); let n = 0, own = '';
const patch = (p: Partial<NonNullable<ReturnType<typeof useCall.getState>['call']>>) => useCall.setState((s) => (s.call?.id === own ? { call: { ...s.call, ...p } } : {}));
/** Ours goes away, and only ours. */
export const quietRing = () => { if (own && useCall.getState().call?.id === own) useCall.setState({ call: null, open: false }); own = ''; };
/** It stands in the customer's talk and in the list of calls. */
export const wasCalled = (r: Ring) => { S().addCall({ contactId: r.id, direction: 'inbound', ai: true, answeredBy: S().voiceAgents[0]?.id, durationSec: Math.max(20, Math.round(r.lines.reduce((t, l) => t + l.text.length, 0) / 6)), lines: r.lines, summary: r.about, did: r.did }); };
/** Plays it. `says`: that line is out. false: another hour began, or he hung up. */
export async function rings(r: Ring, still: () => boolean, says: (line: number) => void): Promise<boolean> {
  quietRing(); const id = (own = `day_${++n}`), on = () => still() && useCall.getState().call?.id === id && useCall.getState().call?.by === 'ai';
  useCall.setState({ open: true, call: { id, at: Date.now(), contactId: r.id, way: 'in', by: 'ai', state: 'rings', lines: [], voice: false, muted: false, held: false, guest: false, did: [], about: '' } });
  await sleep(1700); if (!on()) return false; patch({ state: 'talks', since: performance.now() }); await sleep(250);
  for (const [i, l] of r.lines.entries()) {
    const w = l.text.split(' '); for (let k = 1; k <= w.length; k++) { if (!on()) return false; patch({ now: { who: l.who, text: w.slice(0, k).join(' ') } }); if (k === Math.min(3, w.length)) says(i); await sleep(95); }
    patch({ lines: r.lines.slice(0, i + 1), now: undefined }); await sleep(i === 1 ? 1900 : i ? 350 : 1500);
  }
  if (!on()) return false; patch({ state: 'over', seconds: 24, did: r.did }); await sleep(900); return still();
}
