# M3 component rules (the ones a small web app is likely to use)

Each entry gives when to use it, the rules that matter, the key specs, and what the Expressive update changed. Source: `m3.material.io/components/<name>/{guidelines,specs}`, crawled December 2026.

## Navigation bar

**Use:**
- 3–5 top-level destinations on compact or medium windows.
- Never on desktop; use a rail at expanded widths and up.
- Fewer than 3 destinations: use tabs. More than 5: use a modal rail.

**Rules:**
- Each item has an icon **and** a 1–2 word label. Never remove, wrap, truncate or shrink labels.
- The active item gets a **filled** icon and the active indicator (pill). Inactive items are outlined.
- Only one indicator shows at a time.
- Icons need 3:1 contrast against the container. Don't use multiple or low-contrast colors.
- Fixed positions; no scrolling items.
- Tapping a destination does a top-level transition.
- Re-tapping the active destination scrolls to top.
- No swipe-to-switch.
- It may hide on scroll down and reappear on scroll up, but never while a screen reader is active.
- Nothing may permanently cover it. Snackbars sit above it, not over it.

**Specs:**
- The baseline nav bar is now "not recommended". Expressive replaces it with the **flexible navigation bar**, which is shorter.
- Container `surface-container`, full width.
- Vertical items in compact windows; horizontal items in medium windows.
- The indicator expands from the icon center on one axis.
- Baseline bar 80dp with a 64×32 indicator; flexible bar about 64dp. *Exact values are in token tables that weren't crawlable as text; verify before treating as a hard rule.*

## App bars (top)

**Variants:**
- **Search** app bar: home pages where search is key.
- **Small**: dense layouts, or once the page is scrolled.
- **Medium flexible / large flexible**: a bigger headline that collapses to small on scroll.

**Rules:**
- 1–2 actions at most.
- Use a filled or tonal style for only one action.
- Avoid overflow menus; use a toolbar instead.
- The leading button is navigation: back arrow, or menu.
- Headline:
  - Small app bar: Title large, never wrapped.
  - Medium flexible: Headline medium. Large flexible: Display small. These may wrap to 2 lines.
  - Never truncated.
- Straight corners, full width, default height. Never shorter.
- **Scroll behavior:** the bar starts the same color as the background, then fills with a contrasting color (surface container) once content scrolls under it.

## Search

**Entry points:**
- Search bar: scoped search within a view.
- Search app bar: search is primary and global.
- Search icon button: search is secondary.

**Rules:**
- The hint text says what can be searched ("Search codes and topics"), and the word *Search* should appear.
- Leading: a back or menu button, or a non-functional search icon.
- Trailing: 1–2 icons at most. A clear button is optional while focused.
- Keep the bar near the content it searches, usually at the top.
- When focused, results appear in a **list** below. Full-screen on compact windows, docked on larger ones.
- Results may be grouped with gaps and narrowed with filter chips. Leading icons and category labels help.
- Show a clear status that results are showing, such as a "Results" label. Input text stays visible.

**Specs:**
- 56dp tall, full (pill) shape, `surface-container-high`.
- Margins 24dp, or 12dp when focused (Expressive).
- Width 360–720dp.

## Lists

**Use:** continuous vertical indexes of text and images, for reading, navigation or selection.

**Rules:**
- Label text is required; supporting text is 1–3 lines.
- Keep leading visuals and primary text in the **same position** on every row.
- Leading icons must relate to the label.
- A trailing *icon* is non-interactive status. For a trailing action, use an icon button.
- **Single-action** lists, where the whole row navigates, can't have nested actions.
- On compact windows lists run edge to edge, and selecting a row opens a detail page. Larger windows can show list and detail side by side.
- **Gaps vs dividers:**
  - Contained (Expressive) lists use gaps between filled, segmented items.
  - Dividers only for uncontained or complex lists.

**Expressive specs:**
- Segmented style: item corners 4dp inner and 16dp outer at group ends, 2dp gaps.
- Target at least 48×48.
- Baseline row heights: one line 56dp, two lines 72dp, three lines 88dp. *The 88dp figure is confirmed in the crawled text; the others are standard M3 values.*
- 16dp leading padding, 24dp trailing padding.

## Cards

**Use:** content and actions about one subject; an entry point to detail.
- **Don't force content into cards** when spacing, headlines or dividers would be simpler.
- On compact windows, consider swapping cards for lists.

**Variants** (same function; choose on style):
- Elevated: shadow.
- Filled: subtle; least emphasis.
- Outlined: boundary; most emphasis.

**Rules:**
- Clear hierarchy inside the card: headline, then subhead, then supporting text.
- No internal scrolling on mobile.
- One swipe action at most.
- Cards in a collection are coplanar.
- Filters and sorting sit outside the collection.

**Specs:**
- Medium shape (12dp).
- 16dp side padding.
- At most 8dp between cards.

## Chips

- **Filter chips**: narrow content using tags or descriptive words, and can be multi-select. Selected chips show a leading check and the secondary-container color.
- **Input chips**: user-entered items.
- **Assist and suggestion chips**: no longer recommended in Expressive. Use extra-small buttons instead.

**Specs:**
- 32dp tall with a 48dp target, small shape (8dp).
- Chip-to-chip gap 8dp.
- Expressive filter chips use updated colors and shapes.

## Segmented buttons → connected button group

- Segmented buttons are **no longer recommended** in Expressive. Use a **connected button group**: the same single-select or multi-select toggle behavior, with updated visuals.
- **Shared rules:**
  - 2–5 options.
  - Labels short and consistent; never wrap.
  - Don't mix icon-only and text segments.
  - Keep margins from the viewport edges.
  - Cap width on large screens.
- **Segmented specs:** 40dp tall (48 target), full shape, 1dp outline; the selected segment shows a check.
- **Connected group:**
  - Spans the surface width, with buttons separated by small gaps.
  - The selected button changes shape (round to square, or the reverse) and color.
  - A pressed button morphs shape.
  - Don't mix color styles within a group.

## Buttons

- **Emphasis order:** filled (primary action), then tonal, then elevated, then outlined, then text (lowest).
- Use one filled button per view, or per region, for the main action.
- Expressive sizes run XS to XL, and the primary action should be the largest.
- **Shapes:** round by default. They morph toward square when pressed; a toggle button is square when selected.
- Label text is Label large, sentence case, and should be a verb.
- **Specs:**
  - Small (default): 40dp tall, padding 16 or 24dp.
  - XS and S need a 48dp target.
  - Corner radii (square variant): 12, 12, 16, 28, 28dp for XS through XL. Pressed: 8, 8, 12, 16, 16dp.

## Icon buttons

- Expressive variants come in five sizes and three widths (narrow, default, wide), plus a toggle.
- Label by purpose.
- XS and S need 48×48 targets.

## Snackbar

**Use:** brief, low-priority updates about a process. Never the only way to reach something important.

**Rules:**
- One at a time. Newer information replaces the current one immediately.
- At most one text action; a close button is optional.
- No icons, no stylized text, no links.
- **On web**, an auto-dismissing snackbar is inaccessible unless the **same information also appears inline**. Otherwise make it actionable, so it stays until dismissed.
- **Placement:** bottom, in front of content, but **not over navigation**, FABs or focused controls. Nudge it up above a nav bar.
- **Timing:** auto-dismiss after 4–10s.

**Specs:**
- 48dp tall (one line) to 64dp (two lines).
- Inverse surface color, opaque.
- Fixed margins from the screen edges.

## Toolbars (new in Expressive)

- **Docked** or **floating** toolbars hold several page actions. Use one instead of crowding an app bar.
- Floating toolbars can pair with a FAB.

## Expanders / disclosure (no dedicated M3 component)

- List items containing other items can expand and collapse, like folders.
- **Rules:**
  - Keep the label visible.
  - Show a chevron that rotates.
  - Use a container transition where possible.
  - Content inside a card must not scroll internally.
