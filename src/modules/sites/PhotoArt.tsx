/** A quiet drawing in the place of a photo: things of the trade, never people. */
import { Boxes, Building2, Car, GraduationCap, Hammer, Home, Package, Palette, Scissors, ShoppingBag, UtensilsCrossed, Wrench, type LucideIcon } from 'lucide-react';

const PICK: [RegExp, LucideIcon][] = [[/build|construct|kitchen|bath|renov|roof|contract/i, Hammer], [/plumb|heat|cool|electric|repair|service|boiler|furnace|drain|leak|water|thermostat|panel|tune-up/i, Wrench], [/staff|warehouse|ship|wholesale|pack/i, Boxes], [/car|auto|leas|tire/i, Car], [/school|tutor|cours|lesson|learn/i, GraduationCap], [/food|cater|restaurant|bak|kitchen/i, UtensilsCrossed], [/hair|wig|salon|sew|tailor/i, Scissors], [/store|shop|cloth/i, ShoppingBag], [/print|design|paint|market/i, Palette], [/apartment|property|office|estate|insur|law|account|mortgage/i, Building2], [/order|deliver/i, Package]];
export function PhotoArt({ words, color, height = 220 }: { words: string; color: string; height?: number }) {
  const Icon = PICK.find(([re]) => re.test(words))?.[1] ?? Home;
  return (
    <div className="relative flex w-full items-center justify-center overflow-hidden rounded-xl" style={{ height, background: `linear-gradient(120deg, ${color}22, ${color}55)` }} aria-hidden>
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 400 200"><circle cx="330" cy="40" r="90" fill={color} opacity="0.120" /><path d="M0 160 Q100 110 200 150 T400 130 V200 H0 Z" fill={color} opacity="0.200" /></svg>
      <Icon size={Math.round(height / 3.4)} strokeWidth={1.300} style={{ color }} className="relative" />
    </div>
  );
}
