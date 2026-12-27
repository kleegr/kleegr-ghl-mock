#!/usr/bin/env node
/** His own name or his link (src/data/industries/made/link.ts): what's read out of it, that it opens his business with his name on it, by finger and by the AI's order, that nothing goes out of the room, and that nothing of him stays for the next one. SHOW=1 prints it. */
import { app } from './lib/app.mjs';
import { ok, end } from './lib/load.mjs';
let out = 0; const was = globalThis.fetch; globalThis.fetch = (...a) => { out++; return was ? was(...a) : Promise.reject(new Error('no')); };
const m = await app({ touch: '@/visit/touch', useCanvas: '@/canvas/state', ownOf: '@/data/industries/made/link', tradeWords: '@/data/industries/made/link', door: '@/data/industries/made/link', signs: '@/assistant/ready', saysBusiness: '@/assistant/ready', pace: '@/visit/pace', nowIndustry: '@/store/industry' });
const S = () => m.useStore.getState(), wait = (ms) => new Promise((r) => setTimeout(r, ms)), show = !!process.env.SHOW; globalThis.kleegrPeople?.start?.();
/** what he says | his name | the words his trade is read from */
const READS = `monseyglass.com|Monsey Glass|we install glass and mirrors
www.weissplumbingny.com|Weiss Plumbing NY|plumbing
https://hudsonvalleyelevators.com/contact|Hudson Valley Elevators|we fix elevators
info@bestkosherfoods.com|Best Kosher Foods|food store
my website is monsey glass dot com|Monsey Glass|we install glass and mirrors
weissandsons.com|Weiss and Sons|
thecakelady.com|The Cake Lady|cake
Goldberg Kitchens LLC|Goldberg Kitchens|kitchens
mendyswoodworks.com|Mendy's Woodworks|woodworks
wigsbyesty.com|Wigs by Esty|wigs
fastfix.co|Fast Fix|
Klein & Sons|Klein & Sons|
We fix boilers, it's called Blue Moon.|Blue Moon|We fix boilers, it's called Blue Moon.
My office is called Lefkowitz Law|Lefkowitz Law|law
I do paving, rocklandpaving.com|Rockland Paving|paving
brooklynmoversinc.com|Brooklyn Movers|movers
mybookkeeper.com|My Bookkeeper|bookkeeper
The Hat Box|The Hat Box|hat store
Simcha Flowers|Simcha Flowers|flowers
tiptopcleaners.com|Tip Top Cleaners|dry cleaner`.split('\n').map((x) => x.split('|'));
for (const [said, name, words] of READS) { const o = m.ownOf(said), w = m.tradeWords(said); if (show) console.log(said, '=', o?.name, '|', w); ok(`${said}: his name`, o?.name === name, o?.name); ok(`${said}: what he does`, w === words, w); }
for (const no of ['chaim@gmail.com', 'I fix clocks', 'We sell doors', 'garage doors', 'Kitchens And Baths', 'Home Services', 'Property Management', 'Joel Stone', 'Moishe Weiss', 'the name is Joel', 'the company is small', 'my business is slow in the winter', 'our store is on Main Street', 'A paper nobody got', 'Free demo', 'Show me more', 'Text Coleman', 'Something else', 'Yes please', 'my shop is in Monroe', 'move Coleman to Signed', 'the office is closed today']) ok(`"${no}" is no name of a business`, !m.ownOf(no), m.ownOf(no)?.name);
const walk = (v, name) => typeof v === 'string' ? (v.includes(name) ? 1 : 0) : Array.isArray(v) ? v.reduce((n, x) => n + walk(x, name), 0) : v && typeof v === 'object' ? Object.values(v).reduce((n, x) => n + walk(x, name), 0) : 0, C = () => m.useCanvas.getState();
// by finger: he types it on the first screen
for (const [said, name, key] of [['weissplumbingny.com', 'Weiss Plumbing NY', 'home-services'], ['Goldberg Kitchens LLC', 'Goldberg Kitchens', 'construction'], ['hudsonvalleyelevators.com', 'Hudson Valley Elevators', ''], ["we tune pianos, it's called Happy Keys", 'Happy Keys', '']]) {
  m.touch.on(() => undefined); m.touch.empty(); ok(`${said}: heard`, m.touch.business(said)); await wait(30); const k = m.nowIndustry(); if (show) console.log(said, '=', S().account.name, k?.label);
  ok(`${said}: his name stands there`, S().account.name === name, S().account.name); ok(`${said}: his trade`, key ? k.key === key : !!k, k?.key); ok(`${said}: in what goes out to people too`, walk(S(), name) > 40, walk(S(), name));
}
// only a name: he's asked what he does, and then it's his
m.touch.empty(); ok('Klein & Sons: heard', m.touch.business('Klein & Sons')); ok('asks what he does', /^Klein & Sons\. /.test(C().line ?? C().asks ?? JSON.stringify(C())), JSON.stringify(C().line)); ok('nothing opened yet', S().account.name !== 'Klein & Sons'); await m.touch.press('Contractor'); await m.touch.press('Electrician'); await wait(60); ok('then it opens with his name', S().account.name === 'Klein & Sons' && m.nowIndustry().key === 'electricians', `${S().account.name} ${m.nowIndustry()?.key}`);
// the next one finds nothing of him
m.touch.empty(); await m.touch.press('Contractor'); m.openIndustry('electricians'); await wait(30); ok('nothing of him for the next one', walk(S(), 'Klein & Sons') === 0, S().account.name);
// his trade stands there, then he says the name: only the name changes
m.openIndustry('auto-repair'); S().addContact?.({ firstName: 'Zanvl', lastName: 'Probe', phone: '(845) 555-0123' }); const people = S().contacts.length; m.signs('it\'s called Speedy Wheels', 'auto-repair'); ok('the name goes on what stands there', S().account.name === 'Speedy Wheels' && S().contacts.length === people && m.nowIndustry().key === 'auto-repair', S().account.name); m.door.clear();
// the AI's order
let r = await m.run('business.fit', { does: 'rosenshoes.com' }); await wait(60); if (show) console.log(r); ok('the AI opens it by his link', S().account.name === 'Rosen Shoes' && /^(?:retail|own-)/.test(m.nowIndustry().key), `${S().account.name} ${m.nowIndustry()?.key} ${JSON.stringify(r)}`); ok('and says that nobody opened the site', /wasn't opened/.test(JSON.stringify(r)), JSON.stringify(r));
r = await m.run('business.fit', { does: 'fastfix.co' }); await wait(30); ok('a link that says nothing: it asks', /what do you do/.test(JSON.stringify(r)), JSON.stringify(r)); r = await m.run('business.fit', { does: 'we fix garage doors' }); await wait(60); ok('and then it\'s his', S().account.name === 'Fast Fix', S().account.name);
await m.pace.do('again'); await wait(30); ok('start over: no name of his', S().account.name !== 'Fast Fix', S().account.name);
ok('nothing went out of the room', out === 0, out); end('his own name');
