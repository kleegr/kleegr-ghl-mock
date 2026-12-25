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
/** Put on a button: <button {...usePress(go)}>. The AI's hand and a keyboard press it too. */
export function usePress(go: () => void) {
  // the click of that same finger comes later, on a slow computer or when he holds it there much later: it did its work already. A key (detail 0) and the AI's hand only click
  return { onPointerDown: (e: PointerEvent) => { if (e.isTrusted && !e.button) go(); }, onClick: (e: MouseEvent) => { if (!e.isTrusted || !e.detail) go(); } };
}
