#!/usr/bin/env node
// Before an order happens his hand taps the button it would be done with (src/shows/taps.ts). Every order that makes something new: is there one on its page, and does it say the right thing?
// SHOW=1 prints all of them, KIT=<trade>
console.error = () => {}; const { page } = await import('./lib/page.mjs'); const p = await page('/launchpad', { tapOf: '@/shows/taps', AT: '@/shows/taps' });
globalThis.Element = HTMLElement; globalThis.CSS = { escape: (x) => x }; globalThis.getComputedStyle = () => ({ visibility: 'visible', overflow: 'visible', overflowX: 'visible', overflowY: 'visible' });
const MAKES = /\.(?:make|add|new|book|write|post|start|sell|connect|find|ask)$/; let right = 0, wrong = 0; await p.do(() => p.openIndustry(process.env.KIT ?? 'home-services')); await p.wait(40);
/** They have no button of their own: a word of his is enough, or it's done inside a record. */
const NONE = new Set((process.env.NONE ?? '').split(','));
for (const c of p.commands) { if (c.looks || c.off || !MAKES.test(c.name) || typeof c.screen !== 'string' || NONE.has(c.name)) continue; await p.go('/launchpad'); await p.go(p.AT[c.name] ?? c.screen); await p.wait(15); const e = p.tapOf(c.name, {}, p.all('main').at(-1) ?? document.body), w = e && (e.getAttribute('aria-label') || p.words(e)).replace(/\s+/g, ' ').trim().slice(0, 40); if (e) right++; else wrong++; if (process.env.SHOW || !e) console.log(`${e ? '   ' : ' - '} ${c.name.padEnd(22)} ${c.screen.padEnd(46)} ${w ?? ''}`); }
console.log(`the button for it: ${right} there, ${wrong} without one`); process.exit(0);
