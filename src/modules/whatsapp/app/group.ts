/** In a group somebody answers too: a face at once, and a few words from the one it's for. Customers have their own answers (src/people). */
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { people } from '@/people/think';
import { swoosh } from '@/people/sound';
import { useWa } from './state';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms * people.pace));
let turn = 0;
function words(said: string, n: number, sentOn?: boolean): string {
  if (sentOn) return ['I saw it, I\'m on it', 'Thanks, I take care of it', 'Got it, I call them now'][n % 3];
  const t = said.toLowerCase(), day = t.match(/\b(sunday|monday|tuesday|wednesday|thursday|friday|today|tomorrow)\b/)?.[1], hour = t.match(/\bat (\d{1,2}(:\d\d)?( ?[ap]m)?)/)?.[1], Day = day ? (/day$/.test(day) && day !== 'today' ? day[0].toUpperCase() + day.slice(1) : day) : '';
  if (/^(thanks|thank you|great|perfect|good job)/.test(t)) return ['With pleasure!', 'Sure thing', ''][n % 3];
  if (/\bwho (can|wants|is free|goes|takes)\b|somebody (go|take|help)|anybody/.test(t)) return ['I can', `I take it${day ? `, ${day} works`.replace(day, Day) : ''}`, 'Me, I\'m close by'][n % 3];
  if (/\bwhen\b/.test(t)) return ['Give me an hour', 'Tomorrow in the morning', 'Before the end of the day'][n % 3];
  if (/\bwhere\b/.test(t)) return ['In the office', 'It\'s in the truck', 'I left it on the desk'][n % 3];
  if (/\?\s*$/.test(t)) return ['Yes', 'Yes, all done', 'I check and write you in a minute'][n % 3];
  // something is off, closed or late: that's to know, nobody has to come for it
  if (/\b(is|are|isn't|aren't|will be|was|comes?|came) (not |still )?(off|closed|out|late|cancelled|canceled|done|finished|sick|here|on the way|moved|open|ready|broken)\b/.test(t) && !/\b(meet|come in|be there|start)\b/.test(t)) return ['Good to know, I tell them', 'Thanks, I saw it', 'Ok 👍 I plan around it'][n % 3];
  if (day || hour) return [`Good, ${[Day, hour && `at ${hour}`].filter(Boolean).join(' ')}. I'm there`, 'Got it, it\'s in my calendar', 'Works for me'][n % 3];
  return ['Got it', 'Ok 👍', 'On it'][n % 3];
}
export async function answerInGroup(chat: ID, messageId: ID, said: string) {
  const g = useStore.getState().conversations.find((c) => c.id === chat)?.group, me = useStore.getState().users.find((u) => u.isCurrentUser)?.name, all = g?.members.filter((m) => m !== me) ?? []; if (!all.length) return;
  const n = turn++, named = all.find((m) => said.toLowerCase().includes(m.split(' ')[0].toLowerCase())), who = named ?? all[n % all.length], other = all.find((m) => m !== who), still = () => useStore.getState().messages.some((m) => m.id === messageId && !m.deleted), type = (x?: string) => useWa.setState((s) => ({ typing: { ...s.typing, [chat]: x } }));
  await wait(700); useStore.getState().updateMessageStatus(messageId, 'read'); await wait(900); if (!still()) return; if (other) useStore.getState().react(messageId, ['👍', '❤️', '👍'][n % 3], other);
  const say = words(said, n, useStore.getState().messages.find((m) => m.id === messageId)?.forwarded); if (!say) return; await wait(700); type(who); await wait(900 + say.length * 45); type(undefined); if (!still()) return; useStore.getState().waHear(chat, who, say, named || n % 3 === 1 ? { replyTo: messageId } : {}); swoosh();
}
