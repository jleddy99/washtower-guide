# M3 foundations — the rules that apply to every screen

Condensed from m3.material.io, crawled December 2026. Paths are relative to `m3.material.io/`.

## Accessibility: requirements

**Contrast** (`foundations/designing/color-contrast`)
- Small text needs 4.5:1. Large text needs 3:1; large means at least 18pt regular or 14pt bold, about 24px or 18.7px bold.
- Meaningful graphics need 3:1.
- Disabled states are exempt.
- Elements in a **cluster** (a group of buttons, chips or list items) need 3:1 between container and background so each one can be told apart. Standalone prominent elements such as a FAB don't.
- Nav bar icons, active and inactive, need 3:1 against the bar container (`components/navigation-bar/guidelines`).
- Search text versus container needs at least 3:1. Don't put surface container high on surface container: roles should be more than one step apart (`components/search/guidelines`).

**Targets** (`foundations/designing/structure`)
- Touch targets are at least 48×48dp, about 9mm. The visual element can be smaller, for example a 24dp icon inside a 48dp target. iOS uses 44pt, and pointer targets 44dp.
- Leave about 8dp between targets.
- State layers are 40dp inside a 48dp target.

**Structure** (`foundations/designing/structure`)
- Use one `main`, one `banner`, and `contentinfo` if there is a footer.
- Label `navigation` landmarks when there is more than one.
- Use a `search` landmark for search.
- Use exactly one h1 for the page title. Headings follow the information architecture and never skip a level (no h2 then h4). Visual size doesn't have to match heading level.
- DOM order is reading order, so CSS reordering must not break it.

**Labels** (`foundations/designing/elements`)
- Label icon-only controls by **purpose** ("Search", "Back"), not appearance ("magnifying glass").
- Never put the role in the label ("Back button" reads as "Back button button").
- Mark decorative icons as hidden (`aria-hidden="true"`).
- Generic links ("Learn more", "See all") need context.

**Focus and keyboard** (`foundations/designing/flow`)
- Every task must be completable with Tab, arrow keys and Enter. Keep the default DOM tab order.
- Set initial focus deliberately on context changes, and return focus to the trigger when something closes.
- Single-key shortcuts need a modifier, need to be scoped to focus, or need to be possible to turn off.

**Text resizing and truncation** (`foundations/writing/text-truncation`)
- No content may be lost at larger text or zoom. Wrap critical text.
- Never truncate without a way to read the rest.

## Color (`styles/color/roles`)

- Use roles, not raw colors:
  - `primary` / `on-primary` for the most prominent actions.
  - `primary-container` / `on-primary-container` for less emphasis.
  - `secondary*` for less prominent elements such as filter chips.
  - `tertiary*` for contrasting accents.
  - `error*` for errors.
- Surfaces climb `surface-container-lowest` → `low` → (default) → `high` → `highest` for containment depth.
  - Search bars use `surface-container-high`.
  - The nav bar uses `surface-container`.
- Always pair a container role with its matching `on-` role.
- Expressive tactic: use contrast between primary, secondary and tertiary to rank actions. Without contrast, elements blend together.

## Typography (`styles/typography/applying-type`, `type-scale-tokens`)

Five roles × three sizes:

| Role | Use | Default sizes (px/line) |
|---|---|---|
| Display | Short, important text or numerals; large screens | 57/64 · 45/52 · 36/44 |
| Headline | Short high-emphasis text on small screens | 32/40 · 28/36 · 24/32 |
| Title | Medium-emphasis, relatively short; section headers; app bar title | 22/28 · 16/24 (500) · 14/20 (500) |
| Body | Long passages | 16/24 · 14/20 · 12/16 |
| Label | Text in components, captions; buttons = label large | 14/20 · 12/16 · 11/16 (all 500) |

*Sizes are the standard M3 baseline token values. The crawled page shows them only as images; check `styles/typography/type-scale-tokens` if precision matters.*

- Small app bar title is Title large; search bar text is Body large; nav bar labels are Label medium.
- Expressive adds *emphasized* styles, meaning heavier weight on the same sizes. Use them for key actions and information, not everywhere.
- Ideal line length is 40–60 characters, up to 120 on large screens with more line height (`components/lists/guidelines`).
- Writing style (`foundations/content-design/style-guide`):
  - Sentence case everywhere: titles, buttons, nav labels.
  - Second person ("you").
  - Don't mix "my" with "your", and avoid "we".
  - No "e.g." or "etc.".
  - Explain consequences neutrally, without alarm.
  - Use specific, scannable headings.

## Shape (`styles/shape/corner-radius-scale`)

| Token | Radius | Typical use |
|---|---|---|
| none | 0 | App bars (keep straight; curves imply expandability) |
| extra-small | 4 | Inner corners of segmented list items |
| small | 8 | Chips |
| medium | 12 | Cards |
| large | 16 | Expressive list group outer corners, nav drawer |
| large-increased | 20 | |
| extra-large | 28 | Dialogs, large FAB, search (full) |
| extra-large-increased | 32 | |
| extra-extra-large | 48 | |
| full | 9999 | Buttons, search bar, nav active indicator |

- **Expressive lists**: segmented items with a 16dp outer radius and 4dp inner radius, separated by gaps. A selected item gets 16dp all round.
- **Buttons**: morph toward square when pressed. A toggle button goes from round when unselected to square when selected.
- Breaking the surrounding shape style draws attention. Making essential actions *smaller* or more angular makes them look less important.

## States (`foundations/interaction/states/state-layers`)

- A state layer is an overlay in the **content** (`on-`) color at a fixed opacity:
  - hover 8%;
  - focus 10%;
  - pressed 10%;
  - dragged 16%.
- Disabled content is 38% opacity, and disabled containers are 12%.
- Only one state layer at a time.
- Focus also needs a visible focus indicator for keyboard users. The state layer alone is subtle.

## Layout and spacing (`foundations/layout/*`)

- **Compact** (<600dp) means phones:
  - one pane;
  - a navigation bar, or a modal nav rail;
  - 16dp side margins;
  - navigation at the bottom, within reach.
- **Medium** is 600–839dp, and **expanded** is 840dp and up. From expanded up, use a navigation rail, not a bar. Cap content width.
- Spacing is a 4dp grid: 4, 8, 12, 16, 24, 32, 48.
- How spacing works:
  - Grouping is explicit (outline, divider, container) or implicit (proximity).
  - Rhythm means consistent spacing between related items.
  - Similarity means aligned leading icons and avatars.
  - Proximity means buttons sit next to what they affect.
  - Negative space gives emphasis.
- Denser feels serious and focused. More space feels calm and open.

## Motion (`styles/motion/*`)

- Expressive motion uses **springs**:
  - spatial springs (position, size, corners), which may overshoot;
  - effects springs (color, opacity), with no overshoot;
  - each in fast, default and slow speeds.
- The *standard* scheme suits utilitarian products.
- On web, approximate with easing and duration tokens:
  - emphasized: 500ms in place, 400ms enter (decelerate), 200ms exit (accelerate);
  - standard: 300ms, 250ms enter, 200ms exit.
- Exits are faster than entrances. Small areas get short durations; large areas get long ones.
- Use motion sparingly, because it distracts. Honor `prefers-reduced-motion`.

## Usability framework (`foundations/usability`)

Use Nielsen Norman's five aspects: efficiency, errors, learnability, memorability, satisfaction.

- **Design for the primary goal:**
  - one primary task per page;
  - the strongest emphasis on it;
  - core actions large and reachable;
  - secondary goals still discoverable.
- **Don't stack too many expressive tactics at once.**
- **Test and iterate.**
