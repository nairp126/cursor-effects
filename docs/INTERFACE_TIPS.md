# Interface tips

Ten rules of thumb for interface motion and behaviour. The first six are things you can *show*, so each is a module in `src/tips/` and a stage on the demo page (`npm start`, then open `/tips.html`). The last four are rules about *choosing*, so they are written down here as plain text and have no demo.

The six use the same `createContext` as the cursor effects and transitions, so each is `{ n, name, hint, mount(ctx) }` and `ctx.dispose()` removes everything it made. Like the transitions they are real controls, so they work with a keyboard and touch, and with reduced motion they jump to their end state.

## The six you can see

| # | Tip | The idea | Use it when | Tune |
|---|---|---|---|---|
| 01 | Pulse to Confirm | Don't just say saved, make them feel it. The label changes, a check draws itself in and the button pulses once. | Save, submit and other success states. | `SHOW_MS`; the pulse keyframes |
| 02 | Expand the Same Element | Don't swap it out, grow it, so the eye never loses it. One element is both the tile and the open card. | A preview tile that opens into a larger view. | `TILE`, `PAD`, `BANNER`; the 420 ms transitions |
| 03 | Icon Crossfade with Blur | A hard swap looks like a glitch, a blur looks like a morph. The leaving icon shrinks and blurs while the arriving one grows in. | Copy to check, play to pause, any two icons that stand for one control. | `SHOW_MS`; the 220 ms transitions |
| 04 | Rubber Band | A hard stop feels broken, resistance feels real. Past the edge the card keeps following, harder and harder, then springs back. | The ends of a drag, a carousel or a scrolling list. | `LIMIT`, `REACH`, `GIVE`, `SPRING`, `DAMP` |
| 05 | Reveal with Masks | Fades are fine, but a wipe makes it a real entrance. Each piece is uncovered by a sliding mask, one after the other. | Images, cards and headings that enter the page. | `DURATION`, `STAGGER` |
| 06 | Stage the Focus | If everything is loud, nothing is: dim the rest. Opening the dialog dims what is behind it and moves focus in. | Any dialog or prompt over a busy page. | `FADE_MS`; the scrim opacity in `show()` |

Events on the stage element: `fx:saved` (01), `fx:copied` (03) and `fx:renamed` (06, with the new name in `detail`). In a real app do the real work in your own handler and treat these as the stand-in.

Keyboard: 02 closes with Escape; 04 is a `role="slider"` that moves with the arrow keys; 06 closes with Escape, puts focus in the field when it opens and returns it to the button when it closes.

## The four rules

These are guidance, not code. Each is something to check against a screen you are building.

### 07 Frequency of use

*The more you use it, the less it should animate.*

A motion that delights the first time costs time every time after that. Keep animation for things people meet rarely or once (a first-run introduction, a success after a long task) and keep it instant for what they do all day: a command palette, a search box, a keyboard shortcut. A good test: if someone could do it fifty times in a session, it should not make them wait for a fade.

### 08 Fitts' law

*Big and close beats tiny and far, every single time.*

The time to hit a target grows with the distance to it and shrinks with its size. Make the main action of a dialog a large button next to where the pointer already is, such as a wide "Got it", and not a small close icon in the far corner. Keep a small or distant control for what people should do rarely. On touch, aim for a target at least 44 by 44 px.

### 09 Hick's law

*Every extra choice slows people down; cut the menu.*

Decision time rises with the number of options. In a context menu, dropdown or navigation bar keep the few actions most people need (for example Share, Export, Delete) and move the rest behind a single "More" or into settings. Group what remains. This is about what is shown at once, not about removing features.

### 10 Doherty threshold

*Respond in under 400 milliseconds or it feels broken.*

When a response arrives within about 400 ms, the computer and the person stay in step. Slower than that and the interface feels as if it has stopped listening. For an action that waits on a server (a like, a toggle, a reorder), update the screen at once from what you expect to happen, mark it as pending if it matters, and undo it with a clear message if the server refuses. If the work really takes longer, show that it is working within the first 100 to 200 ms. Never make a result look final before it is: for something that cannot be undone, such as a revoke or a delete, wait for the answer and show the work while you wait.
