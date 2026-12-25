/** Which one is meant right now, when that's known already (tools/many.ts goes through them one by one): whoever looks for "Weiss" then finds this Weiss and this bill of his. */
export const Meant = { ids: [] as string[], /** One of many: no page is turned for it, nothing is waited for. */ quick: false };
export const meant = <T extends { id: string }>(l: readonly T[]): T | undefined => (Meant.ids.length ? l.find((x) => Meant.ids.includes(x.id)) : undefined);
