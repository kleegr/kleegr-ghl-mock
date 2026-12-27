/**
 * The camera itself: opens it, brings it back when it's pulled out, turns the picture upright when it was screwed in sideways, and paints any part of it. Nothing is kept and nothing is sent.
 */
export interface Part { x: number; y: number; w: number; h: number }
export const ALL: Part = { x: 0, y: 0, w: 1, h: 1 };
export type Turn = 0 | 90 | 180 | 270;
type Ctx = Pick<CanvasRenderingContext2D, 'setTransform' | 'translate' | 'scale' | 'rotate' | 'drawImage'>;

/** Paints `part` of the upright picture over the whole of a canvas of W x H. mirror: as in a mirror, so they see themselves the way they know it. */
export function paint(c: Ctx, from: CanvasImageSource, vw: number, vh: number, turn: Turn, part: Part, W: number, H: number, mirror = false): void {
  const [u, v] = turn % 180 ? [vh, vw] : [vw, vh]; c.setTransform(1, 0, 0, 1, 0, 0); if (mirror) { c.translate(W, 0); c.scale(-1, 1); }
  c.scale(W / (part.w * u), H / (part.h * v)); c.translate(-part.x * u, -part.y * v); c.translate(u / 2, v / 2); c.rotate((turn * Math.PI) / 180); c.drawImage(from, -vw / 2, -vh / 2); c.setTransform(1, 0, 0, 1, 0, 0); // what's drawn after it counts from the corner again
}
const SIZES: [number, number][] = [[320, 192], [256, 192], [224, 224], [192, 256], [192, 320]];
/** How big the small picture for the finder is: about the shape of the camera's own, sides that can be divided by 32. */
export const sizeFor = (u: number, v: number): [number, number] => SIZES.reduce((a, b) => (Math.abs(Math.log((b[1] / b[0]) * (u / v))) < Math.abs(Math.log((a[1] / a[0]) * (u / v))) ? b : a));

/** What the light is like: how bright it is, how much there is to see at all, and how much to lift it for the finder. */
export function light(p: Uint8ClampedArray | Uint8Array): { mean: number; spread: number; lift: number; sum: number } {
  let s = 0, q = 0, n = 0, sum = 0; for (let i = 0; i < p.length; i += 68) { const v = p[i] * 0.3 + p[i + 1] * 0.6 + p[i + 2] * 0.1; s += v; q += v * v; n++; sum = (sum * 31 + p[i + 1]) | 0; } const mean = s / n;
  return { mean, spread: Math.sqrt(Math.max(0, q / n - mean * mean)), lift: Math.min(4, Math.max(1, 105 / Math.max(1, mean))), sum };
}
/** Which way is up? Every look at a clear face counts for the way it was seen best. After six it's settled, and kept on this device. */
export class Upright {
  turn: Turn; sure: boolean; private marks = [0, 0, 0, 0]; private n = 0;
  constructor(kept?: string | null) { const t = Number(kept) as Turn; this.sure = kept !== null && kept !== undefined && kept !== '' && [0, 90, 180, 270].includes(t); this.turn = this.sure ? t : 0; }
  /** The best face each way, in one and the same moment. True when it's settled now. */
  tell(best: number[]): boolean { if (Math.max(...best) < 0.7) return false; best.forEach((b, i) => { this.marks[i] += b * b; }); this.n++; const i = this.marks.indexOf(Math.max(...this.marks)); this.turn = (i * 90) as Turn; if (this.n >= 6) this.sure = true; return this.sure; }
}

export interface Camera { video: HTMLVideoElement; track: MediaStreamTrack; stream: MediaStream; u(turn: Turn): [number, number]; close(): void }
/** Asks for it. Throws the browser's own error: NotAllowedError = no, NotFoundError = there's none. */
export async function open(id?: string): Promise<Camera> {
  const fake = (globalThis as { klCamera?: () => MediaStream | Promise<MediaStream> }).klCamera, m = navigator.mediaDevices; if (!fake && !m?.getUserMedia) throw new DOMException('no camera here', 'NotFoundError');
  const want: MediaTrackConstraints = { ...(id ? { deviceId: { ideal: id } } : { facingMode: { ideal: 'user' } }), width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: 15, max: 30 } };
  const stream = fake ? await fake() : await m.getUserMedia({ video: want, audio: false }), track = stream.getVideoTracks()[0], video = document.createElement('video');
  video.muted = true; video.playsInline = true; video.autoplay = true; video.srcObject = stream; video.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none;z-index:-1'; video.setAttribute('aria-hidden', 'true'); document.documentElement.append(video); await video.play().catch(() => undefined);
  await new Promise<void>((ok) => { if (video.videoWidth) return ok(); const t = setTimeout(ok, 6000); video.addEventListener('loadeddata', () => { clearTimeout(t); ok(); }, { once: true }); });
  if (!video.videoWidth) { track.stop(); video.remove(); throw new DOMException('it opened, but no picture comes', 'NotReadableError'); }
  return { video, track, stream, u: (t) => (t % 180 ? [video.videoHeight, video.videoWidth] : [video.videoWidth, video.videoHeight]), close: () => { stream.getTracks().forEach((x) => x.stop()); video.srcObject = null; video.remove(); } };
}
