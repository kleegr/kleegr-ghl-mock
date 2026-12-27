/** Which businesses are alike: what a plumber asked helps an electrician more than it helps a law office. */
import { madeOf } from '@/data/industries/made/now';

export type Kind = 'field' | 'build' | 'store' | 'supply' | 'workshop' | 'desk' | 'visits' | 'buildings' | 'people' | 'events' | 'drive' | 'cause';
const OWN: Record<string, Kind> = {
  'home-services': 'field', electricians: 'field', 'solo-contractor': 'field', construction: 'build', retail: 'store', 'e-commerce': 'store', 'property-management': 'buildings', staffing: 'people',
  insurance: 'desk', accounting: 'desk', 'law-firm': 'desk', mortgage: 'desk', 'real-estate': 'desk', 'travel-agency': 'desk', 'marketing-agency': 'desk',
  'medical-dental': 'visits', 'salon-spa': 'visits', gym: 'visits', coaching: 'visits', school: 'visits', 'auto-repair': 'workshop', restaurant: 'events', 'event-venue': 'events', nonprofit: 'cause',
  'own-wholesale': 'supply', 'own-food-distributor': 'supply', 'own-building-supplies': 'supply', 'own-paper-goods': 'supply', 'own-medical-supplies': 'supply', 'own-factory': 'supply', 'own-home-care': 'people', 'own-nursing-home': 'people', 'own-recruiting': 'people',
  'own-framing': 'build', 'own-roofing': 'build', 'own-excavation': 'build', 'own-paving': 'build', 'own-drywall-insulation': 'build', 'own-windows-doors': 'build', 'own-ironwork': 'build', 'own-home-builder': 'build', 'own-kitchens': 'build', 'own-bathrooms': 'build', 'own-closets-cabinets': 'build', 'own-countertops': 'build', 'own-flooring': 'build', 'own-card-processing': 'desk', 'own-moving': 'drive',
};
const WAY: Record<string, Kind> = { out: 'field', in: 'visits', shop: 'store', online: 'store', order: 'workshop', cases: 'desk', rent: 'events', class: 'visits', events: 'events', broker: 'desk', shifts: 'people', rides: 'drive' };
/** '' = not known. A business made on the spot belongs to the way it works. */
export function kindOf(trade: string): Kind | '' { if (!trade) return ''; const k = OWN[trade]; if (k) return k; try { const m = madeOf(trade); return m ? WAY[m.pack.kind] ?? '' : ''; } catch { return ''; } }
/** A business made up out of his own words has a number of its own ("own-3") that means another one tomorrow: then only the way it works counts. */
export const lasting = (trade: string): string => (/^own-\d+$/.test(trade) ? '' : trade);
