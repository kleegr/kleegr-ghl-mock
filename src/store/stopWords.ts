/** The words that take somebody off the list and put him back on it, and what goes back to him. Nothing else may stand in his text. */
export const OUT = /^\W*(stop|stop ?all|unsubscribe|opt ?out)\W*$/i, BACK_IN = /^\W*(start|unstop|subscribe)\W*$/i;
export const STOP_WORDS = '{business}: you\'re off the list and won\'t get any more texts. Write START to come back.', START_WORDS = '{business}: welcome back, you\'re on the list again. Write STOP any time.';
