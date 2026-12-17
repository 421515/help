# help

An old-school fake virus prank website. It looks like a classic 1990s virus alert: a fake system scan, cascading error windows, a fake blue screen, and random blank files that download to the visitor's Downloads folder.

**This is a prank and nothing more.** There is no malware, no tracking, no network requests, and no backend. Every downloaded file is empty (0 bytes) and has a harmless extension (`.txt`, `.dat`, `.tmp`, `.log`, `.bak`, `.bin`). The "Save password?" prompt is fake: its fields are read-only and contain dummy text, and nothing is typed, stored, or sent. Nothing is installed, changed, or deleted on the visitor's computer. Close the tab to stop everything.

## What it does

- Fake Windows 98-style desktop with a "help.exe — System Scan" window, scrolling file list, restarting progress bar, and growing threat count.
- Popup error dialogs that play a beep, shake the screen, and each start one more blank file download.
- **Window buttons that work:**
  - `_` Minimize: the window flies down to the taskbar. Click its new taskbar button to bring it back.
  - `□` Maximize: the dialog (or the scanner) takes over the whole desktop. Press again to restore.
  - `✕` Close: the classic joke. It always comes back as "Cannot close help.exe".
- **New tabs:** pressing minimize or maximize also opens a new browser tab of the site. Each tab starts with a different popup (`#tab=1`, `#tab=2`, ...). There is a cap of 4 new tabs per page, and the browser may block extra tabs.
- **Fake "Save password?" prompt:** a modern browser-style card at the top right with read-only dummy fields. "Save" shows a fake "Password saved" toast, and "Never" makes it come back. Both start another blank download.
- Classic blue screen (Stop code `0x000000HE`) after about 9 seconds.
- Small note at the bottom of the scanner window that says it is a prank.

## Run it locally

The site is plain HTML, CSS, and JavaScript. Open `index.html` directly, or serve the folder:

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```

## Put it on GitHub Pages

1. Push this folder to a GitHub repository.
2. Open the repository on GitHub, then go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Set **Branch** to `main` and the folder to `/ (root)`, then click **Save**.
5. After a minute, the site is live at `https://<your-username>.github.io/help/`.

## A note about downloads and tabs

Browsers allow only one automatic download per page and only one automatic new tab per click. After that, the browser may ask "Allow multiple downloads?" or block extra tabs. This is normal. Click **Allow** to let the prank continue. There is a cap of 16 automatic downloads and 40 downloads in total per page load.

## Files

- `index.html` — page structure: fake desktop, scanner window, taskbar, and blue screen
- `style.css` — Windows 98-style theme, CRT scanlines, maximized windows, and the fake password prompt
- `script.js` — fake scan, popup dialogs, window buttons, new tabs, password prompt, blue screen, and blank file downloads
- `.nojekyll` — tells GitHub Pages to serve the files as-is

## For harmless pranks only

Use it on friends who enjoy a joke. Tell them it is a prank afterward. Do not use it to scare people who might be upset by it, and do not use it to harass anyone.
