#!/usr/bin/env node
/**
 * see-press.mjs: presses every button of a page, what opens from it, and what opens from that, and lists what doesn't answer.
 *
 *   node scripts/see-press.mjs "/sites?tab=websites" "/reputation?tab=reviews"        DEEP=2 looks two presses far, 3 is the usual
 *
 * It begins afresh before every press. DEAD: nothing on the page and nothing in the data is different after it. ONLY SAID: only a small
 * message came. WRONG: a mistake was written down. To read with one's own eyes: an empty form that's sent, a file that's picked and the
 * part that's chosen already come out as DEAD, too.
 */
import { page } from './lib/page.mjs';

process.on('SIGTERM', () => globalThis.stop?.());      // told to stop: it says what it has
const paths = process.argv.slice(2), DEEP = Number(process.env.DEEP ?? 3); if (!paths.length) { console.log('Which page? node scripts/see-press.mjs "/sites?tab=websites"'); process.exit(1); }
const p = await page('/launchpad'), fresh = p.useStore.getState(); for (const t of ['div', 'input', 'textarea']) Object.getPrototypeOf(document.createElement(t)).setSelectionRange = () => {};
const look = () => { const out = [], go = (n) => { if (n.nodeType === 3) return out.push(n.nodeValue); if (n.nodeType !== 1) return; out.push(n.localName, ...Object.entries(n.attrs).filter(([k]) => k !== 'id' && !/^aria-(describedby|labelledby|controls)/.test(k)).flat(), JSON.stringify(n.style), String(n.val ?? ''), !!n.on, !!n.selected); n.childNodes.forEach(go); }; go(document.body); return out.join('|') + p.at(); };
// what's kept: first by what was put in anew, and only there by its words
const data = () => ({ ...p.useStore.getState() }), differs = (a, b) => Object.keys(b).some((k) => k !== 'toasts' && typeof b[k] !== 'function' && a[k] !== b[k] && JSON.stringify(a[k]) !== JSON.stringify(b[k])), said = () => p.useStore.getState().toasts;
const name = (e) => (e.getAttribute('aria-label') ?? p.words(e)).replace(/\s+/g, ' ').trim().slice(0, 70) || `[${e.getAttribute('data-tour') ?? e.localName}]`, key = (e) => [name(e), e.getAttribute('data-tour'), (e.attrs.class ?? '').slice(0, 60)].join('§');
// the third row of a list has the same buttons as the first two: ALL=1 presses them, too
const same = (e) => { for (let n = e; n?.nodeType === 1; n = n.parentNode) if (n.localName === 'tr' || /\d/.test(n.attrs['data-id'] ?? '')) { const l = (n.parentNode?.children ?? []).filter((x) => x.localName === n.localName && (x.localName === 'tr' || 'data-id' in x.attrs)); if (l.length > 3 && l.indexOf(n) > 1) return true; } return false; };
const buttons = () => [...p.all('button,a,summary,[role="button"],[role="tab"],[role="switch"]'), ...p.all('input').filter((e) => /checkbox|radio/.test(e.attrs.type ?? ''))].filter((e) => !('disabled' in e.attrs) && !e.disabled && (process.env.ALL || !same(e)));
// the menu and the bar on top stand on every page: they aren't this page's own
await p.go('/launchpad'); const one = buttons().map(key); await p.go('/contacts'); const two = new Set(buttons().map(key)), frame = new Set(one.filter((k) => two.has(k))), own = () => buttons().filter((e) => !frame.has(key(e)));
const chosen = (e) => ['aria-pressed', 'aria-selected', 'aria-checked'].some((k) => e.attrs[k] === 'true') || e.attrs['aria-current'] !== undefined;
for (const path of paths) {
  const dead = [], only = [], wrong = [], seen = new Set(), base = path.split('?')[0]; let n = 0;
  const begin = async () => { await p.do(() => p.useStore.setState(fresh, true)); await p.go(base === '/launchpad' ? '/media' : '/launchpad'); await p.go(path); await p.wait(15); p.mistakes.length = 0; };
  const press = async (way, e) => { const a = look(), b = data(), t = said().length; let bad = ''; try { await p.press(e); } catch (x) { bad = String(x).slice(0, 160); } n++; bad ||= p.mistakes.splice(0).filter((x) => !/validateDOM/.test(x)).join('; ').slice(0, 200); const moved = look() !== a, kept = differs(b, data()), words = said().length > t ? said().at(-1).title : '', at = way.join(' > '); if (bad) wrong.push(`${at}: ${bad}`); else if (!moved && !kept && !words && !chosen(e)) dead.push(at); else if (!kept && words) only.push(`${at}: ${words}`); return moved && !bad && (p.at() === path || p.at().split('?')[0] === base || p.at().startsWith(`${base}/`)); };
  const walk = async (keys, way) => { await begin(); for (const k of keys) { const e = own().find((x) => key(x) === k); if (!e) return false; try { await p.press(e); } catch { return false; } } return way; };
  const go = async (keys, way) => { if (!(await walk(keys, way))) return; const here = [...new Set(own().map(key))].filter((k) => !seen.has(k)); here.forEach((k) => seen.add(k)); for (const k of here) { if (!(await walk(keys, way))) return; const e = own().find((x) => key(x) === k); if (!e) continue; const w = [...way, name(e)]; if ((await press(w, e)) && w.length < DEEP) await go([...keys, k], w); } };
  const tell = (more = '') => { console.log(`\n${path}: ${n} pressed${more}`); for (const [h, l] of [['WRONG', wrong], ['DEAD', dead], ['ONLY SAID', only]]) if (l.length) console.log(`  ${h}\n    ${l.join('\n    ')}`); };
  globalThis.stop = () => { tell(', not to the end'); process.exit(0); }; await go([], []); tell();
}

process.exit(0);
