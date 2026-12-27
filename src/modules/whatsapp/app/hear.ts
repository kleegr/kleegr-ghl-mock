/**
 * Records what somebody says into the chat: the sound for playing it back, how loud it was for the waves,
 * and the words, which the browser itself writes down while he speaks. Nothing is kept after the page closes.
 */
import { hush, silence } from './player';

export interface Take { secs: number; wave: number[]; url?: string; words: string }
export interface Recording { /** false = thrown away. */ stop: (send: boolean) => Promise<Take | null> }
interface Ear { lang: string; continuous: boolean; interimResults: boolean; start: () => void; stop: () => void; abort: () => void; onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null; onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null }
const Ears = () => { const w = window as unknown as Record<string, (new () => Ear) | undefined>; return w.SpeechRecognition ?? w.webkitSpeechRecognition; };
/** Can this browser write down what's said? */
export const canHear = () => typeof window !== 'undefined' && !!Ears();

/** No microphone here, or nobody allowed it: the note runs all the same, with its seconds and its waves, and goes out like any other. Only nobody hears words in it. */
export function runs(live: (x: { secs: number; level: number; words: string }) => void): Recording {
  const began = performance.now(), levels: number[] = [], beat = setInterval(() => { const t = (performance.now() - began) / 1000, level = Math.max(0.06, Math.abs(Math.sin(t * 3.1) * Math.sin(t * 1.3 + 0.6)) * 0.8); levels.push(level); live({ secs: t, level, words: '' }); }, 90);
  return { stop: async (send) => { clearInterval(beat); const n = 32; return send ? { secs: Math.max(1, Math.round((performance.now() - began) / 1000)), wave: Array.from({ length: n }, (_, i) => levels[Math.floor((i * levels.length) / n)] ?? 0.2), words: '' } : null; } };
}

export async function record(live: (x: { secs: number; level: number; words: string }) => void): Promise<Recording> {
  silence(); hush(true); let stream: MediaStream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch (e) { hush(false); throw e; }
  const began = performance.now(), chunks: Blob[] = [], levels: number[] = [], Rec = typeof MediaRecorder === 'undefined' ? undefined : MediaRecorder; let rec: MediaRecorder | undefined, sure = '', maybe = '', going = true, over: () => void = () => undefined; const done = new Promise<void>((r) => { over = r; });
  if (Rec) { rec = new Rec(stream); rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); }; rec.start(); }
  const Make = Ears(), ear = Make ? new Make() : undefined;
  if (ear) {
    ear.lang = 'en-US'; ear.continuous = true; ear.interimResults = true;
    ear.onresult = (e) => { maybe = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const r = e.results[i]; if (r.isFinal) sure += `${r[0].transcript} `; else maybe += r[0].transcript; } };
    ear.onend = () => { if (going) { sure = `${sure}${maybe ? `${maybe} ` : ''}`; maybe = ''; try { ear.start(); return; } catch { /* it's closed */ } } over(); }; ear.onerror = (e) => { if (/not-allowed|service|audio-capture|network/.test(e.error)) { going = false; over(); } };
    try { ear.start(); } catch { over(); }
  } else over();
  const ctx = new AudioContext(), node = ctx.createAnalyser(), room = new Uint8Array(512); node.fftSize = 512; ctx.createMediaStreamSource(stream).connect(node);
  const beat = setInterval(() => { node.getByteTimeDomainData(room); let top = 0; for (const x of room) top = Math.max(top, Math.abs(x - 128)); const level = Math.min(1, top / 58); levels.push(level); live({ secs: (performance.now() - began) / 1000, level, words: `${sure}${maybe}`.trim() }); }, 90);
  return {
    stop: async (send) => {
      clearInterval(beat); going = false; const secs = (performance.now() - began) / 1000, sound = new Promise<Blob | undefined>((r) => { if (!rec || rec.state === 'inactive') return r(undefined); rec.onstop = () => r(new Blob(chunks, { type: rec!.mimeType })); rec.stop(); });
      if (!send) { ear?.abort(); void sound; stream.getTracks().forEach((t) => t.stop()); void ctx.close(); hush(false); return null; }
      const blob = await sound; stream.getTracks().forEach((t) => t.stop()); void ctx.close(); try { ear?.stop(); } catch { /* over already */ }
      // the last words come a moment after the last sound
      await Promise.race([done, new Promise((r) => setTimeout(r, 1500))]); hush(false);
      const n = 32, wave = Array.from({ length: n }, (_, i) => { const a = Math.floor((i * levels.length) / n), b = Math.max(a + 1, Math.floor(((i + 1) * levels.length) / n)); return Math.max(0.08, ...levels.slice(a, b)); });
      return { secs: Math.max(1, Math.round(secs)), wave, url: blob?.size ? URL.createObjectURL(blob) : undefined, words: `${sure}${maybe}`.replace(/\s+/g, ' ').trim() };
    },
  };
}
