/** What the /check page tries, each one for real, and the one sentence it says about it. */
import { Server } from '@/assistant/server';
import { browser, LOWEST } from './browser';
import { here } from './device';
import { isFull } from './full';
import type { Kept } from './saved';

export interface Result { good: boolean; say: string }
export type Net = 'good' | 'slow' | 'off' | 'dead' | 'theirs' | 'door' | 'none';

/** The picture: does it stand upright, and is it a tall one. */
export function picture(sw = screen.width, sh = screen.height, k = devicePixelRatio || 1, full = isFull()): Result {
  const size = `${Math.round(sw * k)} x ${Math.round(sh * k)}`;
  if (sw >= sh) return { good: false, say: `The picture lies on its side (${size}). ${here('Turn it in Windows. 1: Settings, System, Display. 2: Display orientation, Portrait, Keep changes. Upside down now? Take Portrait (flipped).', 'Turn it: Settings, Display, Rotation, 90. Upside down now? Take 270.')} On a laptop it stays like this, that's fine.` };
  if ((sh / sw < 1.55 || sh / sw > 1.95) && here('w', '') === 'w') return { good: false, say: `Upright, but it doesn't fill the screen (${size}). In Windows: Settings, System, Display, Display resolution. Take the one that says Recommended.` };
  return { good: true, say: `Upright, ${size}, shown at ${Math.round(k * 100)} percent. ${full ? 'Full screen.' : 'Full screen comes with the button below.'}` };
}

/** Does our own address answer, how fast, and is it really us who answers. */
export async function net(get: typeof fetch = fetch, online = () => navigator.onLine !== false, most = 8000): Promise<{ is: Net; ms: number }> {
  if (!online()) return { is: 'off', ms: 0 }; const took: number[] = [];
  for (let i = 0; i < 3; i++) {
    const t = performance.now(), stop = new AbortController(), out = setTimeout(() => stop.abort(), most); let r: Response;
    try { r = await get('/api/talk', { method: 'POST', redirect: 'manual', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: '{"do":"look"}', signal: stop.signal }); } catch { return { is: online() ? 'dead' : 'off', ms: Math.round(performance.now() - t) }; } finally { clearTimeout(out); }
    if (!(r.headers.get('content-type') ?? '').includes('json')) return { is: r.type === 'opaqueredirect' ? 'theirs' : r.status === 401 || r.status === 403 ? 'door' : r.status === 404 || r.status === 405 ? 'none' : 'theirs', ms: Math.round(performance.now() - t) };
    took.push(performance.now() - t);
  }
  const ms = Math.round(took.sort((a, b) => a - b)[1]); return { is: ms > 1200 ? 'slow' : 'good', ms };
}
export function netSays({ is, ms }: { is: Net; ms: number }): Result {
  const quick = `${(ms / 1000).toFixed(1)} seconds for an answer`;
  if (is === 'good') return { good: true, say: `It's there and quick: ${quick}.` }; if (is === 'none') return { good: true, say: `The internet is there: ${quick}.` };
  if (is === 'slow') return { good: false, say: `It's there, but slow: ${quick}. The demo runs, the talking may stop and start. A phone's hotspot may be better.` };
  if (is === 'off') return { good: false, say: `No Wi-Fi. ${here('Press the Wi-Fi sign at the bottom right in Windows and pick the hall\'s Wi-Fi.', 'Settings, Wi-Fi, pick the hall\'s Wi-Fi.')} The demo runs without it, only the talking waits.` };
  if (is === 'door') return { good: false, say: 'Our own address wants to know who you are. Press Sign in, and you come back here.' };
  if (is === 'theirs') return { good: false, say: 'The Wi-Fi wants you to sign in first. Open any website once, sign in, and come back here.' };
  return { good: false, say: 'The Wi-Fi is on, but nothing comes through. Most of the time it wants you to sign in first: open any website once, sign in, and come back here.' };
}

/** May this screen talk? Opened as /check#booth it's let in, while the server lets screens in. */
export async function mayTalk(): Promise<Result> {
  const ok = await Server.look(), why = Server.count?.why, left = Server.count?.left; if (ok) return left !== undefined && left < 60 ? { good: false, say: 'Yes, but the talking for today is used up. Tell the one who looks after the demo.' } : { good: true, say: 'Yes, this screen may talk. After the start, press the round light once and say hello.' };
  return why === 'off' ? { good: false, say: 'The talking is switched off right now. Tell the one who looks after the demo.' } : why === 'device' ? { good: false, say: 'Not yet: this screen has to be let in once. Tell the one who looks after the demo.' } : { good: false, say: 'I can\'t ask without the internet. Get that row green first.' };
}
export function thisBrowser(ua?: string): Result {
  const b = browser(ua); if (!b.fits) return { good: false, say: `${b.name} is the wrong one for this. Open the same address in Chrome or Edge.` };
  return b.version >= LOWEST ? { good: true, say: `${b.name} ${b.version}. New enough.` } : { good: false, say: `${b.name} ${b.version} is too old, the pages would fall together. ${here(`In ${b.name}: the three dots at the top right, Help, About. It updates itself, then press Relaunch.`, 'Open the Play Store, search for Chrome, press Update.')}` };
}
export function keptSays(k: Kept): Result {
  if (k.off) return { good: false, say: 'This browser can\'t keep the demo. Open it in Chrome or Edge, in a normal window, not a private one.' }; const n = `${k.have} of ${k.all} files`;
  if (k.all && k.have >= k.all) return { good: true, say: `All of it is on this computer: ${n}. It opens without internet, also after a restart.` };
  return { good: false, say: k.stuck ? `It stopped at ${k.all ? n : 'the first file'}. It needs the internet for a minute and goes on by itself.` : k.all ? `${n} so far. Leave this page open until it's green.` : 'It\'s just beginning. Leave this page open until it\'s green.' };
}

/** Three notes, going up. */
export async function chime(): Promise<void> {
  const c = new AudioContext(); await c.resume(); const t = c.currentTime + 0.05;
  [523, 659, 784].forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0, t + i * 0.32); g.gain.linearRampToValueAtTime(0.5, t + i * 0.32 + 0.03); g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.32 + 0.55); o.connect(g).connect(c.destination); o.start(t + i * 0.32); o.stop(t + i * 0.32 + 0.6); });
  await new Promise((r) => setTimeout(r, 1500)); void c.close();
}
/** Three seconds out of the microphone, played back. */
export async function repeat(s: MediaStream, ms = 3000): Promise<void> {
  const bits: Blob[] = [], r = new MediaRecorder(s), over = new Promise<void>((ok) => { r.onstop = () => ok(); }); r.ondataavailable = (e) => { if (e.data.size) bits.push(e.data); }; r.start(); await new Promise((x) => setTimeout(x, ms)); r.stop(); await over;
  const url = URL.createObjectURL(new Blob(bits, { type: r.mimeType })), a = new Audio(url); await new Promise<void>((ok) => { a.onended = a.onerror = () => ok(); void a.play().catch(() => ok()); setTimeout(ok, ms + 2500); }); URL.revokeObjectURL(url);
}
