import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { ProgressProvider } from './context/ProgressContext';
import { QuestionProvider } from './context/QuestionContext';
import { ThemeProvider } from './context/ThemeContext';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <QuestionProvider>
          <ProgressProvider>
            <App />
          </ProgressProvider>
        </QuestionProvider>
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>,
);
