import { flushSync } from 'react-dom';
/** The data and the page change in one drawing. One after the other, the page that's going away is drawn once more with everything of the next business: that was half of the still moment. */
export const atOnce = (f: () => void): void => { flushSync(f); };
