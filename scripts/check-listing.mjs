#!/usr/bin/env node
/** The list of commands the AI reads. The server takes 120,000 letters and drops the rest without a word, so what stands at the end would be gone for the AI: the ones asked for least stand there (SELDOM in assistant/mind.ts). In a visit the pieces go along. */
import { app } from './lib/app.mjs';
const LIMIT = Number(process.env.LIMIT ?? 120000), OWN = { shift: 1, house: 1 };
const m = await app({ listing: '@/assistant/mind', canvas: '@/canvas/state', MANY: '@/tools/say' }, { all: true }); m.openIndustry('contractor'); await new Promise((r) => setTimeout(r, 30));
const all = m.commands, base = m.listing(all.filter((c) => !OWN[c.name.split('.')[0]])), own = Math.max(...Object.keys(OWN).map((k) => m.listing(all.filter((c) => c.name.startsWith(`${k}.`))).length)), pieces = m.canvas.list().map((p) => `${p.name}: ${p.shows.slice(0, 48)}`).join('\n').length, sum = base.length + own + pieces + m.MANY.length;
let wrong = 0; const bad = (t) => { wrong++; console.log(`  WRONG  ${t}`); };
const room = LIMIT - (sum - base.length), cut = sum > LIMIT ? base.slice(room).split('\n').slice(1).map((l) => l.split(':')[0]) : [], late = base.indexOf('More, asked for less often:');
if (cut.length && room < late) bad(`the server cuts into what's asked for often. Make "does" and "needs" shorter`); else if (cut.length) console.log(`  the server drops the last ${cut.length}, asked for least: ${cut.join(', ')}`);
for (const c of all) { if (!c.same && !base.includes(`${c.name}`) && !OWN[c.name.split('.')[0]]) bad(`${c.name} stands nowhere in the list`); if (/undefined|\[object/.test(`${c.does}${Object.values(c.needs ?? {})}`)) bad(`${c.name}: odd words`); }
console.log(`the list the AI reads: ${all.length} commands, ${sum} letters of ${LIMIT} (${base.length} commands, ${pieces} pieces, ${own} of one trade), ${wrong} wrong`);
if (process.env.LONG) console.log(all.filter((c) => !c.same && !c.alter).map((c) => [c.does.length + Object.entries(c.needs ?? {}).reduce((n, [k, v]) => n + k.length + v.length + 4, 0), c.name]).sort((a, b) => b[0] - a[0]).slice(0, Number(process.env.LONG)).map(([n, x]) => `${x} ${n}`).join(', '));
process.exit(wrong ? 1 : 0);
