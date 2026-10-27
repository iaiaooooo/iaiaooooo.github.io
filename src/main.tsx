// Entry point: no hydration, the prerendered HTML only carries the <head> (decision D2).
// The stylesheet comes first, so Tailwind's layer order is declared before any component CSS.
import './styles/app.css';
import './styles/fonts.css';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(<App />);
