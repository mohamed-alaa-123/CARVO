import React from 'react'; import { createRoot } from 'react-dom/client'; import { BrowserRouter, HashRouter } from 'react-router-dom';
import App from './App'; import { AuthProvider } from './context/AuthContext'; import { UIProvider } from './context/UIContext';
import './styles/tokens.css'; import './styles/app.css';
const Router = import.meta.env.VITE_DEMO ? HashRouter : BrowserRouter;
if (import.meta.env.VITE_DEMO) { window.confirm = () => true; window.prompt = () => 'Demo reason'; }
createRoot(document.getElementById('root')!).render(<React.StrictMode><Router><UIProvider><AuthProvider><App /></AuthProvider></UIProvider></Router></React.StrictMode>);
