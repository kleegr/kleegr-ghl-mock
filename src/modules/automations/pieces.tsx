/** Automations, cut into pieces: one rule as three boxes, the list of them, making one, what it did, a week of it (BUILD-SYSTEM.md, "Blank start and pieces"). */
import type { Args, Kit, Piece } from '@/canvas/types';
import { ruleFor } from './cast';
import { Did, Friday, Pause, Ready, Rules, Say, Week } from './near/More';
import { Rule } from './near/Rule';
import { When } from './near/When';
import { those } from './many';
import { usePlay } from './play';

/** The one he means. Without a word it's the one that stood there last, else the one that shows it best. A new one isn't there yet: its boxes come while it's made. */
let made = '';
function pick(a: Args, k: Kit) {
  if (a.steps) { const key = JSON.stringify([a.when, a.steps]); if (key !== made) { made = key; usePlay.setState({ near: k.s.workflows.find((w) => w.name.toLowerCase() === String(a.name ?? '').toLowerCase())?.id ?? null }); } return; }
  const { near } = usePlay.getState(), there = k.s.workflows.find((w) => w.id === near); usePlay.setState({ near: (a.name ? ruleFor(a.name) ?? there ?? ruleFor() : there ?? ruleFor())?.id ?? null });
}
export const pieces: Piece[] = [
  { name: 'rule', shows: 'one rule that runs by itself, as three boxes: when this happens, wait so many days, send that text', needs: { 'name?': 'which rule, its name or what it\'s about: the price, a missed call, a late bill, the day before', 'who?': 'the customer it\'s shown with' },
    at: '/automations', wide: 350, ready: pick, draw: (a) => <Rule who={a.who ? String(a.who) : undefined} />, hide: '[aria-label="Put in"],[data-tour="automations.nodeDrawer"] footer button:has(+ button + button)',
    try: 'press minus or plus at the days. A second later it runs: the days go by, the text goes out, the customer answers and it stops', for: ['automation.make', 'automation.open', 'automation.step', 'automation.try', 'automation.*'], next: ['rule.sets', 'rule.list', 'talk', 'deal.board'] },
  { name: 'rule.when', shows: 'when one automation may go out: the days, from when until when, and whether it stops when he answers', needs: { 'name?': 'which rule' }, at: '/automations', wide: 350,
    ready: (a, k) => { const l = a.which ? those(a.which, k.s.workflows) : []; if (!l.length) pick(a, k); else usePlay.setState({ near: l[0].id }); return { ids: l.length ? l.map((w) => w.id) : [usePlay.getState().near ?? ''] }; }, draw: (a) => <When key={String(a.ids)} ids={(a.ids as string[] | undefined) ?? []} name="" />,
    try: 'press Fri: nothing goes out on Friday any more. Minus and plus move the hours', for: ['automation.set hours', 'automation.set stop', 'automation.set again'], next: ['rule', 'rule.week', 'rule.rest'] },
  { name: 'rule.list', shows: 'four of the rules that run by themselves, each with its switch', needs: { 'name?': 'the one that should stand on top' }, at: '/automations', wide: 350, draw: (a) => { const w = String(a.which ?? a.name ?? a.rules ?? ''); return <Rules key={w} first={w || undefined} />; },
    try: 'switch one off and on again, or press one and its boxes come', for: ['automation.list', 'automation.switch', 'automation.delete', 'automation.restore', 'automation.copy', 'automation.set', 'automation.folder', 'automation.ready which'], next: ['rule', 'rule.did', 'rule.say'] },
  { name: 'rule.say', shows: 'the place where he says a sentence and the rule builds itself', at: '/automations', wide: 350, draw: () => <Say />,
    try: 'press one of the three sentences, or write your own: the boxes come one after the other', next: ['rule', 'rule.ready'] },
  { name: 'rule.ready', shows: 'three ready made rules he can take', at: '/automations', wide: 350, draw: () => <Ready />, try: 'press one, it stands there as boxes, and one press switches it on', for: ['automation.ready'], next: ['rule', 'rule.say'] },
  { name: 'rule.did', shows: 'who went through one rule, and where each one stands: answered, waits, done', needs: { 'name?': 'which rule', 'who?': 'a customer' }, at: '/automations', wide: 350, draw: (a) => <Did name={a.name ? String(a.name) : undefined} who={a.who ? String(a.who) : undefined} />,
    try: 'press a name, everything that happened with that customer opens', for: ['automation.did', 'automation.people'], next: ['rule', 'talk'] },
  { name: 'rule.week', shows: 'a week that goes by: what goes out by itself, day by day, and nothing from Friday noon until Sunday', at: '/automations', wide: 350, draw: () => <Week />, try: 'press "Let a week go by"', for: ['automation.week'], next: ['rule.list', 'rule.friday'] },
  { name: 'rule.friday', shows: 'one text and the hour it is due: Friday at five past one it waits, and goes out on Sunday morning', at: '/automations?tab=global', wide: 350, draw: () => <Friday />,
    try: 'press minus: a few minutes before one it still goes out right away, late on Thursday it waits until Friday morning', next: ['rule.rest', 'rule.week'] },
  { name: 'rule.rest', shows: 'the days everything rests: a holiday, a vacation', at: '/automations?tab=global', wide: 350, draw: () => <Pause />, try: 'pick the first and the last day and press "Let everything rest"', for: ['automation.pause'], next: ['rule.list', 'day'] },
];
