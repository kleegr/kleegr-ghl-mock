/**
 * What he can do on the last page besides the code (Chaim, Dec 27, 1:47 PM: "By default I want him to add his phone number and he will get a text or email address and he will get an email", and 2:23 PM: never booking on the spot by default).
 * Lane END sets each one as soon as it works: `Object.assign(globalThis.klWays, { text, email })`. Each gets what he typed, sends it, and gives back the one short line that stands there then ("It's on its way to (845) 555-0107.").
 * Nobody set one: its field isn't there, and nothing on the page leads nowhere. Booking right here opens only when he himself asks for it, and that isn't on this page.
 */
export type Ways = { text?: (to: string) => string | Promise<string>; email?: (to: string) => string | Promise<string> };
export const ways: Ways = ((globalThis as { klWays?: Ways }).klWays ??= {});
