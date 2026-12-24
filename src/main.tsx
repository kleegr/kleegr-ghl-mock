import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { applyTheme } from '@/theme/tokens';
import { useStore } from '@/store/useStore';

applyTheme();

// The page build is the one we try things on: the store can be reached from outside there.
if (import.meta.env.VITE_PAGE) Object.assign(window, { kleegrStore: useStore });

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
