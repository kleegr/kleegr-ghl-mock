/**
 * REAL PHOTOS BY THEIR NAME (Chaim's people, Dec 27: a drawn house on brown looks cheap). A customer sends "building.jpg": when there's a real photo of it, it stands in the message, in WhatsApp and on the worker's phone. When there's none, the
 * message stands there with its words alone and no drawing. No people on them, and only photos that may stand on a public page. HANDS fills it.
 */
export const PHOTOS: Record<string, string> = {};
/** What it shows, for a real name: "building.jpg" or "building". */
export const photoOf = (name: string): string | undefined => PHOTOS[name.toLowerCase().replace(/\.\w+$/, '')];
/** Two pictures of the place he goes to, for his worker's phone. */
export const place: { of(words: string): string[] } = { of: () => [] };
