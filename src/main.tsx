// Entry point: no hydration, the prerendered HTML only carries the <head> (decision D2).
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './styles/app.css';

createRoot(document.getElementById('root')!).render(<App />);
