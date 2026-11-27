import React from 'react';
import { createRoot } from 'react-dom/client';

import '@fontsource-variable/syne';
import '@fontsource-variable/manrope';
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource-variable/jetbrains-mono';

import './styles/base.css';
import './styles/overlays.css';
import './styles/hero.css';
import './styles/access.css';
import './styles/world.css';
import './styles/memory.css';
import './styles/chocolate.css';
import './styles/transmission.css';
import './styles/finale.css';
import './styles/birthday.css';

import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
