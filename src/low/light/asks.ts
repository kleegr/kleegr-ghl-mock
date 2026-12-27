/** What stands on the one line under the light: one question at a time, one that every owner of a business has every day (Chaim, Dec 27, 12:55 AM: "we cannot have four questions that every single user will understand unless it's some standard questions that every business owner would know"). */
import type { Ask } from '@/assistant/him';
export const QUESTIONS: Ask[] = [
  { text: 'Who still owes me money?', says: 'Who owes me money?' },
  { text: 'What should I worry about?' },
  { text: 'Did I miss a call?', says: 'What happens when nobody picks up the phone?' },
  { text: 'What do I have today?', says: 'Show me my calendar for today' },
  { text: 'How do I get more customers?', says: 'Show me how I get reviews' },
  { text: 'Who wrote to me?', says: 'Show me how you answer my WhatsApp' },
  { text: 'How much came in this week?' },
  { text: 'How do I get paid?', says: 'Show me how I get paid' },
];
/** In a talk the assistant picks them (assistant/him.ts): what may come next, and only what's a question ("Missed calls" says nothing to nobody). While an act plays, or before the talk: these. */
export const asksOf = (his: Ask[], on: boolean, plays = false): Ask[] => { const l = his.filter((a) => /\?$|^(?:Go on|Yes|No)\b/.test(a.text)); return on && !plays && l.length ? l : QUESTIONS; };
