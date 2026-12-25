import { pulseConfirm } from './pulse-confirm.js';
import { sharedExpand } from './shared-expand.js';
import { iconCrossfade } from './icon-crossfade.js';
import { rubberBand } from './rubber-band.js';
import { maskReveal } from './mask-reveal.js';
import { stageFocus } from './stage-focus.js';

/**
 * The six interface tips that can be shown working, ordered by `n`. The other four (frequency of use, Fitts' law,
 * Hick's law, the Doherty threshold) are rules, not effects, so they live in docs/INTERFACE_TIPS.md as text.
 */
export const tips = [pulseConfirm, sharedExpand, iconCrossfade, rubberBand, maskReveal, stageFocus].sort((a, b) => a.n - b.n);
