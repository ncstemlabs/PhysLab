import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/home.css';
import './styles/lab.css';
import './styles/simulator.css';
import './styles/graphs.css';
import './styles/inertia.css';
import './styles/projectile.css';
import './styles/collisions.css';
import './styles/friction.css';
import './styles/motion.css';
import './styles/circular.css';

const container = document.getElementById('root');
if (!container) throw new Error('Root element not found');

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
