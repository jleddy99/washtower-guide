# Laundry Guide

A small, offline-capable reference site for our LG WashTower (WKE100H*A / WKG101H*A):
which cycle to use, what every button does (with a practice panel), error codes,
troubleshooting, detergent and care.

- No build step, no accounts, no tracking. Plain HTML/CSS/JS.
- All content is in `js/data.js`; `js/app.js` only renders it.
- Written in our own words from the LG owner's manual (MFL71996109). Unofficial.

## Run locally
    python3 -m http.server 8000   # then open http://localhost:8000

## Updating
Edit `js/data.js`, then bump `VERSION` in `sw.js` so phones fetch the new copy.

## On iPhone
Open the site in Safari → Share → Add to Home Screen.
