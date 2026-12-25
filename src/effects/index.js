import { trails } from './trails.js';
import { followers } from './followers.js';
import { particles } from './particles.js';
import { reveal } from './reveal.js';
import { interactive } from './interactive.js';
import { clicks } from './clicks.js';
import { fields } from './fields.js';

/** All 36 effects, ordered by `n`. */
export const effects = [...trails, ...followers, ...particles, ...reveal, ...interactive, ...clicks, ...fields].sort(
  (a, b) => a.n - b.n,
);
