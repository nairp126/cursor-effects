import { patterns } from './patterns/index.js';
import { renderGrid } from './stage.js';

renderGrid(patterns, { label: 'pattern', reducedMotion: 'adapt' });
