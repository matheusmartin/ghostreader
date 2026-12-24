// Starts the app in the element `app` of index.html.

import { render } from 'preact';
import './tokens.css';
import './themes.css';
import './base.css';
import { forgetOldData } from '../services/storage.js';
import { startScheme } from '../services/scheme.js';
import { App } from './app.jsx';
import { browserPlatform } from './browser_platform.js';

// The app keeps no record of what you read. Move settings kept under the old
// name (Ghostwriter) and delete reading places saved by earlier versions.
forgetOldData();
startScheme();

render(
  <App platform={browserPlatform} />,
  /** @type {HTMLElement} */ (document.getElementById('app')),
);
