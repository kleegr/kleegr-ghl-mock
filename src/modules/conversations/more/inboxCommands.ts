/** What the AI can do with the list of the inbox itself: whose talks stand there, which ones, a list of his own out of them, and the team's own chat. */
import { worker } from '@/assistant/hands/office';
import { str, yes } from '@/assistant/rows';
import type { Command } from '@/assistant/types';
import { Problem } from '@/assistant/types';
import type { InboxRule } from '@/data/more/people';
import { fieldOf, LOOKS, lookName, lookNow, ruleSaid, sayToTeam, setLook, setRules, type Look } from './inbox';

const SCREEN = '/conversations', near = (l: [string, string][], w: string) => { const x = w.toLowerCase().trim(); return l.find(([, n]) => n.toLowerCase() === x) ?? l.find(([, n]) => n.toLowerCase().includes(x) || x.includes(n.toLowerCase())) ?? l.find(([, n]) => n.toLowerCase().split(' ')[0] === x.split(' ')[0] && !/^(the|that|this|my|our|a|an|all|every|no)$/.test(x.split(' ')[0])); };

export const inboxCommands: Command[] = [
  { name: 'inbox.show', does: 'whose talks stand in the inbox: "show me only mine", "what Rivky takes care of" is inbox.filter, "the team\'s chat", "everybody\'s", or a list he made himself, by its name', needs: { which: 'team, mine, assigned to me, followed by me, internal chat, or the name of his own view' }, screen: SCREEN, looks: true, run(a, c) {
    const w = str(a.which).toLowerCase(), s = c.store(), v = near(s.inboxViews.map((x) => [x.id, x.name]), w), l: Look = v ? `view:${v[0]}` : /internal|chat|among/.test(w) ? 'chat' : /assign|given/.test(w) ? 'assigned' : /follow/.test(w) ? 'followed' : /\b(my|mine|me)\b/.test(w) ? 'mine' : 'team';
    if (l === 'team' && w && !/team|office|every|all|unassigned|nobody|whole|inbox|talks?|open|unread|everything/.test(w)) throw new Problem(`Whose talks: the team's, yours, or one of these: ${s.inboxViews.map((x) => x.name).slice(0, 4).join(', ')}?`);
    setLook(l); return { did: `the inbox shows "${lookName(s, l)}" now` };
  } },
  { name: 'inbox.filter', does: 'only some of the talks in the inbox: the ones of one of his people, where the customer had the last word, on one channel, with a tag, on a step of the board, the late ones. With save_as it stays as a list of its own at the left. off = everything stands there again', needs: { 'who?': 'who takes care of it', 'last?': 'customer or us, who wrote last', 'channel?': 'text, WhatsApp, email, Facebook, Instagram, website', 'tag?': '', 'type?': 'kind of contact', 'stage?': 'a step of the board', 'status?': 'open, won, lost', 'call?': 'answered, missed, voicemail', 'late?': 'yes', 'save_as?': 'a name for it', 'off?': 'yes' }, screen: SCREEN, looks: true, run(a, c) {
    const s = c.store(); if (yes(a.off)) { setRules([]); return { did: 'the filter is off, every talk stands there again' }; }
    const l: InboxRule[] = [], put = (field: string, w: unknown) => { const x = str(w); if (!x) return; const o = near(fieldOf(field)!.options(s), x); if (!o) throw new Problem(`There's no "${x}" among the talks. ${fieldOf(field)!.options(s).slice(0, 4).map(([, n]) => n).join(', ')}?`); l.push({ field, value: o[0] }); };
    put('assigned', a.who); if (str(a.last)) l.push({ field: 'direction', value: /us|we|out|our/i.test(str(a.last)) ? 'outbound' : 'inbound' }); put('channel', /^(text|sms)/i.test(str(a.channel)) ? 'SMS' : /web|site|live/i.test(str(a.channel)) ? 'Live Chat' : a.channel); put('tag', a.tag); put('type', a.type); put('stage', a.stage); put('status', a.status); put('call', a.call); if (yes(a.late)) l.push({ field: 'sla', value: 'late' });
    if (!l.length) throw new Problem('Which talks? "Where the customer waits", "Rivky\'s", "only WhatsApp"?');
    const said = l.map((x) => ruleSaid(x, s)).join(' and '), name = str(a.save_as); if (!name) { setRules(l); return { did: `only the talks where ${said}` }; }
    const old = s.inboxViews.find((v) => v.name.toLowerCase() === name.toLowerCase()); if (old) s.changeIn('inboxViews', old.id, { rules: l }); const id = old?.id ?? s.addTo('inboxViews', { name, rules: l }).id; setLook(`view:${id}`); return { did: `"${name}" stands at the left of the inbox now: ${said}` };
  } },
  { name: 'inbox.unsave', does: 'takes one of his own lists out of the left of the inbox. The talks stay', needs: { which: 'its name' }, screen: SCREEN, run(a, c) { const s = c.store(), v = near(s.inboxViews.map((x) => [x.id, x.name]), str(a.which)); if (!v) throw new Problem(s.inboxViews.length ? `Which one: ${s.inboxViews.map((x) => x.name).join(', ')}?` : 'He has no list of his own there.'); if (lookNow(s) === `view:${v[0]}`) setLook('team'); s.dropFrom('inboxViews', v[0]); return { did: `"${v[1]}" is out, the talks stay` }; } },
  { name: 'team.write', does: 'writes to one or some of his own people inside Kleegr (Internal chat), not to a customer: "tell Yossi to call me", "write to the team that we start at nine"', needs: { who: 'names with ; between, or everybody', words: 'what to write, short' }, screen: SCREEN, run(a, c) {
    const s = c.store(), w = str(a.who), all = s.users.filter((u) => !u.isCurrentUser), l = /every|all|team|staff/i.test(w) ? all : w.split(/;| and |,/).map((x) => x.trim()).filter(Boolean).map((x) => worker(c, x)); if (!l.length) throw new Problem('Who of his people?'); if (!str(a.words)) throw new Problem('What should stand there?');
    const id = sayToTeam(l.map((u) => u.id), str(a.words)); if (!id) throw new Problem('That didn\'t go out.'); setLook('chat'); return { did: `written to ${l.length === all.length && l.length > 1 ? 'everybody' : l.map((u) => u.name.split(' ')[0]).join(' and ')} in the ${LOOKS.chat.toLowerCase()}: "${str(a.words)}"` };
  } },
];
