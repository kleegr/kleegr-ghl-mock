/** Kleegr from edge to edge, from the strip with the logo down to the lowest line of the glass. */
import type { Desk, Glass } from '@/frame/parts';
/** Nobody there, or he signs up: what stands there leaves the foot free, as in version 1. */
export const low = { on: false };
export function desk({ H, top, phone }: Glass): Desk {
  if (low.on) return { x: 0, y: top, w: 1080, h: H - top - (phone ? 660 : 610), W: 1200 };
  const k = Math.min(innerWidth / 1080, innerHeight / 1800), full = Math.max(1080, innerWidth / k); return { x: -(full - 1080) / 2, y: top, w: full, h: H - top, W: Math.round((1200 * full) / 1080) };
}
