/**
 * ONE PRODUCT (demo-system/ONE.md; Chaim, Dec 27, 8:58 AM: "It's too much, it's too busy. The system itself is not available for me to play around ... If I don't talk, don't talk to me.").
 * `one` is true: one quiet page. The real Kleegr is the screen and his to press, the small light under it. Nothing plays, greets, explains or goes on by itself while somebody is there; it does what he says, answers in
 * one short sentence and is quiet again. Versions 1, 2, 3, the tour, the building, the working and the end as a show stay in the code and don't come up.
 * Whoever has something that begins by itself asks this first. The old checks of the show set `globalThis.kleegrOne = false` before they load.
 */
export const one: boolean = (globalThis as { kleegrOne?: boolean }).kleegrOne !== false;
