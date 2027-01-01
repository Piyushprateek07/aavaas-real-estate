import './style.css';
import './vertex.css';
import './cream.css';
import './explore-tools.css';
import { setupCompare } from './compare.js';
setupCompare();
if (location.pathname === '/') import('./main.js');
else import('./pages.js');
