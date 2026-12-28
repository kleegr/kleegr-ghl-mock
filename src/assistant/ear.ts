/* What it hears with. Two ways on the same screen: a microphone he holds, or the one in the screen itself.
   Everything runs through a small gate: only the voice that talks to it gets through, the hall around stays outside. */
import { gateFor, type Heard } from './gate';

export interface Mic { id: string; label: string; /** he holds it, close to his mouth */ hand: boolean; /** a word into it starts the talk, without a press */ wake: boolean; /** how loud a voice was when the team tried it, in dB */ voice?: number }
const KEY = 'kl.mic', HAND = /hand|wireless|lavalier|usb audio|usb pnp|shure|rode|røde|samson|fifine|tonor|behringer|karaoke|receiver|dynamic|focusrite|scarlett|yeti|audio-technica|sennheiser/i, OWN = /video ?mic|shotgun|built|internal|array|realtek|display|webcam|camera|hdmi|monitor|touch|default/i;
export const isHand = (label: string) => HAND.test(label) && !OWN.test(label);
const read = (): Mic | null => { try { const x = JSON.parse(localStorage.getItem(KEY) || 'null') as Mic | null; return x && typeof x.id === 'string' ? x : null; } catch { return null; } };

let pick = read(), ctx: AudioContext | null = null, raw: MediaStream | null = null, src: MediaStreamAudioSourceNode | null = null, low: BiquadFilterNode, gate: AudioWorkletNode | null = null, dest: MediaStreamAudioDestinationNode, letGo: ReturnType<typeof setTimeout> | undefined;
let now: { label: string; hand: boolean } = { label: '', hand: false }, users = 0, opening: Promise<boolean> | null = null, heard: Heard = { level: -90, floor: -60, open: false, blocks: 0 };
const mouths: AudioNode[] = [], tell = (m: { fresh?: boolean; hand?: boolean; forced?: boolean; count?: boolean; ends?: number }) => gate?.port.postMessage(m);
async function plug(): Promise<boolean> {
  const fake = (globalThis as { klEar?: () => MediaStream }).klEar, ask = (id?: string, hand = false) => navigator.mediaDevices.getUserMedia({ audio: { ...(id ? { deviceId: { exact: id } } : {}), echoCancellation: true, noiseSuppression: true, autoGainControl: false, channelCount: 1 } }).then((s) => { now = { label: s.getAudioTracks()[0]?.label || '', hand }; return s; });
  let s: MediaStream; try { if (fake) { s = fake(); now = { label: 'recorded', hand: !!pick?.hand }; } else s = await (pick?.id ? ask(pick.id, pick.hand).catch(() => ask().then((x) => { now.hand = isHand(now.label); return x; })) : ask().then((x) => { now.hand = pick?.hand ?? isHand(now.label); return x; })); } catch { return false; }
  if (!ctx) {
    ctx = new AudioContext(); dest = ctx.createMediaStreamDestination(); low = ctx.createBiquadFilter(); low.type = 'highpass'; low.frequency.value = 110;
    try { gate = await gateFor(ctx); gate.port.onmessage = (m: MessageEvent<Heard>) => { heard = m.data; if (heard.talks) Ear.voice(); if (heard.says) Ear.says(heard.says === 'on'); }; low.connect(gate, 0, 0); gate.connect(dest); } catch { low.connect(dest); } // no gate, then everything through
  }
  void ctx.resume(); src?.disconnect(); raw?.getTracks().forEach((t) => t.stop()); raw = s; src = ctx.createMediaStreamSource(s); src.connect(low); heard = { level: -90, floor: -60, open: false, blocks: 0 }; tell({ hand: now.hand, fresh: true });
  s.getAudioTracks().forEach((t) => { t.onended = () => { if (raw === s) void again(); }; }); Ear.changed(); return true;
}
/** The microphone was pulled out, or came back: the talk goes on with what's there. */
const again = () => (opening = plug().finally(() => { opening = null; }));
if (typeof navigator !== 'undefined') navigator.mediaDevices?.addEventListener?.('devicechange', () => { Ear.changed(); if (!raw || !pick?.id) return; void navigator.mediaDevices.enumerateDevices().then((l) => { const there = l.some((d) => d.kind === 'audioinput' && d.deviceId === pick!.id), on = raw!.getAudioTracks()[0]?.getSettings().deviceId === pick!.id; if (there !== on) void again(); }); });

export const Ear = {
  /** What the AI says, so it never takes its own voice for him. */ mouth(s: MediaStream) { if (!ctx || !gate || !s.getAudioTracks().length) return; const n = ctx.createMediaStreamSource(s); n.connect(gate, 0, 1); s.getAudioTracks()[0].addEventListener('ended', () => n.disconnect()); mouths.splice(0).forEach((m) => m.disconnect()); mouths.push(n); },
  /** Somebody really talks into it. */ voice: () => undefined as void,
  /** He begins a word, or he's still for a moment (ms) after what he said. */ says: (_on: boolean) => undefined as void, ends(ms: number) { tell({ ends: ms / 1000 }); },
  /** Another microphone, or a new list. */ changed: () => undefined as void,
  get mic() { return pick; }, get using() { return raw ? now : null; },
  /** A sound track of its own for one line. null = no microphone, or not allowed. `plain`: without the gate, straight from the microphone, only what the browser itself takes out (its own voice, the noise): the one mind hears by itself who means it, and the gate let him in 3.5 seconds late when he talked into its answer (Dec 27, 7:15 PM). */
  async open(plain = false): Promise<MediaStream | null> { clearTimeout(letGo); users++; const live = raw?.getAudioTracks().some((t) => t.readyState === 'live'); if (!live || (globalThis as { klEar?: unknown }).klEar) { if (!(await (opening ?? again()))) { users--; return null; } } tell({ count: true }); return plain && raw ? raw.clone() : dest.stream.clone(); },
  /** The line is closed. The microphone stays ready for a moment, for the next one. */
  close() { users = Math.max(0, users - 1); if (users) return; tell({ forced: false }); clearTimeout(letGo); letGo = setTimeout(() => { if (users || (pick?.wake && pick.hand)) return; Ear.off(); }, 6000); },
  off() { src?.disconnect(); src = null; raw?.getTracks().forEach((t) => { t.onended = null; t.stop(); }); raw = null; },
  /** Everything through, as long as he holds the button. */ force(on: boolean) { tell({ forced: on }); },
  /** What the team's page shows. */ now: () => heard,
  /** Too loud for the microphone in the screen: then he holds the button while he talks. */ get loud() { return !!raw && !now.hand && pick?.voice !== undefined && heard.blocks > 100 && pick.voice - heard.floor < 9; },
  async list(): Promise<{ id: string; label: string }[]> { return ((await navigator.mediaDevices?.enumerateDevices()) ?? []).filter((d) => d.kind === 'audioinput' && d.deviceId !== 'default' && d.deviceId !== 'communications').map((d) => ({ id: d.deviceId, label: d.label || 'Microphone' })); },
  async set(m: Mic | null) { pick = m; try { if (m) localStorage.setItem(KEY, JSON.stringify(m)); else localStorage.removeItem(KEY); } catch { /* only for now, then */ } if (raw || m) await again(); },
  /** Listens for the first word while nobody talks, when the team wants that. It costs nothing: the paid line opens only then. */
  async stay() { if (pick?.wake && pick.hand && !raw) await again(); },
};
