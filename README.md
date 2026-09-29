# Markscope

Markscope is the redesigned successor to bmSEARCH: a private, lightweight Chromium extension for finding bookmarks by title, website, URL, or folder.

## What changed in v2

- Weighted search ranks title and domain matches above URL and folder matches.
- Multi-word searches can match across different bookmark fields.
- The popup stays compact until you search, then expands to show ranked matches.
- The full folder path remains visible for context.
- Arrow keys navigate while focus stays in the search field; Enter opens the selection and Escape clears the query.
- Middle-click opens a result in a background tab.
- The UI uses local system fonts and no network resources.
- Markscope only requests the Chromium `bookmarks` permission. Bookmark data stays in memory and is never transmitted.

## Load in Chrome

1. Open `chrome://extensions/`.
2. Enable **Developer mode**.
3. Select **Load unpacked**.
4. Choose this `bmSEARCH-v2` folder.

## Load in Microsoft Edge

1. Open `edge://extensions/`.
2. Enable **Developer mode**.
3. Select **Load unpacked**.
4. Choose this `bmSEARCH-v2` folder.

The original `bmSEARCH` folder is independent and can remain installed during testing.

## Keyboard controls

| Key | Action |
| --- | --- |
| `↑` / `↓` | Move through results |
| `Enter` | Open selected bookmark |
| `Alt` + `Enter` | Open selected bookmark in a background tab |
| `Escape` | Clear the search |
| `Ctrl` / `Cmd` + `K` | Focus and select the search field |

## Development

Run the dependency-free checks from this folder:

```powershell
node --test tests/search-engine.test.js
```

Regenerate branded PNG icons (requires Pillow):

```powershell
python icons/generate_icons.py
```
