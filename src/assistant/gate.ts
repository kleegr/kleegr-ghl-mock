/* The gate itself. It runs where the sound runs, not where the page is drawn: a busy screen can't make it late.
   In: what the microphone hears, and what the AI says right now. Out: only the voice that talks to it. */
export interface Heard { level: number; floor: number; open: boolean; voice?: number; blocks: number; talks?: boolean; /** He just began a word, or he has been still for a moment after what he said: a good while before the server knows it (mind/line.ts). */ says?: 'on' | 'off' }
const code = `const db = (x) => 10 * Math.log10(Math.max(x, 1e-10)), STEP = 1024;
registerProcessor('kl-gate', class extends AudioWorkletProcessor {
  constructor() {
    super(); this.ring = new Float32Array(Math.round(sampleRate * 0.13)); this.at = 0; this.g = 0; this.lift = 1; this.want = 1; this.hand = false; this.forced = false; this.ends = 0.28; this.e = 0; this.o = 0; this.n = 0; this.fresh();
    this.port.onmessage = (m) => { const d = m.data; if (d.fresh) this.fresh(); if ('hand' in d) this.hand = d.hand; if ('forced' in d) this.forced = d.forced; if (d.ends) this.ends = d.ends; if (d.count) this.sum = this.num = 0; };
  }
  fresh() { this.past = []; this.back = []; this.level = -90; this.floor = -60; this.own = -90; this.leak = this.hand ? -22 : -10; this.open = false; this.up = this.down = 0; this.since = 0; this.sum = this.num = 0; this.lift = this.want = 1; this.t = 0; this.his = -90; this.word = this.still = 0; this.saying = false; }
  mid(list, part) { const l = Float32Array.from(list).sort(); return l[Math.floor(l.length * part)]; }
  look() { // about fifty times a second
    const v = db(this.e / STEP), o = db(this.o / STEP); this.e = this.o = 0; this.t++; const s = STEP / sampleRate;
    this.level = this.level < v ? this.level * 0.35 + v * 0.65 : this.level * 0.8 + v * 0.2; this.own = o > this.own ? o : Math.max(o, this.own - 40 * s); // its own voice comes back a little later than it goes out
    this.past.push(this.level); if (this.past.length > 350) this.past.shift(); if (this.t % 10 === 0) this.floor = this.mid(this.past, 0.2);
    const speaks = this.own > -48; if (speaks && this.level > this.floor + 3) { this.back.push(Math.min(6, this.level - this.own)); if (this.back.length > 300) this.back.shift(); if (this.back.length > 25 && this.t % 10 === 0) this.leak = this.mid(this.back, 0.5); } // how much of its own voice the microphone gets
    const over = Math.max(this.floor + (this.hand ? 11 : 6), this.hand ? -46 : -58, speaks ? this.own + this.leak + 7 : -90), loud = this.level > over;
    if (loud) { this.up++; this.down = 0; } else { this.down++; if (this.down > 4) this.up = 0; } let talks = false;
    if (!this.open && this.up >= 3) { this.open = true; this.since = this.t; } else if (this.open && this.down * s > (this.hand ? 0.9 : 1.1)) this.open = false;
    if (this.open && loud) { this.sum += this.level; this.num++; if (this.num > 400) { this.sum /= 2; this.num /= 2; } this.want += (Math.min(8, Math.max(0.7, 10 ** ((-21 - this.level) / 20))) - this.want) * 0.02; }
    if (this.open && this.since && (this.t - this.since) * s > 0.55 && this.up > 12) { this.since = 0; talks = true; }
    // his own level: a word is close to it, whatever else the hall says is well under it. To begin, it has to be closer and longer than to go on
    const word = this.saying ? loud && v > this.his - 16 : this.level > this.floor + 9 && this.level > this.his - 9 && v > -56 && loud; let says;
    this.his = word ? Math.max(this.level, this.his - 5 * s) : this.his - 0.3 * s; if (word) { this.word++; this.still = 0; } else { this.still += s; if (!this.saying && this.still > 0.09) this.word = 0; }
    if (!this.saying && this.word >= 4) { this.saying = true; says = 'on'; } else if (this.saying && this.still > this.ends) { this.saying = false; says = 'off'; this.word = 0; }
    if (says) this.port.postMessage({ level: this.level, floor: this.floor, open: this.open, blocks: this.past.length, says }); else if (talks || this.t % 3 === 0) this.port.postMessage({ level: this.level, floor: this.floor, open: this.open, voice: this.num > 8 ? this.sum / this.num : undefined, blocks: this.past.length, talks });
  }
  process(ins, outs) {
    const a = ins[0][0], b = ins[1] && ins[1][0], out = outs[0][0], to = this.forced || this.open ? 1 : this.hand ? 0.01 : 0.18, k = 1 - Math.exp(-1 / (sampleRate * (to === 1 ? 0.008 : 0.06))), q = 1 - Math.exp(-1 / (sampleRate * 0.1));
    for (let i = 0; i < out.length; i++) { const x = a ? a[i] : 0, y = b ? b[i] : 0; this.e += x * x; this.o += y * y; this.g += (to - this.g) * k; this.lift += (this.want - this.lift) * q; out[i] = this.ring[this.at] * this.g * this.lift; this.ring[this.at] = x; this.at = (this.at + 1) % this.ring.length; if (++this.n === STEP) { this.n = 0; this.look(); } }
    return true;
  }
});`;
const there = new WeakSet<AudioContext>();
export async function gateFor(ctx: AudioContext): Promise<AudioWorkletNode> {
  if (!there.has(ctx)) { const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' })); try { await ctx.audioWorklet.addModule(url); there.add(ctx); } finally { URL.revokeObjectURL(url); } }
  return new AudioWorkletNode(ctx, 'kl-gate', { numberOfInputs: 2, numberOfOutputs: 1, outputChannelCount: [1], channelCount: 1, channelCountMode: 'explicit' });
}
