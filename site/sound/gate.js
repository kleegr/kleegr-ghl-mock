const code = `const db = (x) => 10 * Math.log10(Math.max(x, 1e-10)), STEP = 1024, SHORT = Math.round(sampleRate / 100), ON_MID = 5, ON_TOP = 1, ON_HIS = 9, ON_OVER = 6, HAND_MID = 8, HAND_LOW = -52, OFF_HIS = 6, OFF_FAR = 15, OFF_TOP = 1, OFF_SOFT = 10, AGAIN = 0.08, SOFT = 0.5, LEAST = -75;
registerProcessor('kl-gate', class extends AudioWorkletProcessor {
  constructor() {
    super(); this.ring = new Float32Array(Math.round(sampleRate * 0.13)); this.at = 0; this.g = 0; this.lift = 1; this.want = 1; this.hand = false; this.forced = false; this.ends = 0.28; this.trace = null; this.more = 0.24; this.e = 0; this.o = 0; this.n = 0; this.e2 = this.o2 = this.n2 = 0; this.fresh();
    this.port.onmessage = (m) => { const d = m.data; if (d.fresh) this.fresh(d.keep); if ('hand' in d) this.hand = d.hand; if ('forced' in d) this.forced = d.forced; if (d.ends) this.ends = d.ends; if ('more' in d) this.more = d.more; if (d.count) this.sum = this.num = 0; if ('trace' in d) this.trace = d.trace ? [] : null; };
  }
  fresh(keep) { // keep: the same microphone a little later. The hall and its own voice in it are still the same, only he may be somebody else
    this.his = -90; this.word = this.still = this.over2 = 0; this.saying = false; this.f = -90; this.age = 0; this.nearAt = this.offAt = -9; this.spoke = 0; this.long = []; if (keep && this.hall && this.hall.length > 40) { this.open = false; this.up = this.down = 0; this.level = -90; return; }
    this.blind = true; this.past = []; this.back = []; this.level = -90; this.floor = -60; this.own = -90; this.leak = this.hand ? -22 : -10; this.open = false; this.up = this.down = 0; this.since = 0; this.sum = this.num = 0; this.lift = this.want = 1; this.t = 0; this.hall = []; this.mid2 = this.top = -90; this.own2 = -90; this.room = this.room2 = 0; this.ech = []; this.back2 = this.hand ? -18 : -8; }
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
    if (talks || this.t % 3 === 0) this.port.postMessage({ level: this.level, floor: this.floor, open: this.open, voice: this.num > 8 ? this.sum / this.num : undefined, blocks: this.past.length, hall: this.hall.length > 100 ? this.mid2 : undefined, near: this.saying || this.word > 0 || this.age - this.nearAt < 0.6, talks });
  }
  // Does he talk, or is he through? A hundred times a second. What counts is how loud the hall has been in the last seconds (its middle, and its loud moments) and how loud he is himself, no fixed number
  hears() {
    // Some phones leave nothing at all between his words (Chaim's, Dec 28, 3:49 PM: -100 dB). That is a very quiet place, not an ear that hasn't begun: it's never taken for less than LEAST
    const s = SHORT / sampleRate, v = Math.max(LEAST, db(this.e2 / SHORT)), o = db(this.o2 / SHORT); this.e2 = this.o2 = 0; this.age += s;
    this.f = v > this.f ? this.f * 0.5 + v * 0.5 : this.f * 0.72 + v * 0.28; this.own2 = o > this.own2 ? o : Math.max(o, this.own2 - 60 * s);
    const speaks = this.own2 > -48, near = o > -45 && o > this.own2 - 10;
    // how much of its own voice (or of a call, or of the music) comes back into the microphone: the loud moments of the last three seconds of it, as long as he is silent
    if (near && !this.saying) { this.ech.push(Math.max(-60, Math.min(12, this.f - this.own2))); if (this.ech.length > 300) this.ech.shift(); if (this.ech.length > 25 && this.ech.length % 10 === 0 || this.ech.length === 300 && this.room2++ % 20 === 0) this.back2 = this.mid(this.ech, 0.94); }
    const back = speaks ? this.own2 + this.back2 + 2.5 : -90;
    if (this.blind && !speaks && this.age > 0.3) { this.blind = false; this.hall = []; } // until it was still for a moment, what one hears beside its own voice has to do
    if (!this.saying && (!speaks || this.blind) && ++this.room % 2 === 0) { this.hall.push(this.f); if (this.hall.length > 250) this.hall.shift(); if (this.hall.length > 15 && this.hall.length < 40 || this.room % 20 === 0) { this.mid2 = this.mid(this.hall, 0.5); this.top = this.mid(this.hall, 0.92); } }
    const known = this.his > this.top + 3, begin = Math.max(this.mid2 + (this.hand ? HAND_MID : ON_MID), this.top + ON_TOP, known ? this.his - (speaks ? ON_OVER : ON_HIS) : -90, this.hand ? HAND_LOW : -58, back), on = Math.max(Math.min(this.his - OFF_HIS, Math.max(this.top + OFF_TOP, this.his - OFF_FAR)), this.mid2 + 2, -60, back); let says;
    if (this.f > Math.max(this.mid2 + 3, Math.min(begin - 4, this.top + 1), back - 4)) this.nearAt = this.age; // somebody may be beginning: nothing of the last moment is thrown away
    if (!this.saying) {
      if (this.age < 0.35) return; // the first moment only says how loud it is here
      if (this.f > begin) this.word += s; else this.word = Math.max(0, this.word - 1.5 * s);
      this.his = Math.max(-90, this.his - (speaks ? 0.08 : 0.25) * s); // while it talks, somebody behind him shouldn't stop it: only a voice about as loud as his does
      if (this.word >= (speaks ? 0.09 : 0.07)) { this.saying = true; this.long = []; this.still = this.over2 = 0; this.spoke = this.age - this.offAt < 1.2 ? this.spoke : 0; says = 'on'; this.his = known ? Math.max(this.f, this.his - 3) : this.f; }
    } else {
      // A voice that only fades away at the end of a sentence counts half as silence already
      if (this.f > on) { const soft = this.f < this.his - OFF_SOFT; this.spoke += s; if (!soft) this.over2 += s; this.still = this.over2 > AGAIN && !soft ? 0 : Math.max(0, this.still + (soft ? SOFT : -1) * s); if (this.f > this.his) this.his = this.his * 0.8 + this.f * 0.2; else this.his -= 3 * s; }
      else { this.still += s; this.over2 = Math.max(0, this.over2 - s); this.his -= 0.5 * s; }
      // After one short word he often goes on ("What ... does it cost?"): a little longer then
      // Nobody talks three seconds without a gap: then the hall got louder, and this is how loud it is now
      this.long.push(this.f); if (this.long.length >= 300) { const low = this.mid(this.long, 0.2); this.long = this.long.slice(100); if (low > on - 1 && low > this.mid2 + 3) { this.mid2 = low + 1; this.top = low + 4; this.hall = []; } }
      if (this.still > this.ends + (this.spoke < 0.5 ? this.more : this.spoke < 1 ? this.more / 2 : 0)) { this.saying = false; this.word = 0; this.offAt = this.age; says = 'off'; }
    }
    if (this.trace) { this.trace.push(Math.round(this.f), Math.round(this.saying ? on : begin), this.saying ? 1 : 0); if (this.trace.length >= 60) { this.port.postMessage({ trace: this.trace }); this.trace = []; } }
    if (says) this.port.postMessage({ level: this.level, floor: this.floor, open: this.open, blocks: this.past.length, hall: this.hall.length > 100 ? this.mid2 : undefined, says });
  }
  process(ins, outs) {
    const a = ins[0][0], b = ins[1] && ins[1][0], out = outs[0][0], to = this.forced || this.open ? 1 : this.hand ? 0.01 : 0.18, k = 1 - Math.exp(-1 / (sampleRate * (to === 1 ? 0.008 : 0.06))), q = 1 - Math.exp(-1 / (sampleRate * 0.1));
    for (let i = 0; i < out.length; i++) { const x = a ? a[i] : 0, y = b ? b[i] : 0; this.e += x * x; this.o += y * y; this.e2 += x * x; this.o2 += y * y; this.g += (to - this.g) * k; this.lift += (this.want - this.lift) * q; out[i] = this.ring[this.at] * this.g * this.lift; this.ring[this.at] = x; this.at = (this.at + 1) % this.ring.length; if (++this.n === STEP) { this.n = 0; this.look(); } if (++this.n2 === SHORT) { this.n2 = 0; this.hears(); } }
    return true;
  }
});`;
const there = /* @__PURE__ */ new WeakSet();
async function gateFor(ctx) {
  if (!there.has(ctx)) {
    const url = URL.createObjectURL(new Blob([code], { type: "text/javascript" }));
    try {
      await ctx.audioWorklet.addModule(url);
      there.add(ctx);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  return new AudioWorkletNode(ctx, "kl-gate", { numberOfInputs: 2, numberOfOutputs: 1, outputChannelCount: [1], channelCount: 1, channelCountMode: "explicit" });
}
export {
  gateFor
};
