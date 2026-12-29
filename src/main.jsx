import React from 'react';
import { createRoot } from 'react-dom/client';
import 'open-glass-ui/styles.css';
import { GlassSystemProvider } from 'open-glass-ui';
import './styles/tokens.css';
import './styles/global.css';
import App from './App';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <GlassSystemProvider
      renderer="auto"
      design="liquid"
      quality="high"
      theme={{
        appearance: 'dark',
        defaultAppearance: 'dark',
        theme: {
          accent: '#ffba19',
          contrast: 'high',
          radius: 'soft',
          glass: 'liquid',
        },
      }}
    >
      <App />
    </GlassSystemProvider>
  </React.StrictMode>
);
