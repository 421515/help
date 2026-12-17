/* help — old-school fake virus prank
 * Harmless by design: every downloaded file is empty (0 bytes), the password
 * prompt is fake and read-only, and nothing on the visitor's computer is
 * installed, saved, changed, or deleted.
 */
(() => {
  "use strict";

  /* ---------------- tiny helpers ---------------- */
  const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const pick = (list) => list[rand(0, list.length - 1)];
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const formatNumber = (n) => n.toLocaleString("en-US");

  /* ---------------- optional click beeps ---------------- */
  let hasInteracted = false;
  let audioCtx = null;

  document.addEventListener("pointerdown", () => { hasInteracted = true; }, { once: true, capture: true });
  document.addEventListener("keydown", () => { hasInteracted = true; }, { once: true, capture: true });

  function beep(freq = 740, duration = 0.07, type = "square") {
    if (!hasInteracted) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.value = 0.025;
      osc.connect(gain).connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (err) {
      /* Sound is optional. Ignore audio errors. */
    }
  }

  /* ---------------- blank file downloads ---------------- */
  const FILE_PREFIXES = [
    "URGENT", "CONFIDENTIAL", "virus_report", "your_files", "passwords",
    "do_not_open", "system_backup", "scan_log", "IMPORTANT", "recovered_data",
    "final_project", "homework", "photos_backup", "secret_plans",
    "tax_returns", "bank_statement", "private_diary", "top_secret"
  ];
  const FILE_SUFFIXES = [
    "FINAL", "FINAL_v2", "copy", "backup", "backup(2)", "old", "new",
    "deleted", "recovered", "do_not_delete", "1", "2", "3", "42", "666"
  ];
  const FILE_EXTENSIONS = ["txt", "dat", "tmp", "log", "bak", "bin"];

  const MAX_AUTO_DOWNLOADS = 16;
  const MAX_TOTAL_DOWNLOADS = 40;
  let downloads = 0;
  let autoDownloads = 0;

  function randomFileName() {
    const prefix = pick(FILE_PREFIXES);
    const suffix = pick(FILE_SUFFIXES);
    const ext = pick(FILE_EXTENSIONS);
    const num = String(rand(100, 9999)).padStart(4, "0");
    return `${prefix}_${suffix}_${num}.${ext}`;
  }

  function downloadBlankFile() {
    if (downloads >= MAX_TOTAL_DOWNLOADS) return;
    downloads += 1;

    const name = randomFileName();
    // An empty string is a 0-byte file. Nothing can run or hide in it.
    const blob = new Blob([""], { type: "application/octet-stream" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.rel = "noopener";
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  /* ---------------- new prank tabs ---------------- */
  // Window buttons open new tabs of this site. Each tab starts with a
  // different popup, picked from the "#tab=N" part of the URL.
  const STARTERS = ["infected", "critical", "filesDeleted", "loveletter", "keyboard", "update", "lastChance"];
  const MAX_SPAWNED_TABS = 4;
  const hashMatch = /tab=(\d+)/.exec(window.location.hash);
  const tabSeed = hashMatch ? Number(hashMatch[1]) : 0;
  let spawnedTabs = 0;
  let tabCounter = 0;

  function openPrankTab() {
    if (spawnedTabs >= MAX_SPAWNED_TABS) return false;
    spawnedTabs += 1;
    tabCounter += 1;
    const base = window.location.href.split("#")[0];
    const url = base + "#tab=" + (tabSeed + tabCounter);
    try {
      return !!window.open(url, "_blank");
    } catch (err) {
      return false;
    }
  }

  /* ---------------- screen shake ---------------- */
  let shakeTimer = null;

  function shakeScreen() {
    document.body.classList.remove("shake");
    void document.body.offsetWidth; // restart the animation
    document.body.classList.add("shake");
    window.clearTimeout(shakeTimer);
    shakeTimer = window.setTimeout(() => document.body.classList.remove("shake"), 420);
  }

  /* ---------------- fake scanner window ---------------- */
  const FAKE_PATHS = [
    "C:\\Windows\\System32\\kernel32.dll",
    "C:\\Windows\\System32\\ntoskrnl.exe",
    "C:\\Windows\\System32\\user32.dll",
    "C:\\Windows\\System32\\hal.dll",
    "C:\\Windows\\Fonts\\arial.ttf",
    "C:\\Windows\\Fonts\\comic.ttf",
    "C:\\Windows\\Media\\ding.wav",
    "C:\\Windows\\System.ini",
    "C:\\Windows\\win.ini",
    "C:\\Windows\\explorer.exe",
    "C:\\Program Files\\Internet Explorer\\iexplore.exe",
    "C:\\Program Files\\WinRAR\\winrar.exe",
    "C:\\Program Files\\MSN Messenger\\msnmsgr.exe",
    "C:\\AUTOEXEC.BAT",
    "C:\\CONFIG.SYS",
    "C:\\COMMAND.COM",
    "C:\\Users\\Guest\\Documents\\homework_final.doc",
    "C:\\Users\\Guest\\Documents\\passwords.xls",
    "C:\\Users\\Guest\\Documents\\diary_do_not_read.txt",
    "C:\\Users\\Guest\\Pictures\\vacation_2019.jpg",
    "C:\\Users\\Guest\\Pictures\\cat_photo_1337.png",
    "C:\\Users\\Guest\\Music\\favorite_song.mp3",
    "C:\\Users\\Guest\\Desktop\\my_stuff\\notes.txt",
    "C:\\Users\\Guest\\Downloads\\free_virus.exe",
    "C:\\Users\\Guest\\AppData\\Local\\Temp\\tmp_4821.tmp",
    "C:\\My Documents\\secret_recipe.txt",
    "D:\\Backup\\wedding_video.avi",
    "D:\\Games\\Doom\\DOOM.EXE",
    "D:\\Games\\Minesweeper\\mines.exe"
  ];

  const FAKE_STATUSES = [
    { text: "INFECTED", cls: "bad" },
    { text: "INFECTED", cls: "bad" },
    { text: "INFECTED", cls: "bad" },
    { text: "DELETED", cls: "warn" },
    { text: "OVERWRITTEN", cls: "warn" },
    { text: "QUARANTINED", cls: "ok" }
  ];

  const FAKE_FOLDERS = [
    "C:\\Windows\\System32", "C:\\Windows\\Fonts", "C:\\Users\\Guest\\Documents",
    "C:\\Users\\Guest\\Pictures", "C:\\Program Files", "C:\\Windows\\Temp",
    "C:\\Windows\\Media", "D:\\Backup"
  ];

  const scannerEl = document.getElementById("scanner");
  const taskbarEl = document.querySelector(".taskbar");
  const trayEl = document.querySelector(".tray");
  const listEl = document.getElementById("fileList");
  const fillEl = document.getElementById("progressFill");
  const statusEl = document.getElementById("statusText");
  const threatEl = document.getElementById("threatCount");
  const progressBar = document.querySelector(".progress");

  let threats = 13337;
  let progress = 2;

  function bumpThreats(amount) {
    threats += amount;
    threatEl.textContent = formatNumber(threats);
  }

  function addLogLine() {
    const line = document.createElement("div");
    line.className = "log-line";

    const path = document.createElement("span");
    path.className = "log-path";
    path.textContent = "> " + pick(FAKE_PATHS);

    const status = pick(FAKE_STATUSES);
    const tag = document.createElement("span");
    tag.className = "log-status " + status.cls;
    tag.textContent = "[" + status.text + "]";

    line.append(path, tag);
    listEl.appendChild(line);
    while (listEl.children.length > 8) listEl.firstElementChild.remove();
  }

  function tickScan() {
    addLogLine();

    progress += rand(1, 7);
    let label = "Scanning " + pick(FAKE_FOLDERS) + " ... ";

    if (progress >= 100) {
      progress = 2;
      label = "Restarting scan ... ";
      bumpThreats(rand(50, 400));
    } else if (Math.random() < 0.18) {
      bumpThreats(rand(1, 59));
    }

    const shown = Math.min(progress, 99);
    fillEl.style.width = shown + "%";
    progressBar.setAttribute("aria-valuenow", String(shown));
    statusEl.textContent = `${label}${shown}% complete`;
  }

  /* ---------------- window animations ---------------- */
  function animateToTaskbar(el, baseTransform, done) {
    if (typeof el.animate !== "function") { done(); return; }
    const rect = el.getBoundingClientRect();
    const dx = 72 - (rect.left + rect.width / 2);
    const dy = window.innerHeight - 16 - (rect.top + rect.height / 2);
    const base = baseTransform ? baseTransform + " " : "";
    let anim = null;
    try {
      anim = el.animate(
        [
          { transform: `${base}translate(0px, 0px) scale(1)`, opacity: 1 },
          { transform: `${base}translate(${dx}px, ${dy}px) scale(0.05)`, opacity: 0.15 }
        ],
        { duration: 240, easing: "ease-in", fill: "forwards" }
      );
    } catch (err) {
      done();
      return;
    }
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      try { anim.cancel(); } catch (err) { /* ignore */ }
      done();
    };
    anim.addEventListener("finish", finish);
    window.setTimeout(finish, 420);
  }

  function popScanner() {
    if (typeof scannerEl.animate !== "function") return;
    scannerEl.animate(
      [
        { transform: "translate(-50%, -50%) scale(0.2)", opacity: 0 },
        { transform: "translate(-50%, -50%) scale(1)", opacity: 1 }
      ],
      { duration: 180, easing: "ease-out" }
    );
  }

  function popDialog(win) {
    if (typeof win.animate !== "function") return;
    win.animate(
      [
        { transform: "scale(0.2)", opacity: 0 },
        { transform: "scale(1)", opacity: 1 }
      ],
      { duration: 180, easing: "ease-out" }
    );
  }

  /* ---------------- scanner window buttons ---------------- */
  let scannerMinimized = false;
  let scannerMaximized = false;

  function setScannerMaxGlyph() {
    const btn = scannerEl.querySelector('[data-scan="max"]');
    if (!btn) return;
    btn.textContent = scannerMaximized ? "❐" : "□";
    btn.setAttribute("aria-label", scannerMaximized ? "Restore" : "Maximize");
  }

  function restoreScanner() {
    if (!scannerMinimized) return;
    scannerMinimized = false;
    scannerEl.classList.remove("is-hidden");
    beep(820, 0.06);
    popScanner();
  }

  function minimizeScanner() {
    if (scannerMinimized) return;
    scannerMinimized = true;
    beep(440, 0.07);
    downloadBlankFile();
    bumpThreats(rand(1, 60));
    shakeScreen();
    openPrankTab();

    if (scannerMaximized) {
      scannerMaximized = false;
      scannerEl.classList.remove("is-maximized");
      setScannerMaxGlyph();
    }
    animateToTaskbar(scannerEl, "translate(-50%, -50%)", () => {
      scannerEl.classList.add("is-hidden");
    });
  }

  function toggleScannerMax() {
    scannerMaximized = !scannerMaximized;
    scannerEl.classList.toggle("is-maximized", scannerMaximized);
    setScannerMaxGlyph();
    beep(scannerMaximized ? 980 : 620, 0.07);
    downloadBlankFile();
    bumpThreats(rand(1, 90));
    shakeScreen();
    if (scannerMaximized) {
      openPrankTab();
      spawnDialog(undefined);
    }
  }

  /* ---------------- popup dialogs ---------------- */
  const DIALOGS = {
    infected: {
      title: "help.exe",
      heading: "WARNING: Your computer is infected!",
      body: 'help.exe found <b>13,337 viruses</b> on this computer.<br><br>Virus name: <b>W32.HelpMe.Now</b><br>Risk level: <span class="red"><b>CRITICAL</b></span>',
      buttons: ["Clean Now (Recommended)", "Ignore"],
      tone: "error",
      icon: "✕"
    },
    critical: {
      title: "System32 — Critical Error",
      heading: "Virus detected: W32.BlankFile.Help",
      body: 'The file <b>C:\\Windows\\System32\\help.exe</b> is copying itself to every folder on your computer.<br><br>Estimated time until your files are gone: <b>too late</b>.',
      buttons: ["OK", "Cancel"],
      tone: "error",
      icon: "✕"
    },
    cleaningFailed: {
      title: "help.exe — Cleaning Failed",
      heading: "Not enough memory to clean viruses",
      body: 'Windows cannot remove <b>W32.HelpMe.Now</b> because it is using all of your memory.<br><br>Error code: <b>0x000000HE</b>',
      buttons: ["OK (Recommended)", "Retry"],
      tone: "warn",
      icon: "!"
    },
    filesDeleted: {
      title: "Warning — Files Deleted",
      heading: "13,337 files were moved to the Recycle Bin",
      body: 'All of your files are now inside <b>C:\\Recycle Bin\\virus_backup</b>.<br><br>Click OK to stop this from happening.',
      buttons: ["OK (Recommended)", "Cancel"],
      tone: "error",
      icon: "✕"
    },
    loveletter: {
      title: "help.exe",
      heading: "New virus found: W32.I_Love_You_2",
      body: "The virus is emailing itself to everyone in your contact list.<br><br>Estimated time to finish: <b>3 seconds</b>.",
      buttons: ["Send Help", "Ignore"],
      tone: "error",
      icon: "✕"
    },
    cannotClose: {
      title: "help.exe",
      heading: "Cannot close help.exe",
      body: "The virus is still running and cannot be stopped.<br><br>Please try again in <b>never</b> minutes.",
      buttons: ["OK"],
      tone: "error",
      icon: "✕"
    },
    update: {
      title: "Windows Update",
      heading: "Critical update required",
      body: "Your computer is missing <b>1,337 security updates</b>.<br><br>Install them now?",
      buttons: ["Install Now", "Remind Me Later"],
      tone: "warn",
      icon: "!"
    },
    keyboard: {
      title: "help.exe",
      heading: "Keyboard driver missing",
      body: "The file <b>keyboard.drv</b> was eaten by <b>W32.HelpMe.Now</b>.<br><br>Press any key to continue.",
      buttons: ["OK", "Cancel"],
      tone: "error",
      icon: "✕"
    },
    lastChance: {
      title: "Final Warning",
      heading: "Last chance to clean your computer!",
      body: "If you close this window, the viruses will multiply.<br><br>Do you want to clean your computer now?",
      buttons: ["Clean Now", "Ignore"],
      tone: "warn",
      icon: "!"
    },
    startBlocked: {
      title: "Start",
      heading: "Start menu is busy",
      body: "<b>13,337 viruses</b> are using the Start menu right now.<br><br>Please try again after you close <b>help.exe</b>.",
      buttons: ["OK", "Try Again"],
      tone: "warn",
      icon: "!"
    }
  };

  const DIALOG_KEYS = Object.keys(DIALOGS);
  const RANDOM_POOL = DIALOG_KEYS.filter((key) => key !== "startBlocked");

  const MAX_POPUPS = 7;
  const openDialogs = [];
  let zTop = 30;

  /* Minimized dialog buttons on the taskbar. */
  const minimizedTasks = new Map();
  let minTaskSeq = 0;

  function addMinimizedTaskButton(win, title) {
    const id = "m" + (++minTaskSeq);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "task-btn task-btn--min";
    btn.dataset.restoreId = id;
    btn.title = "Restore " + title;
    btn.setAttribute("aria-label", "Restore " + title);

    const icon = document.createElement("span");
    icon.className = "task-icon";
    icon.textContent = "!";
    icon.setAttribute("aria-hidden", "true");

    const label = document.createElement("span");
    label.className = "task-label";
    label.textContent = title;

    btn.append(icon, label);
    taskbarEl.insertBefore(btn, trayEl);
    minimizedTasks.set(id, { win, btn });
    win.dataset.minTaskId = id;
  }

  function restoreMinimized(id) {
    const entry = minimizedTasks.get(id);
    if (!entry) return;
    minimizedTasks.delete(id);
    entry.btn.remove();
    delete entry.win.dataset.minTaskId;
    entry.win.classList.remove("is-minimized");
    bringToFront(entry.win);
    beep(820, 0.06);
    popDialog(entry.win);
  }

  function removeDialog(win) {
    if (win.dataset.minTaskId && minimizedTasks.has(win.dataset.minTaskId)) {
      minimizedTasks.get(win.dataset.minTaskId).btn.remove();
      minimizedTasks.delete(win.dataset.minTaskId);
    }
    const i = openDialogs.indexOf(win);
    if (i !== -1) openDialogs.splice(i, 1);
    win.remove();
  }

  function placeRandom(win) {
    const maxX = Math.max(4, window.innerWidth - win.offsetWidth - 6);
    const maxY = Math.max(4, window.innerHeight - win.offsetHeight - 42);
    win.style.left = rand(4, maxX) + "px";
    win.style.top = rand(4, maxY) + "px";
  }

  function placeNear(win, origin) {
    const maxX = Math.max(4, window.innerWidth - win.offsetWidth - 6);
    const maxY = Math.max(4, window.innerHeight - win.offsetHeight - 42);
    win.style.left = clamp(origin.x + rand(-36, 36), 4, maxX) + "px";
    win.style.top = clamp(origin.y + rand(-30, 34), 4, maxY) + "px";
  }

  function makeDraggable(win, handle) {
    let startX = 0, startY = 0, originX = 0, originY = 0, dragging = false;

    handle.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      if (win.classList.contains("maximized")) return;
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      originX = win.offsetLeft;
      originY = win.offsetTop;
      if (handle.setPointerCapture) {
        try { handle.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      }
      e.preventDefault();
    });

    handle.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      if (win.classList.contains("maximized")) return;
      const maxX = window.innerWidth - 70;
      const maxY = window.innerHeight - 44;
      win.style.left = clamp(originX + e.clientX - startX, -win.offsetWidth + 70, maxX) + "px";
      win.style.top = clamp(originY + e.clientY - startY, 0, maxY) + "px";
    });

    const stop = (e) => {
      if (!dragging) return;
      dragging = false;
      if (handle.releasePointerCapture) {
        try { handle.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      }
    };
    handle.addEventListener("pointerup", stop);
    handle.addEventListener("pointercancel", stop);
  }

  function bringToFront(win) {
    win.style.zIndex = String(++zTop);
  }

  function onDialogDismiss(win, key) {
    const rect = win.getBoundingClientRect();
    beep(330, 0.1, "sawtooth");
    downloadBlankFile();
    bumpThreats(rand(1, 42));
    shakeScreen();
    removeDialog(win);
    // The classic joke: you cannot close the virus.
    spawnDialog("cannotClose", { x: rect.left, y: rect.top });
  }

  function setDialogMaxGlyph(win, isMax) {
    const btn = win.querySelector('[data-win="max"]');
    if (!btn) return;
    btn.textContent = isMax ? "❐" : "□";
    btn.setAttribute("aria-label", isMax ? "Restore" : "Maximize");
  }

  function toggleDialogMax(win) {
    const isMax = !win.classList.contains("maximized");
    win.classList.toggle("maximized", isMax);
    setDialogMaxGlyph(win, isMax);
    bringToFront(win);
    beep(isMax ? 980 : 620, 0.07);
    downloadBlankFile();
    bumpThreats(rand(1, 80));
    shakeScreen();
    if (isMax) {
      openPrankTab();
      if (openDialogs.length < MAX_POPUPS) {
        spawnDialog(undefined, {
          x: rand(20, Math.max(20, window.innerWidth - 380)),
          y: rand(20, Math.max(20, window.innerHeight - 250))
        });
      }
    }
  }

  function minimizeDialog(win, key) {
    if (win.classList.contains("is-minimized")) return;
    const rect = win.getBoundingClientRect();
    beep(430, 0.07);
    downloadBlankFile();
    bumpThreats(rand(1, 55));
    shakeScreen();
    openPrankTab();

    if (win.classList.contains("maximized")) {
      win.classList.remove("maximized");
      setDialogMaxGlyph(win, false);
    }

    const title = DIALOGS[key] ? DIALOGS[key].title : "help.exe";
    animateToTaskbar(win, "", () => {
      win.classList.add("is-minimized");
      addMinimizedTaskButton(win, title);
    });

    if (Math.random() < 0.45) {
      window.setTimeout(() => {
        spawnDialog(undefined, { x: rect.left + 20, y: rect.top + 20 });
      }, 360);
    }
  }

  function onDialogButton(win, key, btnIndex) {
    const primary = btnIndex === 0;
    const rect = win.getBoundingClientRect();

    beep(primary ? 880 : 480, 0.08);
    downloadBlankFile();
    bumpThreats(rand(1, 60));
    shakeScreen();
    removeDialog(win);

    const origin = { x: rect.left, y: rect.top };

    if (primary && (key === "infected" || key === "lastChance")) {
      spawnDialog("cleaningFailed", origin);
      return;
    }

    const pool = RANDOM_POOL.filter((k) => k !== key && k !== "cannotClose");
    spawnDialog(pick(pool), origin);

    if (Math.random() < 0.35) {
      window.setTimeout(() => {
        if (openDialogs.length < MAX_POPUPS) {
          spawnDialog(undefined, { x: rect.left + 24, y: rect.top + 26 });
        }
      }, 380);
    }
  }

  function spawnDialog(key, origin) {
    key = key && DIALOGS[key] ? key : pick(RANDOM_POOL);

    // Keep only one "cannot close" dialog at a time.
    if (key === "cannotClose") {
      openDialogs
        .filter((w) => w.dataset.dialogKey === "cannotClose")
        .forEach(removeDialog);
    }

    if (openDialogs.length >= MAX_POPUPS) removeDialog(openDialogs[0]);

    const def = DIALOGS[key];
    const win = document.createElement("div");
    win.className = "window dialog";
    win.dataset.dialogKey = key;
    win.setAttribute("role", "alertdialog");
    win.setAttribute("aria-label", def.title);
    win.style.width = Math.min(350, window.innerWidth - 12) + "px";
    win.innerHTML =
      '<div class="title-bar">' +
        '<span class="title"></span>' +
        '<div class="title-bar-buttons">' +
          '<button type="button" data-win="min" aria-label="Minimize">_</button>' +
          '<button type="button" data-win="max" aria-label="Maximize">□</button>' +
          '<button type="button" data-win="close" aria-label="Close">✕</button>' +
        '</div>' +
      '</div>' +
      '<div class="dialog-body">' +
        '<div class="dlg-row">' +
          '<div class="dlg-big-icon" aria-hidden="true"></div>' +
          '<div class="dlg-text">' +
            '<h2 class="dlg-heading"></h2>' +
            '<p class="dlg-copy"></p>' +
          '</div>' +
        '</div>' +
        '<div class="dlg-buttons"></div>' +
      '</div>';

    win.querySelector(".title").textContent = def.title;
    win.querySelector(".dlg-heading").textContent = def.heading;
    win.querySelector(".dlg-copy").innerHTML = def.body;

    const bigIcon = win.querySelector(".dlg-big-icon");
    bigIcon.classList.add(def.tone || "error");
    bigIcon.textContent = def.icon || "✕";

    const btnRow = win.querySelector(".dlg-buttons");
    def.buttons.forEach((label, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = label;
      if (i === 0) btn.classList.add("btn-primary");
      btn.addEventListener("click", () => onDialogButton(win, key, i));
      btnRow.appendChild(btn);
    });

    win.querySelectorAll(".title-bar-buttons button").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const action = btn.dataset.win;
        if (action === "min") minimizeDialog(win, key);
        else if (action === "max") toggleDialogMax(win);
        else onDialogDismiss(win, key);
      });
    });

    win.addEventListener("pointerdown", () => bringToFront(win));

    document.body.appendChild(win);
    bringToFront(win);
    if (origin) placeNear(win, origin);
    else placeRandom(win);

    makeDraggable(win, win.querySelector(".title-bar"));
    openDialogs.push(win);
    return win;
  }

  /* ---------------- fake "Save password?" prompt (browser style) ----------------
   * Purely visual. The fields are read-only and contain dummy text.
   * Nothing is typed, stored, or sent anywhere.
   */
  const PW_VARIANTS = [
    'Do you want to save your password for <b>help.exe</b>?',
    'Are you sure? Your password for <b>help.exe</b> is very strong.',
    'Password changed. Save the new password for <b>help.exe</b>?',
    'Your password was leaked by <b>W32.HelpMe.Now</b>. Save it again?',
    '<b>help.exe</b> wants to save your password. Allow?'
  ];
  const MAX_PW_PROMPTS = 12;
  let activePrompt = null;
  let pwShown = 0;
  let pwLastVariant = -1;

  function closePasswordPrompt() {
    if (activePrompt) {
      activePrompt.remove();
      activePrompt = null;
    }
  }

  function showPasswordToast() {
    const toast = document.createElement("div");
    toast.className = "pw-toast";
    toast.setAttribute("role", "status");
    toast.innerHTML = '<span class="chk" aria-hidden="true">✓</span><span>Password saved</span>';
    document.body.appendChild(toast);
    window.setTimeout(() => toast.remove(), 1900);
  }

  function spawnPasswordPrompt(forceIndex) {
    if (pwShown >= MAX_PW_PROMPTS) return;
    closePasswordPrompt();
    pwShown += 1;

    let idx = forceIndex;
    if (idx === undefined) {
      do {
        idx = rand(0, PW_VARIANTS.length - 1);
      } while (idx === pwLastVariant && PW_VARIANTS.length > 1);
    }
    pwLastVariant = idx;

    const card = document.createElement("div");
    card.className = "pw-prompt";
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-label", "Save password?");
    card.innerHTML =
      '<div class="pw-head">' +
        '<span class="pw-key" aria-hidden="true">' +
          '<svg viewBox="0 0 24 24" width="18" height="18"><path fill="#fff" d="M14.5 3a6.5 6.5 0 0 0-6.3 8.1L2 17.3V21h3.7l1.3-1.3V18h1.7l1.3-1.3V15h1.8A6.5 6.5 0 1 0 14.5 3zm2 5.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/></svg>' +
        '</span>' +
        '<span class="pw-heading">Save password?</span>' +
        '<button class="pw-x" type="button" aria-label="Close">✕</button>' +
      '</div>' +
      '<p class="pw-text"></p>' +
      '<div class="pw-field"><span class="pw-label">Username</span><input class="pw-input" type="text" readonly tabindex="-1" aria-label="Fake username"></div>' +
      '<div class="pw-field"><span class="pw-label">Password</span><input class="pw-input pw-pass" type="password" readonly tabindex="-1" aria-label="Fake password"></div>' +
      '<div class="pw-actions">' +
        '<button class="pw-btn pw-never" type="button">Never</button>' +
        '<button class="pw-btn pw-save" type="button">Save</button>' +
      '</div>';

    card.querySelector(".pw-text").innerHTML = PW_VARIANTS[idx];
    const inputs = card.querySelectorAll(".pw-input");
    inputs[0].value = "guest@help.computer";
    inputs[1].value = "not-a-real-password";

    card.style.top = (14 + (pwShown % 3) * 8) + "px";
    card.style.right = (14 + (pwShown % 3) * 5) + "px";

    card.querySelector(".pw-x").addEventListener("click", () => {
      beep(420, 0.05);
      closePasswordPrompt();
    });

    card.querySelector(".pw-never").addEventListener("click", () => {
      beep(410, 0.07);
      downloadBlankFile();
      bumpThreats(rand(1, 30));
      closePasswordPrompt();
      window.setTimeout(() => spawnPasswordPrompt((idx + 1) % PW_VARIANTS.length), 480);
    });

    card.querySelector(".pw-save").addEventListener("click", () => {
      beep(940, 0.09);
      downloadBlankFile();
      bumpThreats(rand(1, 50));
      shakeScreen();
      closePasswordPrompt();
      showPasswordToast();
      window.setTimeout(() => spawnPasswordPrompt((idx + 2) % PW_VARIANTS.length), 1200);
    });

    document.body.appendChild(card);
    activePrompt = card;
    beep(760, 0.05);
  }

  /* ---------------- click actions ---------------- */
  document.addEventListener("click", (e) => {
    const restoreBtn = e.target.closest("[data-restore-id]");
    if (restoreBtn) {
      restoreMinimized(restoreBtn.dataset.restoreId);
      return;
    }

    const el = e.target.closest("[data-popup-action], .desk-icon, .task-btn");
    if (!el) return;

    const action = el.dataset.popupAction;
    if (action === "task" && scannerMinimized) {
      restoreScanner();
      return;
    }

    beep(720, 0.06);
    downloadBlankFile();
    shakeScreen();
    bumpThreats(rand(1, 37));

    if (action === "clean") { spawnDialog("cleaningFailed"); return; }
    if (action === "ignore") { spawnDialog("lastChance"); return; }
    if (action === "start") { spawnDialog("startBlocked"); return; }
    if (action === "close-attempt") {
      spawnDialog("cannotClose", { x: e.clientX - 40, y: e.clientY - 4 });
      return;
    }
    if (action === "task") {
      spawnDialog("cannotClose", { x: e.clientX - 40, y: e.clientY - 20 });
      return;
    }

    if (el.classList.contains("desk-icon")) {
      const map = { mycomputer: "infected", recycle: "filesDeleted", help: "critical", readme: "keyboard" };
      spawnDialog(map[el.dataset.desk], { x: e.clientX - 30, y: e.clientY - 10 });
    }
  });

  /* ---------------- blue screen ---------------- */
  const bsod = document.getElementById("bsod");
  const dumpPct = document.getElementById("dumpPct");

  function showBsod() {
    bsod.classList.add("show");
    bsod.setAttribute("aria-hidden", "false");

    let pct = 0;
    dumpPct.textContent = "0";
    const timer = window.setInterval(() => {
      pct = Math.min(100, pct + rand(3, 11));
      dumpPct.textContent = String(pct);
      if (pct >= 100) window.clearInterval(timer);
    }, 260);

    window.setTimeout(() => {
      window.clearInterval(timer);
      bsod.classList.remove("show");
      bsod.setAttribute("aria-hidden", "true");
      shakeScreen();
      spawnDialog();
      window.setTimeout(() => spawnDialog(), 420);
      window.setTimeout(() => spawnDialog(), 840);
    }, 3800);
  }

  /* ---------------- clock ---------------- */
  const clockEl = document.getElementById("clock");

  function updateClock() {
    const now = new Date();
    clockEl.textContent = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  }

  updateClock();
  window.setInterval(updateClock, 15000);

  /* ---------------- automatic chaos schedule ---------------- */
  function scheduleAutoDownload() {
    if (autoDownloads >= MAX_AUTO_DOWNLOADS) return;
    window.setTimeout(() => {
      autoDownloads += 1;
      downloadBlankFile();
      scheduleAutoDownload();
    }, rand(4200, 8200));
  }

  // Blinking browser tab title.
  const baseTitle = "help.exe — System Scan";
  let titleFlip = false;
  window.setInterval(() => {
    titleFlip = !titleFlip;
    document.title = titleFlip ? "⚠ VIRUS DETECTED ⚠" : baseTitle;
  }, 1100);

  // Start the fake scan and first popup right away.
  addLogLine();
  addLogLine();
  tickScan();
  window.setInterval(tickScan, 430);

  const starterKey = hashMatch ? STARTERS[tabSeed % STARTERS.length] : "infected";
  window.setTimeout(() => spawnDialog(starterKey), 600);

  // First blank file arrives shortly after load, then randomly.
  window.setTimeout(() => {
    autoDownloads += 1;
    downloadBlankFile();
    scheduleAutoDownload();
  }, 1600);

  // Scanner window buttons.
  scannerEl.querySelectorAll("[data-scan]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const action = btn.dataset.scan;
      if (action === "min") minimizeScanner();
      else if (action === "max") toggleScannerMax();
    });
  });

  // Fake "Save password?" prompt.
  window.setTimeout(() => spawnPasswordPrompt(0), hashMatch ? 2300 : 3600);
  window.setInterval(() => {
    if (!activePrompt && pwShown < MAX_PW_PROMPTS) spawnPasswordPrompt();
  }, 16000);

  // Fake blue screen after a few seconds.
  window.setTimeout(showBsod, 9000);

  // Occasional quake.
  window.setInterval(() => {
    if (Math.random() < 0.5) shakeScreen();
  }, 7000);

  // Extra popups when the screen gets quiet.
  window.setInterval(() => {
    if (openDialogs.length < 4) spawnDialog();
  }, 6500);
})();
