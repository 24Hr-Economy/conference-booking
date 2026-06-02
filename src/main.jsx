import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App.jsx';
import './styles/index.css';

// Determine basename for React Router based on Vite's BASE_URL.
// In dev this is '/', in production it's '/<repo-name>/'.
const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter basename={basename}>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            background: '#1a1a17',
            color: '#faf8f1',
            border: '1px solid #2a2a26',
            fontFamily: '"DM Sans", sans-serif',
            fontSize: '14px',
          },
          success: { iconTheme: { primary: '#c9a96a', secondary: '#1a1a17' } },
          error: { iconTheme: { primary: '#c97a5a', secondary: '#1a1a17' } },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
);
