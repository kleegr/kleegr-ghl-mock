import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { applyTheme } from '@/theme/tokens';
import { openIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { guard } from '@/utils/Safe';
import { boot } from '@/booth';
import { quickWords } from '@/utils/quick';

quickWords();
applyTheme();
boot(); // before anything on the page listens

// The page build is the one we try things on: the store can be reached from outside there.
if (import.meta.env.VITE_PAGE) Object.assign(window, { kleegrStore: useStore, kleegrTrade: openIndustry });

const box = document.getElementById('root')!;
guard(box, () => { const root = ReactDOM.createRoot(box); root.render(<React.StrictMode><App /></React.StrictMode>); return () => root.unmount(); });
