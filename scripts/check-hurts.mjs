/** What bothers people, said the way people say it, and what they get for it (src/agents/builder/helps.ts, make.ts). `node scripts/check-hurts.mjs` · SHOW=1 prints all of it */
globalThis.cancelAnimationFrame ??= () => {}; globalThis.requestAnimationFrame ??= (f) => setTimeout(f, 16);
const { app } = await import('./lib/app.mjs'), m = await app({ opens: '@/agents/builder/opens', shuts: '@/agents/builder/opens', decide: '@/agents/builder/decide', saysOf: '@/agents/builder/decide', makes: '@/agents/builder/make', nowIndustry: '@/store/industry' }), S = () => m.useStore.getState(); let right = 0, wrong = 0;
const ok = (name, yes, got) => { if (yes) right++; else { wrong++; console.log('FAIL', name, '|', JSON.stringify(got)); } };
const B = [
 ['We are general contractors, we build schools', { people: 35, jobs: 6 }, { 'The architect changes something and it gets lost in the emails': /^Changes/, 'I never know if a job makes money until it is over': /Projects|boss/, 'The subs come two days late and nobody tells the next one': /Where each|Calendar|tomorrow/ }],
 ['We do property management', { people: 14, places: 60 }, { 'The tenants call the super all day': /repairs|broke|phone/i, 'The rent comes late every month': /Rent is late/, 'A violation came and nobody saw it': /Papers of the town/ }],
 ['We have a supermarket', { people: 80, places: 2 }, { 'The shelves are empty and nobody orders': /Buying|low|shelf/i, 'Workers call out in the morning': /Who opens/, 'The bills from the suppliers never match': /Bills from/ }],
 ['Home care agency', { people: 120 }, { 'The aide does not show up and the family calls me': /Shifts/, 'The papers of the aides expire': /Papers of the aides/, 'We bill the insurance two weeks late': /paid|bill/i }],
 ['Mortgage broker', { people: 9 }, { 'The customer sends the documents one by one': /missing/, 'The realtor calls me every day what is happening': /Loans|hears/, 'The rate lock ran out on us': /lock ends/ }],
 ['We make kitchens', { people: 25 }, { 'The installer comes and a door is missing': /Where each|material|order/i, 'The customer changes his mind after we cut': /^Changes|something else|^Orders$/ /* whoever makes them has a shop with orders */ }],
 ['Trucking company', { people: 30, jobs: 20 }, { 'Brokers pay after sixty days': /bill/i, 'I call the drivers all day where are you': /loads|Where is he/, 'The trucks go in for repair too late': /Service of the trucks/ }],
 ['Wedding hall', { people: 12 }, { 'Two people wanted the same night and we gave it to both': /Calendar|Evenings/, 'They change the count the day before': /last number/, 'People ask for a price and never come back': /no answer/ }],
 ['Medical office', { people: 22, places: 3 }, { 'Patients do not show up': /show up|day before/i, 'The phone rings all day and nobody picks up': /phone/, 'The insurance sends it back because a paper is missing': /insurance|missing/i }],
 ['Insurance agency', { people: 8 }, { 'The policy ends and we call them too late': /Renews/, 'Everybody asks me for a certificate': /certificate/, 'We lose them to somebody cheaper': /no answer|Quotes/ }],
 ['Car leasing', { people: 6 }, { 'The leases end and they go somewhere else': /leases end/i, 'I write everything on paper': /Sign up|form/i, 'People text me at night': /writes|phone/ }],
 ['We sell fabrics to factories', { people: 18 }, { 'They order by WhatsApp and we type it in again': /orders/i, 'They owe us a lot of money': /paid|late/, 'We ran out of the best color': /Material|stock|low/i }],
 ['Yeshiva office', { people: 40 }, { 'Parents do not pay tuition on time': /Tuition/, 'Donors promise and forget': /paid|bill/i }],
 ['Real estate investor, we buy buildings', { people: 5 }, { 'I forget to follow up with the owners': /call|answer/i }],
 ['Plumbing', { people: 7 }, { 'We miss calls when we are on a job': /phone/, 'The guys forget to write down the hours': /^Hours/, 'People do not leave reviews': /done|review/i }],
 ['Staffing agency', { people: 10, jobs: 40 }, { 'The worker does not come and the factory screams': /empty|come|open/i, 'We pay them before the client pays us': /bill|paid/i }],
];
// said by people nobody thought of while the words were written: none of them may get something that has nothing to do with it
const NEW = [
 ['We have three clothing stores', { people: 30, places: 3 }, { 'A lady wants a size and the other store has it': /Between/, 'Things come back and nobody writes why': /Returns/ , 'I want to see every evening what each store sold': /boss|numbers/i}],
 ['Roofing company', { people: 15 }, { 'We give an estimate and we never hear from them': /no answer|bid/i, 'The guys never sign in their hours': /Hours/ }],
 ['Law firm', { people: 11 }, { 'A deadline was missed': /deadline|ends|due|runs/i, 'Clients call to ask what is happening with their case': /cases|matters|hears|phone/i }],
 ['Catering', { people: 20 }, { 'They change how many people two days before': /number|day before|last/i, 'The waiters do not come': /come|shift|crew|calendar|teams/i }],
 ['Nursing home', { people: 90 }, { 'The licenses of the nurses run out': /licenses of the nurses/i, 'Nurses call out at night': /come|shift|open|crew|teams/i }],
 ['Printing', { people: 9 }, { 'They approve it and then they say it was wrong': /yes|sign|changes|proof|form/i, 'Nobody pays on time': /paid|bill|late/i }],
 ['Electrician', { people: 8 }, { 'Permits expire and the job stops': /permit/i, 'I forget to send the bill': /paid|bill/i }],
 ['Accounting office', { people: 12 }, { 'Clients bring the papers the last week': /missing|paper|page/i, 'We chase them for signatures': /sign|missing|paper|form/i }],
 ['Exterminator', { people: 6 }, { 'Nobody is home when we come': /come|tomorrow|day before|home|way/i, 'The yearly contracts end and we do not notice': /contract|ends|renew/i }],
 ['Furniture store with a warehouse', { people: 25, places: 2 }, { 'The sofa came broken and the customer screams': /broken|returns|order/i, 'Customers ask where is my delivery': /order|way|deliver|truck/i }],
  ['We do HVAC for big buildings', { people: 28 }, { 'We forget to go back for the yearly service': /service/i, 'The super calls three times for the same thing': /heat|calls|repairs|phone/i }],
 ['I am a photographer', { people: 1 }, { 'They book and then they cancel': /show up|day before|tomorrow/i, 'Brides ask for the pictures every day': /Shoots/ }],
 ['Bakery with wholesale', { people: 22 }, { 'Stores change the order at midnight': /order/i, 'The driver brings the wrong order': /Missing or broken/ }],
 ['We import housewares', { people: 16 }, { 'The container is stuck and nobody knows where': /order|container|way/i, 'Big stores pay in ninety days': /bill|paid/i, 'We sold something we did not have': /shelf|stock|low/i }],
 ['Day care', { people: 14, places: 2 }, { 'The health forms of the kids are missing': /Sign up|missing|form/i, 'Parents pick up late': /never the phone/, 'A teacher calls out in the morning': /Calendar|shift|open|come|teams/i }],
 ['Garage doors', { people: 5 }, { 'Customers call and I am on a ladder': /phone/i, 'I do not know who paid already': /paid|bill/i }],
 ['Security company, guards', { people: 70 }, { 'A guard did not come and the client saw it first': /come|open|empty/i, 'The guard cards run out': /card/i, 'I sit two days on the payroll': /hours/i }],
 ['Jewelry store', { people: 7 }, { 'He bought a ring and never came back': /no answer/i }],
 ['We fix computers for offices', { people: 9 }, { 'Everybody writes me on WhatsApp and I lose it': /Inbox/i, 'We work for hours and forget to bill it': /Hours|bill|paid/i }],
];
const run = (h) => ({ signal: new AbortController().signal, again: false, notes: h, go: async () => {}, run: async (a, x) => { const r = await m.run(a, x); return { ok: r.ok, did: r.did || r.say }; }, point: async () => true, wait: async () => {} });
let answered = 0, said = 0; for (const [i, [does, size, hurts]] of [...B, ...NEW].entries()) { S().resetDemo(); m.shuts(); const n = { trade: '', name: '', people: [], today: [], yes: [], no: [], hurts: [], does, size, said: Object.keys(hurts).map((text) => ({ who: 'he', text })) }; m.opens(n); const d = m.decide(n), says = m.saysOf(d.in, n); if (process.env.SHOW) console.log(`\n## ${does} -> ${m.nowIndustry()?.key} | ${d.in.map((c) => c.name).join(' · ')}`);
  for (const [h, r] of Object.entries(hurts)) { const c = d.in.find((x) => x.because && h.includes(x.because.replace(/[.!]$/, ''))); said++; if (c) answered++; if (process.env.SHOW) console.log(`   ${c ? (r.test(c.name) ? 'OK' : '!!') : '--'} ${h}  =>  ${c?.name ?? `(${d.in.map((x) => x.name).join(', ')})`}`); if (i < B.length) ok(`${does}: "${h}"`, !!c && r.test(c.name), c?.name); else ok(`${does}: "${h}" gets nothing silly`, !c || r.test(c.name), c?.name); }
  for (const [k, c] of d.in.entries()) if (c.make) { const did = await m.makes(c.make, run(n)); ok(`${does}: "${c.name}" is really made`, did, S().lists.map((l) => l.many)); const l = S().lists.find((x) => x.many === c.name); ok(`${c.name}: with lines in it`, (l?.rows.length ?? 0) > 2, l?.rows.length); ok(`${c.name}: its rule is on`, S().workflows.some((w) => w.name === c.make[1].name && w.status === 'published'), S().workflows.map((w) => w.name)); if (process.env.SHOW) console.log(`      ${says[k]}\n      ${l?.fields.map((f) => f.name).join(' | ')}: ${l?.rows.slice(0, 2).map((x) => Object.values(x.values).join(' | ')).join('  //  ')}`); }
}
ok('nearly every sentence gets its answer', answered / said > 0.85, `${answered} of ${said}`); console.log(`what bothers people: ${right} right, ${wrong} wrong, ${answered} of ${said} sentences answered`); process.exit(wrong ? 1 : 0);
