/** Are words on their way right now (Words.tsx)? Whoever plays a talk waits here till they're down, so that the next page doesn't come over them. Nobody flies: no waiting. */
export const air = { up: 0, /** The words themselves, one by one. */ flying: 0 };
export async function landed(s: AbortSignal, most = 3600): Promise<void> { const t0 = Date.now(); while (air.up > 0 && !s.aborted && Date.now() - t0 < most) await new Promise((r) => setTimeout(r, 60)); }
