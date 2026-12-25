import '@fontsource-variable/cormorant-garamond/wght.css';
import '@fontsource-variable/dm-sans/wght.css';
import '@fontsource-variable/playwrite-in/wght.css';
import './styles/tokens.css';
import './styles/base.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { createStore } from './app/store';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App store={createStore()} />
  </StrictMode>,
);
