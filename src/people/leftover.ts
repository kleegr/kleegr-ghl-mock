/** While nobody is there Kleegr plays by itself, and in it somebody calls. His first touch ends the playing, and that call with it: it had gone on and lain over the phone pad (PLAYED.md, 12). */
import { useDirector } from '@/director/director';
import { dropCall, useCall } from './call';

let shows = ''; /* the call that began while nobody was there */
useCall.subscribe((s, o) => { if (s.call && s.call.id !== o.call?.id && useDirector.getState().act === 'idle') shows = s.call.id; });
useDirector.subscribe((s, o) => { if (o.act !== 'idle' || s.act === 'idle') return; const c = useCall.getState(); if (c.call && c.call.id === shows) dropCall(); if (c.last?.id === shows) useCall.setState({ last: null }); shows = ''; });
