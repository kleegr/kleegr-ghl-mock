/** Writes down what somebody says into the microphone, with the browser's own listening. Nothing is kept. */
interface Ear { lang: string; continuous: boolean; interimResults: boolean; start: () => void; stop: () => void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null }
const ears = () => { if (typeof window === 'undefined') return undefined; const w = window as unknown as Record<string, (new () => Ear) | undefined>; return w.SpeechRecognition ?? w.webkitSpeechRecognition; };
export const canListen = () => !!ears();
/** The talking assistant keeps still while somebody speaks into the box. */
const hold = (on: boolean) => window.dispatchEvent(new CustomEvent('kl-hold', { detail: on }));

/** Hears until he stops talking, or until the way to stop that comes back is called. `over` tells why when it couldn't. */
export function listen(heard: (words: string) => void, over: (why?: string) => void): () => void {
  const Make = ears(); if (!Make) { over(); return () => undefined; }
  const ear = new Make(); let why: string | undefined, done = false; const end = () => { if (done) return; done = true; hold(false); over(why); };
  ear.lang = 'en-US'; ear.continuous = false; ear.interimResults = true;
  ear.onresult = (e) => heard(Array.from(e.results, (r) => r[0].transcript).join(' ').replace(/\s+/g, ' ').trim());
  ear.onerror = (e) => { if (/not-allowed|service-not-allowed/.test(e.error)) why = 'The microphone isn\'t allowed in this browser. Type it instead.'; else if (/audio-capture/.test(e.error)) why = 'There\'s no microphone here. Type it instead.'; else if (/network/.test(e.error)) why = 'It can\'t listen right now. Type it instead.'; else if (/no-speech/.test(e.error)) why = 'Nothing was heard. Press it again and talk.'; };
  ear.onend = end; hold(true); try { ear.start(); } catch { end(); }
  return () => { try { ear.stop(); } catch { end(); } };
}
