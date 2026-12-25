/**
 * What the screen plays by itself while nobody touches it, on the real pages and with the real engine. Nothing here is a picture or a video:
 * every line is something the AI's hands can do (all the commands stand in COMMANDS.md), somebody who writes from his phone, or the hand pressing what stands on the screen.
 * Each story starts clean, in its own trade and at its own hour. A line that can't be done is left out and it goes on, so a story never gets stuck.
 * The stories were thought out by the ideas lane (IDEAS-2.md, part 7): one press, and the rest goes by itself.
 * No customer's phone (his word, ORDER.md A12): what a customer writes, pays or signs is seen where it lands in Kleegr.
 */
export interface Then { /** Not before this second of the story. */ at?: number; /** So many seconds nothing new afterwards, so that people can look. */ hold?: number; /** The big words below, from this moment on. Six words at most. */ line?: string }
export type Beat = Then & (
  /** One of the AI's commands, with what it needs: { do: 'watch.open', with: { start: "can't come" } }. */
  | { do: string; with?: Record<string, unknown> }
  /** The hand goes there and presses it: the words on the button, and near which other words when there are several. A data-tour name works too. */
  | { press: string; near?: string }
  /** The hand writes something into a field. */
  | { fill: string; into: string }
  /** A customer or a worker writes: it comes in where the talk with him stands. */
  | { writes: string; words: string; by?: 'sms' | 'whatsapp' | 'email' }
  /** Opens the talk with somebody, in Conversations. */
  | { talk: string }
  /** Opens a page. */
  | { go: string }
  /** Goes on as soon as these words stand on the screen, after `most` seconds in any case. */
  | { until: string; most?: number }
  /** The clock goes there at once, quietly: "Tuesday 12:00 PM", three seconds before it, so that one sees the hour come. */
  | { clock: string }
  /** Back up to where the page begins, so one sees what changed there. */
  | { top: true }
  /** The businesses on top light up, one after the other. */
  | { row: true }
  /** Nothing but the words, or the time that passes. */
  | { say?: true });
export interface Scene {
  name: string;
  /** Its key in data/industries. One of his 16, ask before another one is used. */
  trade: string;
  /** What one reads the whole time, so that one knows at once which business it is. */
  title: string;
  /** The hour it plays at, and the first words: "Sunday 9:20 PM". Nothing = now. */
  when?: string;
  /** The page it begins on. Nothing = the first page. */
  page?: string;
  /** Whose automation goes step after step, at a pace one can follow. */
  star?: string;
  /** Two stories that take turns: the first one plays in the odd rounds, the second one in the even ones. */
  turn?: 1 | 2;
  /** How long it takes, in seconds. */
  long: number;
  beats: Beat[];
}

export const SCENES: Scene[] = [
  { name: 'contractors, the sink', trade: 'construction', title: 'Contractors', when: 'Sunday 9:20 PM', page: '/conversations', star: 'Shmuel Weiss', long: 41, beats: [
    { talk: 'Shmuel Weiss', line: 'Sunday, 9:20 PM.' },
    { at: 1.2, writes: 'Shmuel Weiss', words: 'We thought about it again. Can the sink go into the island, in the middle?', by: 'whatsapp' },
    { at: 7, line: 'He has an answer already.' },
    { at: 12, go: '/special', line: 'One thing is yours: the price.' }, { press: 'Weiss, kitchen', hold: 0.6 },
    { press: 'special.price' }, { fill: '1,850', into: 'Price', hold: 0.6 }, { press: 'Send to sign', hold: 0.8 }, { top: true },
    { until: '$1,850 in signed changes', most: 10, line: 'Signed. $39,850.', hold: 3 },
    { at: 26, do: 'house.move', with: { job: 'Weiss', step: 'sink', days: '1' }, line: 'The plumber needs one more day.', hold: 3 },
    { at: 31, talk: 'Shmuel Weiss', line: 'Everybody knows. Nobody called.' },
  ] },
  { name: 'staffing, one can\'t come', trade: 'staffing', title: 'Staffing', when: 'Monday 6:10 AM', page: '/watch', long: 34, beats: [
    { line: 'Monday, 6:10 AM.' },
    { at: 1.5, do: 'watch.open', with: { start: "can't come" }, line: "One can't come." },
    { line: 'Eight asked. In one second.' }, { until: 'Take', most: 9, hold: 3.5 },
    { press: 'Take', line: 'You pick one.' }, { until: 'full again', most: 6, line: 'Full again.', hold: 3 },
    { press: 'Send', near: 'Joel', line: 'The client hears who comes instead.' },
  ] },
  { name: 'contractors, paid and built', trade: 'construction', title: 'Contractors', when: 'Monday 4:00 PM', page: '/special', star: 'Shmuel Weiss', long: 46, beats: [
    { line: 'Monday, 4 PM. The cabinets are in.' },
    { at: 1.5, press: 'Weiss, kitchen' }, { at: 4.5, press: 'Mark Cabinets as done', hold: 0.8 }, { top: true },
    { at: 9, until: '$25,', most: 5, line: 'Paid. Before the truck was gone.' },
    { at: 14, line: 'What do you still write on paper?', hold: 1.6 },
    { at: 17.5, line: '\u201cMy dumpsters. Which house, what size.\u201d', hold: 1.4 },
    { do: 'part.make', with: { name: 'Dumpsters', fields: 'House; Customer: customer; Size: 10 yard, 20 yard, 30 yard; Comes: date; Picked up: yes/no', rows: 'Weiss, kitchen | Shmuel Weiss | 20 yard | Wednesday | no ; Moskowitz, basement | Chany Moskowitz | 30 yard | 4 days ago | no ; Green, bathroom | Avrumy Green | 10 yard | 5 days ago | no ; Goldberger, extension | Leah Goldberger | 30 yard | 7 days ago | no ; Hirsch, deck | Sarah Hirsch | 20 yard | 13 days ago | yes', where: 'menu' } },
    { at: 23, line: "That wasn't there a minute ago." },
    { at: 27, do: 'part.make', with: { name: 'Dumpsters out now', kind: 'counter', from: 'Dumpsters', only: 'Picked up: no; Comes: before tomorrow', where: 'dashboard' }, hold: 3 },
    { at: 32, do: 'list.remind', with: { list: 'Dumpsters', field: 'Comes', days: '1', to: 'customer', words: 'Hi {first}, the dumpster comes tomorrow morning. Please keep the driveway free.' }, line: 'And it texts by itself.' },
    { at: 35, clock: 'Tuesday 12:00 PM', line: 'The next day, noon.' }, { talk: 'Shmuel Weiss' }, { until: 'dumpster comes tomorrow', most: 8, line: 'Nobody pressed anything.' },
  ] },
  { name: 'home services, no heat', trade: 'home-services', title: 'Home services', when: 'Monday 5:50 AM', page: '/watch', turn: 1, long: 41, beats: [
    { line: 'Monday, 5:50 AM.' },
    { at: 2.5, do: 'watch.open', with: { start: 'no heat' } },
    { at: 7, line: "Everybody's asleep." },
    { until: 'running now', most: 12, line: "It's warm. Nobody drove.", hold: 4 },
    { at: 19, go: '/special', line: 'This boiler broke twice.' },
    { at: 24, press: 'Write the claim', line: 'The claim is out.', hold: 1.5 }, { talk: 'George' },
    { until: 'you pay nothing', most: 10, line: 'The maker pays.' },
  ] },
  { name: 'electricians, the permit', trade: 'electricians', title: 'Electricians', page: '/special', turn: 2, long: 31, beats: [
    { line: 'Monday the power goes off.' }, { at: 1.2, press: 'Weiss, panel' }, { at: 5, line: 'And the permit?' },
    { at: 8, press: 'Ask the town now' }, { until: 'E-2301', most: 12, line: 'Approved. Everybody knows.' },
  ] },
  { name: 'insurance, one million short', trade: 'insurance', title: 'Insurance', page: '/special', turn: 1, long: 30, beats: [
    { line: "He's one million short." },
    { at: 5, press: 'Raise it to', line: 'You press once.' },
    { at: 9, talk: 'Carlos Rivera' }, { until: 'Signed: Raise', most: 12, line: 'Asked. Signed. Sent.' },
    { at: 22, go: '/special', hold: 1 }, { at: 25, row: true, line: 'Which one is yours?' },
  ] },
  { name: 'property managers, the painter', trade: 'property-management', title: 'Property managers', page: '/special', turn: 2, long: 31, beats: [
    { line: 'Two tenants. No painter.' }, { at: 5, press: 'Set the painter', line: 'One press.', hold: 5 },
    { at: 13, press: 'Apartment 1B', hold: 1 }, { press: 'Another 12', hold: 0.8 }, { talk: 'Joel Klein' }, { until: 'Another year together', most: 9, line: 'Another year. Signed.', hold: 3 },
    { at: 26, row: true, line: 'Which one is yours?' },
  ] },
];
