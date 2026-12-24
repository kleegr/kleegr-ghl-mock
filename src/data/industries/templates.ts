/**
 * The row of templates on top of the screen, in the order they stand: builders, home services and offices
 * first, stores and the rest after them. These are the 16 Chaim picked (Dec 24, 1:26 PM); the other seven of
 * the website stand under WAITING until he says so. `short` is two words at most. `sign` is the drawn thing of the show
 * videos (show-screens/v3/strategy/things, same name), so the booth looks like one; `icon` stands in until it's
 * there. A trade shows as soon as its file is in INDUSTRIES: `templates()` gives only those.
 */
import { industryOf } from '.';

export interface Template { key: string; short: string; sign: string; icon: string }
export const TEMPLATES: Template[] = [
  { key: 'construction', short: 'Construction', sign: 'house', icon: 'worker' },
  { key: 'staffing', short: 'Staffing', sign: 'badges', icon: 'users' },
  { key: 'home-services', short: 'Heating, plumbing', sign: 'radiator', icon: 'flame' },
  { key: 'electricians', short: 'Electricians', sign: 'bulb', icon: 'plug' },
  { key: 'solo-contractor', short: 'One man', sign: 'stair', icon: 'truck' },
  { key: 'property-management', short: 'Property managers', sign: 'keyrack', icon: 'key' },
  { key: 'insurance', short: 'Insurance', sign: 'umbrella', icon: 'umbrella' },
  { key: 'medical-dental', short: 'Medical, dental', sign: 'tooth', icon: 'stethoscope' },
  { key: 'accounting', short: 'Accounting', sign: 'calc', icon: 'calculator' },
  { key: 'mortgage', short: 'Mortgage', sign: 'percent', icon: 'bank' },
  { key: 'real-estate', short: 'Real estate', sign: 'sign', icon: 'home' },
  { key: 'law-firm', short: 'Law firm', sign: 'law', icon: 'scale' },
  { key: 'retail', short: 'Stores', sign: 'storefront', icon: 'bag' },
  { key: 'e-commerce', short: 'Online store', sign: 'cart', icon: 'package' },
  { key: 'restaurant', short: 'Restaurant', sign: 'dome', icon: 'food' },
  { key: 'auto-repair', short: 'Auto repair', sign: 'engine', icon: 'car' },
  { key: 'salon-spa', short: 'Salon', sign: 'dryer', icon: 'scissors' },
];
/** Asked him whether they come in too: QUESTIONS.md, 18. */
export const WAITING: Template[] = [
  { key: 'nonprofits', short: 'Nonprofits', sign: 'charity', icon: 'heart' },
  { key: 'schools-tutoring', short: 'Schools', sign: 'bus', icon: 'school' },
  { key: 'event-venues', short: 'Event halls', sign: 'lamp', icon: 'party' },
  { key: 'travel-agency', short: 'Travel', sign: 'plane', icon: 'plane' },
  { key: 'marketing-agency', short: 'Marketing', sign: 'megaphone', icon: 'target' },
  { key: 'coaching', short: 'Coaching', sign: 'mountain', icon: 'flag' },
  { key: 'gym-fitness', short: 'Gym', sign: 'barbell', icon: 'repeat' },
];
export const templates = () => TEMPLATES.filter((t) => industryOf(t.key));
