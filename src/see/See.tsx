/** The camera's place on the page. There's nothing to see of it on the screen: it only opens and ends with the page. */
import { useEffect } from 'react';
import { wakes } from './index';
import { leads } from './mind';
import { starts } from './snap-talk';

export function See(): null { useEffect(() => { const a = wakes(), b = starts(), c = leads(); return () => { c(); b(); a(); }; }, []); return null; }
