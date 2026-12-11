#!/usr/bin/env node
// Automated Material 3 / accessibility checks for a running web app.
//
// Usage:
//   node audit.js <baseUrl> [route ...] [--dark] [--json out.json] [--shots dir]
//   node audit.js http://localhost:8765/ "#/" "#/codes" "#/panel" --shots /tmp/shots
//
// Routes are appended to baseUrl. With no routes, only baseUrl is checked.
// Emulates a 390x844 phone (compact window class). Needs Playwright.
//
// What it measures (thresholds come from m3.material.io, see ../references):
//   targets   interactive elements smaller than 48x48 (M3) / 44x44 (iOS, pointer)
//   contrast  text below 4.5:1 (3:1 for large text) against its effective background
//   small     text smaller than 12px (M3 label small is 11px; flag <12 for review)
//   headings  missing / multiple h1, skipped levels
//   landmarks main / nav / banner presence; unlabeled repeated nav
//   names     interactive elements without an accessible name
//   overflow  horizontal scrolling at the compact width
//   measure   paragraphs wider than ~75 characters per line
//   motion    whether any stylesheet honors prefers-reduced-motion
//   live      whether an aria-live / role=status region exists (for snackbars). Apps that
//             create the snackbar lazily show "NO" until it first appears; check the code.
const { chromium, devices } = require('playwright');
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(n); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const dark = args.includes('--dark'); if (dark) args.splice(args.indexOf('--dark'), 1);
const jsonOut = flag('--json');
const shots = flag('--shots');
const [base, ...routes] = args;
if (!base) { console.error('usage: node audit.js <baseUrl> [route ...] [--dark] [--json f] [--shots dir]'); process.exit(2); }

function pageChecks() {
  const lum = (r, g, b) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const parse = (s) => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const blend = (fg, bg) => ({ r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 });
  const bgOf = (el) => {
    const stack = [];
    for (let e = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') return null; // can't judge
      const c = parse(cs.backgroundColor); if (c && c.a > 0) { stack.push(c); if (c.a >= 1) break; }
    }
    let acc = { r: 255, g: 255, b: 255, a: 1 };
    if (stack.length && stack[stack.length - 1].a >= 1) acc = stack.pop();
    while (stack.length) acc = blend(stack.pop(), acc);
    return acc;
  };
  const ratio = (a, b) => { const l1 = lum(a.r, a.g, a.b), l2 = lum(b.r, b.g, b.b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
  const visible = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0; };
  const label = (el) => {
    const t = (el.getAttribute('aria-label') || el.innerText || el.value || el.getAttribute('placeholder') || el.getAttribute('title') || '').trim().replace(/\s+/g, ' ');
    const id = el.id ? '#' + el.id : ''; const cls = el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
    return `${el.tagName.toLowerCase()}${id}${cls} "${t.slice(0, 40)}"`;
  };
  const out = { targets: [], contrast: [], small: [], names: [], headings: {}, landmarks: {}, overflow: false, measure: [], live: false, motion: false };

  // targets + names
  const inter = [...document.querySelectorAll('a[href], button, input, select, textarea, summary, [role=button], [role=tab], [role=link], [tabindex]:not([tabindex="-1"])')].filter(visible);
  for (const el of inter) {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    // Links inside running text are exempt from target-size rules (WCAG 2.5.8 inline exception).
    const block = el.parentElement && el.parentElement.closest('p, li, td, div, footer, span');
    const inline = cs.display === 'inline' && block && block.innerText.trim().length > el.innerText.trim().length + 3;
    // Effective target: hit-test outward from the center, so invisible extensions
    // (e.g. an absolutely positioned ::before) count, as M3 intends.
    el.scrollIntoView({ block: 'center', inline: 'center' });
    const rr = el.getBoundingClientRect(); const cx = rr.left + rr.width / 2, cy = rr.top + rr.height / 2;
    const inside = (x, y) => { const t = document.elementFromPoint(x, y); return !!t && (t === el || el.contains(t)); };
    let w = Math.round(rr.width), h = Math.round(rr.height);
    if (inside(cx, cy)) {
      // distance from the center to the edge of the hit area, in quarter-pixel steps
      const reach = (dx, dy) => { let d = 0; while (d < 40 && inside(cx + dx * (d + 0.25), cy + dy * (d + 0.25))) d += 0.25; return d + 0.25; };
      w = Math.max(w, Math.round(reach(-1, 0) + reach(1, 0))); h = Math.max(h, Math.round(reach(0, -1) + reach(0, 1)));
    }
    if (!inline && (w < 48 || h < 48)) out.targets.push({ el: label(el), w, h, level: (w < 44 || h < 44) ? 'below 44' : 'below 48' });
    const name = (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.innerText || el.value || el.getAttribute('title') || (el.labels && el.labels[0] && el.labels[0].innerText) || '').trim();
    if (!name) out.names.push(label(el));
  }

  window.scrollTo(0, 0);

  // contrast + small text
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: (n) => n.nodeValue.trim().length > 1 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
  const seen = new Set();
  while (walker.nextNode()) {
    const el = walker.currentNode.parentElement; if (!el || seen.has(el) || !visible(el)) continue; seen.add(el);
    if (el.closest('[aria-hidden=true]')) continue;
    const cs = getComputedStyle(el);
    const fg = parse(cs.color); const bg = bgOf(el); if (!fg || !bg) continue;
    const size = parseFloat(cs.fontSize), weight = parseInt(cs.fontWeight, 10) || 400;
    const large = size >= 24 || (size >= 18.66 && weight >= 700);
    const opacity = [...(function* () { for (let e = el; e; e = e.parentElement) yield +getComputedStyle(e).opacity; })()].reduce((a, b) => a * b, 1);
    const eff = blend({ ...fg, a: fg.a * opacity }, bg);
    const cr = ratio(eff, bg); const need = large ? 3 : 4.5;
    const disabled = el.closest('[disabled], [aria-disabled=true]');
    const text = walker.currentNode.nodeValue.trim().slice(0, 40);
    if (cr < need && !disabled) out.contrast.push({ el: label(el), text, ratio: +cr.toFixed(2), need, size });
    if (size < 12) out.small.push({ el: label(el), text, size });
  }

  // headings
  const hs = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(visible).map((h) => +h.tagName[1]);
  const skips = []; for (let i = 1; i < hs.length; i++) if (hs[i] > hs[i - 1] + 1) skips.push(`h${hs[i - 1]}→h${hs[i]}`);
  out.headings = { h1: hs.filter((x) => x === 1).length, order: hs.join(' '), skips };

  // landmarks
  const navs = [...document.querySelectorAll('nav, [role=navigation]')];
  out.landmarks = {
    main: document.querySelectorAll('main, [role=main]').length,
    banner: document.querySelectorAll('body > header, [role=banner]').length,
    nav: navs.length,
    navUnlabeled: navs.length > 1 ? navs.filter((n) => !n.getAttribute('aria-label') && !n.getAttribute('aria-labelledby')).length : 0,
    search: document.querySelectorAll('[role=search], search').length,
  };

  out.overflow = document.documentElement.scrollWidth > window.innerWidth + 1;

  for (const p of document.querySelectorAll('p, li, .lede')) {
    if (!visible(p)) continue; const cs = getComputedStyle(p);
    const chars = p.getBoundingClientRect().width / (parseFloat(cs.fontSize) * 0.5);
    if (chars > 75) out.measure.push({ el: label(p), approxChars: Math.round(chars) });
  }

  out.live = !!document.querySelector('[aria-live], [role=status], [role=alert]');
  try {
    for (const s of document.styleSheets) { let rules; try { rules = s.cssRules; } catch { continue; }
      for (const r of rules) if (r.conditionText && r.conditionText.includes('prefers-reduced-motion')) out.motion = true; }
  } catch {}
  return out;
}

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1, colorScheme: dark ? 'dark' : 'light', serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const report = {};
  for (const route of routes.length ? routes : ['']) {
    const url = base + route;
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(300);
    report[route || '/'] = await page.evaluate(pageChecks);
    if (shots) await page.screenshot({ path: path.join(shots, (route.replace(/[^a-z0-9]+/gi, '_') || 'root') + (dark ? '-dark' : '') + '.png'), fullPage: true });
  }
  await browser.close();
  report._errors = errors;
  if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(report, null, 2));

  // human summary
  for (const [route, r] of Object.entries(report)) {
    if (route === '_errors') continue;
    console.log(`\n## ${route}  (${dark ? 'dark' : 'light'})`);
    console.log(`headings: h1×${r.headings.h1}  order [${r.headings.order}]${r.headings.skips.length ? '  SKIPS ' + r.headings.skips.join(', ') : ''}`);
    console.log(`landmarks: main ${r.landmarks.main}, banner ${r.landmarks.banner}, nav ${r.landmarks.nav}${r.landmarks.navUnlabeled ? ` (${r.landmarks.navUnlabeled} unlabeled)` : ''}, search ${r.landmarks.search}`);
    console.log(`live region: ${r.live ? 'yes' : 'NO'}   reduced-motion CSS: ${r.motion ? 'yes' : 'NO'}   horizontal overflow: ${r.overflow ? 'YES' : 'no'}`);
    const list = (name, arr, fmt) => { if (!arr.length) return console.log(`${name}: none`); console.log(`${name}: ${arr.length}`); arr.slice(0, 12).forEach((x) => console.log('  - ' + fmt(x))); if (arr.length > 12) console.log(`  … ${arr.length - 12} more`); };
    list('small targets', r.targets, (t) => `${t.el} ${t.w}x${t.h} (${t.level})`);
    list('low contrast', r.contrast, (c) => `${c.el} "${c.text}" ${c.ratio}:1 needs ${c.need}:1 @${c.size}px`);
    list('text <12px', r.small, (s) => `${s.el} "${s.text}" ${s.size}px`);
    list('no accessible name', r.names, (n) => n);
    list('long lines', r.measure, (m) => `${m.el} ~${m.approxChars} chars`);
  }
  console.log(`\nconsole errors: ${errors.length ? errors.join(' | ') : 'none'}`);
})();
