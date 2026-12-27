/**
 * The one small line about keeping (Chaim's answer 10, Dec 27, 1:25 PM: "2"). SHOW gives it its place and its size, the words and the press stand here. One press, and nothing of him is kept; he sees that it was done.
 * Saying it or writing it ("don't save this") does the same, and then this line changes too.
 */
import { byPress } from '@/frame/steady';
import { Learn, useKeeps } from './index';

export function Saves({ className }: { className?: string }) {
  const keeps = useKeeps((s) => s.keeps);
  return <p className={className} data-saves={keeps || undefined}>{keeps ? <>We save this talk so our team can help you. <button type="button" data-tour="learn.nothing" style={{ minHeight: 44, padding: '0 6px', textDecoration: 'underline', background: 'none', border: 0, font: 'inherit', color: 'inherit', pointerEvents: 'auto' }} {...byPress(() => Learn.nothing())}>Don{'\u2019'}t save</button></> : 'Nothing of this talk is saved.'}</p>;
}
