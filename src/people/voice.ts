/** The door for a real voice on a call. Lane 6 hangs it in; without it the call plays in writing. */
export interface VoiceCall {
  /** 'office' = the business's own phone AI, and the visitor is the customer who calls. */ kind?: 'office' | 'person';
  /** The phone AI wants to do something: he took a time, or said what he needs. What was agreed, in its words. Gives back one sentence of what really happened, '' = nothing. */ act?: (said: string) => Promise<string>;
  /** Who picks up, what he knows and how he is. */ role: string; /** His first words. */ first: string; voice: 'woman' | 'man';
  /** What the visitor says, and what the other one says. done = the sentence is over. */
  heard: (text: string, done: boolean, /** His words came late: they stand above the sentence that answers them. */ above?: boolean) => void; spoken: (text: string, done: boolean) => void;
  /** The line is gone, or he hung up. */ ended: (why: string) => void;
}
export interface CallVoice {
  /** A line of its own for this one call. false = no voice now. */
  open: (c: VoiceCall) => Promise<boolean>;
  close: () => void;
  mic?: (on: boolean) => void;
  /** Reads one line aloud, and comes back when it's spoken. For calls where nobody listens to the visitor. false = not now. */
  say?: (text: string, voice: 'woman' | 'man' | 'office', /** Upset, in a hurry: how it's said. */ how?: string) => Promise<boolean>;
  /** Gets a line that comes soon ready, so nobody waits for it. */
  ready?: (text: string, voice: 'woman' | 'man' | 'office', how?: string) => void;
  hush?: () => void;
  /** One sentence in the middle of a call: she knows it from now on, or says it right now. */
  know?: (words: string) => void; tell?: (words: string) => void;
}
let hung: CallVoice | null = null;
/** `off`: only one voice talks in the whole room, and it isn't this one (src/mind). The call stands on the screen in writing. */
export const callVoice = { off: false, get now(): CallVoice | null { return this.off ? null : hung; }, use(v: CallVoice | null) { hung = v; } };
/** Opens the line for a call, and never lets a phone ring forever: a microphone nobody allowed or a dead net counts as no voice, and a line that comes too late is closed again. */
export function openVoice(c: VoiceCall, most = 9000): Promise<boolean> {
  const v = callVoice.now; if (!v) return Promise.resolve(false); let late = false;
  const open = v.open({ ...c, heard: (t, d, up) => { if (!late) c.heard(t, d, up); }, spoken: (t, d) => { if (!late) c.spoken(t, d); }, ended: (why) => { if (!late) c.ended(why); } }).then((ok) => { if (ok && late) v.close(); return ok; }, () => false);
  return Promise.race([open, new Promise<boolean>((r) => setTimeout(() => r(false), most))]).then((ok) => { late = !ok; return ok; });
}
