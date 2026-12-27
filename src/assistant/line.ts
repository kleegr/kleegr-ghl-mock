import { Ear } from './ear';
import { Server, type Role } from './server';

/* The open line to the voice: it listens, talks and hands work over, all at the same time. Another voice can be put in: it only has to do what `Line` says. */
export interface LineEvents {
  /** his words, in pieces */ heard: (t: string) => void;
  /** its own words, in pieces, about when they're spoken */ spoken: (t: string) => void;
  /** it wants something done or known. The id goes back with the answer */ hand: (id: string) => void;
  /** the line is gone, and nobody here closed it */ gone: (why: string) => void;
}
export interface Line {
  readonly on: boolean; /** seconds this one may last */ readonly max: number;
  /** '' when it's open, else why not: mic, off, device, day, money, voice, net */
  open(before: { role: 'user' | 'assistant' | 'developer'; content: string }[], ev: LineEvents, /** somebody else on this line, a customer who picks up */ as?: Role, /** the page leads: the voice says its lines, answers questions, and is quiet in between */ led?: boolean, /** `him`: the character's own door and words. `sleeps`: it stands by until somebody speaks, and again when nobody does */ how?: { him?: boolean; sleeps?: boolean }): Promise<string>;
  /** there's no voice in it: what it says is only read (paper.ts) */ readonly paper?: boolean; /** it stands by, and wakes up when somebody speaks */ readonly sleeps?: boolean;
  /** does the voice know by itself that the page leads? */ readonly led?: boolean;
  /** That's taken care of, and there's nothing to say about it. */ quiet(id: string): void;
  /** says it, in its own words */ tell(t: string, id?: string | null): void;
  /** knows it from now on, and says nothing */ know(t: string, id?: string | null): void;
  /** does it from now on */ rule(t: string): void;
  /** its voice, quiet or not */ hush(on: boolean): void;
  /** the microphone */ mic(on: boolean): void;
  /** how loud it's talking right now, 0 to 1 */ level(): number; /** the live sound itself, for a mouth that follows it (null = nothing sounds) */ sound?(): AnalyserNode | null;
  close(): Promise<void>;
}

type Any = Record<string, unknown>;
const pieces = (t: string, max = 1500) => { const out: string[] = []; let s = t.trim(); while (s.length > max) { const i = Math.max(s.lastIndexOf('\n', max), s.lastIndexOf('. ', max), max * 0.6); out.push(s.slice(0, i + 1).trim()); s = s.slice(i + 1).trim(); } if (s) out.push(s); return out; };
const within = <T,>(p: Promise<T>, ms: number, or: T) => Promise.race([p, new Promise<T>((r) => setTimeout(() => r(or), ms))]);

/** For tests: a recorded voice instead of the microphone, and a look at what goes over the line. */
interface Probe { klLog?: [number, string, unknown][] }
const probe = globalThis as unknown as Probe, trace = (what: string, data?: unknown) => { const l = probe.klLog; if (l && l.length < 6000) l.push([Math.round(performance.now()), what, data]); };

/** Lines that are just closing. The next one opens after they're counted, not on top of them. */
const closing = new Set<Promise<void>>();

export class LiveLine implements Line {
  on = false; led = false; sleeps = false; max = 600; private pc: RTCPeerConnection | null = null; private dc: RTCDataChannel | null = null; private ear: MediaStream | null = null; private out: HTMLAudioElement | null = null; private ev: LineEvents | null = null; private n = 0; private pass = ''; private shut: Promise<void> | null = null; private since = 0; private seconds = 0; private closed: (() => void) | null = null; private meter: AnalyserNode | null = null; private ctx: AudioContext | null = null; private bits = new Uint8Array(0);
  constructor() { addEventListener('pagehide', () => { if (!this.on && !this.pc) return; this.send({ type: 'session.close' }); void Server.end(this.pass, this.used(), false, true); }); }
  private standsBy = false; private used() { return Math.max(this.seconds, this.since ? Math.ceil((performance.now() - this.since) / 1000) : 0); }

  async open(before: { role: string; content: string }[], ev: LineEvents, as?: Role, led = false, how: { him?: boolean; sleeps?: boolean; /** another ear than the microphone */ ear?: MediaStream } = {}): Promise<string> {
    if (this.shut) await this.shut; if (this.pc) await this.close(); this.ev = ev; this.seconds = 0; this.since = 0;
    /* no voice for this device, or no server of ours at all (the page on the web): then nobody is asked for his microphone for nothing */ const no = Server.count && !Server.count.ok ? Server.count.why ?? '' : ''; if (/^(?:device|none|off)$/.test(no) && !(await Server.look())) return Server.count?.why || no;
    const ear = how.ear ?? (await Ear.open()); if (!ear) return 'mic'; this.ear = ear; this.own = !!how.ear;
    const pc = (this.pc = new RTCPeerConnection()), out = (this.out ||= new Audio()); out.autoplay = true; out.muted = false;
    pc.ontrack = (e) => { out.srcObject = e.streams[0] || new MediaStream([e.track]); void out.play().catch(() => undefined); this.listen(out.srcObject as MediaStream); if (!how.ear) Ear.mouth(out.srcObject as MediaStream); };
    this.ear.getAudioTracks().forEach((t) => pc.addTrack(t, this.ear!));
    const dc = (this.dc = pc.createDataChannel('oai-events')), gone = () => { if (this.on && this.pc === pc) this.lost('net'); }, started = new Promise<string>((ok) => { /* standing by, OpenAI's page doesn't say that `session.started` comes before the first word. The channel is open: then he's there, and nobody waits for him in vain */ dc.onopen = () => { if (this.standsBy) setTimeout(() => { if (this.pc === pc && !this.on) { this.sleeps = this.standsBy; ok(''); } }, 1500); }; dc.onmessage = (e) => { try { this.take(JSON.parse(e.data as string) as Any, ok); } catch { /* not for us */ } }; });
    dc.onclose = () => { trace('state', 'channel closed'); gone(); }; pc.oniceconnectionstatechange = () => trace('state', `ice ${pc.iceConnectionState}`); pc.onconnectionstatechange = () => { trace('state', pc.connectionState); if (/failed|closed/.test(pc.connectionState)) gone(); else if (pc.connectionState === 'disconnected') setTimeout(() => { if (pc.connectionState !== 'connected') gone(); }, 3000); };
    try {
      await pc.setLocalDescription(await pc.createOffer()); if (pc.iceGatheringState !== 'complete') await within(new Promise<void>((r) => pc.addEventListener('icegatheringstatechange', () => pc.iceGatheringState === 'complete' && r())), 2500, undefined);
      if (closing.size) await within(Promise.all([...closing]), 1800, []);
      const r = await Server.start(pc.localDescription!.sdp, before, as, led, how);
      // Closed while it was still opening: nobody would ever end it, and its pass would stay behind.
      if (this.pc !== pc) { if (r.pass) void Server.end(r.pass, 0, false); return 'gone'; } if (!r.ok || !r.sdp) { this.drop(); return r.why || 'voice'; } this.max = r.max || 600; this.led = !!r.led; this.standsBy = !!r.sleeps; this.pass = r.pass || ''; this.since = performance.now();
      await pc.setRemoteDescription({ type: 'answer', sdp: r.sdp });
      const why = await within(started, 12_000, 'net'); if (this.pc !== pc) return 'gone'; if (why) { await this.close(); return why; } this.on = true; return '';
    } catch { if (this.pc !== pc) return 'gone'; await this.close(); return 'net'; }
  }
  private take(e: Any, ok: (why: string) => void) {
    const t = e.type as string, ev = this.ev!; trace('< ' + t, e.delta ?? e.usage ?? e.error ?? (e.delegation as Any)?.id);
    /* it hears or talks: then it's awake, also when nobody said so (standby can be refused, and then it never slept) */ if (this.sleeps && /^session\.(?:input_transcript|output_transcript)\.delta$|^session\.delegation\.created$/.test(t)) this.sleeps = false;
    if (t === 'session.input_transcript.delta') ev.heard(String(e.delta || '')); else if (t === 'session.output_transcript.delta') ev.spoken(String(e.delta || ''));
    else if (t === 'session.delegation.created') ev.hand(String((e.delegation as Any)?.id || ''));
    else if (t === 'session.started') { this.sleeps = this.standsBy; ok(''); } else if (t === 'session.paused') this.sleeps = true; else if (t === 'session.resumed') this.sleeps = false;
    else if (t === 'session.usage.updated') this.seconds = Number((e.usage as Any)?.seconds) || this.seconds;
    else if (t === 'session.closed') { this.seconds = Number((e.usage as Any)?.seconds) || this.seconds; const mine = this.closed; this.closed = null; if (mine) mine(); else this.lost(String(e.reason || 'closed')); }
    else if (t === 'error') { console.warn('line', e.error); if (!this.on && !e.client_event_id) ok('voice'); }
  }
  private send(o: Any) { trace('> ' + o.type, o.content); if (this.dc?.readyState === 'open') this.dc.send(JSON.stringify({ event_id: `k${++this.n}`, ...o })); }
  private add(type: string, t: string, id: string | null = null) { for (const content of pieces(t)) this.send({ type, delegation_id: id || null, content }); }
  tell(t: string, id?: string | null) { this.add('session.commentary.append', t, id); }
  know(t: string, id?: string | null) { this.add('session.thinking.append', t, id); }
  /** An empty word for a delegation: it takes back the "okay, let me look" that would come by itself, and nothing is said. */
  quiet(id: string) { if (id) this.send({ type: 'session.thinking.append', delegation_id: id, content: '' }); }
  rule(t: string) { this.add('session.instructions.append', t); }
  hush(on: boolean) { if (this.out) this.out.muted = on; }
  mic(on: boolean) { this.ear?.getAudioTracks().forEach((t) => { t.enabled = on; }); }
  private listen(s: MediaStream) { try { this.ctx ||= new AudioContext(); const a = this.ctx.createAnalyser(); a.fftSize = 512; this.ctx.createMediaStreamSource(s).connect(a); this.meter = a; this.bits = new Uint8Array(a.fftSize); } catch { this.meter = null; } }
  level() { if (!this.meter) return 0; this.meter.getByteTimeDomainData(this.bits as Uint8Array<ArrayBuffer>); let m = 0; for (const x of this.bits) m = Math.max(m, Math.abs(x - 128)); return Math.min(1, m / 70); }
  sound() { return this.meter; }
  /** What comes out of the line, as a stream. */ stream(): MediaStream | null { return (this.out?.srcObject as MediaStream | null) ?? null; } private own = false;
  private lost(why: string) { const ev = this.ev, was = this.on; this.drop(); void Server.end(this.pass, this.used(), why !== 'net'); if (was) ev?.gone(why); }
  /** Lets go of the microphone and everything else. */
  private drop() { this.on = false; if (this.ear) { this.ear.getTracks().forEach((t) => t.stop()); this.ear = null; if (!this.own) Ear.close(); } this.dc && (this.dc.onmessage = this.dc.onclose = null); this.pc?.close(); this.pc = null; this.dc = null; this.meter = null; if (this.out) this.out.srcObject = null; }
  /** Two askings close it once: the end of a talk is never sent for the next one. */
  close(): Promise<void> { if (this.shut) return this.shut; const p: Promise<void> = this.end().finally(() => { this.shut = null; closing.delete(p); }); closing.add(p); return (this.shut = p); }
  private async end() {
    if (!this.pc) return; this.on = false; const pass = this.pass; const up = this.dc?.readyState === 'open'; this.mic(false); this.hush(true);
    const ok = up ? await within(new Promise<boolean>((r) => { this.closed = () => r(true); this.send({ type: 'session.close' }); }), 4000, false) : false; this.closed = null; const s = this.since ? this.used() : undefined; this.drop(); if (s !== undefined) await Server.end(pass, this.seconds && ok ? this.seconds : s, ok);
  }
}
