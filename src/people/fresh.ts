import { useEffect } from 'react';
import { useLive } from './live';

/** A page the customer fills in himself begins with all of its room: the talk from before makes itself small, and what comes next opens it again. */
export function useFreshPage(): void { useEffect(() => useLive.getState().fold(true), []); }
