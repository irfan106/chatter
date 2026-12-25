import React from 'react';
import { createRoot } from 'react-dom/client';

import 'stream-chat-react/dist/css/index.css';
import '@fontsource-variable/schibsted-grotesk/wght';
import '@fontsource-variable/schibsted-grotesk/wght-italic';
import './styles/base.css';
import './styles/auth.css';
import './styles/sidebar.css';
import './styles/chat.css';
import './styles/panel.css';
import './styles/dialog.css';

import App from './App';
import ErrorBoundary from './components/ErrorBoundary';

createRoot(document.getElementById('root')).render(<ErrorBoundary><App /></ErrorBoundary>);
