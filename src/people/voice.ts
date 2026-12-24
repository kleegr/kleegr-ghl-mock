/** The door for a real voice on a call. Lane 6 hangs it in; without it the call plays in writing. */
export interface VoiceCall {
  /** Who picks up, what he knows and how he is. */ role: string; /** His first words. */ first: string; voice: 'woman' | 'man';
  /** What the visitor says, and what the other one says. done = the sentence is over. */
  heard: (text: string, done: boolean) => void; spoken: (text: string, done: boolean) => void;
  /** The line is gone, or he hung up. */ ended: (why: string) => void;
}
export interface CallVoice {
  /** A line of its own for this one call. false = no voice now. */
  open: (c: VoiceCall) => Promise<boolean>;
  close: () => void;
  mic?: (on: boolean) => void;
  /** Reads one line aloud, and comes back when it's spoken. For calls where nobody listens to the visitor. false = not now. */
  say?: (text: string, voice: 'woman' | 'man' | 'office') => Promise<boolean>;
  hush?: () => void;
}
export const callVoice = { now: null as CallVoice | null, use(v: CallVoice | null) { this.now = v; } };
