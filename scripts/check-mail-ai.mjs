#!/usr/bin/env node
/** The AI beside a letter: one sentence writes it, others change it, and each step goes back. SHOW=1 prints what it says. */
import { end, ok } from './lib/load.mjs';
import { page } from './lib/page.mjs';
const p = await page('/marketing/email?tab=emails', { useMailKinds: '@/modules/marketing/more/mailKinds', openRoom: '@/modules/marketing/more/MailRoom', allBits: '@/data/bits' }), S = () => p.useStore.getState(), kit = process.argv[2] ?? 'home-services';
await p.do(() => p.openIndustry(kit)); await p.go('/marketing/email?tab=emails'); await p.do(() => p.openRoom('mk_1')); await p.wait(10);
const T = () => p.useMailKinds.getState().list.find((x) => x.id === 'mk_1'), bits = () => p.allBits(T().rows ?? []), kinds = () => bits().map((b) => b.kind), last = () => p.words(p.find('mail.ai')), say = async (w) => { await p.type('Tell the email AI', w); await p.press('Send it'); await p.wait(760); if (process.env.SHOW) console.log(`> ${w}\n  ${last().slice(-160)}`); };
ok('it stands over the whole window, with the AI open', !!p.find('mail.ai') && p.has('how can I help you?'));
await say('Write an email about 20% off this week'); ok('a whole letter', kinds().includes('button') && kinds().includes('foot') && kinds().includes('text') && !!T().subject, `${kinds()} ${T().subject}`);
const long = () => bits().filter((b) => b.kind === 'text').map((b) => b.text).join(' ').length, n = long(); await say('make it shorter'); ok('shorter', long() < n, `${n} ${long()}`); await p.press('Take it back'); ok('and back', long() === n);
await say('add a countdown until Friday'); const t = bits().find((b) => b.kind === 'timer'); ok('a clock until Friday', !!t && new Date(S().timers.find((x) => x.id === t.of).ends).getDay() === 5, JSON.stringify(t));
await say('the button should say Call us today'); ok('the button', bits().some((b) => b.kind === 'button' && b.text === 'Call us today'), JSON.stringify(bits().filter((b) => b.kind === 'button')));
await say('make it dark green'); ok('the color', T().look.link === '#0b5d3b'); await say('take out the picture'); ok('no picture', !kinds().includes('image'), String(kinds())); await say('add a picture of a new boiler'); ok('a picture of it', bits().some((b) => b.kind === 'image' && b.src === 'new boiler'), JSON.stringify(bits().filter((b) => b.kind === 'image')));
await say('change the subject to "One week only, neighbor"'); ok('the subject', T().subject === 'One week only, neighbor', T().subject); await say('show our prices'); ok('two of his services', kinds().filter((k) => k === 'product').length === 2); await say('put in a review'); ok('what a customer said', bits().some((b) => /^"/.test(b.text ?? '')));
ok('the footer is the last thing', kinds().at(-1) === 'foot', String(kinds())); await p.press('Assist'); await p.press('Make it more formal'); await p.wait(760); ok('by one press', /more formal/.test(last()), last().slice(-200));
await p.press('Template settings'); await p.type('Preview text', 'Until Friday'); ok('its settings', T().preview === 'Until Friday'); await p.press('Add Elements'); ok('its elements', p.has('Layouts') && !!p.find('[data-part="text"]'));
ok('nothing complains', !p.mistakes.filter((m) => !/validateDOM/.test(m)).length, p.mistakes.join(' | ').slice(0, 400));
end('the AI beside a letter');
