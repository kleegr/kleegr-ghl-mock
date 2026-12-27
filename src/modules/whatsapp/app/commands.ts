/** What the AI on the screen can do in the WhatsApp app. */
import { landed } from '@/power/air';
import { breath } from '@/power/said';
import { inFront, pause } from '@/channels/does';
import { Problem, type Args, type Command, type Ctx } from '@/assistant/types';
import { fullName, look } from '@/assistant/people';
import { useLive } from '@/people/live';
import type { ID, Message } from '@/types';
import { ideas, tell } from './brain';
import { answerInGroup } from './group';
import { callOn } from './CallPop';
import { AI, OWN_PHONE, useWa } from './state';
import { rowsOf, type Row } from './talks';

const bare = (w: string) => w.replace(/\b(the|group|our|my|to|with)\b/g, ' ').replace(/\s+/g, ' ').trim();
const str = (v: unknown) => String(v ?? '').trim(), wa = () => useWa.getState(), rest = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** The chat he means: a group by a word of its name, or a customer. */
function chatOf(c: Ctx, who: string): Row {
  const w = who.toLowerCase(), l = rowsOf(c.store()), man = !/\b(group|team|everybody)\b/.test(w) && look(who, c.store().contacts), him = man && man.sure && man.hit && w.split(/\s+/).every((x) => fullName(man.hit!).toLowerCase().includes(x)) ? man.hit : undefined, /* his name is a person first, and only then the group of his job */ g = him ? [] : l.filter((r) => r.c.group), hit = g.find((r) => w && bare(r.name.toLowerCase()).includes(bare(w) || '~')) ?? (/\b(group|team|everybody)\b/.test(w) ? g[0] : undefined); if (hit) return hit;
  if (!w) { const open = l.find((r) => r.c.id === wa().open); if (open) return open; throw new Problem('Which chat?'); }
  const p = c.find(who), id = c.store().waChatWith(p.id), s = c.store();
  // nobody wrote on WhatsApp with him yet: the chat isn't in the list, it opens empty like with "New chat"
  return rowsOf(s).find((x) => x.c.id === id) ?? { c: s.conversations.find((x) => x.id === id)!, who: p, name: fullName(p), last: undefined, at: new Date().toISOString(), unread: 0 };
}
const lastOf = (c: Ctx, id: ID, words = '', theirs?: boolean): Message => { const l = c.store().messages.filter((m) => m.conversationId === id && m.channel === 'whatsapp' && !m.deleted && !m.event && (theirs === undefined || (m.direction === 'inbound') === theirs)), k = words.toLowerCase(), m = (k ? l.filter((x) => x.body.toLowerCase().includes(k)) : l).pop() ?? l.pop(); if (!m) throw new Problem('There\'s nothing in that chat yet.'); return m; };
const FACE: [RegExp, string][] = [[/heart|love/, '❤️'], [/laugh|funny/, '😂'], [/thank|pray/, '🙏'], [/sad|cry/, '😢'], [/wow|surpris/, '😮'], [/party|mazel|celebrat/, '🎉'], [/fire/, '🔥']];
const face = (v: string) => (/\p{Extended_Pictographic}/u.test(v) ? v : FACE.find(([r]) => r.test(v.toLowerCase()))?.[1] ?? '👍');

export const commands: Command[] = [
  { name: 'whatsapp.open', does: 'opens the WhatsApp of the business, or one chat in it, a group too, or "Ask AI", his assistant there', needs: { 'who?': 'a customer, a word of the group\'s name, or Ask AI' }, screen: '/whatsapp', looks: true,
    async run(a, c) { const w = str(a.who); if (!w) { wa().go(null); return { did: 'WhatsApp is open, with all chats' }; } if (/ask ?ai|assistant/i.test(w)) { wa().go(AI); return { did: 'the chat with Ask AI is open' }; } const r = chatOf(c, w); wa().go(r.c.id); return { did: `the chat with ${r.name} is open`, point: { id: r.c.id } }; } },
  { name: 'whatsapp.ask', does: 'shows Ask AI on WhatsApp: the chat with his assistant opens, a voice note goes in, it really does it, and the page goes to where it happened. For "I\'m on the road", "can I do it from my phone", or to show the voice note', needs: { 'words?': 'what he says in the voice note, the way an owner talks: "Put Klein in for Tuesday at 2, and let Klein know". None means one that fits his business' }, screen: '/whatsapp', looks: false,
    async run(a, c) { const words = str(a.words) || breath() || ideas()[0]; if (!words) throw new Problem('What should he say to it?'); if (OWN_PHONE) useLive.setState({ own: true }); else wa().go(AI); await rest(700); const l = await tell(words, { secs: Math.max(2, Math.round(words.split(/\s+/).length / 2.7)), wave: [] }); await landed(c.signal); const said = l.map((n) => n.body.replace(/[*_]/g, '').replace(/\s+/g, ' ')).join(' / '); if (!said) throw new Problem('It didn\'t answer. Say it once more?'); return { did: `on WhatsApp he said "${words}", and the assistant answered: "${said.slice(0, 260)}"${l.some((n) => n.state === 'waiting') ? '. It waits for his yes' : ''}`, point: OWN_PHONE ? 'whatsapp.phone' : undefined }; } },
  ...(OWN_PHONE ? [{ name: 'whatsapp.phone', does: 'takes the owner\'s own phone out with Ask AI on WhatsApp, so he can hold the button and speak himself, or puts it away', needs: { 'away?': 'yes puts it away' }, looks: true, run(a) { const on = !/^(y|true|away|put)/i.test(str(a.away)); useLive.setState({ own: on }); return { did: on ? 'his own phone is out, he can hold the green button and speak' : 'the phone is away', point: on ? 'whatsapp.ai.mic' : undefined }; } }] as Command[] : []),
  { name: 'whatsapp.write', does: 'writes in a WhatsApp chat, a group of the team too, and somebody answers', needs: { who: 'a customer or a word of the group\'s name', words: 'the whole message' }, screen: '/whatsapp',
    async run(a, c) { const words = str(a.words), r = chatOf(c, str(a.who)); if (!words) throw new Problem('What should it say?'); if (r.who?.dnd) throw new Problem(`${r.name} asked not to get messages. I'd leave it.`); wa().go(r.c.id); const had = new Set(c.store().messages.map((x) => x.id)); await pause(80); const m = (await inFront(c, { box: 'whatsapp.box', words, send: 'whatsapp.send', made: () => c.store().messages.find((x) => !had.has(x.id) && x.conversationId === r.c.id && x.direction === 'outbound') })) ?? c.store().waSay(r.c.id, words); if (m && r.c.group) void answerInGroup(r.c.id, m.id, words); return { did: `WhatsApp to ${r.name}: "${words}"`, point: m && { id: m.id } }; } },
  { name: 'whatsapp.react', does: 'puts a face under a message: a thumb, a heart', needs: { 'who?': 'which chat, none means the open one', 'face?': 'thumbs up, heart, laugh, thank you', 'words?': 'words out of the message, none means the last one' }, screen: '/whatsapp',
    run(a, c) { const r = chatOf(c, str(a.who)); wa().go(r.c.id); const m = lastOf(c, r.c.id, str(a.words), str(a.words) ? undefined : true), f = face(str(a.face)); if (m.reactions?.find((x) => x.by === 'me')?.emoji !== f) c.store().react(m.id, f); wa().jump(m.id); return { did: `${f} on "${m.body.slice(0, 60)}"`, point: { id: m.id } }; } },
  { name: 'whatsapp.pass-on', does: 'forwards a message from one chat to another, or to a few', needs: { 'from?': 'which chat, none means the open one', to: 'names or groups, with a comma between', 'words?': 'words out of the message, none means the last one' }, screen: '/whatsapp',
    run(a, c) { const r = chatOf(c, str(a.from)), m = lastOf(c, r.c.id, str(a.words)), to = str(a.to).split(/,| and /).map((x) => x.trim()).filter(Boolean).map((x) => chatOf(c, x)); if (!to.length) throw new Problem('To whom?'); c.store().passOn([m.id], { chats: to.map((x) => x.c.id) }); wa().go(to[0].c.id); return { did: `"${m.body.slice(0, 60)}" went from ${r.name} to ${to.map((x) => x.name).join(' and ')}`, point: { text: m.body.slice(0, 40) } }; } },
  { name: 'whatsapp.tag', does: 'tags a message for the team, like "urgent"', needs: { 'who?': 'which chat, none means the open one', tag: 'one or two words', 'words?': 'words out of the message' }, screen: '/whatsapp',
    run(a, c) { const t = str(a.tag).toLowerCase(), r = chatOf(c, str(a.who)), m = lastOf(c, r.c.id, str(a.words)); if (!t) throw new Problem('Which tag?'); wa().go(r.c.id); c.store().markMessage(m.id, { tags: Array.from(new Set([...(m.tags ?? []), t])) }); wa().jump(m.id); return { did: `"${m.body.slice(0, 60)}" has the tag "${t}"`, point: { id: m.id } }; } },
  { name: 'whatsapp.group', does: 'makes a new WhatsApp group with people of the team or customers', needs: { name: 'what it\'s called', who: 'names, with a comma between' }, screen: '/whatsapp',
    run(a, c) { const s = c.store(), names = str(a.who).split(/,| and /).map((x) => x.trim()).filter(Boolean).map((x) => s.users.find((u) => u.name.toLowerCase().includes(x.toLowerCase()))?.name ?? (look(x, s.contacts).hit ? fullName(look(x, s.contacts).hit!) : '')).filter(Boolean); if (!names.length) throw new Problem('Who should be in it?'); const id = s.waGroup(str(a.name) || names.map((n) => n.split(' ')[0]).join(', '), names); wa().go(id); return { did: `the group "${str(a.name)}" is there, with ${names.join(', ')}`, point: { id } }; } },
  { name: 'whatsapp.call', does: 'calls a customer through WhatsApp, the call lies over the chats as a small card', needs: { who: 'name' }, screen: '/whatsapp', async run(a, c) { const p = c.find(str(a.who)); wa().go(c.store().waChatWith(p.id)); void callOn(p.id); await rest(200); return { did: `it's ringing at ${fullName(p)}'s`, point: 'whatsapp.callPop' }; } },
] satisfies Command[] as (Command & { run: (a: Args, c: Ctx) => unknown })[];
