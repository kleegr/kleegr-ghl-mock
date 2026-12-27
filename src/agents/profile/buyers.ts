/**
 * WHO HE SELLS TO ISN'T WHAT HE IS (PLAYED 92: "Uniforms for schools, 9 people" got a school, with registration and nine papers), and six trucks don't make a plumber a trucker. Both stand in the same sentence as what he does, so they're taken
 * out of it before anybody reads his business there.
 */
/** Places that buy: never people ("a school for boys" is a school). */
const PLACES = "(?:public |private |jewish |big |small |local |other |all |the |these |those |nursing |medical |grocery |food |retail |office |doctors'? |day )*(?:schools?|yeshivas?|yeshivos|seminar(?:y|ies)|camps?|chedarim|cheders?|day ?cares?|preschools?|playgroups?|stores?|shops?|supermarkets?|groceries|restaurants?|caterers?|cafes?|hotels?|halls?|hospitals?|clinics?|homes|offices?|shuls?|synagogues?|churches|organizations?|non-?profits?|gyms?|salons?|factories|warehouses?|landlords?|property managers?|contractors?|builders?|developers?|law firms?|lawyers|doctors|dentists|banks|cit(?:y|ies)|towns?|airports?)";
const BUYERS = new RegExp(`\\s+(?:for|to) (?:${PLACES}(?:,? (?:and|or|&) |, )?)+(?=\\s*(?:$|[,.;!?]|\\b(?:and|with|in|on|we|i|all|over|around)\\b))`, 'gi');
const N = '(?:\\d+|a few|a couple(?: of)?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|several|some)', WHEELS = new RegExp(`[,;.]?\\s*(?:\\b(?:and|with|plus|we|i|we've|i've|got|have|has|run|running|on the road)\\b\\s*)*\\b${N} (?:\\w+ )?(?:trucks?|vans?|cars?|vehicles?|buses)\\b(?: (?:out|on the road|every day|a day))*`, 'gi');
const left = (t: string): string => (t.toLowerCase().match(/[a-z]{3,}/g) ?? []).filter((w) => !/^(?:the|and|for|our|have|has|got|with|own|run|its|just|also|hello|well|yes|yeah|people|guys|workers|men|company|business|we're|sell|make|deliver|drive|road|out)$/.test(w)).join(' ');
/** Without them, when something is left that says what he does. The same sentence back: there was nobody in it. */
export function without(does: string): string { const one = does.replace(BUYERS, ' '), a = one !== does && left(one) ? one : does, two = a.replace(WHEELS, ' '); return (two !== a && left(two) ? two : a).replace(/\s+/g, ' ').replace(/\s+([,.;])/g, '$1').trim(); }
/** He says to which places his things go. */ export const sellsTo = (does: string): boolean => { BUYERS.lastIndex = 0; const one = does.replace(BUYERS, ' '); return one !== does && !!left(one); };
