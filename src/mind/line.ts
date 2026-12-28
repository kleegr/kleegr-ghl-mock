/**
 * The line to the one mind: OpenAI Realtime over WebRTC. Sound goes both ways, and beside it one channel for everything else: what he said in letters, what it says, the tools it calls. The key stays on our server (/api/n-mind); this page only
 * brings its list of tools along. Nothing in here decides anything: mind.ts does.
 */
import { Ear } from '@/assistant/ear';
import { keepPass } from '@/assistant/server';
import { diary } from './diary';
import { asked } from './on';

export type Ev = { type: string } & Record<string, unknown>;
export interface Opens { tools: { name: string; description: string; parameters: object }[]; set?: Record<string, unknown>; /** With his microphone. Without: he writes, and the sound can come later. */ hears: boolean }
interface Answer { ok: boolean; why?: string; id?: string; sdp?: string; max?: number; pass?: string }
const NEXT = typeof location !== 'undefined' && /^\/next\//.test(location.pathname), DOOR = NEXT ? '/api/n-mind' : '/api/mind';
const within = <T,>(p: Promise<T>, ms: number, or: T) => Promise.race([p, new Promise<T>((r) => setTimeout(() => r(or), ms))]);
/** For our own tests, and for what VOICE keeps of a try: everything that goes over the line, with its time. */
export const log = (what: string, data?: unknown): void => { const l = (globalThis as { klLog?: [number, string, unknown][] }).klLog; if (l && l.length < 20_000) l.push([Math.round(performance.now()), what, data]); };
async function ask(o: Record<string, unknown>, ms: number, leaving = false): Promise<Answer> {
  try { const r = await fetch(DOOR, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o), keepalive: leaving, signal: leaving ? undefined : AbortSignal.timeout(ms) }); return (r.headers.get('content-type') || '').includes('json') ? ((await r.json()) as Answer) : { ok: false, why: r.status === 404 ? 'none' : 'net' }; } catch { return { ok: false, why: 'net' }; }
}
/** Counted in pieces, the way it's paid: words, words again, sound, sound again, its words, its sound, and the seconds of him that were written down. */
export interface Used { text: number; cached: number; audio: number; cachedAudio: number; out: number; outAudio: number; heard: number }
const none = (): Used => ({ text: 0, cached: 0, audio: 0, cachedAudio: 0, out: 0, outAudio: 0, heard: 0 });

/** So long he's still before it counts as "he's through" (ms). The server hears the same a second later (measured Dec 27: 1.1 to 1.6 s after his last sound), so the page says it. `set=ends:0` leaves it to the server. */ const ENDS = 280;

export class Line {
  /** He begins a word, or he's still: heard right here, in the microphone. */ word: (on: boolean) => void = () => undefined; /** The page says when he's through. */ get ends(): number { const n = Number(asked().ends ?? ENDS); return Number.isFinite(n) ? n : ENDS; }
  on = false; /** His microphone is in it. */ hears = false; max = 1200; used = none(); model = 'gpt-realtime-2.1';
  private pc: RTCPeerConnection | null = null; private dc: RTCDataChannel | null = null; private out: HTMLAudioElement | null = null; private way: RTCRtpSender | null = null; private ear: MediaStream | null = null; private ctx: AudioContext | null = null; private none: MediaStreamTrack | null = null; private meter: AnalyserNode | null = null; private bits = new Uint8Array(512); /** Straight from the microphone, or through our own gate (`set=ear:gate`). */ private get plain(): boolean { return asked().ear !== 'gate'; } private pass = ''; private since = 0; private n = 0;
  constructor(private take: (e: Ev) => void, private gone: (why: string) => void) { if (typeof addEventListener !== 'undefined') addEventListener('pagehide', () => { if (this.pass) this.over(true); }); }
  /** '' when it's open, else why not: mic, off, device, day, money, voice, net. */
  async open(o: Opens): Promise<string> {
    this.close(); const t0 = performance.now(); this.used = none(); this.ctx ||= new AudioContext(); void this.ctx.resume();
    if (o.hears) { this.ear = await Ear.open(this.plain); if (!this.ear) return 'mic'; this.words(); }
    const pc = (this.pc = new RTCPeerConnection()), out = (this.out ||= new Audio()); out.autoplay = true; out.muted = false;
    pc.ontrack = (e) => { const s = e.streams[0] || new MediaStream([e.track]); out.srcObject = s; void out.play().catch(() => undefined); this.listen(s); if (this.ear) Ear.mouth(s); };
    this.way = pc.addTrack(this.ear?.getAudioTracks()[0] ?? this.quiet(), this.ear ?? new MediaStream()); this.hears = !!this.ear;
    const dc = (this.dc = pc.createDataChannel('oai-events')), lost = (why: string) => { if (this.pc === pc && this.on) { this.close(); this.gone(why); } };
    const ready = new Promise<string>((ok) => { dc.onopen = () => ok(''); dc.onmessage = (e) => { let x: Ev; try { x = JSON.parse(e.data as string) as Ev; } catch { return; } this.count(x); diary.took(x); this.take(x); }; }); dc.onclose = () => lost('closed');
    pc.onconnectionstatechange = () => { log('state', pc.connectionState); if (/failed|closed/.test(pc.connectionState)) lost('net'); else if (pc.connectionState === 'disconnected') setTimeout(() => { if (pc.connectionState !== 'connected') lost('net'); }, 3000); };
    try {
      await pc.setLocalDescription(await pc.createOffer()); /* nobody waits for the ways out: OpenAI's side finds us by itself, their own example does the same */
      const mind = { tools: o.tools, set: { ...(this.ends ? { turn: { type: 'server_vad', threshold: 0.5, prefix_padding_ms: 300, silence_duration_ms: 500, create_response: false, interrupt_response: true } } : {}), ...o.set } }, r = await ask({ do: 'start', sdp: pc.localDescription!.sdp, mind }, 12_000); log('mind open', { ok: r.ok, why: r.why, ms: Math.round(performance.now() - t0) });
      if (this.pc !== pc) { if (r.pass) void ask({ do: 'end', pass: r.pass, seconds: 0, closed: false }, 8000); return 'gone'; } if (!r.ok || !r.sdp) { this.drop(); return r.why || 'voice'; }
      this.max = r.max || 1200; this.pass = r.pass || ''; keepPass(this.pass); this.since = performance.now(); await pc.setRemoteDescription({ type: 'answer', sdp: r.sdp }); const why = await within(ready, 10_000, 'net');
      if (this.pc !== pc) return 'gone'; if (why) { this.close(); return why; } this.on = true; diary.begins(); log('mind ready', { ms: Math.round(performance.now() - t0) }); return '';
    } catch (e) { log('mind error', String(e)); if (this.pc === pc) this.close(); return 'net'; }
  }
  /** His microphone comes into an open line, or goes out of it. */
  async mic(on: boolean): Promise<boolean> { if (!this.way) return false; if (!on) { await this.way.replaceTrack(this.quiet()); this.letGo(); return true; } if (this.hears) return true; const e = await Ear.open(this.plain); if (!e) return false; this.ear = e; this.words(); await this.way.replaceTrack(e.getAudioTracks()[0]); if (this.out?.srcObject) Ear.mouth(this.out.srcObject as MediaStream); this.hears = true; return true; }
  send(o: Record<string, unknown>): void { if (this.dc?.readyState !== 'open') return; log(`> ${String(o.type)}`, o.item ?? o.response); diary.sent(o); this.dc.send(JSON.stringify({ event_id: `k${++this.n}`, ...o })); }
  /** How loud it talks, 0 to 1. */ level(): number { if (!this.meter) return 0; this.meter.getByteTimeDomainData(this.bits); let m = 0; for (const x of this.bits) m = Math.max(m, Math.abs(x - 128)); return Math.min(1, m / 70); }
  /** What comes out of it, as a stream (for our own tests). */ stream(): MediaStream | null { return (this.out?.srcObject as MediaStream | null) ?? null; }
  /** Its voice away at once, before the server knows. */ hush(on: boolean): void { if (this.out) this.out.volume = on ? 0.12 : 1; } /** Not a sound of it. */ still(on: boolean): void { if (this.out) this.out.muted = on; }
  private words(): void { if (!this.ends) return; Ear.ends(this.ends); Ear.says = (on) => { if (this.on && this.hears) this.word(on); }; }
  get seconds(): number { return this.since ? Math.ceil((performance.now() - this.since) / 1000) : 0; }
  close(): void { if (!this.pc) return; this.over(); this.drop(); }
  private over(leaving = false): void { const pass = this.pass; if (!pass) return; this.pass = ''; keepPass(''); diary.ends(); log('mind used', { ...this.used, seconds: this.seconds }); void ask({ do: 'end', pass, seconds: this.seconds, closed: true, usage: this.used, model: this.model }, 8000, leaving); }
  private drop(): void { this.on = false; this.letGo(); if (this.dc) this.dc.onmessage = this.dc.onclose = null; this.pc?.close(); this.pc = null; this.dc = null; this.way = null; this.meter = null; this.since = 0; if (this.out) this.out.srcObject = null; }
  private letGo(): void { if (this.ear) { this.ear.getTracks().forEach((t) => t.stop()); this.ear = null; Ear.close(); } this.hears = false; }
  /** A track without a sound: the line can stand before he presses, and his microphone comes into it without opening anything new. */
  private quiet(): MediaStreamTrack { if (this.none?.readyState !== 'live') this.none = (this.ctx ||= new AudioContext()).createMediaStreamDestination().stream.getAudioTracks()[0]; return this.none; }
  private listen(s: MediaStream): void { try { const a = this.ctx!.createAnalyser(); a.fftSize = 512; this.ctx!.createMediaStreamSource(s).connect(a); this.meter = a; } catch { this.meter = null; } }
  private count(e: Ev): void {
    if (e.type !== 'response.done') return; const u = (e.response as { usage?: { input_token_details?: { text_tokens?: number; audio_tokens?: number; cached_tokens_details?: { text_tokens?: number; audio_tokens?: number } }; output_token_details?: { text_tokens?: number; audio_tokens?: number } } })?.usage; if (!u) return;
    const i = u.input_token_details ?? {}, c = i.cached_tokens_details ?? {}, o = u.output_token_details ?? {}, x = this.used; x.text += (i.text_tokens ?? 0) - (c.text_tokens ?? 0); x.cached += c.text_tokens ?? 0; x.audio += (i.audio_tokens ?? 0) - (c.audio_tokens ?? 0); x.cachedAudio += c.audio_tokens ?? 0; x.out += o.text_tokens ?? 0; x.outAudio += o.audio_tokens ?? 0;
  }
}
