# help

An old-school fake virus prank website. It looks like a classic 1990s virus alert: a fake system scan, cascading error windows, a fake blue screen, and random blank files that download to the visitor's Downloads folder.

**This is a prank and nothing more.** There is no malware, no tracking, no network requests, and no backend. Every downloaded file is empty (0 bytes) and has a harmless extension (`.txt`, `.dat`, `.tmp`, `.log`, `.bak`, `.bin`). Nothing is installed, changed, or deleted on the visitor's computer. Close the tab to stop everything.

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

## A note about downloads

Browsers allow only one automatic download per page. After the first file, the browser may ask "Allow multiple downloads?". This is normal. Click **Allow** to let the prank continue. There is a cap of 16 automatic downloads and 40 downloads in total per visit.

## Files

- `index.html` — page structure: fake desktop, scanner window, taskbar, and blue screen
- `style.css` — Windows 98-style theme, CRT scanlines, and animations
- `script.js` — fake scan, popup dialogs, blue screen, and blank file downloads
- `.nojekyll` — tells GitHub Pages to serve the files as-is

## For harmless pranks only

Use it on friends who enjoy a joke. Tell them it is a prank afterward. Do not use it to scare people who might be upset by it, and do not use it to harass anyone.
