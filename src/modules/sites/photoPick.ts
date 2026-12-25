import { Boxes, Building2, Car, GraduationCap, Hammer, Home, Package, Palette, Scissors, ShoppingBag, UtensilsCrossed, Wrench, type LucideIcon } from 'lucide-react';

const PICK: [RegExp, LucideIcon][] = [[/build|construct|kitchen|bath|renov|roof|contract/i, Hammer], [/plumb|heat|cool|electric|repair|service|boiler|furnace|drain|leak|water|thermostat|panel|tune-up/i, Wrench], [/staff|warehouse|ship|wholesale|pack/i, Boxes], [/car|auto|leas|tire/i, Car], [/school|tutor|cours|lesson|learn/i, GraduationCap], [/food|cater|restaurant|bak|kitchen/i, UtensilsCrossed], [/hair|wig|salon|sew|tailor/i, Scissors], [/store|shop|cloth/i, ShoppingBag], [/print|design|paint|market/i, Palette], [/apartment|property|office|estate|insur|law|account|mortgage/i, Building2], [/order|deliver/i, Package]];
/** The thing that stands for these words. */
export const thingFor = (words: string): LucideIcon => PICK.find(([re]) => re.test(words))?.[1] ?? Home;
