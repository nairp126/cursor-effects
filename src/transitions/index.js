import { toggleSquash } from './toggle-squash.js';
import { holdConfirm } from './hold-confirm.js';
import { magneticButton } from './magnetic-button.js';
import { tabGlide } from './tab-glide.js';
import { skeletonHandoff } from './skeleton-handoff.js';
import { buttonProgress } from './button-progress.js';
import { originMenu } from './origin-menu.js';
import { searchExpand } from './search-expand.js';
import { velocityTilt } from './velocity-tilt.js';
import { liquidHeart } from './liquid-heart.js';

/** The 10 transitions, ordered by `n`. Unlike cursor effects, these are controls: they work with keyboard and touch too. */
export const transitions = [
  toggleSquash,
  holdConfirm,
  magneticButton,
  tabGlide,
  skeletonHandoff,
  buttonProgress,
  originMenu,
  searchExpand,
  velocityTilt,
  liquidHeart,
].sort((a, b) => a.n - b.n);
