import { groupsFor } from '@/modules/dashboard/gallery';
import { standsUp } from '@/acts/build/asked';
import { meant } from '@/assistant/one';
import { nth } from '@/assistant/which';
import { isMain, land, mainList, says } from '@/modules/special/put';
import type { Command, Ctx, Done } from '@/assistant/types';
import { Problem } from '@/assistant/types';
import { place as placeByWords } from '@/assistant/hands/screen';
import { WIDGET_META, makeWidget, type WidgetKind } from '@/modules/dashboard/dashboardData';
import { NAV, findPlace, visibleGroups } from '@/components/shell/nav';
import { menuOf } from '@/components/shell/useMenu';
import { useShell } from '@/components/shell/useShell';
import { wordPart } from '@/store/parts';
import type { ListField } from '@/types';
import { build, dayField, change, Unclear, type Ask } from './make';
import { hasSomebody } from '@/store/whose';
import { fieldsFrom, reminds, valueFrom } from './fit';
import { findParts, madeInfo, outNow, type Hit } from './find';
import { alike, sameWords } from './near';
import { waits } from './uses';
import { hisMenuNow, onlyThese } from './his';
import { allParts, keyOf, partById, partId, placeOf } from './registry';
import { onScreen } from './seen';
import { nameOf, source, sourceByWords, show, titleOf } from './source';
import { plural, single } from './words';

const str = (v: unknown) => String(v ?? '').trim();
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const here = () => at;
/** Where the page is, kept by the layer (Layer.tsx): inside another page the address says nothing. */
let at = '/'; export const standing = (path: string) => { at = path; };
const list = (w: string, whole: (x: string) => boolean): string[] => w.split(/\s*[;\n]\s*/).filter(Boolean).flatMap((x) => (whole(x) ? [x] : x.split(/\s*(?:,|\band\b)\s*/i).filter(Boolean)));
const said = <T,>(f: () => T): T => { try { return f(); } catch (e) { if (e instanceof Unclear) throw new Problem(e.message); throw e; } };
const menuNow = (c: Ctx) => { const s = c.store(); return menuOf(s.parts, s.lists, s.made, s.pins, [], s.menuWhole); };
/** The menu may be folded (the tall screen, the assistant's card beside the page): it comes out for a moment, so he sees what goes and what comes. */
let moved: string[] = [], movedAt = 0;
const stirs = (...ids: string[]) => { const l = ids.filter((id) => /^(menu|word)/.test(id)); if (!l.length) return; if (Date.now() - movedAt > 700) moved = []; movedAt = Date.now(); moved.push(...l); const g = new Set(moved.map((id) => (id.startsWith('menu.') ? placeOf(id).slice(5) : ''))), only = [...g][0]; useShell.getState().stirMenu(g.size === 1 && only ? only : undefined); };
/** What Kleegr has and his menu doesn't show, group by group. */
const more = (c: Ctx) => { const s = c.store(), now = menuOf(s.parts, s.lists, s.made, s.pins).groups; return menuOf(s.parts, s.lists, s.made, s.pins, [], true).groups.map((g) => { const has = now.find((x) => x.id === g.id), l = g.pages.filter((p) => !has?.pages.some((y) => y.path === p.path)).map((p) => p.label); return g.path ? (has ? '' : g.label) : l.length ? `${g.label} (${l.join(', ')})` : ''; }).filter(Boolean); };
/** A whole group he means ("Marketing"), when some of it isn't in his menu. */
const groupMeant = (c: Ctx, w: string) => { const h = findParts(c.store(), w, 'menu', here()).find((x) => x.info.id.startsWith('menu')); if (!h || h.score <= 1 || !h.info.id.startsWith('menu/')) return undefined;
  const s = c.store(), k = keyOf(h.info.id), itself = s.parts.filter((p) => p.out && p.id === h.info.id), pages = s.parts.filter((p) => p.out && p.id.startsWith(`menu.${k}/`)), some = NAV.find((g) => g.id === k)?.path || menuOf(s.parts.filter((p) => !itself.includes(p)), s.lists, s.made, s.pins).groups.some((g) => g.id === k);
  return { id: h.info.id, name: h.info.name, gone: itself.length && some ? itself : [...itself, ...pages] }; };
const left = (c: Ctx) => { const his = hisMenuNow(c.store()); if (his) return `In his menu: ${his.lines.map((p) => p.label).join(', ') || 'nothing yet'}`; const l = menuNow(c).groups.map((g) => g.label); return `In the menu: ${l.join(', ')}, Settings`; };

/** The piece he means. Not on this page, and he said where: that page opens first. */
async function find(c: Ctx, what: string, where: string): Promise<Hit | undefined> {
  const best = () => findParts(c.store(), what, where, here())[0]; let h = best(); if (h && h.score >= 0.75) return h;
  const to = where && !/menu|here|this/.test(where.toLowerCase()) ? /customer|contact/.test(where.toLowerCase()) ? '/contacts' : placeByWords(where)?.[0] : undefined;
  if (to && to !== here()) { await c.go(to); await new Promise((r) => setTimeout(r, 150)); h = best(); }
  return h && h.score >= 0.55 ? h : undefined;
}
/** A step of the board, or a field of one of his own lists. */
function inside(c: Ctx, what: string, where: string) {
  const s = c.store(), w = what.replace(/\b(step|column|field)\b/gi, '').trim();
  for (const l of s.lists) { if (where && alike(where, l.many) < 0.5 && alike(where, l.one) < 0.5) continue; const f = sameWords(l.fields, w, (x) => x.name, 0.8); if (f) return { list: l, field: f }; }
  const p = s.pipelines[0], st = sameWords(p.stages, w, (x) => x.name, 0.8); return st ? { pipe: p, step: st } : undefined;
}
/** He stands on a page that isn't there any more: to the first one. */
async function leave(c: Ctx) { const m = menuNow(c), was = findPlace(here(), null); if (was && was.group.id !== 'dashboard' && !findPlace(here(), null, [...m.groups, m.settings])) await c.go('/'); else if (/^\/(lists|own)\//.test(here()) && !m.groups.some((g) => g.pages.some((p) => p.path === here()))) await c.go('/'); }

const KEEP = 'its name as on the screen or in the menu, or his own word for it. Several with ; between';
/** A new house belongs to his houses, on the page that shows who it fits, and not on a list of its own. */
async function onHisPage(c: Ctx, values: string) { const n = land(values); await c.go('/special'); c.store().setFocus('row', n.id); return { did: `new in ${n.l.many}: ${says(n.l, n.id)}`, point: { id: n.id } }; }

export const commands: Command[] = [
  { name: 'part.remove', does: 'he says "I don\'t need that", "take the reviews out", "too many buttons": takes out a menu entry, page, tab, card, column, field, button, section, step or a whole list. It comes back any time', needs: { what: KEEP, 'where?': 'where it stands: menu, dashboard, contacts, the customer, or a list\'s name' }, looks: false,
    async run(a, c) {
      const where = str(a.where), out: string[] = [], no: string[] = [];
      for (const w of list(str(a.what), (x) => (findParts(c.store(), x, where, here())[0]?.score ?? 0) > 0.95)) {
        const mine = !where && c.store().lists.find((l) => alike(l.many, w) > 0.9 || alike(l.one, w) > 0.9);
        if (mine) { stirs('menu/lists'); c.store().takeOut([partById(`menu.crm//lists/${mine.id}`) ?? { id: `menu.crm//lists/${mine.id}`, name: mine.many, kind: 'list', where: 'in the menu, under CRM' }, ...c.store().made.filter((m) => m.from === mine.id && !m.place.startsWith('view:')).map(madeInfo)]); out.push(`the list ${mine.many}, everywhere it stood`); continue; }
        const h = await find(c, w, where), x = !h || h.score < 0.9 ? inside(c, w, where) : undefined;
        if (x?.field) { c.store().removeListField(x.list!.id, x.field.id); out.push(`${x.field.name} in ${x.list!.many}`); continue; }
        if (x?.step) { if (x.pipe!.stages.length < 4) throw new Problem('Then nothing is left of the board.'); c.store().removeStage(x.pipe!.id, x.step.id); out.push(`the step ${x.step.name}, its cards went one step back`); continue; }
        if (!h) { no.push(w); continue; } if (h.info.fixed) throw new Problem('The dashboard stays, that\'s where everybody starts. But any card on it can go.');
        stirs(h.info.id); c.store().takeOut(h.info, h.seen); out.push(`${h.info.name} ${h.info.where}`);
      }
      if (!out.length) throw new Problem(`I don't see ${no.join(' or ')}. Where does it stand?`); await leave(c);
      return { did: `out: ${out.join('; ')}${no.length ? `. Not found: ${no.join(', ')}` : ''}. ${left(c)}` };
    } },
  { name: 'part.add', does: 'brings back what was taken out, or puts one of the ready cards on the dashboard. "everything" = all of it back', needs: { what: 'its name, or everything. Several with ; between' },
    async run(a, c) {
      const w = str(a.what); if (/^(all|everything|the whole|all of it|back)\b/i.test(w)) { const his = c.store().parts.filter((p) => p.out && !p.trade), n = his.length; if (!n) { stirs('menu/all'); c.store().showWhole(true); return { did: `nothing was taken out. The whole Kleegr menu stands there now. ${left(c)}` }; } stirs(...his.map((p) => p.id)); c.store().putBack(his.map((p) => p.id)); return { did: `everything is back, ${n} pieces. ${left(c)}` }; }
      const back: string[] = []; let point: Done['point'], to = '';
      for (const x of list(w, (y) => outNow(c.store(), y).length > 0)) {
        const g = groupMeant(c, x); if (g && g.gone.length) { stirs(g.id); c.store().putBack(g.gone.map((p) => p.id)); back.push(`${g.name} in the menu, with ${menuNow(c).groups.find((y) => y.id === keyOf(g.id))?.pages.map((p) => p.label).join(', ') || 'its page'}`); point = { text: g.name }; if (!menuNow(c).groups.find((y) => y.id === keyOf(g.id))?.pages.length) to = NAV.find((y) => y.id === keyOf(g.id))?.path ?? ''; continue; }
        const there = findParts(c.store(), x, 'menu', here())[0], own = (y?: string) => !!y && alike(y, x) === 1, l = outNow(c.store(), x); if (l.length && !own(l[0].usual) && !own(l[0].name) && there && own(there.info.name)) throw Problem.already(`${there.info.name} is there already, ${there.info.where}.`); if (l.length) { const all = l.filter((p) => alike(p.usual, l[0].usual) === 1), list = all.find((p) => p.id.startsWith('menu.crm//lists/')); if (l[0].id.startsWith('menu')) stirs('menu/line'); c.store().putBack(list ? all.map((p) => p.id) : l[0].id); const p = partById(l[0].id); back.push(`${l[0].usual} ${l[0].where}`); point = { text: l[0].name ?? l[0].usual }; to = l[0].id.startsWith('menu.') ? keyOf(l[0].id) : NAV.find((y) => `menu/${y.id}` === l[0].id)?.path ?? p?.screen ?? l[0].seen?.screen ?? ''; continue; }
        const kind = sameWords(Object.keys(WIDGET_META).filter((k) => k !== 'made' && k !== 'trade') as WidgetKind[], x, (k) => WIDGET_META[k].title, 0.6), d = c.store().dashboards.find((y) => y.id === c.store().dashboardOn) ?? c.store().dashboards[0];
        if (kind && !d.widgets.some((y) => y.kind === kind)) { c.store().changeDashboard(d.id, { widgets: [makeWidget(kind, undefined, WIDGET_META[kind].scoped ? { pipelineId: 'all' } : {}), ...d.widgets] }); back.push(`${WIDGET_META[kind].title} on the dashboard`); point = { text: WIDGET_META[kind].title }; to = '/'; continue; }
        const m = !kind && sameWords(groupsFor(c.store().lists).flatMap((g) => g.list), x, (y) => y.name, 0.7); if (m && !d.widgets.some((y) => y.metric === m.id)) { c.store().changeDashboard(d.id, { widgets: [{ ...makeWidget('metric', m.draw === 'number' ? 6 : 12), metric: m.id }, ...d.widgets] }); back.push(`${m.name} on the dashboard`); point = { text: m.name }; to = '/'; continue; }
        const h = findParts(c.store(), x, '', here())[0]; if (h && h.score > 0.85) throw new Problem(`${h.info.name} is there already, ${h.info.where}.`);
        throw new Problem(`There's no ${x} yet. Should I make it?`, { name: 'part.make', args: { name: x } });
      }
      if (to) await c.go(to); return { did: `there: ${back.join('; ')}`, point };
    } },
  { name: 'menu.show', does: 'his menu holds only what he uses. "else" = he asks what else there is: opens the list of all products beside the menu and tells you what isn\'t in his menu. "everything" = he wants to see the whole Kleegr: all of it stands in the menu. "mine" = only what he uses again. For one thing he wants in his menu: part.add', needs: { what: 'else, everything or mine' },
    run(a, c) {
      const w = str(a.what).toLowerCase(), s = c.store(), shell = useShell.getState();
      if (/mine|his|short|only|back|less/.test(w)) { shell.setMenuOver(false); stirs('menu/mine'); s.showWhole(false); return { did: `only what he uses stands there again. ${left(c)}` }; }
      if (/every|whole|all\b|full|real/.test(w)) { shell.setColumn(null); if (s.sidebarCollapsed && !shell.narrow) s.toggleSidebar(); if (shell.narrow) shell.setMenuOver(true); s.showWhole(true); return { did: `the whole Kleegr menu stands there now. ${left(c)}` }; }
      const l = more(c); shell.setColumn('all'); return { did: l.length ? `all products are open beside the menu. Not in his menu: ${l.join('; ')}. Say two that fit his business, not the list` : 'everything Kleegr has is in his menu already' };
    } },
  { name: 'part.move', does: 'puts a menu entry, a page, a dashboard card or a tab somewhere else, or pins a page on top of the menu', needs: { what: 'its name', to: 'top, bottom, "before X" or "after X"', 'where?': 'menu, dashboard...' },
    async run(a, c) {
      const h = await find(c, str(a.what), str(a.where)), to = str(a.to).toLowerCase(); if (!h) throw new Problem(`I don't see ${str(a.what)}. Where does it stand?`);
      if (h.info.id.startsWith('menu.') && /top|pin|first|up/.test(to)) { stirs('menu/pin'); c.store().pin(keyOf(h.info.id)); return { did: `${h.info.name} stands on top of the menu, pinned`, point: { text: h.info.name } }; }
      if (h.seen) throw new Problem('That one stays where it is. It can go out, or get another name.');
      const place = placeOf(h.info.id), s = c.store(), order = s.parts.find((p) => p.id === `${place}/*`)?.order, usual = place === 'menu' ? visibleGroups().map((g) => g.id) : place === 'dashboard' ? [...s.made.filter((m) => m.place === 'dashboard').map((m) => m.id), ...s.dashboards[0].widgets.map((w) => w.id)] : allParts().filter((p) => placeOf(p.id) === place).map((p) => keyOf(p.id));
      const keys = [...(order ?? []).filter((k) => usual.includes(k)), ...usual.filter((k) => !order?.includes(k))].filter((k) => k !== keyOf(h.info.id)), m = to.match(/(before|above|over|after|behind|below|under)\s+(?:the )?(.*)/), next = m ? sameWords(keys, m[2], (k) => partById(partId(place, k))?.name ?? '', 0.5) : undefined; if (m && !next) throw new Problem(`I don't see ${m[2]} there.`);
      const i = next ? keys.indexOf(next) + (/after|behind|below|under/.test(m![1]) ? 1 : 0) : /bottom|last|end|down/.test(to) ? keys.length : place === 'menu' ? 1 : 0; keys.splice(i, 0, keyOf(h.info.id)); if (place === 'menu') stirs(h.info.id); s.orderParts(place, keys); if (place === 'dashboard') await c.go('/');
      return { did: `${h.info.name} stands ${next ? `${m![1]} ${partById(partId(place, next))?.name}` : i ? 'at the end' : 'first'} ${h.info.where}`, point: { text: h.info.name } };
    } },
  { name: 'part.rename', does: 'he uses another word than the screen ("we call them jobs"): calls it what he calls it. For Opportunities, Contacts, Companies, Calendars, Tasks, Tickets, Invoices, Estimates the new word stands everywhere', needs: { what: 'what it\'s called now', to: 'his word', 'where?': '' },
    async run(a, c) {
      const to = cap(str(a.to)), w = str(a.what), s = c.store(); if (!to) throw new Problem('What do you call it?'); const word = ['Opportunities', 'Contacts', 'Companies', 'Conversations', 'Calendars', 'Appointments', 'Tasks', 'Tickets', 'Invoices', 'Estimates', 'Jobs', 'Requests', 'Workflows'].find((x) => alike(x, w) > 0.9) ?? (/^(deals?|leads?)$/i.test(w) ? 'Opportunities' : /^(customers?|clients?)$/i.test(w) ? 'Contacts' : undefined);
      if (word) { stirs('word'); s.renamePart(wordPart(word), cap(plural(single(to)))); return { did: `${word} are called ${cap(plural(single(to)))} now, everywhere`, point: { text: cap(plural(single(to))) } }; }
      const l = s.lists.find((x) => alike(x.many, w) > 0.8 || alike(x.one, w) > 0.8); if (l) { stirs('menu/list'); s.updateList(l.id, { many: cap(plural(single(to))), one: cap(single(to)) }); return { did: `the list ${l.many} is called ${cap(plural(single(to)))} now`, point: { text: cap(plural(single(to))) } }; }
      const m = s.made.find((x) => alike(x.name, w) > 0.8); if (m) { s.changeMade(m.id, { name: to }); return { did: `${m.name} is called ${to} now`, point: { text: to } }; }
      const h = await find(c, w, str(a.where)), x = !h || h.score < 0.9 ? inside(c, w, str(a.where)) : undefined;
      if (x?.field) { s.updateListField(x.list!.id, x.field.id, { name: to }); return { did: `${x.field.name} in ${x.list!.many} is called ${to} now`, point: { text: to } }; } if (x?.step) { s.renameStage(x.pipe!.id, x.step.id, to); return { did: `the step ${x.step.name} is called ${to} now`, point: { text: to } }; }
      if (!h) throw new Problem(`I don't see ${w}. Where does it stand?`); stirs(h.info.id); s.renamePart(h.info, to, h.seen); return { did: `${h.info.name} ${h.info.where} is called ${to} now`, point: { text: to } };
    } },
  { name: 'part.make', does: 'he needs something that isn\'t there ("I also have to see which permits run out this month", "we write the rides on paper", "can it have a place for the gate code?"): builds it right now, a list, counter, board, chart, week of dates, checklist, form, sum, field, button or note. It works at once and has lines in it. NOT for what Kleegr hasn\'t got: stock that counts itself, a register, where a truck is, paying wages, credit or MLS pulls. There say only "Our team can build that for you"',
    needs: { name: 'his word for it, like "Permits" or "Rides"', 'kind?': 'list (usual), board, counter, chart, days, checklist, form, sum, field, button or note', 'fields?': 'for a new list, ; between, like "Van; Driver; Who: Lipa, Moshe; From where; Leaves: date; Order: link". After : customer, date, money, number, yes/no, choices with commas, or link and the list it belongs to', 'rows?': 'two or three lines in his words, | between the values, ; between the lines', 'where?': 'menu, dashboard, on the customer, on the order, on top of the calendar; several with and', 'from?': 'a list that\'s there already: invoices, jobs, customers, tasks, or one of his', 'only?': 'which ones, like "Runs out: this month" or "Status: open"', 'by?': 'what to group by, for a board or a chart', 'sum?': 'what to add up', 'does?': 'for a button: "text: Hi {first}, ...", "open the calendar", "add a permit", "task: call the inspector", or a rule\'s name. For a note: its words' },
    async run(a, c) {
      if (isMain(str(a.name)) && (!a.kind || /^list$/i.test(str(a.kind))) && !a.where) { // his houses are there: a new one goes there, and no second list comes
        const names = str(a.fields).split(/\s*;\s*/).map((x) => x.split(':')[0]).filter(Boolean), first = str(a.rows).split(/\s*;\s*/)[0]?.split(/\s*\|\s*/) ?? [];
        if (first.length > 1 && names.length) return onHisPage(c, first.map((v, i) => (names[i] ? `${names[i]}: ${v}` : '')).filter(Boolean).join('; ')); if (first[0]) return onHisPage(c, first[0]);
        const l = mainList()!; await c.go('/special'); return { did: `${l.many} stand there already, ${l.rows.length} of them, with who each one fits. Nothing new was made` };
      }
      const r = said(() => build(c.store, a as unknown as Ask)); if (r.path.startsWith('/lists/') || r.path.startsWith('/own/')) stirs('menu/new'); const l0 = r.path.startsWith('/lists/') ? c.store().lists.find((x) => x.id === r.listId) : undefined; const up = !!l0 && (await standsUp(c, 'object', l0.id, l0.fields.map((f) => f.name))); if (!up) await c.go(r.path); await opened(c, r.path, r.listId); return { did: r.did, point: up ? undefined /* it came in the middle of the glass, everybody saw it */ : { id: r.id, text: str(a.name) } }; } },
  { name: 'part.change', does: 'changes a list or a piece he made: puts a field in or takes one out, shows only some, turns it into a board, a chart or a count', needs: { what: 'its name', 'add?': 'new fields, like in part.make', 'take?': 'fields that go out', 'name?': '', 'kind?': 'like in part.make', 'only?': 'which ones', 'by?': 'group by', 'sum?': '' },
    async run(a, c) { const r = said(() => change(c.store, a as never)); await c.go(r.path); return { did: r.did, point: { id: r.id, text: a.add ? fieldsFrom(str(a.add), c.store())[0]?.name : str(a.what) } }; } },
  { name: 'part.list', does: 'says what stands on this page and can go out or be changed, and what is out now', looks: true,
    run(_a, c) { const l = typeof document === 'undefined' ? [] : onScreen().slice(0, 40).map((u) => `${u.words} (${u.kind})`), o = c.store().parts.filter((p) => p.out).map((p) => p.usual); return { did: `here: ${l.join(', ') || 'nothing'}. Out now: ${o.join(', ') || 'nothing'}. ${left(c)}` }; } },
  { name: 'view.only', does: 'he says it\'s too much, or names the few things he uses: everything else goes out of the menu, and what stays is pinned on top. part.add everything brings it back', needs: { what: 'the few things that stay, ; between' },
    async run(a, c) {
      const s = c.store(), stay = str(a.what).split(/\s*(?:;|,|\band\b)\s*/i).filter(Boolean).map((w) => findParts(s, w, 'menu', here()).find((h) => h.info.id.startsWith('menu'))?.info).filter((x): x is NonNullable<typeof x> => !!x); if (!stay.length) throw new Problem('Which few things should stay?'); stirs('menu/only'); s.showWhole(false); s.putBack(s.parts.filter((p) => waits(p) && stay.some((x) => x.id === p.id || p.id.startsWith(`menu.${keyOf(x.id)}/`))).map((p) => p.id));
      const groups = new Set(stay.map((p) => (p.id.startsWith('menu/') ? keyOf(p.id) : placeOf(p.id).slice(5)))), all = allParts(); s.takeOut(all.filter((p) => p.id.startsWith('menu/') && !p.fixed && !groups.has(keyOf(p.id))));
      for (const g of groups) { const pages = stay.filter((p) => placeOf(p.id) === `menu.${g}`); if (stay.some((p) => p.id === `menu/${g}`) || !pages.length) continue; const roots = menuNow(c).groups.find((x) => x.id === g)?.pages.map((p) => partId(`menu.${g}`, p.path)) ?? []; s.takeOut(roots.filter((id) => !pages.some((p) => p.id === id)).map((id) => partById(id)).filter((p): p is NonNullable<typeof p> => !!p)); }
      c.store().pins.forEach((p) => c.store().pin(p.id, false)); stay.forEach((p) => { if (p.id.startsWith('menu.')) c.store().pin(keyOf(p.id)); }); onlyThese(stay.map((p) => (p.id.startsWith('menu.') ? keyOf(p.id) : NAV.find((g) => g.id === keyOf(p.id))?.path ?? NAV.find((g) => g.id === keyOf(p.id))?.pages[0]?.path ?? '/'))); await leave(c); const m = menuNow(c); return { did: `left: Dashboard, ${stay.map((p) => p.name).join(', ')}. Everything else is out, nothing is lost. Pinned: ${m.pinned.map((p) => p.label).join(', ')}` };
    } },
  { name: 'list.put', does: 'writes a line into one of his own lists, or changes one that\'s there', needs: { list: 'its name', values: '"Van: Van 2; Who: Lipa"', 'which?': 'the line to change, by any word in it. Nothing = a new line' },
    async run(a, c) {
      if (!str(a.which) && isMain(str(a.list)) && str(a.values)) return onHisPage(c, str(a.values));
      const s = c.store(), id = sourceByWords(s, str(a.list)), l = s.lists.find((x) => x.id === id); if (!l) throw new Problem(`There's no list ${str(a.list)} yet. Should I make it?`, { name: 'part.make', args: { name: str(a.list) } }); await c.go(`/lists/${l.id}`);
      const v: Record<string, string | number | boolean> = {}; for (const x of str(a.values).split(/\s*;\s*/).filter(Boolean)) { const i = x.indexOf(':'), f: ListField | undefined = i > 0 ? sameWords(l.fields, x.slice(0, i), (y) => y.name, 0.4) ?? (/^\s*(name|title|what|item|thing|line|which)\s*$/i.test(x.slice(0, i)) ? l.fields.find((y) => v[y.id] === undefined) : undefined) : l.fields.find((y) => v[y.id] === undefined); if (!f) throw new Problem(`${l.many} have no ${x.slice(0, i)}. There's ${l.fields.map((y) => y.name).join(', ')}.`); v[f.id] = valueFrom(f, i > 0 ? x.slice(i + 1) : x, s); }
      const src = source(s, l.id)!, line = (r: (typeof src.rows)[number]) => src.fields.map((f) => show(c.store(), f, r.get(f.id))).filter(Boolean).join(', '), was = str(a.which) ? meant(src.rows) ?? sameWords(src.rows, str(a.which), line, 0.3) : undefined; if (str(a.which) && !was) throw new Problem(`I don't see ${str(a.which)} in ${l.many}.`);
      const rowId = was?.id ?? s.addRow(l.id, v).id; if (was) s.updateRow(l.id, was.id, v); const now = source(c.store(), l.id)!, r = now.rows.find((x) => x.id === rowId)!; return { did: `${was ? 'changed' : 'new'} in ${l.many}: ${now.fields.map((f) => { const t = show(c.store(), f, r.get(f.id)); return t && `${f.name} ${t}`; }).filter(Boolean).join(', ')}`, point: { id: rowId, text: titleOf(c.store(), now, r) } };
    } },
  { name: 'list.take', does: 'takes a line out of one of his own lists', needs: { list: 'its name', which: 'any word in that line' },
    async run(a, c) { const s = c.store(), l = s.lists.find((x) => x.id === sourceByWords(s, str(a.list))); if (!l) throw new Problem(`There's no list ${str(a.list)}.`); if (/^(?:all|them all|all of (?:them|it)|every\w*|them|those|these)$/i.test(str(a.which).trim())) throw new Problem(`Which line of ${l.many}? Say the name.`); const src = source(s, l.id)!, at = nth(str(a.which)) ?? (/^(the )?first( one| line)?$/i.test(str(a.which)) ? 1 : /^(the )?last( one| line)?$/i.test(str(a.which)) ? src.rows.length : undefined), r = meant(src.rows) ?? (at ? src.rows[at - 1] : undefined) ?? sameWords(src.rows, str(a.which), (x) => src.fields.map((f) => show(s, f, x.get(f.id))).join(', '), 0.3); if (!r) throw new Problem(`I don't see ${str(a.which)} in ${l.many}.`); const t = nameOf(s, l.id, r.id); await c.go(`/lists/${l.id}`); s.removeRow(l.id, r.id); return { did: `${t} is out of ${l.many}` }; } },
  { name: 'list.remind', does: 'one of his own lists speaks up by itself: so many days before a date in it, the customer gets a text or the office a note', needs: { list: 'its name', 'field?': 'which date', days: 'how many days before', to: 'customer or office', 'words?': 'what it says, {first} = first name' },
    async run(a, c) {
      const s = c.store(), l = s.lists.find((x) => x.id === sourceByWords(s, str(a.list))); if (!l) throw new Problem(`There's no list ${str(a.list)}.`); const dates = l.fields.filter((f) => f.type === 'date'), f = (str(a.field) && sameWords(dates, str(a.field), (x) => x.name, 0.4)) || dayField(l); if (!f) throw new Problem(`${l.many} have no date in them. Should I put one in?`, { name: 'part.change', args: { what: l.many, add: 'Date: date' } });
      const days = Math.max(0, Math.round(Number(str(a.days).match(/\d+/)?.[0] ?? 1) * (/week/i.test(str(a.days)) ? 7 : /month/i.test(str(a.days)) ? 30 : 1))), to = /\b(office|me|us|team)\b/i.test(str(a.to)) ? ('office' as const) : ('customer' as const); if (to === 'customer' && !hasSomebody(s, l)) throw new Problem(`There's no customer in ${l.many}, so the office gets it.`, { name: 'list.remind', args: { ...a, to: 'office' } });
      s.updateList(l.id, { tell: { fieldId: f.id, days, to, text: str(a.words) || reminds(l.one, f.name, days, to) } }); await c.go(`/lists/${l.id}`); return { did: `${days === 1 ? 'a day' : `${days} days`} before "${f.name}" the ${to} hears about it, by itself` };
    } },
];
/** The page of a list needs a moment before something on it can be pointed at. */
async function opened(c: Ctx, path: string, listId?: string) { if (listId && path.startsWith('/lists')) await new Promise((r) => setTimeout(r, 60)); void c; }
