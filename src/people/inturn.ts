/**
 * A spoken call, sentence by sentence. The words of the voice are here at once, what he said comes over the line a moment
 * later, often when the answer to it has begun already. Here his words get their place above that answer.
 */
type Out = (words: string, done: boolean) => void;
export interface InTurn { /** a piece of what he said */ he: (piece: string) => void; /** a piece of what the voice says */ it: (piece: string) => void; /** it's quiet: whatever is still open is a whole sentence now */ all: () => void; /** what's still open, his first */ open: () => string; /** The voice only said "hello?" once more, nobody owes it an answer. */ again: () => void }
/** "Mm-hmm.You're first": two answers in a row get their space. */
const gap = (was: string, x: string) => (/[.!?]$/.test(was) && /^[A-Z"']/.test(x) ? ` ${x}` : x), whole = (s: string) => /[.!?]["']?\s*$/.test(s), asks = (s: string) => /\?["']?\s*$/.test(s);
/** So long after the voice began, his words can still belong to the question before. */
const LATE = 4000;
export function inTurn(o: { heard: (words: string, done: boolean, /** above her last sentence */ above?: boolean) => void; spoken: Out; tidy?: (s: string) => string; clock?: () => number; soon?: (f: () => void, ms: number) => () => void }): InTurn {
  const tidy = o.tidy ?? ((s) => s.trim()), now = o.clock ?? (() => performance.now()), soon = o.soon ?? ((f, ms) => { const t = setTimeout(f, ms); return () => clearTimeout(t); });
  let his = '', mine = '', /** she began this sentence */ since = -1e9, /** her last piece */ lastIt = -1e9, /** her questions since he said something */ owed = 0, /** where a new sentence began after a question and a breath */ cut = 0, cutAt = -1e9, above = false, aboveTill = -1e9, stop = () => {};
  const he = () => { stop(); const x = tidy(his), up = above && !mine.trim(); his = ''; if (x) { o.heard(x, true, up); owed = 0; if (above) aboveTill = now() + 1500; } above = false; };
  const it = () => { const x = tidy(mine); mine = ''; cut = 0; if (x) { o.spoken(x, true); if (asks(x)) owed++; } };
  return {
    he(piece) {
      if (!piece) return;
      if (!his.trim()) above = now() < aboveTill || (now() - since < LATE && (mine.trim() ? owed > 0 : owed > 1));
      if (!his.trim() && !above && cut && mine.length > cut && now() - cutAt < LATE) { const rest = mine.slice(cut), at = cutAt; mine = mine.slice(0, cut); it(); mine = rest; since = at; above = true; }
      his += gap(his, piece);
      if (!above) { o.heard(tidy(his), false); return; }
      stop(); stop = soon(() => { he(); if (mine.trim()) o.spoken(tidy(mine), false); }, 450);
    },
    it(piece) {
      if (!piece) return;
      // he answered while her question was still open: that one is over, and this is a new sentence. The same after a real pause
      if (mine.trim() && whole(mine) && ((his.trim() && !above) || now() - lastIt > 1500)) { it(); if (his.trim()) he(); }
      if (!mine.trim()) { since = now(); if (his.trim() && !above) { if (whole(his)) he(); else { above = true; stop(); stop = soon(() => { he(); if (mine.trim()) o.spoken(tidy(mine), false); }, 450); } } }
      if (mine.trim() && asks(mine) && now() - lastIt > 350) { cut = mine.length; cutAt = now(); }
      lastIt = now(); mine += gap(mine, piece); o.spoken(tidy(mine), false);
    },
    all() { if (his.trim() && mine.trim() && !above) { it(); he(); } else { he(); it(); } },
    open: () => [his, mine].filter((x) => x.trim()).join(' '),
    again() { owed = 0; aboveTill = -1e9; },
  };
}
