/** One word, and all of it is as before: `klPower.on = false`. */
export const power = { on: true };
if (typeof window !== 'undefined') Object.assign(window, { klPower: power });
