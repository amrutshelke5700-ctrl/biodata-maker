import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {ProProvider} from './context/ProContext.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <ProProvider>
    <App />
  </ProProvider>
);
