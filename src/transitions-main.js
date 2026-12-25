import { transitions } from './transitions/index.js';
import { renderGrid } from './stage.js';

renderGrid(transitions, { label: 'transition', reducedMotion: 'adapt' });
