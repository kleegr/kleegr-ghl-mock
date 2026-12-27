/** How loud somebody is, 0 to 1: a number the caller already has, a question asked in every picture, or the live sound itself. */
export type Sound = number | boolean | AnalyserNode | (() => number) | null | undefined;
export class Loud {
  level = 0; private from: Sound = null; private wave: Float32Array<ArrayBuffer> | null = null; private top = .12;
  /** true = it's on but nobody knows how loud: it moves by itself, like speech. */
  set(s: Sound): void { this.from = s; } get on(): boolean { return this.from !== null && this.from !== undefined && this.from !== false; }
  step(t: number, dt: number): number {
    const s = this.from; let v = 0;
    if (typeof s === 'number') v = s; else if (typeof s === 'function') v = s(); else if (s === true) v = Math.max(0, .42 + .4 * Math.sin(t * 17) * Math.sin(t * 5.3) + .3 * Math.sin(t * 8.1)) * (Math.sin(t * 1.9) > -.86 ? 1 : 0);
    else if (s && typeof s === 'object') { const n = Math.min(1024, s.fftSize); if (this.wave?.length !== n) this.wave = new Float32Array(n); s.getFloatTimeDomainData(this.wave); let q = 0; for (let i = 0; i < n; i++) q += this.wave[i] * this.wave[i]; q = Math.sqrt(q / n); this.top = Math.max(.05, q, this.top * Math.pow(.86, dt)); v = q < .004 ? 0 : Math.pow(q / this.top, .7); }
    v = Math.min(1, Math.max(0, v)); this.level += (v - this.level) * (1 - Math.exp(-dt * (v > this.level ? 38 : 13))); return this.level;
  }
}
