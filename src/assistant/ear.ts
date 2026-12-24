/* What it hears with. Two ways on the same screen: a microphone he holds, or the one in the screen itself.
   Everything runs through a small gate: only the voice that talks to it gets through, the hall around stays outside. */
export interface Mic { id: string; label: string; /** he holds it, close to his mouth */ hand: boolean; /** a word into it starts the talk, without a press */ wake: boolean; /** how loud a voice was when the team tried it, in dB */ voice?: number }
const KEY = 'kl.mic', HAND = /hand|wireless|lavalier|usb audio|usb pnp|shure|rode|røde|samson|fifine|tonor|behringer|karaoke|receiver|dynamic|focusrite|scarlett|yeti|audio-technica|sennheiser/i, OWN = /built|internal|array|realtek|display|webcam|camera|hdmi|monitor|touch|default/i;
export const isHand = (label: string) => HAND.test(label) && !OWN.test(label);
const read = (): Mic | null => { try { const x = JSON.parse(localStorage.getItem(KEY) || 'null') as Mic | null; return x && typeof x.id === 'string' ? x : null; } catch { return null; } };

let pick = read(), ctx: AudioContext | null = null, raw: MediaStream | null = null, src: MediaStreamAudioSourceNode | null = null, wait: DelayNode, gate: GainNode, lift: GainNode, tap: AnalyserNode, dest: MediaStreamAudioDestinationNode, clock: ReturnType<typeof setInterval> | undefined, letGo: ReturnType<typeof setTimeout> | undefined;
let now: { label: string; hand: boolean } = { label: '', hand: false }, users = 0, forced = false, opening: Promise<boolean> | null = null;
const bits = new Float32Array(1024), past: number[] = []; let level = -90, floor = -60, isOpen = false, up = 0, down = 0, since = 0, sum = 0, num = 0, strength = 1;
const db = (x: number) => 20 * Math.log10(Math.max(x, 1e-5));

/** The gate, fifty times a second. The hall is what's there most of the time, a voice stands out of it: far out of it when he holds the microphone, less when he stands in front of the screen. */
function look() {
  if (!ctx || !src) return; tap.getFloatTimeDomainData(bits); let s = 0; for (const x of bits) s += x * x; const v = db(Math.sqrt(s / bits.length)); level = level < v ? level * 0.35 + v * 0.65 : level * 0.8 + v * 0.2;
  past.push(level); if (past.length > 350) past.shift(); if (past.length % 10 === 0 || past.length === 350) { const l = [...past].sort((a, b) => a - b); floor = l[Math.floor(l.length * 0.2)]; }
  const own = Ear.speaks() > 0.04, over = (now.hand ? 11 : 6) + (own ? (now.hand ? 7 : 8) : 0), t = performance.now(), loudEnough = level > Math.max(floor + over, now.hand ? -46 : -58);
  if (loudEnough) { up++; down = 0; } else { down++; if (down > 4) up = 0; } const was = isOpen;
  if (!isOpen && up >= 3) { isOpen = true; since = t; } else if (isOpen && down > (now.hand ? 45 : 55)) isOpen = false;
  if (isOpen && loudEnough) { sum += level; num++; if (num > 400) { sum /= 2; num /= 2; } const want = Math.min(8, Math.max(0.7, 10 ** ((-21 - level) / 20))); strength += (want - strength) * 0.02; lift.gain.setTargetAtTime(strength, ctx.currentTime, 0.1); }
  const g = forced || isOpen ? 1 : now.hand ? 0.01 : 0.18; if (was !== isOpen || forced) gate.gain.setTargetAtTime(g, ctx.currentTime, isOpen || forced ? 0.008 : 0.06);
  if (isOpen && since && t - since > 550 && up > 12) { since = 0; Ear.voice(); }
}
async function plug(): Promise<boolean> {
  const fake = (globalThis as { klEar?: () => MediaStream }).klEar, ask = (id?: string, hand = false) => navigator.mediaDevices.getUserMedia({ audio: { ...(id ? { deviceId: { exact: id } } : {}), echoCancellation: true, noiseSuppression: true, autoGainControl: false, channelCount: 1 } }).then((s) => { now = { label: s.getAudioTracks()[0]?.label || '', hand }; return s; });
  let s: MediaStream; try { if (fake) { s = fake(); now = { label: 'recorded', hand: !!pick?.hand }; } else s = await (pick?.id ? ask(pick.id, pick.hand).catch(() => ask().then((x) => { now.hand = isHand(now.label); return x; })) : ask().then((x) => { now.hand = pick?.hand ?? isHand(now.label); return x; })); } catch { return false; }
  if (!ctx) { ctx = new AudioContext(); wait = ctx.createDelay(0.5); wait.delayTime.value = 0.13; gate = ctx.createGain(); gate.gain.value = 0.02; lift = ctx.createGain(); tap = ctx.createAnalyser(); tap.fftSize = 1024; dest = ctx.createMediaStreamDestination(); const low = ctx.createBiquadFilter(); low.type = 'highpass'; low.frequency.value = 110; low.connect(tap); low.connect(wait).connect(gate).connect(lift).connect(dest); (wait as DelayNode & { low?: AudioNode }).low = low; }
  void ctx.resume(); src?.disconnect(); raw?.getTracks().forEach((t) => t.stop()); raw = s; src = ctx.createMediaStreamSource(s); src.connect((wait as DelayNode & { low?: AudioNode }).low!); past.length = 0; isOpen = false; up = down = 0; strength = 1;
  s.getAudioTracks().forEach((t) => { t.onended = () => { if (raw === s) void again(); }; }); clock ||= setInterval(look, 20); Ear.changed(); return true;
}
/** The microphone was pulled out, or came back: the talk goes on with what's there. */
const again = () => (opening = plug().finally(() => { opening = null; }));
if (typeof navigator !== 'undefined') navigator.mediaDevices?.addEventListener?.('devicechange', () => { Ear.changed(); if (!raw || !pick?.id) return; void navigator.mediaDevices.enumerateDevices().then((l) => { const there = l.some((d) => d.kind === 'audioinput' && d.deviceId === pick!.id), on = raw!.getAudioTracks()[0]?.getSettings().deviceId === pick!.id; if (there !== on) void again(); }); });

export const Ear = {
  /** How loud its own voice is right now, so it never takes itself for him. */ speaks: () => 0 as number,
  /** Somebody really talks into it. */ voice: () => undefined as void,
  /** Another microphone, or a new list. */ changed: () => undefined as void,
  get mic() { return pick; }, get using() { return raw ? now : null; },
  /** A sound track of its own for one line. null = no microphone, or not allowed. */
  async open(): Promise<MediaStream | null> { clearTimeout(letGo); users++; const live = raw?.getAudioTracks().some((t) => t.readyState === 'live'); if (!live || (globalThis as { klEar?: unknown }).klEar) { if (!(await (opening ?? again()))) { users--; return null; } } sum = num = 0; return dest.stream.clone(); },
  /** The line is closed. The microphone stays ready for a moment, for the next one. */
  close() { users = Math.max(0, users - 1); if (users) return; forced = false; clearTimeout(letGo); letGo = setTimeout(() => { if (users || (pick?.wake && pick.hand)) return; Ear.off(); }, 6000); },
  off() { clearInterval(clock); clock = undefined; src?.disconnect(); src = null; raw?.getTracks().forEach((t) => { t.onended = null; t.stop(); }); raw = null; },
  /** Everything through, as long as he holds the button. */ force(on: boolean) { forced = on; if (ctx && !on) gate.gain.setTargetAtTime(isOpen ? 1 : 0.02, ctx.currentTime, 0.05); },
  /** What the team's page shows. */ now: () => ({ level, floor, open: isOpen, voice: num > 8 ? sum / num : undefined }),
  /** Too loud for the microphone in the screen: then he holds the button while he talks. */ get loud() { return !!raw && !now.hand && pick?.voice !== undefined && past.length > 100 && pick.voice - floor < 9; },
  async list(): Promise<{ id: string; label: string }[]> { return ((await navigator.mediaDevices?.enumerateDevices()) ?? []).filter((d) => d.kind === 'audioinput' && d.deviceId !== 'default' && d.deviceId !== 'communications').map((d) => ({ id: d.deviceId, label: d.label || 'Microphone' })); },
  async set(m: Mic | null) { pick = m; try { if (m) localStorage.setItem(KEY, JSON.stringify(m)); else localStorage.removeItem(KEY); } catch { /* only for now, then */ } if (raw || m) await again(); },
  /** Listens for the first word while nobody talks, when the team wants that. It costs nothing: the paid line opens only then. */
  async stay() { if (pick?.wake && pick.hand && !raw) await again(); },
};
