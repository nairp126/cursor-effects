import { tips } from './tips/index.js';
import { renderGrid } from './stage.js';

renderGrid(tips, { label: 'tip', reducedMotion: 'adapt' });
