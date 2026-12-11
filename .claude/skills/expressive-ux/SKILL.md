---
name: expressive-ux
description: Judge and improve how a UI communicates — hierarchy, perceived utility and style — using the research behind Material 3 Expressive (Google, 46 studies, 18,000+ participants). Use when deciding what to emphasize on a screen, choosing a "hero moment", weighing visual boldness against familiarity and calm, scoring before/after designs, or planning a quick preference or usability test with real users. Complements m3-design-review (which checks rules and specs); this skill is about judgment and evidence.
---

# Expressive UX: hierarchy, utility, style

## What the research found

Sources: design.google "Better, Easier, Emotional UX" (2025), and the m3.material.io blogs "Start building with M3 Expressive" (2025) and "What does your UI say to your users?" (2024).

- **Expressive design** is the deliberate use of **color, shape, size, motion and containment**. It makes key actions stand out and groups like with like. The same levers are basic usability tools.
- **Findability.** Key UI elements were spotted **up to 4× faster** in expressive versions; eye tracking covered 10 apps. In the email example, the Send button was bigger, sat just above the keyboard, and used the secondary color. In the other version it was small, among top-bar icons.
- **Age gap closed.** Adults 45+ normally take longer to find key elements. With expressive designs they performed on par with younger users.
- **Accessibility.** Larger buttons and high-contrast containment helped people with varying movement and visual abilities.
- **Preference.** Preferred across all ages, most strongly among 18–24-year-olds (up to 87%). A **strong minority preferred calmer versions.**
- **M3 versus M2.** People rated M3 more informative (92%), better at guiding attention (81%), more obvious to use (77%), with a clearer main function (76%). The drivers were:
  - a bigger, *labeled* primary action;
  - more prominent key content;
  - a search **bar** instead of a search icon.
- **Limits:**
  - Breaking familiar patterns hurt usability. An album-art collage replaced a playlist *list*, and people didn't recognize it.
  - **Removing text labels decreased usability.**
  - Unfamiliarity dampened gains.
  - What suits a media app may not suit banking.

## The three questions

Material's research asks three things of every design. Use them for any critique or before/after comparison:

1. **Hierarchy:**
   - Does it draw attention to the most important and useful features?
   - Is it *informative*? Space used efficiently, not one giant button on an empty screen.
2. **Perceived utility:**
   - Is it obvious how to use?
   - Is the main function clear?
   - Does it lean on learned conventions (blue link, X closes, bottom nav) instead of instructions?
3. **Style:**
   - Does it read as modern, clean and visually appealing?
   - Where does it sit on calm↔energetic and serious↔playful? Is that right for these users?

Score each from 1 to 5, with one line of evidence pointing at a specific element. For a comparison, state which version wins each question and why.

## The seven expressive tactics

From the launch post. Use 1–3 at a time, not all of them.

1. **Variety of shapes.** Break the surrounding shape style to spotlight one element. Smaller or flatter shapes make essential actions look less important.
2. **Rich, nuanced color.** Contrast primary, secondary and tertiary roles to rank actions. Use surface tones for hierarchy. Without contrast, elements blend.
3. **Typography to guide attention.** Use heavier weight or larger size for the key headline or action, editorial-style.
4. **Containment for emphasis.** Group related content into containers. Give the most important group the most space and the brightest surface. Ungrouped information blends together.
5. **Fluid, natural motion.** Shape morph and springy feedback on interaction, used sparingly.
6. **Component flexibility.** Adapt controls to context and screen size.
7. **Hero moments.** Combine tactics on the **one or two** most important interactions only.

To pick a hero moment, ask: is it a key interaction, and is it emotionally meaningful?

## How to apply it

1. **Name the users and the primary job, then list the 1–3 critical user journeys.**
   - Decide the intensity: playful versus calm.
   - A reference or utility tool used under mild stress ("why is it beeping?") usually wants **calm, high-clarity** design with one or two bold moments.
2. **For each key screen, find the single most important element.**
   - Is it the largest, most contrasting, best-placed thing, close to where the thumb or eye is?
   - If not, that is the top finding.
3. **Check for flattening.**
   - Many same-weight rows or cards, everything tonal, icons with no labels.
   - Fix with containment, size steps and color-role contrast, not more decoration.
4. **Check familiarity.** Lists still look like lists, navigation like navigation, search like a search bar. Keep labels.
5. **Propose at most one or two hero moments**, and say why each qualifies.
6. **Validate.** Suggest the cheapest test that would settle the open question (below).

## Cheap validation

The research method, scaled down:

- **Five-second test.** Show the screen for five seconds and ask, "What is this for? What would you tap to ___?" This measures hierarchy and utility.
- **Find-it task.** "Show me how you'd look up the code on the display." Time to first tap; note hesitation.
- **Paired preference.** Show A and B side by side and ask:
  - which is more obvious to use;
  - which has the clearer main function;
  - which is more informative;
  - which feels calmer.

  Two or three people (for example, the household that uses the tool) are enough to catch the big problems.
- Re-test after changes. "Design is never done."

## Output format

```
### Who and what it's for (1–2 lines)
### Scores — Hierarchy n/5 · Utility n/5 · Style n/5 (with evidence)
### Biggest wins available (ranked; each = tactic + specific element + expected effect)
### Hero-moment candidates (≤2)
### Keep as-is (familiar patterns that are working)
### What to test with real users
```
