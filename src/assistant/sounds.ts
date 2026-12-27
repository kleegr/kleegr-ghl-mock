/* A few sentences in his own voice, lying on this very device: his hellos, a small second try, his goodbye, and a word when the line is gone. They come at once, cost nothing and need no internet. He learns them himself, once, from the real voice (learn), while nobody hears it; or they lie beside the page (public/him/lines.json). None there: then the line itself says hello. */
export type Kind = 'hello' | 'many' | 'again' | 'bye' | 'lost' | 'mute';
export interface One { t: string; /** the sound, as it was kept */ data?: ArrayBuffer; /** or beside the page */ f?: string; /** seconds: where he begins and ends in it */ from?: number; to?: number }
/** What he says without a line. Chaim's own example first. One question at most, and nobody is told that he's seen. */
export const LINES: Record<Kind, string[]> = {
  hello: ['Hey! Hello! What do you do?', 'Hi! Hello! Come here a second! What do you do?', 'Shalom aleichem! Tell me, what do you do?', 'Hey! Good to see you! What kind of business do you have?'],
  many: ['Hey! Hello, everybody! Who of you is the boss?', 'Hi! Hello! You two work together? What do you do?'],
  again: ['Come on, try me! Tell me what you do, and look up.', 'Go ahead, ask me something. Asking is free.'],
  bye: ['I\'m right here if you need me!', 'Okay! I\'m here all day!'], lost: ['One second.', 'Hold on, one second.'], mute: ['My voice is going for a minute. Just press, I still do it all.'],
};
/** Another man, another voice, other words: a new number, and he learns them anew. */ const VERSION = 'him-3';
let all: Partial<Record<Kind, One[]>> = {}, looked: Promise<void> | null = null, ctx: AudioContext | null = null, src: AudioBufferSourceNode | null = null, meter: AnalyserNode | null = null, bits = new Uint8Array(512), last = new Map<Kind, number>(), playing = false, over: (() => void) | null = null;
const heard = new Map<One, AudioBuffer>();
const audio = () => { try { ctx ||= new AudioContext(); } catch { /* no sound here */ } return ctx; };
/** Kept on this device. */
const keep = <T,>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T | undefined> => new Promise((ok) => { try { const o = indexedDB.open('kl-him', 1); o.onupgradeneeded = () => { o.result.createObjectStore('says'); }; o.onerror = () => ok(undefined); o.onsuccess = () => { try { const r = f(o.result.transaction('says', mode).objectStore('says')); r.onsuccess = () => { ok(r.result); o.result.close(); }; r.onerror = () => { ok(undefined); o.result.close(); }; } catch { ok(undefined); } }; } catch { ok(undefined); } });

export const Sounds = {
  /** Looked at once, so they lie there before anybody comes. */
  look(): Promise<void> {
    return (looked ||= (async () => {
      const mine = await keep<Partial<Record<Kind, One[]>>>('readonly', (s) => s.get(VERSION) as IDBRequest<Partial<Record<Kind, One[]>>>); if (mine && Object.keys(mine).length) all = mine;
      else try { const r = await fetch(`${import.meta.env.BASE_URL}him/lines.json`); if (r.ok && (r.headers.get('content-type') || '').includes('json')) all = (await r.json()) as typeof all; } catch { /* none beside the page */ }
      const c = audio(); if (!c) return; for (const x of Object.values(all).flat()) if (x) try { const b = x.data ?? (await (await fetch(`${import.meta.env.BASE_URL}him/${x.f}`)).arrayBuffer()); heard.set(x, await c.decodeAudioData(b.slice(0))); } catch { /* that one stays out */ }
    })());
  },
  /** A test puts its own in, and says how a sound is played there. */ use(l: typeof all, by?: (t: string) => Promise<number>) { all = l; looked = Promise.resolve(); this.by = by; }, by: undefined as ((t: string) => Promise<number>) | undefined,
  has(k: Kind) { return !!all[k]?.some((x) => this.by || heard.has(x)); }, get any() { return Object.values(all).some((l) => l?.length); },
  get playing() { return playing; },
  /** From a finger: from now on this page may make sounds. */
  wake() { void audio()?.resume(); },
  /** Says one of them, never the same twice in a row. '' = there's none, or this page may not make a sound yet. Else the words, the moment they begin. */
  async say(k: Kind): Promise<string> {
    const l = (all[k] ?? []).filter((x) => this.by || heard.has(x)); if (!l.length) return ''; const i = ((last.get(k) ?? Math.floor(Math.random() * l.length)) + 1) % l.length, x = l[i]; this.stop();
    const ends = (my: () => void) => { if (over === my) { playing = false; over = null; src = null; } };
    if (this.by) { const ms = await this.by(x.t); if (!ms) return ''; last.set(k, i); playing = true; const my = () => undefined; over = my; setTimeout(() => ends(my), ms); return x.t; }
    const c = audio(), b = heard.get(x); if (!c || !b) return ''; if (c.state !== 'running') await Promise.race([c.resume().catch(() => undefined), new Promise((r) => setTimeout(r, 250))]); if ((c.state as string) !== 'running') return '';
    if (!meter) { meter = c.createAnalyser(); meter.fftSize = 512; meter.connect(c.destination); } const s = c.createBufferSource(), from = x.from ?? 0, my = () => ends(my); s.buffer = b; s.connect(meter); s.onended = my; last.set(k, i); src = s; over = my; playing = true; s.start(0, from, Math.max(0.2, (x.to ?? b.duration) - from)); return x.t;
  },
  stop() { const s = src; over = null; src = null; playing = false; if (s) try { s.onended = null; s.stop(); } catch { /* it's over already */ } },
  /** The live sound itself. */ sound(): AnalyserNode | null { return playing && !this.by ? meter : null; },
  /** How loud it is right now, 0 to 1: his mouth. */
  level(): number { if (!playing) return 0; if (!meter || this.by) return 0.35 + 0.25 * Math.sin(performance.now() / 70); if (bits.length !== meter.fftSize) bits = new Uint8Array(meter.fftSize); meter.getByteTimeDomainData(bits as Uint8Array<ArrayBuffer>); let m = 0; for (const b of bits) m = Math.max(m, Math.abs(b - 128)); return Math.min(1, m / 70); },
  /** He learned them: they stay on this device, and count from now on. */
  async learned(l: Partial<Record<Kind, One[]>>): Promise<void> { const c = audio(); if (!c || !Object.keys(l).length) return; for (const x of Object.values(l).flat()) if (x?.data) try { heard.set(x, await c.decodeAudioData(x.data.slice(0))); } catch { /* that one stays out */ } all = l; await keep('readwrite', (s) => s.put(l, VERSION)); },
};
