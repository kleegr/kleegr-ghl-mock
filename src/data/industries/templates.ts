/**
 * The row of templates on top of the screen: the same 16 as in the show videos, no others (Chaim, Dec 24, 1:28 PM).
 * In the order they stand: builders and home services, offices, then stores and the rest. `short` is two words at
 * most. `sign` is the drawn thing of the videos (show-screens/v3/strategy/things, same name), so the booth looks
 * like one; `icon` stands in until it's there. `also`: a second face of the same template, big or small.
 * `templates()` gives only the ones that are ready in INDUSTRIES. Any other trade the AI builds on the spot.
 */
import { industryOf } from '.';

export interface Template { key: string; short: string; sign: string; icon: string; also?: { key: string; short: string }[] }
export const TEMPLATES: Template[] = [
  { key: 'construction', short: 'Contractors', sign: 'house', icon: 'worker', also: [{ key: 'construction', short: 'With a crew' }, { key: 'solo-contractor', short: 'One man' }] },
  { key: 'home-services', short: 'Home services', sign: 'radiator', icon: 'flame' },
  { key: 'electricians', short: 'Electricians', sign: 'bulb', icon: 'plug' },
  { key: 'staffing', short: 'Staffing', sign: 'badges', icon: 'users' },
  { key: 'property-management', short: 'Property managers', sign: 'keyrack', icon: 'key' },
  { key: 'insurance', short: 'Insurance', sign: 'umbrella', icon: 'umbrella' },
  { key: 'accounting', short: 'Accounting', sign: 'calc', icon: 'calculator' },
  { key: 'medical-dental', short: 'Medical, dental', sign: 'tooth', icon: 'stethoscope' },
  { key: 'real-estate', short: 'Real estate', sign: 'sign', icon: 'home' },
  { key: 'mortgage', short: 'Mortgage', sign: 'percent', icon: 'bank' },
  { key: 'law-firm', short: 'Law firm', sign: 'law', icon: 'scale' },
  { key: 'auto-repair', short: 'Auto repair', sign: 'engine', icon: 'car' },
  { key: 'e-commerce', short: 'Online store', sign: 'cart', icon: 'package' },
  { key: 'retail', short: 'Stores', sign: 'storefront', icon: 'bag' },
  { key: 'restaurant', short: 'Restaurants', sign: 'dome', icon: 'food' },
  { key: 'salon-spa', short: 'Wig salon', sign: 'dryer', icon: 'scissors' },
];
export const templates = () => TEMPLATES.filter((t) => industryOf(t.key));
