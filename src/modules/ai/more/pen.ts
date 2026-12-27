/** Somebody pressed "Write it with AI": what's saved next came out of that. `still`: what's happening now isn't new writing. */
export const pen = { ask: '', at: 0, still: false };
export const byAI = (ask: string) => { pen.ask = ask.trim(); pen.at = Date.now(); };
