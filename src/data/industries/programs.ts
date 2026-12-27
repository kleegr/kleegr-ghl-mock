/**
 * Lane DATA. The programs each trade already works with, and what's true about each. `ready`: it stands in the real Kleegr's own list, or the maker's own page says it goes together ready made.
 * Everything else CAN be connected (the maker has an official way in), and our team sets that up with him: never "it's done", never a day, never a price. Where each line was read, and when:
 * PROGRAMS.md in the lane's notes. Nothing goes in here from memory.
 */
import { madeOf } from './made/now';

export interface Program { name: string; ready: boolean; /** What goes over, true for this one. One short sentence. */ line: string }
interface Known extends Program { hears: RegExp }
const p = (name: string, ready: boolean, hears: string, line: string): Known => ({ name, ready, hears: new RegExp(`\\b(?:${hears})\\b`, 'i'), line }), TEAM = 'It can be connected. Our team sets that up with you.', LOOK = 'Our team looks at that one with you.';
const ALL: Known[] = [
  p('QuickBooks', true, 'quick ?books?|qbo|intuit', 'Your bills go over by themselves, and customers stay the same in both.'),
  p('Xero', true, 'xero', 'Your bills go over by themselves.'),
  p('Google Calendar', true, 'google calendar|gcal|google', 'Both calendars stay in step.'),
  p('Outlook', true, 'outlook|microsoft|office 365', 'Mail and calendar stay in step.'),
  p('Zoom', true, 'zoom', 'Every meeting gets its own link.'),
  p('Google Sheets', true, 'google sheets?|sheets?|excel|spread ?sheets?', 'A new row in the sheet becomes a customer here.'),
  p('Facebook', true, 'facebook|meta|instagram', 'Leads, messages and comments come in here.'),
  p('LinkedIn', true, 'linked ?in', 'Leads from your forms become customers here.'),
  p('Slack', true, 'slack', 'Your team hears in a channel when something big happens.'),
  p('Jobber', true, 'jobber', 'Customers stay the same in both, with phone, address and tags.'),
  p('Shopify', true, 'shopify', 'Customers, orders and products come over, and a new order can start an automation.'),
  p('WooCommerce', true, 'woo ?commerce|word ?press store', 'Customers and orders come over, and a new order can start an automation.'),
  p('ShipStation', true, 'ship ?station', 'Orders go over by themselves, and the tracking number comes back.'),
  p('Housecall Pro', false, 'house ?call(?: ?pro)?', TEAM), p('ServiceTitan', false, 'service ?titan', TEAM), p('Buildertrend', false, 'builder ?trend', LOOK),
  p('Encompass', false, 'encompass|ellie ?mae', TEAM), p('LendingPad', false, 'lending ?pad', TEAM), p('ARIVE', false, 'arive|arrive', TEAM),
  p('EZLynx', false, 'e ?z ?-?lynx|easy ?lynx?|easy ?links', TEAM), p('Docusign', false, 'docu ?sign', TEAM), p('TaxDome', false, 'tax ?dome', TEAM), p('Clio', false, 'clio|cleo', TEAM),
  p('Follow Up Boss', false, 'follow ?up ?boss', TEAM), p('Dotloop', false, 'dot ?loop', TEAM), p('Buildium', false, 'buildium', TEAM), p('Bullhorn', false, 'bull ?horn', TEAM),
  p('Open Dental', false, 'open ?dental', TEAM), p('Tekmetric', false, 'tek ?metric', TEAM), p('Toast', false, 'toast', TEAM), p('Lightspeed', false, 'light ?speed', TEAM),
  p('Square', false, 'square', 'Your bills can take cards through Square. The register itself our team connects with you.'),
  p('Mindbody', false, 'mind ?body', TEAM), p('ABC Trainerize', false, '(?:abc )?traineri[sz]e', TEAM), p('Kajabi', false, 'kajabi', TEAM), p('HoneyBook', false, 'honey ?book', TEAM), p('Donorbox', false, 'donor ?box', TEAM), p('Bloomerang', false, 'bloomerang', TEAM),
];
const TRADE: Record<string, string> = {
  'home-services': 'QuickBooks|Jobber|Housecall Pro|ServiceTitan', mortgage: 'Encompass|LendingPad|ARIVE|Google Calendar', construction: 'QuickBooks|Jobber|Google Calendar', electricians: 'QuickBooks|Jobber|ServiceTitan', 'solo-contractor': 'QuickBooks|Jobber|Google Calendar',
  staffing: 'Bullhorn|QuickBooks|Google Sheets', 'property-management': 'Buildium|QuickBooks|Docusign', insurance: 'EZLynx|QuickBooks|Docusign', accounting: 'QuickBooks|Xero|TaxDome', 'medical-dental': 'Open Dental|Google Calendar|QuickBooks', 'real-estate': 'Follow Up Boss|Dotloop|Docusign',
  retail: 'Square|Shopify|Lightspeed', 'salon-spa': 'Square|Mindbody|Google Calendar', 'auto-repair': 'Tekmetric|QuickBooks|Google Calendar', 'law-firm': 'Clio|Docusign|QuickBooks', restaurant: 'Toast|Square|QuickBooks', 'e-commerce': 'Shopify|WooCommerce|ShipStation',
  coaching: 'Zoom|Google Calendar|Kajabi', 'event-venue': 'HoneyBook|QuickBooks|Google Calendar', gym: 'Mindbody|ABC Trainerize|QuickBooks', 'marketing-agency': 'Facebook|LinkedIn|Slack', nonprofit: 'Donorbox|Bloomerang|QuickBooks', school: 'Google Calendar|QuickBooks|Google Sheets', 'travel-agency': 'Google Calendar|QuickBooks|Google Sheets',
}, KIND: Record<string, string> = {
  out: 'QuickBooks|Jobber|Google Calendar', in: 'Google Calendar|Square|QuickBooks', shop: 'Square|Shopify|QuickBooks', online: 'Shopify|WooCommerce|ShipStation', order: 'QuickBooks|Square|Google Calendar', cases: 'QuickBooks|Google Calendar|Docusign', rent: 'QuickBooks|Google Calendar|Square', class: 'Google Calendar|Zoom|QuickBooks',
  events: 'Google Calendar|HoneyBook|QuickBooks', broker: 'Docusign|QuickBooks|Google Sheets', shifts: 'Google Sheets|QuickBooks|Bullhorn', rides: 'QuickBooks|Google Calendar|Google Sheets',
};
const bare = ({ name, ready, line }: Known): Program => ({ name, ready, line }), kept = new Map<string, Program[]>();
/** The three or four he most likely works with. */
export function programsOf(key = ''): Program[] { const l = TRADE[key] ?? KIND[madeOf(key)?.pack.kind ?? ''] ?? KIND.out, was = kept.get(l); if (was) return was; const x = l.split('|').map((n) => bare(ALL.find((y) => y.name === n)!)); kept.set(l, x); return x; }
/** The one he named, however it was heard ("quick books", "house call"). Nothing when nobody here read about it: then our team looks at it with him. */
export function programOf(said: string): Program | undefined { const x = ALL.find((y) => y.hears.test(said)); return x && bare(x); }
