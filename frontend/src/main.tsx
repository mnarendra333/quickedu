import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
// Final safety: remove any leftover spinner element
(() => {
  const el = document.getElementById('spinner');
  if (el) {
    el.classList.remove('show');
    (el as HTMLElement).style.display = 'none';
    el.setAttribute('aria-hidden', 'true');
    el.remove();
  }
})();
