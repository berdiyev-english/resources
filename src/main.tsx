import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Directory-based static hosts may add a trailing slash. Normalize it before
// BrowserRouter starts; no server rewrite or local /api directory is needed.
const currentPath=window.location.pathname;
const normalizedPath=currentPath==='/index.html'?'/dashboard':currentPath.replace(/\/index\.html$/,'').replace(/\/+$/,'')||'/';
if(normalizedPath!==currentPath)window.history.replaceState(window.history.state,'',normalizedPath+window.location.search+window.location.hash);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/reminder-sw.js', { scope: '/', updateViaCache: 'none' }).then(registration => registration.update()).catch(error => console.warn('BEMAT: service worker unavailable', error));
  }, { once: true });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
