import { labelsAbove } from './labels-above.js';
import { errorFix } from './error-fix.js';
import { progressSteps } from './progress-steps.js';
import { selectedState } from './selected-state.js';
import { explainDisabled } from './explain-disabled.js';

/**
 * The form and flow patterns that can be shown working. The numbers follow the original list of ten, so they have
 * gaps: 1 (main button in one spot), 4 (keep scroll position), 7 (separate destructive actions), 8 (empty states that
 * teach) and 10 (readable line length) are rules, written up in docs/UX_PATTERNS.md.
 */
export const patterns = [labelsAbove, errorFix, progressSteps, selectedState, explainDisabled].sort((a, b) => a.n - b.n);
