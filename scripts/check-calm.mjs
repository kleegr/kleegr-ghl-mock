/**
 * Dec 27, 6:20 PM on the real page: what never may happen again. The answer went away while a page still came; "The HIPAA extra comes before patient information" behind every yes to a dentist; "can they sign on the phone" waited nine seconds for a
 * signature that didn't work; the page's ready offer about a price that went quiet, to everybody; a line of the page in the middle of an answer. `node scripts/check-calm.mjs`
 */
globalThis.kleegrOne = true; const { app } = await import('./lib/app.mjs');
const m = await app({ offersNow: '@/assistant/ready', openTrade: '@/assistant/ready', tradeNow: '@/assistant/ready', LEAVES: '@/assistant/him', nowIndustry: '@/store/industry', madeOf: '@/data/industries/made/now' });
console.error = () => {}; let right = 0, wrong = 0; const ok = (what, yes, why = '') => { if (yes) right++; else { wrong++; console.log('  FAIL ', what, String(why).slice(0, 400)); } };
for (const w of ['own-moving', 'own-bakery', 'own-kitchens', 'own-appliance-repair', 'own-courier']) { m.openTrade(w, ''); const o = m.offersNow(), t = m.tradeNow(); if (!m.nowIndustry()) continue; ok(`${w}: no ready offer`, !!o && !/got your price|and then nothing|What you can offer/i.test(o), o); ok(`${w}: nor for the hands`, !!t && !/may have offered|and then nothing\. do you/i.test(t), t.slice(0, 300)); }
for (const w of ['home-services', 'construction']) { m.openTrade(w, ''); const o = m.offersNow(); ok(`${w}: only when he asks what else`, /Only when he asks what else there is, and never on your own/.test(o), o.slice(0, 200)); }
for (const w of ['no', 'No thanks', 'just looking', "I'm just looking around", "im not talking to a machine", "I don't talk to computers", 'not interested', 'leave me alone']) ok(`quiet then: ${w}`, m.LEAVES.test(w));
for (const w of ['no, we do roofs', 'just looking for a way to send bills', 'I do not talk to my customers on Sunday', 'nobody answers', 'we fix machines', 'not every customer pays']) ok(`goes on: ${w}`, !m.LEAVES.test(w));
console.log(`calm: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
