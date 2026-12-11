---
name: m3-design-review
description: Review or build a web UI against Material Design 3 (including the 2025 "M3 Expressive" update) — color roles and contrast, type scale, shape, state layers, spacing, touch targets, motion, accessibility structure, UX writing, and per-component rules for navigation bar, app bars, search, lists, cards, chips, segmented buttons / button groups, buttons and snackbars. Use when asked to assess, critique, audit or "make it more Material", when adding or restyling a component in an M3-styled site, or before showing a redesign. Includes an automated Playwright audit script for targets, contrast, headings, landmarks, names and overflow.
---

# Material 3 design review

A review has three parts: an automated pass, a manual pass, and a verdict. Do all three. Report findings ranked by user impact, not by checklist order.

## 1. Automated pass

Serve the site, then run the audit. It emulates a 390-wide phone, the compact window class:

```bash
python3 -m http.server 8765 &        # from the site root
node .claude/skills/m3-design-review/scripts/audit.js http://localhost:8765/ "#/" "#/codes" ... --shots /tmp/shots
node .claude/skills/m3-design-review/scripts/audit.js http://localhost:8765/ "#/" ... --dark
pkill -f "http.server 8765"
```

The audit reports:

- tap targets under 48×48 (M3) or under 44×44 (iOS and pointer minimum);
- text contrast below 4.5:1, or 3:1 for large text;
- text under 12px;
- heading order and skipped levels;
- landmarks;
- interactive elements with no accessible name;
- horizontal overflow and long lines;
- whether a live region exists, and whether any CSS honors `prefers-reduced-motion`.

Run it in both light and dark. Look at the screenshots yourself: the script cannot judge hierarchy.

## 2. Manual pass

Work through `references/foundations.md`, then the entry for each component on screen in `references/components.md`. For every screen, ask these in order:

1. **Primary goal.** Can someone name the one main task within a second? Is that action the largest, highest-contrast, best-placed element? M3 says the main call to action should be the largest element.
2. **Hierarchy.** Are size, color role, containment and spacing doing the work, or does everything carry the same weight? Watch for uniform lists of equal rows and for many tonal containers competing.
3. **Utility.** Is each control's function obvious from convention? Every icon-only control is a risk. M3's own research found that removing text labels hurt usability.
4. **Grouping.** Are related items contained together, and unrelated ones separated by space? Is the grouping explicit (container, outline) or implicit (proximity)? Is it consistent?
5. **States.** Do hover, focus, pressed and selected states all exist? Is focus visible for keyboard users?
6. **Feedback.** Is every important message also shown inline, not only in an auto-dismissing snackbar?
7. **Writing.** Is it sentence case and second person, with specific headings and no Latin abbreviations? Are consequences explained neutrally?
8. **Component fit.** Is each pattern the right component for the job? Check the "use / don't use" rules in components.md, and replacements the Expressive update recommends. For example, segmented buttons are now **connected button groups**, and assist chips are now **extra-small buttons**.

## 3. Verdict format

```
### What works (keep)
### Findings
| # | Severity | Screen | Issue | M3 rule (source) | Fix |
  Severity: P1 blocks/harms use or a11y requirement · P2 noticeable friction or clear spec deviation · P3 polish
### Suggested order of work
```

Cite the specific rule and a short source path, such as `components/snackbar/guidelines`. Distinguish **requirements**: WCAG contrast, 48dp targets, labels, headings. From **recommendations**: Expressive tactics and stylistic choices. Expressive tactics are optional; never present them as errors.

## Guardrails

- Function first. "No amount of emotion can compensate for a lack of clarity." Don't recommend expressive flourishes that break a familiar pattern, such as a list, nav bar or search, or that remove labels.
- Stick to one or two "hero moments" per product. More becomes noise.
- A strong minority of people prefer calmer designs. Choose a reference or utility tool's intensity to match its audience.
- Web differs from Android. Auto-dismissing snackbars need inline equivalents. Landmarks and a single h1 matter. Predictive back and springs are Android-specific, so use CSS easing equivalents.
- When proposing visual changes, show a screenshot before committing, where the project asks for that.

See `references/sources.md` for the crawled source list and how to re-crawl m3.material.io, which is a JavaScript-rendered site.
