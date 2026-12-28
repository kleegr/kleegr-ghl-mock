/** What the assistant can do with the AI pages. Each one does what the button there does, and says what stands in the store after it. */
import { thingOf } from '@/data/thing';
import { meant } from '@/assistant/one';
import type { ChatAgent, Knowledge, OfficeAgent, SitePage, VoiceAgent } from '@/types';
import { focus } from '@/assistant/hands/screen';
import { num } from '@/assistant/num';
import { look } from '@/assistant/people';
import { Problem, type Args, type Command, type Ctx } from '@/assistant/types';
import { usedAi } from '@/store/ai';
import { canAsk } from '@/assistant/ask/head';
import { lookAloud } from './askLook';
import { answer } from './ask';
import { loses, lossSaid } from './loses';
import { nav } from '@/canvas/state';
import { useStore } from '@/store/useStore';
import { PhoneTalk, type Why } from './call';
import { buildBase, nameFrom } from './knowledge/build';
import { inBase, named, openGaps, QUOTA } from './knowledge/look';
import { buildOffice, nextRun, runOffice } from './office';
import { makeFunnel } from '../sites/build/make';
import { addressOf, backTo, makePage, servicesIn, tellPage } from './page';
import { MODES } from './parts';
import { commands as deeper } from './more/commands';
import { MORE_READY as READY } from './more/jobs';
import { tryReply, tryWords } from './tries';
import { gaps } from './gaps.commands';

const str = (v: unknown) => String(v ?? '').trim(), low = (v: unknown) => str(v).toLowerCase(), usd = (n: number) => '$' + n.toLocaleString('en-US', n % 1 ? { minimumFractionDigits: 2 } : undefined);
const NEWER = 'It\'s one of our newer parts, our team switches it on with you.', NOTYET = 'We\'re not selling that part yet. Ask the team here, they\'ll tell you where it stands.';
const phone = (a: Args) => /\b(phone|calls?|voice|picks? up|ring)/.test(`${low(a.which)} ${a.which ? '' : low(a.words)}`);
/** The agent he means: the phone one, one by its name, or the one that answers the chats. */
function chatAgent(c: Ctx, a: Args): ChatAgent { const l = c.store().chatAgents, w = low(a.which), x = (w && l.find((y) => y.name.toLowerCase().includes(w) || w.includes(y.name.toLowerCase()))) || l[0]; if (!x) throw new Problem('There\'s no agent for the chats yet. Should I make one?', { name: 'agent.new', args: {} }); return x; }
function voiceAgent(c: Ctx, a: Args): VoiceAgent { const l = c.store().voiceAgents, w = low(a.which), x = (w && l.find((y) => y.name.toLowerCase() === w)) || l.find((y) => y.published) || l[0]; if (!x) throw new Problem('There\'s no agent for the phone yet.'); return x; }
/** The knowledge base he means, by its name. Without a name: none. */
function baseIn(c: Ctx, v: unknown) {
  const w = low(v).replace(/\b(knowledge ?base|knowledge|base|the|my|our|for|one|called|about)\b/g, ' ').replace(/\s+/g, ' ').trim(), l = c.store().bases; if (!w) return undefined;
  const x = l.find((b) => named(c.store(), b).toLowerCase() === w) ?? l.find((b) => { const n = named(c.store(), b).toLowerCase(); return n.includes(w) || w.includes(n); }); if (!x) throw new Problem(`There's no knowledge base called ${str(v)}.${l.length ? ` There's ${l.slice(0, 4).map((b) => named(c.store(), b)).join(', ')}.` : ''}`); return x;
}
const works = (c: Ctx) => { const u = c.store().aiUsage; if (usedAi(u) >= u.limit) throw new Problem(`The AI stopped: the limit of ${usd(u.limit)} for this month is reached. Raise it to ${usd(u.limit + 40)}?`, { name: 'ai.limit', args: { amount: u.limit + 40 } }); };
const modeOf = (w: string): ChatAgent['mode'] | undefined => (/auto|by itself|alone|\bon\b|full/.test(w) ? 'auto' : /sugg|draft|write|press|check|first/.test(w) ? 'suggest' : /\boff\b|stop/.test(w) ? 'off' : undefined);

function office(c: Ctx, w: string): OfficeAgent | undefined {
  const it = meant(c.store().officeAgents); if (it) return it;
  const l = c.store().officeAgents, q = w.toLowerCase(), same = l.find((x) => x.name.toLowerCase() === q) ?? l.find((x) => q.includes(x.name.toLowerCase())); if (same) return same;
  const has = q.replace(/[^a-z ]/g, ' ').split(/\s+/).filter((x) => x.length > 3 && !/^(agent|office|that|this|turn|switch|every|when|with|them|they|make|once)$/.test(x)), n = l.map((x) => ({ x, n: has.filter((h) => `${x.name} ${x.about}`.toLowerCase().includes(h.slice(0, 6))).length })).sort((a, b) => b.n - a.n)[0]; return n && n.n >= Math.max(1, Math.ceil(has.length / 2)) ? n.x : undefined;
}
/** The page he means: by its name, or the one that was touched last. */
function page(c: Ctx, name: unknown): SitePage {
  const it = meant(c.store().pages); if (it) return it;
  const l = [...c.store().pages].sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt)), w = low(name).replace(/\b(page|the|my|our)\b/g, '').trim(), f = c.store().focus, open = f?.kind === 'page' ? l.find((x) => x.id === f.id) : undefined, x = w ? l.find((y) => y.name.toLowerCase().includes(w) || w.includes(y.name.toLowerCase())) : open ?? l[0];
  if (!x) throw new Problem(w ? `There's no page called ${str(name)}.${l.length ? ` There's ${l.slice(0, 3).map((y) => y.name).join(', ')}.` : ''}` : 'There\'s no page yet. What should the first one be about?'); return x;
}
const shows = (c: Ctx, id: string) => { const p = c.store().pages.find((x) => x.id === id)!; return `on the page now, top to bottom: ${p.blocks.map((b) => (b.kind === 'top' ? `"${b.title}"${b.price !== undefined ? ` ${usd(b.price)}` : ''}` : b.kind === 'foot' ? 'address' : b.title || b.text?.slice(0, 40) || b.button || b.kind)).join(', ')}`; };

export const commands: Command[] = [
  { name: 'agent.set', does: 'tells the AI that answers the chats, or the one on the phone, what it may say and do, in plain words: "never say a price", "ask for the address first", "only at night". Or sets how it works: off, suggestive (it writes, a person sends) or auto-pilot', needs: { 'words?': 'the rule, in his words', 'mode?': 'off, suggestive or auto-pilot', 'which?': 'chats or phone, or its name' },
    screen: (a) => (phone(a) ? '/ai/voice' : '/ai/conversation'),
    async run(a, c) {
      const words = str(a.words), mode = a.mode ? modeOf(low(a.mode)) : undefined; if (!words && !mode) throw new Problem('What should it do, or not do?');
      if (phone(a)) {
        const v = voiceAgent(c, a); let said = ''; if (mode) c.store().updateVoiceAgent(v.id, { published: mode !== 'off' }); if (words) { said = c.store().tellVoice(v.id, words); if (/can't do/.test(said)) throw new Problem(said); }
        await focus(c, 'voice', v.id, { text: v.name }); const n = c.store().voiceAgents.find((x) => x.id === v.id)!; return { did: `the agent on the phone: ${[said.replace(/\.$/, ''), `it's ${n.published ? 'on' : 'off'}`, n.rules.length ? `rules: ${n.rules.join('; ')}` : ''].filter(Boolean).join('. ')}`, point: 'voice.rules' };
      }
      const g = chatAgent(c, a), bare = (x: ChatAgent) => JSON.stringify({ ...x, talk: 0, updatedAt: 0 }); let said = ''; if (mode) c.store().updateChatAgent(g.id, { mode }); if (words) { const was = bare(c.store().chatAgents.find((x) => x.id === g.id)!); said = c.store().tellAgent(g.id, words); if (bare(c.store().chatAgents.find((x) => x.id === g.id)!) === was && /by itself yet|can't do/.test(said)) throw new Problem(said); }
      await focus(c, 'agent', g.id, { text: g.name }); const n = c.store().chatAgents.find((x) => x.id === g.id)!; return { did: `${n.name}: ${[said.replace(/\.$/, ''), MODES.find((m) => m.id === n.mode)!.label, n.rules.length ? `rules: ${n.rules.join('; ')}` : ''].filter(Boolean).join('. ')}`, point: words ? 'ai.rules' : 'ai.mode' };
    } },
  { name: 'agent.new', does: 'makes a new agent for the chats, off until he turns it on', needs: { 'name?': '', 'words?': 'what it should do' }, screen: '/ai/conversation',
    async run(a, c) { const n = c.store().addChatAgent({ name: str(a.name) || `Agent ${c.store().chatAgents.length + 1}` }); if (a.words) c.store().tellAgent(n.id, str(a.words)); await focus(c, 'agent', n.id, { text: n.name }); return { did: `${c.store().chatAgents.find((x) => x.id === n.id)!.name} is there, off until it's turned on` }; } },
  { name: 'agent.try', does: 'asks the AI something the way a customer would, and shows what it answers. Nothing goes out', needs: { words: 'what the customer writes', 'which?': 'chats or phone' }, screen: (a) => (phone({ which: a.which }) ? '/ai/voice' : '/ai/conversation'),
    async run(a, c) {
      const w = str(a.words); if (!w) throw new Problem('What should I ask it?'); works(c); if (phone({ which: a.which })) { const v = voiceAgent(c, a), r = c.store().tryAgent(v.id, w); await focus(c, 'voice', v.id, { text: v.name }); if (r.gap) c.store().addGap(r.gap, 'Tried by you', v.id); return { did: `asked "${w}". On the phone it says: "${r.text}"${r.gap ? ' It had no answer, the question is on the list of gaps' : ''}` }; }
      const g = chatAgent(c, a); tryWords(g.id, w); await focus(c, 'agent', g.id, { text: g.name }); const said = tryReply(g.id), t = c.store().chatAgents.find((x) => x.id === g.id)!.tries!.slice(-1)[0]; return { did: `asked "${w}". It answers: "${said}"${t.gap ? '. It had no answer, the question is on the list of gaps' : t.note ? `. ${t.note}` : ''}`, point: { text: said.slice(0, 60) } };
    } },
  { name: 'phone.answer', does: 'a customer calls and the AI picks up: the call plays line by line in writing, and what it books really stands on the calendar', needs: { 'who?': 'who calls, a name', 'about?': 'one of his services', 'words?': 'or what the caller says first, in the caller\'s words' }, screen: '/ai/voice',
    async run(a, c) {
      works(c); const v = voiceAgent(c, {}); if (!v.published) throw new Problem('The agent on the phone is off. Should I turn it on?', { name: 'agent.set', args: { which: 'phone', mode: 'auto-pilot' } });
      const s = c.store(), hit = a.who ? look(str(a.who), s.contacts) : undefined, who = hit?.hit && hit.sure ? hit.hit : a.who ? c.make(str(a.who)) : undefined, said = str(a.words), own = s.products.filter((p) => p.kind === 'service'), service = servicesIn(low(a.about || said), own)[0] ?? (a.about || said ? undefined : thingOf({ products: own })), why: Why = said ? { words: said } : 'service';
      const r = new PhoneTalk(c.store, v.id, why, { who, serviceId: service?.id }).play().finish(); if (!r) throw new Problem('The caller hung up before saying anything.');
      await focus(c, 'call', r.callId, { text: r.summary }); return { did: `${r.summary} What it did: ${r.did.join(', ') || 'answered the question'}` };
    } },
  { name: 'knowledge.add', does: 'teaches the AI an answer, so it knows it from now on, in the chats and on the phone. Without a question it answers the newest one it couldn\'t', needs: { answer: 'his answer', 'question?': 'the question it belongs to', 'base?': 'the knowledge base, when he names one' }, screen: '/ai/knowledge',
    async run(a, c) {
      const s = c.store(), text = str(a.answer), q = str(a.question), open = s.gaps.filter((g) => !g.answer), words = (w: string) => new Set(w.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((x) => x.length > 3)), near = q ? open.find((g) => { const x = words(q), y = words(g.q); return [...x].filter((z) => y.has(z)).length >= Math.max(1, Math.ceil(Math.min(x.size, y.size) * 0.6)); }) : open[0]; if (!text) throw new Problem('What\'s the answer?');
      if (!q && !near) throw new Problem('Which question is that the answer to?'); let k: Knowledge | undefined; if (near) { s.answerGap(near.id, text); k = c.store().knowledge.find((x) => x.q === near.q); } else k = s.addKnowledge(/[?]$/.test(q) ? q : `${q[0].toUpperCase()}${q.slice(1)}?`, text, undefined, baseIn(c, a.base)?.id);
      await focus(c, 'knowledge', k!.id, { text: k!.q }); const agent = c.store().chatAgents[0], now = agent && c.store().tryAgent(agent.id, k!.q).text, left = c.store().gaps.filter((g) => !g.answer).length; return { did: `it knows now: "${k!.q}" "${k!.a}"${now && now.includes(text.replace(/[.!]$/, '')) ? ', and answers it like that' : ''}. ${left ? `${left} ${left === 1 ? 'question' : 'questions'} still without an answer` : 'Nothing is without an answer now'}`, point: { text: k!.q } };
    } },
  { name: 'knowledge.make', does: 'makes a new knowledge base, out of what he says and what stands here already: his services, his business, his web pages. An agent can be told to answer from it', needs: { 'name?': 'what it\'s called', 'words?': 'what the agents should know, in his words', 'from?': 'services, business or website', 'agent?': 'chats or phone, when that one should answer from it', 'about?': 'what it\'s for' }, screen: '/ai/knowledge',
    async run(a, c) {
      const words = str(a.words), from = low(a.from), take = { services: /serv|price|product|all|every/.test(from), business: /business|address|hours|about|all|every/.test(from), website: /web|site|page|all|every/.test(from) }, name = str(a.name), any = take.services || take.business || take.website;
      if (!name && !words && !any) throw new Problem('What should it be about?'); if (c.store().bases.length >= QUOTA) throw new Problem(`There are ${QUOTA} already, that's the most. Take one out first.`); if (name && c.store().bases.some((b) => named(c.store(), b).toLowerCase() === name.toLowerCase())) throw new Problem(`There's one called ${name} already.`);
      const id = words || any ? buildBase(words, take, name || nameFrom(words)).id : c.store().addBase(name).id, who = low(a.agent); if (str(a.about)) c.store().updateBase(id, { about: str(a.about) }); let uses = ''; if (who) { if (phone({ which: who })) { const v = voiceAgent(c, {}); c.store().updateVoiceAgent(v.id, { kb: id }); uses = v.name; } else { const g = chatAgent(c, { which: who }); c.store().updateChatAgent(g.id, { kb: id }); uses = g.name; } }
      const s = c.store(), b = s.bases.find((x) => x.id === id)!, k = inBase(s, id), n = k.knowledge.length; await focus(c, 'knowledge', id, { text: named(s, b) });
      return { did: `${named(s, b)} is there${n ? `, with ${n} ${n === 1 ? 'question and its answer' : 'questions and answers'}` : ''}${k.texts.length ? `${n ? ' and' : ', with'} a text of yours` : ''}${n || k.texts.length ? '' : ', still empty'}.${uses ? ` ${uses} answers from it now.` : ''}`, point: 'knowledge.page' };
    } },
  { name: 'knowledge.open', does: 'opens the knowledge bases, or one of them, or looks up in them what they say about something', needs: { 'which?': 'its name', 'question?': 'what to look up' }, screen: '/ai/knowledge', looks: true,
    async run(a, c) {
      const s = c.store(), b = baseIn(c, a.which), q = str(a.question); if (q) { const r = s.askBases(q, b?.id), at = r.from && s.bases.find((x) => x.id === r.from!.base); if (r.known && at) await focus(c, 'knowledge', r.from!.entry ?? at.id, { text: named(s, at) }); return { did: r.known ? `${r.text}${at ? ` It stands in ${named(s, at)}, under "${r.from!.what}"` : ''}` : `nothing in there about "${q}"` }; }
      if (!b) { await focus(c, 'knowledge', '', { text: 'Knowledge base' }); return { did: `${s.bases.length} of ${QUOTA}: ${s.bases.map((x) => `${named(s, x)}${openGaps(s, x.id).length ? ` (${openGaps(s, x.id).length} without an answer)` : ''}`).join(', ') || 'none yet'}`, point: 'knowledge.bases' }; }
      const k = inBase(s, b.id), n = openGaps(s, b.id).length; await focus(c, 'knowledge', b.id, { text: named(s, b) }); const has = [[k.faq.length, 'question', 'questions'], [k.web.length, 'answer from the website', 'answers from the website'], [k.texts.length, 'text', 'texts'], [k.tables.length, 'table', 'tables'], [k.files.length, 'file', 'files']].filter(([x]) => x).map(([x, one, many]) => `${x} ${x === 1 ? one : many}`);
      return { did: `${named(s, b)}: ${has.join(', ') || 'still empty'}${n ? `, and ${n} ${n === 1 ? 'question' : 'questions'} without an answer` : ''}`, point: 'knowledge.page' };
    } },
  { name: 'knowledge.gaps', does: 'shows what customers asked and the AI couldn\'t answer', screen: '/ai/knowledge', looks: true,
    async run(_a, c) { const l = c.store().gaps.filter((g) => !g.answer); await focus(c, 'gap', l[0]?.id ?? '', { text: 'Knowledge gaps' }); return { did: l.length ? `${l.length} without an answer: ${l.slice(0, 5).map((g) => `"${g.q}"`).join(', ')}` : 'it could answer everything so far' }; } },
  { name: 'office.switch', does: `turns one of the AI's office jobs on or off, or makes a new one out of his words: "every Sunday tell me who owes me". ${NEWER}`, needs: { which: 'its name, or what it should do and when', 'on?': 'on or off', 'now?': 'yes, to let it work once right away' }, screen: '/ai/managed',
    async run(a, c) {
      const said = str(a.which), /* one of the ready ones by its name: its own words, not its name alone */ ready = READY.find((x) => x.name.toLowerCase() === said.toLowerCase().replace(/^(?:the|my|our) /, '').replace(/ (?:agent|job)$/, '')), w = ready && !office(c, said) ? ready.words : said, off = /off|no|stop|false/.test(low(a.on)); let x = office(c, w), made = ''; if (!x) { if (off) throw new Problem(`There's no office job like that. There's ${c.store().officeAgents.slice(0, 4).map((y) => y.name).join(', ')}.`); const b = buildOffice(w, c.store()); if (!b.make) throw new Problem(b.say); x = c.store().addOfficeAgent({ ...b.make, on: false }); made = 'new, '; }
      if (a.on || made) c.store().updateOfficeAgent(x.id, { on: !off }); const ran = /^(y|true|now|ok|sure)/.test(low(a.now)) ? runOffice(x.id) : ''; await focus(c, 'office', x.id, { text: x.name }); const n = c.store().officeAgents.find((y) => y.id === x!.id)!, next = nextRun(n, c.store()); return { did: `${n.name}: ${made}${n.on ? 'on' : 'off'}. ${n.about.replace(/\.$/, '')}.${next ? ` ${next}.` : ''}${ran ? ` It worked once now: ${ran}` : ''}`, point: ran ? 'office.runs' : 'office.agent' };
    } },
  { name: 'ask.numbers', does: 'answers any question about his business, counted from what stands in here: who owes, how many jobs, best customer, what came from Google, what\'s free, who didn\'t answer. In a bigger company also about its projects, stores, buildings, subs, workers, stock and machines, by their names: which building eats the most, where he loses money, who\'s behind, who the electrician at Ridge Road is, what waits for his yes', needs: { question: 'the question, in his words' }, screen: (a) => { const x = loses(str(a.question), useStore.getState(), nav.path()); return x?.list ? `/lists/${x.list}` : '/ask-ai'; }, looks: true,
    async run(a, c) {
      const s = c.store(), lost = loses(str(a.question), s, nav.path()), q = lossSaid(str(a.question), s); if (lost) return { did: lost.say, point: lost.row ? { id: lost.row } : undefined, ids: lost.row ? [lost.row] : undefined };
      if (canAsk()) { const x = await lookAloud(q, c.signal); if (x) return { did: `${x.say}${x.behind ? `\n(The lines behind it, only when he asks: ${x.behind})` : ''}`, point: 'ask.answer' }; }
      const r = answer(q, s); if (!r.topic) throw new Problem(`${r.say} I can tell you: ${r.next.slice(0, 3).join(' ')}`); s.addAskTurns(undefined, [{ who: 'you', text: q }, { who: 'ai', text: r.say, answer: r }]);
      if (r.aloud) return { did: r.aloud, point: 'ask.answer' };
      return { did: [r.say, ...(r.lines ?? []), ...(r.table ? [`${r.table.rows.slice(0, 6).map((x) => x.cells.filter(Boolean).join(', ')).join('; ')}${r.table.rows.length > 6 ? ` and ${r.table.rows.length - 6} more` : ''}`] : [])].join('\n'), point: 'ask.answer' };
    } },
  { name: 'ai.limit', does: 'sets how much the AI may cost in a month. At the limit it stops', needs: { amount: 'dollars' }, screen: '/ai/usage',
    run(a, c) { const n = num(a.amount); if (n === undefined || n < 0) throw new Problem('How much may it cost in a month?'); c.store().setAiLimit(n); const u = c.store().aiUsage; return { did: `the AI stops at ${usd(u.limit)} this month, ${usd(usedAi(u))} is used`, point: 'usage.page' }; } },

  { name: 'page.make', does: `makes a web page out of his words, with his own services and prices, and he sees it being built: "a page for my boiler special, 199, with a button to book", or a funnel. ${NEWER}`, needs: { words: 'the page, all he said about it: what for, price, booking, form, color' }, screen: '/ai-studio',
    async run(a, c) {
      /* A funnel is more than one page, and it stands under Funnels. */
      const said = str(a.words ?? a.about); if (/\bfunnels?\b/i.test(said)) { const of = said.match(/\b(?:for|about|on|with) (?:the |a |an |my |our )?([^,:.]{3,40})/i)?.[1], f = makeFunnel(said.replace(/\b(?:sales |lead )?funnels?\b/gi, 'page'), of && of[0].toUpperCase() + of.slice(1)); await c.go('/sites?tab=funnels'); return { did: `the funnel "${f.name}" stands there, two steps: the page with the form, and the thank you behind it`, point: { id: f.id } }; }
      const r = makePage([a.words ?? a.about, a.headline && `The title is "${str(a.headline)}"`].filter(Boolean).map(str).join('. ')); if (!r.id) throw new Problem(r.say); await focus(c, 'page', r.id, { text: 'AI Studio' }); return { did: `${r.say} ${shows(c, r.id)}` }; } },
  { name: 'page.change', does: 'changes the page: colors, darker, bigger title, prices out or on top, a part in, out or moved, any text, what the form asks, publish it', needs: { words: 'the change, in his words', 'page?': 'which one, when not the last one' }, screen: '/ai-studio',
    async run(a, c) { const p = page(c, a.page); await focus(c, 'page', p.id, { text: p.name }); const r = tellPage(p.id, str(a.words)); if (!r.ok) throw new Problem(r.say); const n = c.store().pages.find((x) => x.id === p.id)!; return { did: `${r.say} ${shows(c, p.id)}${n.published && !p.published ? `. Published at ${addressOf(n, c.store())}` : ''}` }; } },
  { name: 'page.back', does: 'brings the page back to how it was before the last change', needs: { 'page?': 'which one, when not the last one', 'steps?': 'how many changes back' }, screen: '/ai-studio',
    async run(a, c) { const p = page(c, a.page); await focus(c, 'page', p.id, { text: p.name }); let say = ''; for (let i = 0; i < Math.max(1, Math.min(10, num(a.steps) ?? 1)); i++) { const was = c.store().pages.find((x) => x.id === p.id)!, r = backTo(p.id); if (c.store().pages.find((x) => x.id === p.id)! === was) { if (!i) throw new Problem(r.say); break; } say = r.say; } return { did: `${say} ${shows(c, p.id)}` }; } },

  { name: 'agent.whatsapp', does: 'lets the AI answer WhatsApps by itself', off: `${NOTYET} Your WhatsApps come into the same inbox, and you and your people answer there.`, run: () => ({ did: '' }) },
  { name: 'ask.away', does: 'Ask AI by WhatsApp, by a phone call or in Slack, away from the screen', off: NOTYET, run: () => ({ did: '' }) },
  { name: 'phone.field', does: 'lets the AI on the phone book straight into the schedule of the field workers', off: `${NOTYET} It books on a normal calendar, that it can do.`, run: () => ({ did: '' }) },
  ...gaps,
  ...deeper,
];
