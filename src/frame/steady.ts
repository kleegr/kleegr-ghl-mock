/**
 * What one presses never moves under his finger (CHECK.md, 96). Three things belong together, in every design of the bottom part:
 * the row of answers has a fixed place and a fixed height, whatever the AI says above it; answers that just came can't be pressed for
 * half a second (he aimed at what stood there before); and a press counts the moment the finger is down, not when it goes up.
 */
import { useEffect, useState, type MouseEvent, type PointerEvent } from 'react';

export const HOLD = 500;
/** True for half a second after the answers changed. On the row as data-fresh={fresh || undefined}, frame.css does the rest. */
export function useFresh(answers: string): boolean {
  const [seen, setSeen] = useState(answers);
  useEffect(() => { if (seen === answers) return; const x = setTimeout(() => setSeen(answers), HOLD); return () => clearTimeout(x); }, [answers, seen]);
  return seen !== answers;
}
let waits = false;
/** First the button answers, then it does its work: a new piece can take a weak screen half a second, and until then nothing would be drawn, not even the press. A second finger in between counts as the same one. */
function soon(go: () => void): void { if (waits) return; waits = true; const now = () => { if (!waits) return; waits = false; go(); }; requestAnimationFrame(() => setTimeout(now)); setTimeout(now, 90); /* no picture is drawn: it goes on anyway */ }
/** Put on a button: <button {...byPress(go)}>. The AI's hand and a keyboard press it too. */
export function byPress(go: () => void) {
  // the click of that same finger comes later, on a slow computer or when he holds it there much later: it did its work already. A key (detail 0) and the AI's hand only click
  return { onPointerDown: (e: PointerEvent) => { if (e.isTrusted && !e.button) soon(go); }, onClick: (e: MouseEvent) => { if (!e.isTrusted || !e.detail) go(); } };
}
/** Its old name. It never was a hook: nothing breaks when it's called only sometimes. */
export const usePress = byPress;
