/** A quiet drawing in the place of a photo: things of the trade, never people. Or what he made in Creator Studio (`design:` and its id). */
import { Made } from '../studio/design';
import { thingFor } from './photoPick';
import { PrintArt } from './PrintArt';

export function PhotoArt({ words, color, height = 220 }: { words: string; color: string; height?: number }) {
  if (words.startsWith('design:')) return <Made id={words.slice(7)} height={height} />;
  if (words.startsWith('print:')) return <PrintArt spec={words.slice(6)} ink={color} height={height} />;
  const Icon = thingFor(words);
  return (
    <div className="relative flex w-full items-center justify-center overflow-hidden rounded-xl" style={{ height, background: `linear-gradient(120deg, ${color}22, ${color}55)` }} aria-hidden>
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 400 200"><circle cx="330" cy="40" r="90" fill={color} opacity="0.120" /><path d="M0 160 Q100 110 200 150 T400 130 V200 H0 Z" fill={color} opacity="0.200" /></svg>
      <Icon size={Math.round(height / 3.4)} strokeWidth={1.300} style={{ color }} className="relative" />
    </div>
  );
}
