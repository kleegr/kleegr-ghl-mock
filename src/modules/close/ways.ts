/**
 * What he can do on the last page besides the code (Chaim, Dec 27, 1:47 PM: "By default I want him to add his phone number and he will get a text or email address and he will get an email", and 2:23 PM: never booking on the spot by default).
 * real.ts sets them as soon as the real side says it's on, and takes them away when it's off: then its field isn't there, and nothing on the page leads nowhere.
 * `text` and `email` get what he typed, send it, and give back the one short line that stands there then ("It's on its way to (845) 555-0107."). `time`: he may pick a time right here, only when he himself asks for it (`closing.open({ way: 'here' })`); it isn't offered on the page.
 */
export type Ways = { text?: (to: string) => string | Promise<string>; email?: (to: string) => string | Promise<string>; time?: boolean };
export const ways: Ways = ((globalThis as { klWays?: Ways }).klWays ??= {});
