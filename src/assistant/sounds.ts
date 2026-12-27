/* A few sentences in his own voice, recorded once (public/him/lines.json and the sounds beside it): his hellos, a small second try, his goodbye, and what he says when the line is gone. They come at once, cost nothing, and need no internet. No recording there: then the line itself says hello. */
export type Kind = 'hello' | 'many' | 'again' | 'bye' | 'lost' | 'back' | 'mute';
interface One { f: string; t: string }
let all: Partial<Record<Kind, One[]>> = {}, looked: Promise<void> | null = null, ctx: AudioContext | null = null, el: HTMLAudioElement | null = null, meter: AnalyserNode | null = null, bits = new Uint8Array(256), last = new Map<Kind, number>(), playing = false;
const ready = new Map<string, HTMLAudioElement>();
export const Sounds = {
  /** Fetched once, so they lie there before anybody comes. */
  look(): Promise<void> { return (looked ||= fetch(`${import.meta.env.BASE_URL}him/lines.json`).then(async (r) => { if (!r.ok || !(r.headers.get('content-type') || '').includes('json')) return; all = (await r.json()) as typeof all; for (const l of Object.values(all)) for (const x of l ?? []) { const a = new Audio(`${import.meta.env.BASE_URL}him/${x.f}`); a.preload = 'auto'; ready.set(x.f, a); } }).catch(() => undefined)); },
  /** A test puts its own in. */ use(l: typeof all) { all = l; looked = Promise.resolve(); },
  has(k: Kind) { return !!all[k]?.length; },
  get playing() { return playing; },
  /** From a finger: from now on this page may make sounds. */
  wake() { try { ctx ||= new AudioContext(); void ctx.resume(); } catch { /* no sound here */ } },
  /** Says one of them, never the same twice in a row. '' = there's none, or this page may not make a sound yet. Else the words, the moment they begin. */
  async say(k: Kind): Promise<string> {
    const l = all[k]; if (!l?.length) return ''; const i = ((last.get(k) ?? Math.floor(Math.random() * l.length)) + 1) % l.length, x = l[i], a = ready.get(x.f) ?? new Audio(`${import.meta.env.BASE_URL}him/${x.f}`); this.stop();
    try { a.currentTime = 0; await a.play(); } catch { return ''; }
    last.set(k, i); el = a; playing = true; const over = () => { if (el === a) { playing = false; el = null; } }; a.onended = a.onpause = a.onerror = over;
    try { if (ctx && ctx.state === 'running' && !(a as { kl?: boolean }).kl) { const s = ctx.createMediaElementSource(a), m = ctx.createAnalyser(); m.fftSize = 256; s.connect(m); m.connect(ctx.destination); (a as { kl?: boolean }).kl = true; (a as { m?: AnalyserNode }).m = m; } meter = (a as { m?: AnalyserNode }).m ?? null; } catch { meter = null; }
    return x.t;
  },
  /** Over when it's said. */
  async said(): Promise<void> { for (let i = 0; i < 120 && playing; i++) await new Promise((r) => setTimeout(r, 60)); },
  stop() { const a = el; el = null; playing = false; if (a) { a.onended = a.onpause = null; a.pause(); } },
  /** The live sound itself. */ sound(): AnalyserNode | null { return playing ? meter : null; },
  /** How loud it is right now, 0 to 1: his mouth. */
  level(): number { if (!playing) return 0; if (!meter) return 0.35 + 0.25 * Math.sin(performance.now() / 70); if (bits.length !== meter.fftSize) bits = new Uint8Array(meter.fftSize); meter.getByteTimeDomainData(bits as Uint8Array<ArrayBuffer>); let m = 0; for (const b of bits) m = Math.max(m, Math.abs(b - 128)); return Math.min(1, m / 70); },
};
