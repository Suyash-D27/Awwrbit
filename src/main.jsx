import React from 'react';
import { createRoot } from 'react-dom/client';
import { initDebugInstrumentation } from './utils/debugStats';
import App from './App';
import './styles.css';

initDebugInstrumentation();

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
