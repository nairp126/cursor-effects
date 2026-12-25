# Form and flow patterns

Ten rules of thumb for forms and multi-step flows. Five can be shown working, so each is a module in `src/patterns/` and a stage on the demo page (`npm start`, then open `/patterns.html`). The other five are written down here as plain text. Numbers follow the original list of ten, so the demos are 2, 3, 5, 6 and 9.

The demos use the same `createContext` as the rest of the library, so each is `{ n, name, hint, mount(ctx) }` and `ctx.dispose()` removes everything it made. Like the transitions they are real controls (`<input>`, `<label>`, `<button>`, `role="radio"`), so they work with a keyboard and a screen reader.

## The five you can see

| # | Pattern | The idea | Use it when | Tune |
|---|---|---|---|---|
| 02 | Labels Above Inputs | Placeholder text disappears as soon as someone types, so keep a real label above the field. | Every form and checkout field. | the two columns in `mount()` |
| 03 | Errors Explain the Fix | Say what to type, not just that it is wrong: "Enter a valid email, like name@company.com" beats "Invalid input". | Inline validation messages. | `MESSAGES`, `isEmail` |
| 05 | Show Progress | "Step 2 of 3" with a bar tells people how much is left. Back and Next never move. | Checkout, onboarding and wizards. | `STEPS`, `stepLine()` |
| 06 | Obvious Selected States | A check mark plus a heavier border plus a tinted fill, not colour alone. A real radio group with arrow keys. | Plan cards, option tiles, toggles. | `PLANS`; border and fill in `choose()` |
| 09 | Explain Disabled Buttons | Show why Continue is held back, right under it, until the reason goes. Uses `aria-disabled` so it stays focusable and readable. | A gated Continue or Submit. | the hint text in `show()` |

Events on the stage element: `fx:finished` (05) and `fx:continued` (09). In a real app do the real work in your own handler and treat these as the stand-in.

## The five rules

These are guidance, not code. Each is something to check against a screen you are building.

### 01 Keep the main button in one spot

*People build thumb memory very fast.*

Across repeated cards, steps and screens, put the main action in the same place every time. Back and Next in demo 05 never move for this reason. If a step has more or less content, let the content change and keep the button where the thumb expects it. The same goes for dialogs: the main action and Cancel should keep the same order everywhere.

### 04 Preserve scroll position

*Going back should return people to exactly where they left.*

When someone opens a detail page, a filter or a modal from a long list and then goes back, bring them to the same place: the same scroll offset, the same page, the same filters. Losing the place on every return makes browsing a long catalogue or feed feel like starting over. In practice: keep the page and filters in the URL or in the tab's session storage, and restore them on return; do not restore them when the list is opened fresh from the menu.

### 07 Separate destructive actions

*Keep Delete away from Save and Continue.*

Put real space, or a different place, between a destructive action and the safe ones, and style it differently (a red outline, not the primary fill). A slip of the thumb should never land on Delete or Cancel subscription. For something that cannot be undone, add a confirmation that costs a little effort, such as holding the button or typing a name, and say plainly what will be lost.

### 08 Use empty states to teach

*Tell people what to do next, not just "No results".*

On a zero-result search, a blank dashboard or an empty cart, say why it is empty and offer the next step: broaden the search, clear the filters, add the first item. A first-time empty state can explain what the screen is for. Keep it short and put one clear action in it.

### 10 Keep line length readable

*Long lines make people skim and miss key details.*

Limit body text to about 45 to 75 characters per line (the CSS `ch` unit does this: `max-width: 65ch`) and give it a comfortable line height of about 1.4 to 1.6. This matters most for policy text, delivery notes, FAQs and editorial copy, where a missed detail has a cost. Headings can be narrower still.
