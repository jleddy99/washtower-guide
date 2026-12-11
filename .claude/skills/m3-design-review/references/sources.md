# Sources and how to refresh them

Crawled December 2026. To update the references, re-crawl the sources and reconcile any changes.

## Primary sources
- design.google/library/expressive-material-design-google-research: the M3 Expressive research article.
- m3.material.io/blog/building-with-m3-expressive: the Expressive launch post, with its 7 tactics.
- m3.material.io/blog/testing-material-3: the hierarchy / utility / style research framework.
- m3.material.io/foundations/…
  - `usability`
  - `designing/{structure,flow,elements,color-contrast}`
  - `overview/principles`
  - `interaction/states/state-layers`
  - `layout/{understanding-layout/spacing,applying-layout/compact,breakpoints}`
  - `content-design/style-guide{,/word-choice}`
  - `writing/text-truncation`
- m3.material.io/styles/…
  - `color/roles`
  - `typography/{applying-type,type-scale-tokens}`
  - `shape/corner-radius-scale`
  - `motion/{overview/how-it-works,easing-and-duration/…}`
  - `elevation/applying-elevation`
  - `icons/applying-icons`
- m3.material.io/components/{navigation-bar, app-bars, search, lists, cards, chips, segmented-buttons, button-groups, buttons, icon-buttons, snackbar, toolbars}/{overview,guidelines,specs}

## Re-crawling
m3.material.io is an Angular single-page app. Plain `curl` returns only "This website requires JavaScript", so render the pages with Playwright:

```js
const { chromium } = require('playwright');
const b = await chromium.launch(); const p = await b.newPage();
await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
const text = await p.evaluate(() => (document.querySelector('main') || document.body).innerText);
```

Collect URLs from the rendered nav: `[...document.querySelectorAll('a[href]')]` on `/foundations` and `/components`.

Strip lines that are only "link", "Copy link", "Image" or icon ligature names such as `arrow_forward` and `exclamation`. Some old URLs (for example `foundations/accessibility/overview`) now render an empty stub; follow the current nav instead.
