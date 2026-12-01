import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './styles/fonts';
import './index.css';
import './styles/verre.css';
import './styles/patrimoine.css';
import './styles/univerwin.css';
import './styles/espace.css';

// En développement : on retire tout ancien service worker et ses caches,
// sinon certains navigateurs continuent d'afficher l'ancienne version du site.
if (import.meta.env.DEV && 'serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((regs) => {
    if (regs.length) {
      Promise.all(regs.map((r) => r.unregister()))
        .then(() => ('caches' in window ? caches.keys().then((ks) => Promise.all(ks.map((k) => caches.delete(k)))) : null))
        .then(() => location.reload());
    }
  });
}

createRoot(document.getElementById('root')!).render(<App />);
