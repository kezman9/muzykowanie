import { createRoot } from 'react-dom/client';
import '@fontsource/baloo-2/600.css';
import '@fontsource/baloo-2/800.css';
import './index.css';
import { App } from './modules/ui';

createRoot(document.getElementById('root')!).render(<App />);
