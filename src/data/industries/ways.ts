/**
 * The two ways a business can stand: he does it alone, or people work for him. Every trade has its own question for that, its own word for the people, and what each of them does.
 * A trade nobody wrote about gets its words from the kind of work it is (goes out, sees people, sells over a counter), and his own word for them always wins.
 */
import { industryOf } from './index';
import { madeOf } from './made/now';
import { programsOf, type Program } from './programs';
import type { TeamWay } from '../team';

export interface Way { /** What splits it. */ ask: string; /** The two answers he can press. */ alone: string; team: string; one: string; many: string; /** They go out: a column for each one on the schedule. */ out?: boolean; /** They sit at appointments: a calendar for each one. */ days?: boolean; does: string[] }
const w = (ask: string, alone: string, team: string, people: string, how: 'out' | 'days' | '', does: string): Way => { const [one, many] = people.split('/'); return { ask, alone, team, one, many, ...(how ? { [how]: true } : {}), does: does.split('; ') }; };

export const WAYS: Record<string, Way> = {
  'home-services': w('Is it just you, or do you have guys on the road?', 'Just me', 'I have guys', 'guy/guys', 'out', 'Plumbing; Heating; Heating and air; Drains and leaks; Water heaters; Boilers'),
  mortgage: w('Is it just you, or do you have loan officers?', 'Just me', 'I have loan officers', 'loan officer/loan officers', 'days', 'Loan officer'),
  construction: w('Do you run one crew, or a few?', 'One crew', 'A few crews', 'man on the jobs/men on the jobs', 'out', 'Runs the jobs; Carpenter; Drywall and paint; Tile; Framing; Doors and trim'),
  electricians: w('Is it just you, or do you have electricians?', 'Just me', 'I have electricians', 'electrician/electricians', 'out', 'Panels and permits; Service and chargers; Buildings and generators; New wiring; Lights and switches; Cameras and doorbells'),
  'solo-contractor': w('Do you work alone, or does somebody come along?', 'I work alone', 'I have helpers', 'helper/helpers', 'out', 'Helper; Carpenter; Paint and patches; Doors and locks'),
  staffing: w('Is it just you in the office, or do you have recruiters?', 'Just me', 'I have recruiters', 'recruiter/recruiters', 'days', 'Orders and shifts; Clients; New workers and papers; Night shifts; Drivers and warehouses'),
  'property-management': w('Do you run it alone, or do you have managers?', 'Just me', 'I have managers', 'manager/managers', 'days', 'Tenants and rent; Shows apartments; Repairs; Owners; Leases'),
  insurance: w('Is it just you, or do you have agents?', 'Just me', 'I have agents', 'agent/agents', 'days', 'Homes and cars; Businesses; Life and health; Trucks; Renewals'),
  accounting: w('Is it just you, or do you have people in the office?', 'Just me', 'I have a team', 'accountant/accountants', 'days', 'Companies; Personal returns; Monthly books; Payroll; Sales tax'),
  'medical-dental': w('Is it one doctor, or a few?', 'One doctor', 'A few doctors', 'doctor/doctors', 'days', 'Dentist; Children; Braces; Root canals; Surgery'),
  'real-estate': w('Are you an agent, or do you have agents?', 'I am the agent', 'I have agents', 'agent/agents', 'days', 'Agent, Monsey; Agent, Monroe and Airmont; Agent, Spring Valley; Agent, New City; Agent, Suffern; Agent, rentals'),
  retail: w('Is it one of you behind the counter, or a few?', 'Just me', 'I have a team', 'person on the floor/people on the floor', '', 'Register; Floor, girls; Floor, boys; Shoes; Suits; Babies'),
  'salon-spa': w('Do you work alone, or do you have girls working for you?', 'Just me', 'I have a team', 'stylist/stylists', 'days', 'Wash and set; Color and repair; Cuts; New wigs; Brides'),
  'auto-repair': w('Is it just you, or do you have mechanics?', 'Just me', 'I have mechanics', 'mechanic/mechanics', '', 'Brakes and front end; Engines and electric; Oil and tires; Air conditioning; Inspections'),
  'law-firm': w('Is it just you, or do you have attorneys?', 'Just me', 'I have attorneys', 'attorney/attorneys', 'days', 'Attorney, closings and estates; Attorney, court; Attorney, leases; Attorney, businesses; Attorney, family'),
  restaurant: w('Is it just you, or do you have managers?', 'Just me', 'I have managers', 'manager/managers', '', 'The floor; Parties; Takeout and delivery; Mornings; Evenings'),
  'e-commerce': w('Do you pack alone, or do you have people?', 'Just me', 'I have people', 'person on the orders/people on the orders', '', 'Orders and questions; The packing table; Pictures and emails; Returns; Shops and big orders'),
  coaching: w('Is it just you, or do you have coaches?', 'Just me', 'I have coaches', 'coach/coaches', 'days', 'Coach, sales and teams; Coach, stores and small places; Consultant, numbers and offices; Coach, families; Coach, new managers'),
  'event-venue': w('Do you run the hall alone, or do you have people?', 'Just me', 'I have a team', 'event manager/event managers', '', 'Evenings; Weddings; Bar mitzvahs and parties; Company dinners; Table plans'),
  gym: w('Is it just you, or do you have coaches?', 'Just me', 'I have coaches', 'coach/coaches', 'days', 'Coach, men, evenings; Coach, women, mornings; Coach, women, evenings; Coach, one to one; Coach, teens'),
  'marketing-agency': w('Is it just you, or do you have a team?', 'Just me', 'I have a team', 'person on the team/people on the team', 'days', 'Clients and dates; Design; Words; Websites and ads; Photos and filming'),
  nonprofit: w('Is it just you, or do you have people who run it with you?', 'Just me', 'I have a team', 'coordinator/coordinators', 'days', 'Homes and needs; Drivers and routes; Donors and letters; Volunteers; Events'),
  school: w('Do you teach alone, or do you have teachers?', 'Just me', 'I have teachers', 'teacher/teachers', 'days', 'Kindergarten, reading; First grade, math for girls; Math and homework, boys; Reading, one to one; English and writing'),
  'travel-agency': w('Is it just you, or do you have agents?', 'Just me', 'I have agents', 'agent/agents', 'days', 'Families and groups; Flights and changes; Office travel; Hotels; Israel'),
};
const KIND: Record<string, Way> = {
  out: w('Is it just you, or do you have guys?', 'Just me', 'I have guys', 'guy/guys', 'out', 'On the road'), in: w('Is it just you, or do more people see customers?', 'Just me', 'We are a few', 'person who sees customers/people who see customers', 'days', ''),
  shop: w('Is it just you, or do you have people in the store?', 'Just me', 'I have people', 'person in the store/people in the store', '', 'Counter; Floor; Orders; Stockroom'), online: w('Do you do it alone, or do you have people?', 'Just me', 'I have people', 'person on the orders/people on the orders', '', 'Orders; Packing; Pictures and emails; Returns'),
  order: w('Do you make it alone, or do you have people?', 'Just me', 'I have people', 'person on the orders/people on the orders', '', 'Orders; In the back; Pick up and delivery; Prices'), cases: w('Is it just you, or do you have people on the files?', 'Just me', 'I have people', 'person on the files/people on the files', 'days', 'New files; Big files; Papers and dates'),
  rent: w('Is it just you, or do you have people?', 'Just me', 'I have people', 'person on the bookings/people on the bookings', '', 'Bookings; Going out and coming back; Repairs'), class: w('Do you teach alone, or do you have teachers?', 'Just me', 'I have teachers', 'teacher/teachers', 'days', 'Beginners; Advanced; One to one'),
  events: w('Do you do it alone, or do you have people?', 'Just me', 'I have a team', 'person on the events/people on the events', '', 'Big events; Small events; Set-up'), broker: w('Is it just you, or do you have agents?', 'Just me', 'I have agents', 'agent/agents', 'days', ''),
  shifts: w('Is it just you in the office, or do you have coordinators?', 'Just me', 'I have coordinators', 'coordinator/coordinators', 'days', 'Orders and shifts; Clients; New people and papers'), rides: w('Do you drive alone, or do you have drivers?', 'Just me', 'I have drivers', 'driver/drivers', '', 'Mornings; Evenings; Airports and far away'),
};

/** The two ways of the trade with this key. */
export const wayOf = (key = ''): Way & { asks: string; programs: Program[] } => { const x = WAYS[key] ?? KIND[madeOf(key)?.pack.kind ?? ''] ?? KIND.out; return { ...x, asks: x.ask, programs: programsOf(key) }; };

const ONE: Record<string, string> = { men: 'man', women: 'woman', people: 'person', girls: 'girl', guys: 'guy', crew: 'man on the crew', staff: 'person on the staff', employees: 'employee', secretaries: 'secretary', technicians: 'technician' };
const single = (many: string) => { const l = many.trim().split(' '), i = l.findIndex((x) => x in ONE), k = i >= 0 ? i : l.length - 1, x = l[k]; return l.map((y, j) => (j === k ? ONE[x] ?? (/ies$/.test(x) ? x.replace(/ies$/, 'y') : /(ss|ch|sh)es$/.test(x) ? x.slice(0, -2) : x.replace(/s$/, '')) : y)).join(' '); };
/** `said`: his own word for them, "loan officers", "drivers". Somebody with a truck goes out, whatever the trade is. */
export function teamWay(key: string, n: number, said = '', names?: string[]): TeamWay {
  const x = wayOf(key), word = said.trim().toLowerCase().replace(/^(?:my|our|the|other|more|of us|some)\s+/, ''), plain = !word || /^(?:people|workers?|employees?|staff|team|of us|others?|guys|men|persons?)$/.test(word), same = plain || [x.one, x.many].includes(word) || x.many.includes(word), many = plain || same ? (/^(?:workers|employees|guys|men)$/.test(word) ? word : x.many) : /(?:s|men|people|staff|crew)$/.test(word) ? word : `${word}s`;
  const roads = /\b(?:guys|crews?|technicians?|techs|plumbers?|electricians?|installers?|drivers?|movers?|men)\b/.test(word), office = /\b(?:officers?|agents?|brokers?|secretar\w+|recruiters?|managers?|salesm[ae]n|sales ?people|attorneys?|lawyers?|doctors?|teachers?|coaches|stylists?)\b/.test(word), out = !!industryOf(key) && (same ? !!x.out : x.out ? !office : roads && !!x.out);
  return { n, ...(names?.length ? { names } : {}), one: many === x.many ? x.one : single(many), many, ...(out ? { out: true } : x.days || (x.out && office) || (!same && office) ? { days: true } : {}), ...(same && x.does[0] ? { does: x.does } : {}) };
}
