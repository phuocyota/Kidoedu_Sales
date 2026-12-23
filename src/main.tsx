import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './auth';
import ChristmasTheme from './components/christmas/ChristmasTheme';
import { consumeSsoHandoff } from './ssoHandoff';
import './styles.css';

consumeSsoHandoff();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
    <ChristmasTheme variant="full" />
  </StrictMode>,
);
