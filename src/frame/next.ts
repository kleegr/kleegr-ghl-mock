/** What he can ask next, in his own words: two of them stand beside the AI while it waits, to press or to say. Each one is something his page really has (the offers of the trade). */
import { bothers } from '@/assistant/ready';

const ASK: Record<string, string[]> = {
  construction: ['The tile comes two days late', 'Who didn\'t answer my price?', 'Can I close the wall Thursday?'],
  'solo-contractor': ['Who didn\'t answer my price?'],
  staffing: ['One can\'t come on Monday', 'Whose card runs out?', 'Make a bill from last week\'s hours'],
  'home-services': ['No heat, at six in the morning', 'Which warranty ends soon?', 'Who didn\'t get his visit yet?'],
  electricians: ['What\'s missing for Monday?', 'Which bills wait for the inspector?', 'Who didn\'t answer my price?'],
  'property-management': ['Water comes through a ceiling', 'Which leases end before spring?', 'Who didn\'t answer us?'],
  insurance: ['A pipe bursts at nine at night', 'Which certificate can\'t go out yet?', 'Who has only the car with us?'],
  accounting: ['Which letter has to be answered now?', 'Who are we waiting for?', 'Who sends his books late?'],
};
const words = (t: string) => new Set(t.toLowerCase().match(/[a-z]{4,}/g) ?? []);
/** Two, and none he asked already in this talk. */
export function asksNext(kit: string | undefined, said: string[]): string[] {
  const had = said.map(words), l = (kit && ASK[kit]) || bothers();
  return l.filter((x) => { const w = [...words(x)]; return !had.some((h) => w.filter((y) => h.has(y)).length >= Math.min(2, w.length)); }).slice(0, 2);
}
