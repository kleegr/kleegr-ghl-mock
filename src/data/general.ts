/**
 * NOTHING HE DIDN'T SAY (demo-system/ONE.md, Dec 27). His business has the name he gives it, and stands where he says. Until then it's "Your Store" in "your town": it reads right in every message, on every paper and in every post,
 * and nobody asks himself whose Cherry Lane Kids that is. The moment he says his name it stands everywhere (account.setAccount). The people who write, buy and work there keep made-up names, without them there's nothing to see.
 */
export const NOWHERE = 'your town';
const NAMES: [RegExp, string][] = [
  [/^(?:retail|e-commerce|own-(?:store|online|hardware-store|grocery|furniture|childrens-clothing|ladies-clothing|mens-clothing|shoe-store|judaica-books|jewelry|toys|optical|pharmacy|lighting|sewing-machines|bikes|flowers|music|phone-computer-repair|bakery))$/, 'Store'], [/^(?:mortgage|accounting|law-firm|real-estate|own-(?:title-company|medical-billing|architect|translator-notary|business-loans|public-adjuster))$/, 'Office'],
  [/^(?:insurance|marketing-agency|travel-agency|staffing|own-(?:recruiting|home-care|virtual-assistants))$/, 'Agency'], [/^(?:medical-dental|own-medical-office)$/, 'Practice'], [/^restaurant$/, 'Restaurant'], [/^(?:salon-spa|own-(?:barber|dog-grooming))$/, 'Salon'], [/^(?:auto-repair|own-(?:framing|print-shop|embroidery|tailor|shoe-repair|upholstery|engraving))$/, 'Shop'],
  [/^event-venue$/, 'Hall'], [/^gym$/, 'Gym'], [/^nonprofit$/, 'Organization'], [/^school$/, 'School'], [/^own-day-camp$/, 'Camp'],
];
/** "Your Stores": what his is called as long as he didn't say. `said`: his own words for it. */
export function generalName(key: string, o: { places?: number; people?: number; said?: string } = {}): string {
  const w = o.said ?? '', many = (o.places ?? 0) > 1, made = /^own-\d+$/.test(key), one = NAMES.find(([r]) => r.test(key))?.[1] ?? (made && /\b(?:stores?|shops?|online|amazon)\b/i.test(w) ? 'Store' : made && /\b(?:clinics?|practices?)\b/i.test(w) ? 'Practice' : made && /\boffices?\b/i.test(w) ? 'Office' : 'Company');
  if (one === 'Store' && (many || /\b(?:stores|shops|chain|supermarkets|markets)\b/i.test(w))) return 'Your Stores'; return one === 'Company' && o.people === 1 ? 'Your Business' : `Your ${one}`;
}
export const isGeneral = (name: string): boolean => /^Your (?:Stores?|Office|Agency|Practice|Restaurant|Salon|Shop|Hall|Gym|Organization|School|Camp|Company|Business)$/.test(name);
/** "Heating and plumbing in Rockland": written with a town in it, and he didn't say one. */
export const anyTown = (t: string, town: string): string => (town === NOWHERE ? t.replace(/\b(in|around) (?:Rockland(?: County)?|Monsey|Spring Valley|New City|Airmont|Nanuet|Monroe|Suffern)\b(?: and (?:around it|around|Monroe|Pomona|Rockland))?/gi, `$1 ${NOWHERE}`) : t);
