/** Under Kleegr: white paper with a breath of the line's own colours, as at the top of his website. It never moves, so it costs nothing. */
import { createPortal } from 'react-dom';
export const Back = () => createPortal(<div className="v3-back" aria-hidden />, document.documentElement);
