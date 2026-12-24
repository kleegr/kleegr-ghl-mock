/**
 * What the screen plays by itself while nobody touches it, on the real pages and with the real engine. Nothing here is a picture or a video:
 * every line is something the AI's hands can do (all the commands stand in COMMANDS.md), or the hand pressing what stands on the screen.
 * Each scene starts clean, in its own trade. A line that can't be done is left out and it goes on, so a scene never gets stuck.
 */
export type Beat =
  /** One of the AI's commands, with what it needs: { do: 'watch.open', with: { start: "can't come" } }. */
  | { do: string; with?: Record<string, unknown>; hold?: number }
  /** The hand goes there and presses it: the words on the button, and near which other words when there are several. A data-tour name works too. */
  | { press: string; near?: string; hold?: number }
  /** Opens a page. */
  | { go: string; hold?: number }
  /** Something our own code does. */
  | { call: () => unknown; hold?: number }
  /** Goes on as soon as these words stand on the screen, after `most` seconds in any case. */
  | { until: string; most?: number; hold?: number }
  /** So many seconds nothing new, so that people can look. */
  | { hold: number }
  /** The small line at the bottom says this from now on. */
  | { line: string };
export interface Scene {
  name: string;
  /** Its key in data/industries. One of his 16, ask before another one is used. */
  trade: string;
  /** Stands big for a second while the business changes: "A staffing agency". And the line under it: "Monday, 6:10 AM". */
  title: string; under?: string;
  /** The page it begins on. Nothing = the first page. */
  at?: string;
  beats: Beat[];
}

export const SCENES: Scene[] = [
  {
    name: 'staffing, 6:10 AM', trade: 'staffing', title: 'A staffing agency', under: 'Monday, 6:10 AM', at: '/special', beats: [
      { hold: 3 },
      { do: 'watch.open', with: { start: "can't come" } },
      { until: 'press Take', most: 22, hold: 2.5 },
      { press: 'Take', hold: 4 },
      { press: 'Send', near: 'Joel Klein', hold: 4 },
      { go: '/special', hold: 4 },
    ],
  },
  {
    name: 'construction, the sink', trade: 'construction', title: 'A construction company', under: 'Sunday, 9:20 PM', at: '/special', beats: [
      { hold: 3 },
      { do: 'watch.open', with: { start: 'changes his mind' } },
      { until: 'only you know the price', most: 22, hold: 2 },
      { press: '$1,900', hold: 1 },
      { until: 'Signed', most: 16, hold: 5 },
      { go: '/special', hold: 4 },
    ],
  },
];
