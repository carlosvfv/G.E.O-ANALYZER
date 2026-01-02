import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { GeoApp } from './geo-app/GeoApp';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GeoApp />
  </StrictMode>
);