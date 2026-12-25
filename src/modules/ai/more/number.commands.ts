/** What the assistant can look up and score deeper down: talks the AI had by a word in them, what the AI used by the hour, in tokens and by product, and how good a new lead is. */
import { focus } from '@/assistant/hands/screen';
import { str } from '@/assistant/rows';
import { Problem, type Command } from '@/assistant/types';
import { whom } from '@/assistant/whom';
import { usedAi } from '@/store/ai';
import type { AgentSession, OfficeAgent } from '@/types';
import { fullName } from '@/utils';
import { nameOf } from '../askRead';
import { atHour, onDate } from '../parts';
import { MOOD, moodOf, type Mood } from './Board';
import { heat, runMore, scoreOf } from './jobs';
import { brief, tokensOf, wordsIn } from './Logs';

const low = (v: unknown) => str(v).toLowerCase(), usd = (n: number) => `$${n.toFixed(2)}`, clock = (h: number) => `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`, NOBODY: OfficeAgent = { id: '', name: '', about: '', starts: '', on: false, runs: [] };
export const commands: Command[] = [
  { name: 'logs.find', does: 'finds talks the AI had with customers, on the phone and in the chats: by a word that was said, by whom, or by how they felt (happy, neutral, not happy)', needs: { 'words?': 'a word that was said', 'who?': 'the customer', 'mood?': 'happy, neutral or not happy', 'where?': 'phone or chats' }, screen: '/ai/logs', looks: true,
    async run(a, c) {
      const s = c.store(), w = low(a.words), m = low(a.mood), p = str(a.who) ? whom(c, str(a.who)).map((x) => x.id) : undefined, call = low(a.where) ? /phone|call|voice/.test(low(a.where)) : undefined;
      const mood: Mood | undefined = !m ? undefined : /not|un|angry|upset|bad/.test(m) ? 'bad' : /happy|good/.test(m) ? 'good' : 'fine', feel = (x: AgentSession) => moodOf(s.calls.find((y) => y.id === x.callId) ?? { lines: x.lines, did: x.did });
      const l = s.sessions.filter((x) => (!p || p.includes(x.contactId)) && (call === undefined || (x.channel === 'call') === call) && (!w || wordsIn(s, x).toLowerCase().includes(w)) && (!mood || feel(x) === mood)).sort((x, y) => +new Date(y.at) - +new Date(x.at)), one = l[0];
      if (one?.callId && (p?.length === 1 || l.length === 1)) await focus(c, 'call', one.callId, { text: nameOf(s, one.contactId) }); else if (p?.length === 1) await c.hand.fill('Search logs', nameOf(s, p[0]));
      const line = (x: AgentSession) => `${nameOf(s, x.contactId)}, ${onDate(x.at).replace(/, \d{4}$/, '')} at ${atHour(x.at)}, ${x.channel === 'call' ? 'by phone' : 'in writing'}: ${x.did.map((d) => d.charAt(0).toLowerCase() + d.slice(1)).join(', ') || 'answered'}`, with_ = w ? ` with "${str(a.words)}" in it` : '';
      return { did: l.length ? `${l.length} ${l.length === 1 ? 'talk' : 'talks'}${with_}${mood ? `, ${MOOD[mood].toLowerCase()}` : ''}. ${l.slice(0, 4).map(line).join('; ')}` : `no talk${with_ || ' like that'}` };
    } },
  { name: 'usage.read', does: 'what the AI used this month: dollars, tokens, by product, and at which hours it works most', screen: '/ai/usage', looks: true,
    async run(_a, c) {
      const s = c.store(), u = s.aiUsage, l = [...u.used].sort((x, y) => y.amount - x.amount), hours = new Map<number, number>(), late = s.sessions.filter((x) => { const h = new Date(x.at).getHours(); hours.set(h, (hours.get(h) ?? 0) + 1); return h >= 18 || h < 8; }).length, top = [...hours].sort((x, y) => y[1] - x[1])[0]?.[0] ?? 10; await c.hand.click({ text: 'Tokens' });
      return { did: `${usd(usedAi(u))} of ${usd(u.limit)} this month: ${l.slice(0, 4).map((x) => `${x.name} ${usd(x.amount)}`).join(', ')}. The talks alone took ${brief(s.sessions.reduce((n, x) => n + tokensOf(x), 0))} tokens. Most talks come around ${clock(top)}, and ${late} came when the office was closed`, point: 'usage.overTime' };
    } },
  { name: 'lead.score', does: 'how good a lead is, 0 to 100, and why. One customer, or the newest leads against each other. The hot ones get a tag', needs: { 'who?': 'one, some, or empty for the newest five' }, screen: '/contacts',
    async run(a, c) {
      const s = c.store(), l = str(a.who) ? whom(c, str(a.who)) : []; if (!l.length) { const r = runMore('leads', NOBODY); return { did: `${r.did}. ${(r.text ?? '').split('\n').join(' ')}` }; }
      if (l.length > 40) throw new Problem('That\'s a lot of people. Which ones?'); const n = l.map((p) => ({ p, ...scoreOf(s, p.id) })).sort((x, y) => y.n - x.n); l.forEach((p) => runMore('leads', NOBODY, p.id)); if (l.length === 1) await focus(c, 'contact', l[0].id, { text: fullName(l[0]) });
      return { did: n.slice(0, 5).map((x) => `${fullName(x.p)}: ${x.n} of 100, ${heat(x.n)}. ${x.why.slice(0, 3).join(', ')}`).join('; ') };
    } },
];
