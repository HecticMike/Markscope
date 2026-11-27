---
name: Markscope (bmSEARCH v2)
purpose: Browser extension to find bookmarks by title, site, URL or folder
status: In use
superseded_by:
launch:
updated: 2026-11-27
---

## What it does
Markscope is the redesigned successor to bmSEARCH, a Chrome/Edge extension for finding bookmarks quickly. Click the toolbar icon, type, and it lists ranked matches with the full folder path so you can see where each bookmark lives before opening it. Plain HTML/CSS/JavaScript; it uses only the browser's bookmarks permission and sends nothing over the network.

## Plan
- [x] Weighted ranking: title and website matches above URL and folder matches
- [x] Multi-word searches can match across different fields; accents ignored
- [x] Full folder path shown for every result
- [x] Keyboard control (arrows, Enter, Alt+Enter for a background tab, Esc, Ctrl+K) and middle-click
- [x] Compact popup that expands when you search; Manage button opens the browser's bookmark manager
- [x] New name, brand mark and icon set (BRAND.md)
- [x] Automated tests for the search engine

## Inbox

## Notes
- Source on GitHub: private repo `HecticMike/bmSEARCH-v2` (created 2026-09-29). Client documents, local databases, build output and z_Old are kept out by .gitignore.
- Load: `chrome://extensions` or `edge://extensions` > Developer mode > Load unpacked > pick this `bmSEARCH-v2` folder.
- Tests (no dependencies): `node --test tests/search-engine.test.js` from this folder.
- Icons: `python icons/generate_icons.py` (needs Pillow).
- Ranking logic is in `search-engine.js`; the popup UI is in `popup.js`.
- The old `bmSEARCH` folder is independent and can stay installed while testing.
