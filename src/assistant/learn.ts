import { LiveLine } from './line';
import { LINES, Sounds, type Kind, type One } from './sounds';

/**
 * He learns his hellos: the real voice says each of them once, nobody hears it, and they stay on this device. About a minute and a half of the line, 8 cents, once for a device (a test never does it).
 * It needs no microphone: the line gets a track without a sound. Something goes wrong: he simply learns them the next time.
 */
export async function learn(log: (what: string, data?: unknown) => void = () => undefined): Promise<boolean> {
  if (Sounds.any || typeof MediaRecorder === 'undefined') return false; let c: AudioContext; try { c = new AudioContext(); } catch { return false; }
  const line = new LiveLine(), dest = c.createMediaStreamDestination(), got: Partial<Record<Kind, One[]>> = {}, pause = (ms: number) => new Promise<void>((r) => setTimeout(r, ms)); let said = '', gone = false;
  try {
    const why = await line.open([{ role: 'developer', content: '[page] Nobody is here yet. You record a few of your own sentences now. Each time you get one, say exactly that, word for word, awake and friendly, with nothing before it and nothing after it. Until then not a sound.' }], { heard: () => undefined, spoken: (t) => { said += t; }, hand: (id) => line.quiet(id), gone: () => { gone = true; } }, undefined, false, { him: true, ear: dest.stream }); if (why) { log('learns later', why); return false; } line.hush(true); await pause(500);
    for (const [k, l] of Object.entries(LINES) as [Kind, string[]][]) for (const t of l) {
      if (gone) break; const s = line.stream(); if (!s) break; const kind = ['audio/webm;codecs=opus', 'audio/mp4'].find((x) => MediaRecorder.isTypeSupported(x)), rec = new MediaRecorder(s, kind ? { mimeType: kind } : undefined), bits: Blob[] = [], done = new Promise<void>((r) => { rec.onstop = () => r(); }); rec.ondataavailable = (e) => { bits.push(e.data); }; said = ''; rec.start(); const t0 = performance.now(); let from = 0, to = 0;
      line.rule(`[page] Say now, exactly: "${t}"`); const last = t.toLowerCase().match(/[a-z']+/g)!.slice(-2);
      for (let calm = 0; performance.now() - t0 < 9000 && !gone;) { await pause(20); const at = (performance.now() - t0) / 1000; if (line.level() > 0.05) { from ||= at; to = at; calm = 0; } else if (from && last.every((w) => said.toLowerCase().includes(w)) && ++calm > 25) break; }
      rec.stop(); await done; const words = (x: string) => x.toLowerCase().match(/[a-z']+/g) ?? []; if (from && Math.abs(words(said).length - words(t).length) < 2) (got[k] ??= []).push({ t, data: await new Blob(bits).arrayBuffer(), from: Math.max(0, from - 0.18), to: to + 0.35 }); else log('said it another way', said); await pause(250);
    }
  } catch (e) { log('learning broke off', String(e)); } finally { await line.close(); void c.close(); }
  if (!got.hello?.length) return false; await Sounds.learned(got); log('learned', Object.values(got).flat().length); return true;
}
