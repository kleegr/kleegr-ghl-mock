/** What he knows about all of Kleegr, one card per feature. The cards themselves are written elsewhere (src/know); whoever has them gives them in here, and without them the talk works all the same. */
export interface Cards {
  /** The one or two cards that fit what he's just saying, each at most 480 tokens; nothing when none really fits. `before` = what the character said last ("and from a house phone?" hangs on it). */ hears?(words: string, before?: string): { id: string; text: string }[];
  /** The best few for the thinking part, one plain text. */ for?(words: string, before?: string): string;
}
let have: Cards = {};
export const knows_ = (c: Cards) => { have = c; };
/** A question about what Kleegr is or can, or how it's done. An order or a hello needs no card. */
const ASKS = /\?|\b(can|could|does|do|is|are|will|would|what|how|which|who|when|where|why|if|any|about|vos|vi|tsi|ken|ken men)\b/i;
export const cards = {
  hears(words: string, before = ''): { id: string; text: string }[] { if (words.trim().split(/\s+/).length < 3 || !ASKS.test(words)) return []; try { return (have.hears?.(words, before) ?? []).slice(0, 2); } catch { return []; } },
  for(words: string, before = ''): string { if (!words.trim()) return ''; try { return (have.for?.(words, before) ?? '').slice(0, 9000); } catch { return ''; } },
};
