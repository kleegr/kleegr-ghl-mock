/**
 * Everything in one breath, the way people talk: what he does, how many they are and what bothers him stand in one long sentence (src/agents/builder/breath.ts, helps.ts). Sixty talks in sixty businesses: his business is found, and
 * what bothers him comes back in his own words with the piece that's for it. `node scripts/check-breath.mjs` · SHOW=1 prints all of it
 */
globalThis.kleegrOne = true; globalThis.cancelAnimationFrame ??= () => {}; globalThis.requestAnimationFrame ??= (f) => setTimeout(f, 16);
const { app } = await import('./lib/app.mjs'), m = await app({ Leads: '@/visit/leads', visitor: '@/agents', noted: '@/assistant/notes', start: '@/agents/builder', facts: '@/assistant/plan', nowIndustry: '@/store/industry' }), V = m.visitor, nap = (ms) => new Promise((r) => setTimeout(r, ms)); let right = 0, wrong = 0;
const ok = (name, yes, got) => { if (yes) right++; else { wrong++; console.log('FAIL', name, '|', got); } }, L = [
  ["So basically we're like a, um, we do kitchens, we have about twenty five people, we have a showroom in Monsey and a shop in Paterson, and the main problem is the orders get lost between the showroom and the shop", /orders get lost.*Where each project stands/s],
  ["Hi, yeah, so me and my brother we have a, it's a plumbing supply store, wholesale mostly, contractors come in the morning and it's a madhouse, everybody wants to know where his order is", /where his order is.*all your orders/s],
  ["We're in real estate, we own buildings, like sixty buildings in Brooklyn, and the tenants, they drive the super crazy, and the violations come and nobody even opens the mail", /super crazy.*all your repairs.*papers of the town/s],
  ["I'm a builder, new construction, multi family, right now we have like eleven jobs going, and I'll tell you the truth I don't know where the money goes", /where the money goes.*eleven projects/s],
  ["Listen, I run a school, a yeshiva, six hundred boys, and collecting tuition is a nightmare, I have two secretaries just calling parents", /tuition is a nightmare.*Tuition isn't paid/s],
  ["We do home health aides, four hundred aides, and every morning at six somebody calls out and then the coordinator has to call twenty people to find somebody", /somebody calls out.*your shifts/s],
  ["It's a trucking company, thirty five trucks, we do loads up and down the east coast, dispatch is all on WhatsApp and half of it gets lost", /half of it gets lost.*all your loads/s],
  ["We import toys from China, we sell to the big chains and also on Amazon, and the containers, I never know what's on the water and what's in the warehouse", /on the water.*On the shelf/s],
  ["I got a catering hall and we cater out also, weddings, bar mitzvahs, people call and leave messages and by the time we call back they already took somebody else", /leave messages.*picks up the phone/s],
  ["Mortgage broker, there's nine of us, the files sit because the borrower didn't send the bank statements and nobody reminds him", /files sit because.*What's missing/s],
  ["We manufacture boxes, a factory, eighty people, two shifts, and a customer calls where is my order and I have to run down to the floor to check", /where is my order.*all your orders/s],
  ["I have a pharmacy, two locations, people wait on the phone twenty minutes just to ask if it's ready", /on the phone twenty minutes.*picks up the phone/s],
  ["Electrical contractor, commercial, we're fifty guys, the foremen forget to send in the hours and the change orders never get billed", /never get billed.*your bills.*forget to send in the hours.*Hours/s],
  ["So I sell insurance, I'm the agent, me and my wife, and the policies renew and I'm always late with it", /policies renew.*Renews in 60 days/s],
  ["We do roofing, we're about fifteen, and when it rains everybody calls at once", /everybody calls at once.*picks up the phone/s],
  ["We run a chain of supermarkets, five stores, three hundred employees, and the managers don't tell me when something is out of stock until the customers complain", /out of stock.*Running low/s],
  ["I have a law firm, real estate closings mainly, twelve attorneys, and I can't tell you how many times a closing got pushed because a document was missing", /document was missing.*What's missing/s],
  ["We lease cars, a leasing broker, the leases end and the customer goes to somebody else because nobody called him", /leases end.*When leases end/s],
  ["Furniture, we have a big store on Route 59, deliveries are a mess, the driver goes and nobody is home", /nobody is home.*day before/s],
  ["I'm a therapist group, we have thirty therapists, early intervention, and the billing to the county is always behind", /billing to the county.*bills at the insurance/s],
  ["We're a home improvement store, like a lumber yard, and we have accounts, contractors, they take everything on credit and at the end of the month I'm begging them for the money", /begging them for the money.*(?:bills|accounts)/s],
  ["I'm in property management, we manage about nine hundred apartments, and rent collection, let me tell you, I have a girl that does nothing else", /Rent collection.*Rent is late/s],
  ["So it's a staffing agency, we send people to warehouses, at five in the morning they tell me they need ten more people and I start calling", /need ten more people.*(?:Didn't come|shifts|orders)/s],
  ["Car service, we have forty drivers, the calls come in on the phone and WhatsApp and everybody is yelling where's my car", /where's my car.*all your rides/s],
  ["I do bookkeeping for about eighty companies, and every month I'm chasing every single one of them for their statements", /chasing every single one.*missing/s],
  ["We're an ambulette company, twenty two vans, the hospital calls, the driver is late, and then medicaid doesn't pay because a signature is missing", /signature is missing.*page gets signed/s],
  ["It's a wholesale food business, we deliver to groceries and restaurants, and the salesmen write the orders on paper and then the office types it in with mistakes", /orders on paper.*all your orders/s],
  ["I have a chain of clothing stores, kids clothing, four locations, and a mother calls if we have the size and nobody knows which store has it", /which store has it.*Between the stores/s],
  ["We build custom homes, a lot of high end, and the customer changes his mind twenty times and then he doesn't want to pay for it", /changes his mind.*your changes/s],
  ["I own a nursing home, actually three of them, two hundred beds each, and staffing, every shift is a headache, somebody doesn't show up", /Every shift is a headache.*teams/s],
  ["We're a title company, and every closing is ten people emailing back and forth and I don't know who has what", /who has what.*all your files/s],
  ["It's cleaning, office cleaning, we have sixty cleaners at night in forty buildings, and I find out from the client that nobody came", /nobody came.*teams/s],
  ["I have an electrical supply house, and the counter guys quote a price and nobody ever follows up", /nobody ever follows up.*no answer/s],
  ["So I run a camp, a summer camp, three hundred girls, and the medical forms, half of them come the day before camp starts", /Half of the medical forms.*missing/s],
  ["We do HVAC, residential and commercial, eighteen techs, and the techs don't write down what parts they used so we never bill for it", /never bill for it.*your bills/s],
  ["Solar company, the leads come from Facebook and by the time somebody calls them they already signed with another company", /already signed with another company.*Somebody new writes/s],
  ["I'm an accountant, in tax season I get two hundred calls a day, is my return ready, did you get my papers", /two hundred calls a day.*picks up the phone/s],
  ["We're a printing company, thirty employees, and the customer approves the proof and then he says I never said that", /I never said that.*yes to the price/s],
  ["We have a warehouse, fulfillment, we ship for like fifty online stores, and they all want to know what's in stock", /what's in stock.*Stock/s],
  ["Medical billing company, we bill for sixty doctors, and the claims get denied and nobody works on them", /claims get denied.*unpaid claims/s],
  ["Hello, I have a glass company, we do storefronts and mirrors, and the guys go out to measure and then the measurements get lost and we order the wrong size", /measurements get lost.*your jobs.*wrong size.*Glass on order/s],
  ["We're a non profit, we give out food packages to five hundred families, and people pledge money at the dinner and half of it never comes in", /half of it never comes in.*pledge is late/s],
  ["I run a car dealership, used cars, about seventy cars on the lot, and customers text the salesmen on their private phones and when a salesman leaves I lose all his customers", /private phones.*your inbox/s],
  ["We own a hotel, small one, in the Catskills, and people book and cancel the last minute", /said \"People book and cancel.*show up/s],
  ["It's a paving and masonry company, all summer we give out estimates and nobody follows up, and then in winter there's no work", /give out estimates and nobody follows up.*no answer/s],
  ["I have a jewelry store, people leave things to fix and then I can't find whose it is", /whose it is.*Envelopes in the safe/s],
  ["We have a bakery, we sell to about ninety groceries, they call in changes at eleven at night and the baker already started", /eleven at night.*all your orders/s],
  ["I'm an attorney, just me and a secretary, and I'm so busy with calls that I don't get to the files", /busy with calls.*picks up the phone/s],
  ["So we do water damage, emergency, somebody has a flood two in the morning and if I don't pick up he calls the next one", /If I don't pick up.*picks up the phone/s],
  ["Our business is school buses, sixty buses, and a driver calls out at six and the parents all call the office", /calls out at six.*(?:Calendar|calendar|can't come|empty|drivers|teams)/s],
  ["We're a tile store, a showroom, and the special orders come in and nobody tells the customer, it sits there for a month", /nobody tells the customer.*special orders/s],
  ["I do real estate, I'm a broker, twenty two agents, and the leads just disappear, I don't know who called whom", /leads just disappear.*New from the website/s],
  ["We sell medical supplies, wheelchairs and beds, and insurance won't pay without the prescription and the doctors office never sends it back", /won't pay without the prescription/s],
  ["It's an exterminator company, we have contracts with buildings, once a month, and we miss buildings, simple as that", /We miss buildings.*Places in treatment/s],
  ["I have a tuxedo and gown rental, and the gowns come back late and the next bride is waiting", /gowns come back late.*Comes back tomorrow/s],
  ["We do bookkeeping and payroll for small companies and they send me the hours on a napkin on Thursday night", /hours on a napkin.*(?:Hours|form)/s],
  ["I'm the manager of a shul hall and people reserve and nobody writes it down so we had two bar mitzvahs the same night", /same night.*(?:calendar|evenings)/s],
  ["We make sheitels, my wife makes them actually, and people come for a fitting and they don't pay the balance", /don't pay the balance.*bills/s],
  ["Construction management, we have a hundred and ten workers and safety, the OSHA cards run out and the inspector shuts me down", /OSHA cards run out.*ards of the workers/s],
  ["We're a moving company, seven trucks, and people say something broke and we have no pictures", null],
];
const off = m.start(); for (const [w, is] of L) {
  V.fresh(); m.useStore.getState().resetDemo?.(); await nap(40); const l = new m.Leads({ work: {}, memory: { turns: [] }, get: () => ({}) }), b = l.hisTrade(w), f = m.facts([{ who: 'he', text: w }], ''); V.step('talks'); V.said('he', w); m.noted(w, b?.key ?? '', f.team); await nap(750);
  const v = V.get(), says = v.pieces.filter((p) => /You said|you told me|that's what/.test(p.say)).map((p) => p.say).join(' '); ok(`${w.slice(0, 60)}: his business`, !!m.nowIndustry(), b); if (is) ok(`${w.slice(0, 60)}: what bothers him`, is.test(says), says || v.pieces.map((p) => p.name).join(', ')); ok(`${w.slice(0, 40)}: nothing over eight`, v.pieces.length <= 8, v.pieces.length);
  for (const p of v.pieces) ok(`${p.name}: a whole sentence`, p.say.length < 330 && !/\bthe the\b|undefined|\bthe (?:whose|asked|which|should)\b|your papers of our/.test(p.say), p.say);
  if (process.env.SHOW) console.log(`\n${w}\n   ${m.nowIndustry()?.label} ${JSON.stringify(v.notes.size)} ${v.pieces.map((p) => p.name).join(' \u00b7 ')}\n   ${says}`);
} off(); console.log(`in one breath: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
