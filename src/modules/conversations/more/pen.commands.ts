/** What the AI can do in the message box: write the answer into it, say what stands there another way, put the ask for a review in. Nothing goes out here. */
import { focus } from '@/assistant/hands/screen';
import { str } from '@/assistant/rows';
import type { Command } from '@/assistant/types';
import { Problem } from '@/assistant/types';
import { answerTo, askedWords, better, howOf } from '@/components/talk/write';
import type { Channel } from '@/types';
import { fullName } from '@/utils';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms)), way = (w: string): Channel | undefined => (/mail/i.test(w) ? 'email' : /whats/i.test(w) ? 'whatsapp' : /text|sms/i.test(w) ? 'sms' : undefined);
export const penCommands: Command[] = [
  { name: 'message.help', does: 'writes the answer to what a customer wrote last into the message box, for him to read and send himself: "write an answer to Klein for me". With words it says those better: shorter, friendlier, the spelling, in Spanish. review = the ask for a review instead', needs: { 'who?': 'the customer; none = who waits for an answer', 'how?': 'answer, shorter, friendlier, spelling, Spanish, review', 'words?': 'his own words to make better', 'channel?': 'text, WhatsApp, email' }, screen: '/conversations', looks: true,
    async run(a, c) {
      const s = c.store(), waits = [...s.conversations].filter((x) => !x.group && x.contactId && s.messages.filter((m) => m.conversationId === x.id).pop()?.direction === 'inbound').sort((x, y) => +new Date(y.lastMessageAt) - +new Date(x.lastMessageAt))[0], p = (!str(a.who) && s.contacts.find((x) => x.id === waits?.contactId)) || c.find(str(a.who)), ch = way(str(a.channel)), talk = s.conversations.filter((x) => x.contactId === p.id && !x.group).sort((x, y) => +new Date(y.lastMessageAt) - +new Date(x.lastMessageAt))[0], how = howOf(str(a.how)), words = str(a.words), review = /review/i.test(str(a.how)); if (p.dnd) throw new Problem(`${fullName(p)} doesn't want messages.`);
      if (how && !words) throw new Problem(`What should I ${{ shorter: 'make shorter', friendlier: 'make friendlier', spelling: 'correct', spanish: 'say in Spanish' }[how]}? Tell me the words.`); if (!talk) throw new Problem(`There's no talk with ${fullName(p)} yet. Should I write to them?`);
      await focus(c, 'conversation', talk.id, { text: fullName(p) }); for (let i = 0; i < 40 && !document.querySelector(`[data-tour="conversations.composer"][data-contact="${p.id}"]`); i++) await wait(50); await wait(80); const by = ch ?? (talk.channel === 'call' ? 'sms' : talk.channel); window.dispatchEvent(new CustomEvent('talk-answer', { detail: review ? { channel: ch ?? 'sms', review: true } : { channel: by, ...(words ? { words } : {}), pen: how ?? 'answer' } }));
      if (review) return { did: `the ask for a review stands in the box for ${fullName(p)}, with the link. Send makes it go out` }; const said = how ? better(words, how, p) : undefined, out = said?.text ?? answerTo(p, by); return { did: `it stands in the box, not sent: "${out.replace(/\s+/g, ' ').slice(0, 260)}"${said?.note ? `. ${said.note}` : ''}${!how && askedWords(p.id) ? `. That's to "${askedWords(p.id).slice(0, 80)}"` : ''}` };
    } },
];
