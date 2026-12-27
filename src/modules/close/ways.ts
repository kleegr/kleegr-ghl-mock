/**
 * What he can do on the glass itself (Chaim, Dec 27, 1:47 PM: by default his number and he gets a text, or his email, "but we should have the option to do it on the actual device").
 * Lane END sets each one as soon as it works: `Object.assign(globalThis.klWays, { text, email, time })`. Nobody set one: it isn't there, and nothing on the page leads nowhere.
 */
export type Ways = { text?: () => void; email?: () => void; time?: () => void };
export const ways: Ways = ((globalThis as { klWays?: Ways }).klWays ??= {});
export const CHOICES: [keyof Ways, string][] = [['text', 'Text me'], ['email', 'Email me'], ['time', 'Pick a time here']];
