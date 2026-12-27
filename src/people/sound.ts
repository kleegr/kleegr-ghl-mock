/** Small sounds, made on the spot: a message comes in, a phone rings. Nothing before the first press on the page. */
let ctx: AudioContext | null = null, ringer: ReturnType<typeof setInterval> | null = null;
export const sound = { on: true };
function tone(f: number, at: number, long: number, loud = 0.05, kind: OscillatorType = 'sine') {
  if (!ctx) return; const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at; o.type = kind; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud, t + 0.015); g.gain.setValueAtTime(loud, t + long - 0.04); g.gain.linearRampToValueAtTime(0, t + long); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + long + 0.02);
}
const ready = () => { if (!sound.on || typeof AudioContext === 'undefined' || !(navigator as { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive) return false; try { ctx ||= new AudioContext(); if (ctx.state === 'suspended') void ctx.resume(); return true; } catch { return false; } };
export const ping = () => { if (ready()) { tone(1174, 0, 0.09, 0.035); tone(1568, 0.09, 0.16, 0.03); } };
export const swoosh = () => { if (ready()) { tone(620, 0, 0.06, 0.02); tone(840, 0.05, 0.07, 0.018); } };
/** out = what the caller hears, in = the phone that rings. */
export function ring(kind: 'out' | 'in') { quiet(); if (!ready()) return; const one = () => (kind === 'out' ? (tone(440, 0, 1.2, 0.03), tone(480, 0, 1.2, 0.03)) : [0, 0.32].forEach((s) => { tone(988, s, 0.14, 0.04); tone(784, s + 0.14, 0.14, 0.04); })); one(); ringer = setInterval(one, kind === 'out' ? 2600 : 1900); }
export function quiet() { if (ringer) clearInterval(ringer); ringer = null; }
export const click = () => { if (ready()) tone(320, 0, 0.05, 0.03); };

const LOW = [697, 770, 852, 941], HIGH = [1209, 1336, 1477];
/** A key of the phone, with its two tones, as on every phone. */
export const keyTone = (k: string) => { const i = '123456789*0#'.indexOf(k); if (i < 0 || !ready()) return; tone(LOW[Math.floor(i / 3)], 0, 0.14, 0.05); tone(HIGH[i % 3], 0, 0.14, 0.05); };
