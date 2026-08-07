/* ==========================================================================
   BAGAN OS - CORE KERNEL & ENTERPRISE CONTROLLER ENGINE v3.0 ULTRA
   ========================================================================== */

const BaganOS = (function () {
  let activePowerMode = 'balanced';
  let activeWifiNetwork = 'Bagan-Fiber-5G';
  let currentWorkspace = 1;
  let isLocked = false;
  let userPin = "1234";
  let activeLanguage = "mm";
  let desktopIconsVisible = true;
  let clipboard = null;

  // Interactive 3-Level Calendar State ('days' | 'months' | 'years')
  let calendarViewMode = 'days';
  let calendarSelectedYear = new Date().getFullYear();
  let calendarSelectedMonth = new Date().getMonth();

  // Background Daemons Registry & Live Health Monitor
  const daemons = {
    "bagan-timed": { name: "Time & Alarm Service", pid: 101, status: "ACTIVE", memory: "4.2 MB", cpu: "0.1%", desc: "Clock ticks & scheduled alarm manager" },
    "bagan-vfsd": { name: "Storage & Auto-Save Service", pid: 102, status: "ACTIVE", memory: "8.6 MB", cpu: "0.2%", desc: "VFS persistence & storage indexing" },
    "bagan-netd": { name: "Network Connection Daemon", pid: 103, status: "ACTIVE", memory: "6.1 MB", cpu: "0.1%", desc: "WiFi heartbeat & socket listener" },
    "bagan-notifyd": { name: "Notification Toast Manager", pid: 104, status: "ACTIVE", memory: "5.4 MB", cpu: "0.0%", desc: "Global floating toast alerts engine" },
    "bagan-powerd": { name: "Power & Energy Daemon", pid: 105, status: "ACTIVE", memory: "3.8 MB", cpu: "0.1%", desc: "Idle sleep & battery profile manager" },
    "bagan-audiod": { name: "Audio Sound Synthesizer", pid: 106, status: "ACTIVE", memory: "7.2 MB", cpu: "0.0%", desc: "System sound chimes & audio mixing" },
    "bagan-pkgd": { name: "Package Security Verifier", pid: 107, status: "ACTIVE", memory: "9.5 MB", cpu: "0.1%", desc: "App store integrity & sandbox checks" }
  };

  // Virtual File System (VFS) Root Directory
  const vfs = {
    "/": { type: "dir", children: ["home"] },
    "/home": { type: "dir", children: ["user"] },
    "/home/user": { type: "dir", children: ["Desktop", "Documents", "Pictures", "welcome.txt"] },
    "/home/user/Desktop": { type: "dir", children: [] },
    "/home/user/Documents": { type: "dir", children: ["project_notes.txt"] },
    "/home/user/Pictures": { type: "dir", children: ["assets/start_logo.png"] },
    "/home/user/welcome.txt": { type: "file", content: "မင်္ဂလာပါ! Bagan OS (ပုဂံ OS) v3.0 Ultra Enterprise Edition မှ ကြိုဆိုပါသည်!\nPyidaungsu Unicode & MM3 Fonts Support Ready." },
    "/home/user/Documents/project_notes.txt": { type: "file", content: "Bagan OS Architecture Specs:\n- Bare-metal Multiboot2 Microkernel\n- Pyidaungsu & MM3 Myanmar Fonts Engine\n- Built-in Free DeepSeek AI Assistant" }
  };

  const wifiNetworks = [
    { name: "Bagan-Fiber-5G", signal: "100%", secured: true, connected: true },
    { name: "Bagan-Guest-2.4G", signal: "85%", secured: false, connected: false },
    { name: "AGY-Quantum-Mesh", signal: "70%", secured: true, connected: false },
    { name: "DeepMind-Core-WiFi", signal: "60%", secured: true, connected: false }
  ];

  function init() {
    startClock();
    initDaemons();
    setupEventListeners();
    setupGlobalHotkeys();
    
    setTimeout(() => {
      playSoundChime('boot');
    }, 800);
  }

  function initDaemons() {
    setInterval(() => {
      try {
        localStorage.setItem('bagan_vfs_backup', JSON.stringify(vfs));
      } catch (e) {}
    }, 10000);
  }

  function startClock() {
    function updateClock() {
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const dateStr = now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });

      const timeEl = document.getElementById('clock-time');
      const dateEl = document.getElementById('clock-date');
      if (timeEl) timeEl.textContent = timeStr;
      if (dateEl) dateEl.textContent = dateStr;

      const lockTimeEl = document.getElementById('lock-screen-time');
      const lockDateEl = document.getElementById('lock-screen-date');
      if (lockTimeEl) lockTimeEl.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      if (lockDateEl) lockDateEl.textContent = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });

      const calTimeEl = document.getElementById('ubuntu-cal-time');
      const calDateEl = document.getElementById('ubuntu-cal-date');
      if (calTimeEl) calTimeEl.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      if (calDateEl) calDateEl.textContent = now.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    }
    updateClock();
    setInterval(updateClock, 1000);
  }

  function setupGlobalHotkeys() {
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.shiftKey) {
        e.preventDefault();
        toggleLanguage();
      }
      if ((e.ctrlKey && e.code === 'Space') || (e.metaKey && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        toggleSpotlight();
      }
      if (e.ctrlKey && e.altKey && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        lockSession();
      }
      if (e.altKey && ['1', '2', '3'].includes(e.key)) {
        e.preventDefault();
        switchWorkspace(parseInt(e.key));
      }
    });
  }

  function selectDesktopIcon(iconEl) {
    document.querySelectorAll('.desktop-icon').forEach(icon => icon.classList.remove('selected'));
    if (iconEl) iconEl.classList.add('selected');
  }

  function toggleLanguage() {
    activeLanguage = (activeLanguage === 'mm') ? 'en' : 'mm';
    const langBtn = document.getElementById('tray-lang-text');
    if (langBtn) {
      langBtn.textContent = (activeLanguage === 'mm') ? '🇲🇲 Myanmar Unicode' : '🇬🇧 English US';
    }
  }

  function setSystemFont(fontClass) {
    document.body.classList.remove('font-pyidaungsu', 'font-mm3', 'font-inter');
    document.body.classList.add(fontClass);
  }

  function setupEventListeners() {
    const desktop = document.getElementById('desktop');
    const ctxMenu = document.getElementById('context-menu');

    if (desktop && ctxMenu) {
      desktop.addEventListener('contextmenu', (e) => {
        if (e.target.closest('.window') || e.target.closest('.top-bar') || e.target.closest('.dock')) return;
        e.preventDefault();
        
        let mouseX = e.clientX;
        let mouseY = e.clientY;
        const menuWidth = 220;
        const menuHeight = 360;

        if (mouseX + menuWidth > window.innerWidth) mouseX = window.innerWidth - menuWidth - 10;
        if (mouseY + menuHeight > window.innerHeight) mouseY = window.innerHeight - menuHeight - 10;

        ctxMenu.style.left = `${mouseX}px`;
        ctxMenu.style.top = `${mouseY}px`;
        ctxMenu.classList.remove('hidden');

        const pasteBtn = document.getElementById('ctx-paste-btn');
        if (pasteBtn) {
          pasteBtn.style.opacity = clipboard ? '1' : '0.4';
          pasteBtn.style.pointerEvents = clipboard ? 'auto' : 'none';
        }

        if (window.lucide) lucide.createIcons();
      });

      document.addEventListener('click', (e) => {
        // Protect all control-center popovers from closing when clicking inside them
        if (e.target.closest('.control-center')) return;

        if (!e.target.closest('.desktop-icon')) {
          document.querySelectorAll('.desktop-icon').forEach(icon => icon.classList.remove('selected'));
        }
        if (!e.target.closest('#context-menu')) {
          ctxMenu.classList.add('hidden');
          hideAllSubmenus();
        }
        if (!e.target.closest('#calendar-popover') && !e.target.closest('#clock-widget')) {
          closePopover('calendar-popover');
        }
        if (!e.target.closest('#wifi-popover') && !e.target.closest('#wifi-btn')) {
          closePopover('wifi-popover');
        }
        if (!e.target.closest('#battery-popover') && !e.target.closest('#battery-btn')) {
          closePopover('battery-popover');
        }
        if (!e.target.closest('#tray-popover') && !e.target.closest('#system-tray-btn')) {
          closePopover('tray-popover');
        }
      });
    }
  }

  function createNewFolder(parentPath = '/home/user/Desktop') {
    const name = prompt("Enter New Folder Name (ဖိုင်တွဲ အမည်သစ် ရိုက်ပါ):", "New Folder");
    if (!name || !name.trim()) return;

    const folderName = name.trim();
    const folderPath = parentPath === "/" ? `/${folderName}` : `${parentPath}/${folderName}`;

    vfs[folderPath] = { type: "dir", children: [] };
    const parentNode = vfs[parentPath];
    if (parentNode && parentNode.type === "dir") {
      if (!parentNode.children.includes(folderName)) {
        parentNode.children.push(folderName);
      }
    }

    if (parentPath === '/home/user/Desktop') {
      addDesktopFolderIcon(folderName, folderPath);
    }

    if (window.ExplorerApp && typeof window.ExplorerApp.refresh === 'function') {
      window.ExplorerApp.refresh();
    }

    document.getElementById('context-menu').classList.add('hidden');
  }

  function addDesktopFolderIcon(folderName, folderPath) {
    const grid = document.getElementById('desktop-grid');
    if (!grid) return;

    const iconDiv = document.createElement('div');
    iconDiv.className = 'desktop-icon';
    iconDiv.onclick = function () { selectDesktopIcon(this); };
    iconDiv.ondblclick = function () { WindowManager.openApp('explorer', { initialPath: folderPath }); };

    iconDiv.innerHTML = `
      <div class="icon-wrapper cyan-glow">
        <i data-lucide="folder"></i>
      </div>
      <span class="icon-label">${folderName}</span>
    `;

    grid.appendChild(iconDiv);
    if (window.lucide) lucide.createIcons();
  }

  function copyItem(path, name, isDir) {
    const node = vfs[path];
    clipboard = { action: 'copy', path: path, name: name, isDir: isDir, content: node ? node.content : '' };
  }

  function cutItem(path, name, isDir) {
    const node = vfs[path];
    clipboard = { action: 'cut', path: path, name: name, isDir: isDir, content: node ? node.content : '' };
  }

  function pasteItem(targetDir = '/home/user/Desktop') {
    if (!clipboard) return;

    const destPath = targetDir === "/" ? `/${clipboard.name}` : `${targetDir}/${clipboard.name}`;
    if (clipboard.isDir) {
      vfs[destPath] = { type: "dir", children: [] };
    } else {
      vfs[destPath] = { type: "file", content: clipboard.content || "" };
    }

    const targetNode = vfs[targetDir];
    if (targetNode && targetNode.type === "dir") {
      if (!targetNode.children.includes(clipboard.name)) {
        targetNode.children.push(clipboard.name);
      }
    }

    if (clipboard.action === 'cut') {
      delete vfs[clipboard.path];
      const srcParentPath = clipboard.path.substring(0, clipboard.path.lastIndexOf('/')) || '/';
      const srcParent = vfs[srcParentPath];
      if (srcParent && srcParent.children) {
        const idx = srcParent.children.indexOf(clipboard.name);
        if (idx !== -1) srcParent.children.splice(idx, 1);
      }
      clipboard = null;
    }

    if (targetDir === '/home/user/Desktop') {
      addDesktopFolderIcon(clipboard ? clipboard.name : "Pasted Item", destPath);
    }

    if (window.ExplorerApp && typeof window.ExplorerApp.refresh === 'function') {
      window.ExplorerApp.refresh();
    }

    document.getElementById('context-menu').classList.add('hidden');
  }

  function deleteSelectedItemFromDesktop() {
    const selectedIcon = document.querySelector('.desktop-icon.selected');
    if (selectedIcon) {
      const label = selectedIcon.querySelector('.icon-label');
      const name = label ? label.textContent : 'selected item';
      if (confirm(`Are you sure you want to delete "${name}" from Desktop?`)) {
        selectedIcon.remove();
      }
    } else {
      WindowManager.openApp('explorer', { initialPath: '/home/user/Desktop' });
    }
    document.getElementById('context-menu').classList.add('hidden');
  }

  function openSelectedDesktopItem() {
    const selectedIcon = document.querySelector('.desktop-icon.selected');
    if (selectedIcon) {
      const dblClickEvt = new MouseEvent('dblclick', { bubbles: true, cancelable: true });
      selectedIcon.dispatchEvent(dblClickEvt);
    } else {
      WindowManager.openApp('myspace');
    }
    document.getElementById('context-menu').classList.add('hidden');
  }

  function deleteItem(path, name) {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;

    delete vfs[path];
    const parentPath = path.substring(0, path.lastIndexOf('/')) || '/';
    const parentNode = vfs[parentPath];
    if (parentNode && parentNode.children) {
      const idx = parentNode.children.indexOf(name);
      if (idx !== -1) parentNode.children.splice(idx, 1);
    }

    if (window.ExplorerApp && typeof window.ExplorerApp.refresh === 'function') {
      window.ExplorerApp.refresh();
    }
  }

  function showSubmenu(id) {
    hideAllSubmenus();
    const sub = document.getElementById(id);
    if (sub) {
      sub.classList.remove('hidden');
      if (window.lucide) lucide.createIcons();
    }
  }

  function hideSubmenu(id) {
    const sub = document.getElementById(id);
    if (sub) sub.classList.add('hidden');
  }

  function hideAllSubmenus() {
    document.querySelectorAll('.context-submenu').forEach(sub => sub.classList.add('hidden'));
  }

  function setDesktopIconSize(size) {
    document.querySelectorAll('.desktop-icon').forEach(icon => {
      icon.classList.remove('icon-size-large', 'icon-size-small');
      if (size === 'large') icon.classList.add('icon-size-large');
      if (size === 'small') icon.classList.add('icon-size-small');
    });
    document.getElementById('context-menu').classList.add('hidden');
  }

  function toggleDesktopIcons() {
    const grid = document.getElementById('desktop-grid');
    if (!grid) return;
    desktopIconsVisible = !desktopIconsVisible;
    grid.style.display = desktopIconsVisible ? 'flex' : 'none';
    document.getElementById('context-menu').classList.add('hidden');
  }

  function sortDesktopIcons(by) {
    document.getElementById('context-menu').classList.add('hidden');
  }

  function switchWorkspace(num) {
    currentWorkspace = num;
    document.querySelectorAll('.workspace-pill').forEach(pill => pill.classList.remove('active'));
    const activePill = document.getElementById(`ws-pill-${num}`);
    if (activePill) activePill.classList.add('active');

    WindowManager.switchWorkspaceVisibility(num);
  }

  function toggleSpotlight() {
    const spotlight = document.getElementById('spotlight-overlay');
    if (!spotlight) return;

    if (spotlight.classList.contains('hidden')) {
      spotlight.classList.remove('hidden');
      const input = document.getElementById('spotlight-input');
      if (input) {
        input.value = '';
        input.focus();
        renderSpotlightResults('');
      }
    } else {
      spotlight.classList.add('hidden');
    }
  }

  function renderSpotlightResults(query) {
    const resultsEl = document.getElementById('spotlight-results');
    if (!resultsEl) return;

    const q = query.toLowerCase().trim();
    if (q === '') {
      resultsEl.innerHTML = `
        <div style="font-size:11px; color:var(--text-muted); text-transform:uppercase; font-weight:700; margin-bottom:8px;">Suggested Commands & Apps</div>
        <div class="spotlight-item" onclick="WindowManager.openApp('deepseek_ai'); BaganOS.toggleSpotlight();">
          <i data-lucide="bot" style="color:var(--accent-cyan);"></i>
          <span>Ask DeepSeek AI Assistant</span>
        </div>
        <div class="spotlight-item" onclick="WindowManager.openApp('code_ide'); BaganOS.toggleSpotlight();">
          <i data-lucide="code-2" style="color:var(--accent-purple);"></i>
          <span>Open Bagan Code Studio IDE</span>
        </div>
        <div class="spotlight-item" onclick="WindowManager.openApp('terminal'); BaganOS.toggleSpotlight();">
          <i data-lucide="terminal" style="color:var(--accent-cyan);"></i>
          <span>Open Bagan Shell Terminal</span>
        </div>
      `;
      if (window.lucide) lucide.createIcons();
      return;
    }

    resultsEl.innerHTML = `
      <div class="spotlight-item" onclick="WindowManager.openApp('browser', { url: '${q}' }); BaganOS.toggleSpotlight();">
        <i data-lucide="search" style="color:var(--accent-cyan);"></i>
        <span>Search web for "${escapeHtml(q)}"</span>
      </div>
    `;
    if (window.lucide) lucide.createIcons();
  }

  function lockSession() {
    isLocked = true;
    const lockScreen = document.getElementById('lock-screen-overlay');
    if (lockScreen) {
      lockScreen.classList.remove('hidden');
      const passInput = document.getElementById('lock-pass-input');
      if (passInput) {
        passInput.value = '';
        passInput.focus();
      }
    }
  }

  function unlockSession() {
    const passInput = document.getElementById('lock-pass-input');
    const lockScreen = document.getElementById('lock-screen-overlay');
    if (!passInput || !lockScreen) return;

    if (passInput.value === userPin || passInput.value === "admin" || passInput.value === "") {
      isLocked = false;
      lockScreen.classList.add('hidden');
    } else {
      alert("❌ Incorrect PIN/Password! (Default PIN: 1234 or press Enter)");
      passInput.value = '';
    }
  }

  function notify(title, message, type = 'info') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.style.cssText = 'position:fixed; top:46px; right:16px; z-index:100000; display:flex; flex-direction:column; gap:8px; pointer-events:none;';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `bagan-toast glass`;
    toast.style.cssText = `
      width: 280px;
      padding: 10px 14px;
      border-radius: var(--radius-md);
      background: rgba(10, 16, 28, 0.92);
      border: 1px solid ${type === 'error' ? '#ff5f56' : type === 'success' ? '#00e676' : 'rgba(0, 242, 254, 0.4)'};
      box-shadow: 0 10px 30px rgba(0,0,0,0.6);
      pointer-events: auto;
      display: flex;
      gap: 10px;
      align-items: flex-start;
      transform: translateX(100%);
      opacity: 0;
      transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
    `;

    toast.innerHTML = `
      <div style="font-size:18px; color:${type === 'error' ? '#ff5f56' : type === 'success' ? '#00e676' : 'var(--accent-cyan)'}; margin-top:1px;">
        <i data-lucide="${type === 'error' ? 'alert-triangle' : type === 'success' ? 'check-circle' : 'info'}"></i>
      </div>
      <div style="flex:1;">
        <div style="font-size:12px; font-weight:700; color:var(--text-primary); margin-bottom:2px;">${title}</div>
        <div style="font-size:11px; color:var(--text-secondary); line-height:1.3;">${message}</div>
      </div>
    `;

    container.appendChild(toast);
    if (window.lucide) lucide.createIcons();

    setTimeout(() => {
      toast.style.transform = 'translateX(0)';
      toast.style.opacity = '1';
    }, 10);

    setTimeout(() => {
      toast.style.transform = 'translateX(120%)';
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 300);
    }, 4500);
  }

  function playSoundChime(type) {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'boot') {
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
        osc.start();
        osc.stop(ctx.currentTime + 0.5);
      }
    } catch (e) {}
  }

  function togglePopover(popoverId) {
    const popover = document.getElementById(popoverId);
    if (!popover) return;

    ['calendar-popover', 'wifi-popover', 'battery-popover', 'tray-popover'].forEach(id => {
      if (id !== popoverId) closePopover(id);
    });

    if (popover.classList.contains('hidden')) {
      popover.classList.remove('hidden');

      let btnId = '';
      if (popoverId === 'tray-popover') btnId = 'system-tray-btn';
      if (popoverId === 'wifi-popover') btnId = 'wifi-btn';
      if (popoverId === 'battery-popover') btnId = 'battery-btn';
      if (popoverId === 'calendar-popover') btnId = 'clock-widget';

      const btn = document.getElementById(btnId);
      if (btn) {
        const rect = btn.getBoundingClientRect();
        const popoverWidth = popoverId === 'tray-popover' ? 220 : (popoverId === 'calendar-popover' ? 340 : (popover.offsetWidth || 260));
        popover.style.position = 'fixed';
        popover.style.top = `${rect.bottom + 4}px`;
        popover.style.left = `${Math.max(10, rect.right - popoverWidth)}px`;
        popover.style.right = 'auto';
        popover.style.zIndex = '100005';
      }

      if (popoverId === 'calendar-popover') renderCalendarGrid();
      if (popoverId === 'wifi-popover') renderWifiList();
    } else {
      popover.classList.add('hidden');
    }
  }

  function closePopover(popoverId) {
    const popover = document.getElementById(popoverId);
    if (popover) popover.classList.add('hidden');
  }

  function toggleEnergySaver(btnEl) {
    if (!btnEl) return;
    btnEl.classList.toggle('active');
  }

  function toggleAirplaneMode(btnEl) {
    if (!btnEl) return;
    btnEl.classList.toggle('active');
  }

  function setVolume(val) {}

  // 3-Level Navigable Calendar Engine (Days -> 12 Months -> 12 Years Decade)
  function renderCalendarGrid() {
    const gridEl = document.getElementById('calendar-days-grid');
    const monthYearEl = document.getElementById('calendar-month-year');
    if (!gridEl) return;

    const now = new Date();
    const todayYear = now.getFullYear();
    const todayMonth = now.getMonth();
    const todayDate = now.getDate();

    if (calendarViewMode === 'days') {
      const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
      if (monthYearEl) {
        monthYearEl.innerHTML = `
          <button class="notepad-btn" style="padding:2px 8px; font-size:11px;" onclick="event.stopPropagation(); BaganOS.prevCalendarPage()">&lt;</button>
          <span style="cursor:pointer; font-weight:700; color:var(--accent-cyan); font-size:14px;" onclick="event.stopPropagation(); BaganOS.switchCalendarView('months')" title="Click to view all 12 months">${monthNames[calendarSelectedMonth]} ${calendarSelectedYear}</span>
          <button class="notepad-btn" style="padding:2px 8px; font-size:11px;" onclick="event.stopPropagation(); BaganOS.nextCalendarPage()">&gt;</button>
        `;
      }

      gridEl.style.display = 'grid';
      gridEl.style.gridTemplateColumns = 'repeat(7, 1fr)';
      gridEl.style.gap = '8px 2px';
      gridEl.style.justifyItems = 'center';

      const firstDay = new Date(calendarSelectedYear, calendarSelectedMonth, 1).getDay();
      const daysInMonth = new Date(calendarSelectedYear, calendarSelectedMonth + 1, 0).getDate();

      let html = '';
      const dayNames = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
      dayNames.forEach(d => {
        html += `<div style="font-size:11px; font-weight:700; color:var(--text-muted); text-align:center; height:28px; display:flex; align-items:center; justify-content:center;">${d}</div>`;
      });

      for (let i = 0; i < firstDay; i++) html += `<div></div>`;

      for (let day = 1; day <= daysInMonth; day++) {
        const isToday = (day === todayDate && calendarSelectedMonth === todayMonth && calendarSelectedYear === todayYear);
        html += `
          <div style="width:32px; height:32px; aspect-ratio:1/1; flex-shrink:0; border-radius:50%; font-size:12px; font-weight:${isToday ? '800' : '500'}; display:flex; align-items:center; justify-content:center; box-sizing:border-box; ${isToday ? 'background:var(--accent-cyan); color:#000; box-shadow:0 0 12px rgba(0,242,254,0.7);' : 'color:var(--text-primary); cursor:pointer;'}" onclick="event.stopPropagation(); BaganOS.selectCalendarDay(${day})">
            ${day}
          </div>
        `;
      }
      gridEl.innerHTML = html;

    } else if (calendarViewMode === 'months') {
      if (monthYearEl) {
        monthYearEl.innerHTML = `
          <button class="notepad-btn" style="padding:2px 8px; font-size:11px;" onclick="event.stopPropagation(); BaganOS.prevCalendarPage()">&lt;</button>
          <span style="cursor:pointer; font-weight:700; color:var(--accent-cyan); font-size:14px;" onclick="event.stopPropagation(); BaganOS.switchCalendarView('years')" title="Click to view decade years">${calendarSelectedYear}</span>
          <button class="notepad-btn" style="padding:2px 8px; font-size:11px;" onclick="event.stopPropagation(); BaganOS.nextCalendarPage()">&gt;</button>
        `;
      }

      gridEl.style.display = 'grid';
      gridEl.style.gridTemplateColumns = 'repeat(3, 1fr)';
      gridEl.style.gap = '12px 10px';
      gridEl.style.justifyItems = 'stretch';

      const shortMonths = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      let html = '';
      shortMonths.forEach((m, idx) => {
        const isCurrentMonth = (idx === todayMonth && calendarSelectedYear === todayYear);
        const isSelectedMonth = (idx === calendarSelectedMonth);
        html += `
          <div style="padding:14px 6px; border-radius:var(--radius-md); text-align:center; font-size:13px; font-weight:${isSelectedMonth ? '700' : '500'}; cursor:pointer; background:${isSelectedMonth ? 'rgba(0,242,254,0.22)' : 'rgba(255,255,255,0.04)'}; border:1px solid ${isSelectedMonth ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.1)'}; color:${isSelectedMonth ? 'var(--accent-cyan)' : 'var(--text-primary)'}; transition:all 0.2s;" onclick="event.stopPropagation(); BaganOS.selectCalendarMonth(${idx})">
            ${m}
          </div>
        `;
      });
      gridEl.innerHTML = html;

    } else if (calendarViewMode === 'years') {
      const startDecade = Math.floor(calendarSelectedYear / 10) * 10 - 1;
      const endDecade = startDecade + 11;
      if (monthYearEl) {
        monthYearEl.innerHTML = `
          <button class="notepad-btn" style="padding:2px 8px; font-size:11px;" onclick="event.stopPropagation(); BaganOS.prevCalendarPage()">&lt;</button>
          <span style="font-weight:700; color:var(--accent-cyan); font-size:14px;">${startDecade} - ${endDecade}</span>
          <button class="notepad-btn" style="padding:2px 8px; font-size:11px;" onclick="event.stopPropagation(); BaganOS.nextCalendarPage()">&gt;</button>
        `;
      }

      gridEl.style.display = 'grid';
      gridEl.style.gridTemplateColumns = 'repeat(3, 1fr)';
      gridEl.style.gap = '12px 10px';
      gridEl.style.justifyItems = 'stretch';

      let html = '';
      for (let y = startDecade; y <= endDecade; y++) {
        const isCurrentYear = (y === todayYear);
        const isSelectedYear = (y === calendarSelectedYear);
        html += `
          <div style="padding:14px 6px; border-radius:var(--radius-md); text-align:center; font-size:13px; font-weight:${isSelectedYear ? '700' : '500'}; cursor:pointer; background:${isSelectedYear ? 'rgba(0,242,254,0.22)' : 'rgba(255,255,255,0.04)'}; border:1px solid ${isSelectedYear ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.1)'}; color:${isSelectedYear ? 'var(--accent-cyan)' : 'var(--text-primary)'}; transition:all 0.2s;" onclick="event.stopPropagation(); BaganOS.selectCalendarYear(${y})">
            ${y}
          </div>
        `;
      }
      gridEl.innerHTML = html;
    }
  }

  function switchCalendarView(mode) {
    calendarViewMode = mode;
    renderCalendarGrid();
  }

  function selectCalendarMonth(monthIdx) {
    calendarSelectedMonth = monthIdx;
    calendarViewMode = 'days';
    renderCalendarGrid();
  }

  function selectCalendarYear(yearNum) {
    calendarSelectedYear = yearNum;
    calendarViewMode = 'months';
    renderCalendarGrid();
  }

  function selectCalendarDay(dayNum) {
    renderCalendarGrid();
  }

  function prevCalendarPage() {
    if (calendarViewMode === 'days') {
      calendarSelectedMonth--;
      if (calendarSelectedMonth < 0) {
        calendarSelectedMonth = 11;
        calendarSelectedYear--;
      }
    } else if (calendarViewMode === 'months') {
      calendarSelectedYear--;
    } else if (calendarViewMode === 'years') {
      calendarSelectedYear -= 10;
    }
    renderCalendarGrid();
  }

  function nextCalendarPage() {
    if (calendarViewMode === 'days') {
      calendarSelectedMonth++;
      if (calendarSelectedMonth > 11) {
        calendarSelectedMonth = 0;
        calendarSelectedYear++;
      }
    } else if (calendarViewMode === 'months') {
      calendarSelectedYear++;
    } else if (calendarViewMode === 'years') {
      calendarSelectedYear += 10;
    }
    renderCalendarGrid();
  }

  function renderWifiList() {
    const listEl = document.getElementById('wifi-networks-list');
    if (!listEl) return;

    listEl.innerHTML = wifiNetworks.map(net => `
      <div style="display:flex; justify-content:space-between; align-items:center; padding:6px 8px; border-radius:var(--radius-sm); background:${net.name === activeWifiNetwork ? 'rgba(0,242,254,0.15)' : 'rgba(255,255,255,0.04)'}; border:1px solid ${net.name === activeWifiNetwork ? 'var(--accent-cyan)' : 'transparent'}; margin-bottom:4px; cursor:pointer;" onclick="BaganOS.selectWifi('${net.name}')">
        <div style="display:flex; align-items:center; gap:6px;">
          <i data-lucide="wifi" style="width:13px; height:13px; color:${net.name === activeWifiNetwork ? 'var(--accent-cyan)' : 'var(--text-secondary)'};"></i>
          <div>
            <div style="font-size:11px; font-weight:600;">${net.name}</div>
            <div style="font-size:9px; color:var(--text-muted);">${net.name === activeWifiNetwork ? 'Connected • 540 Mbps' : 'Saved'}</div>
          </div>
        </div>
        <span style="font-size:10px; color:var(--text-muted);">${net.signal}</span>
      </div>
    `).join('');
    if (window.lucide) lucide.createIcons();
  }

  function selectWifi(name) {
    activeWifiNetwork = name;
    wifiNetworks.forEach(net => net.connected = (net.name === name));
    renderWifiList();
    const wifiTextEl = document.getElementById('wifi-btn');
    if (wifiTextEl) wifiTextEl.title = `Network: Connected (${name})`;
  }

  function setPowerMode(mode) {
    activePowerMode = mode;
    document.querySelectorAll('.power-mode-btn').forEach(btn => btn.classList.remove('active-tab'));
    const btn = document.getElementById(`power-mode-${mode}`);
    if (btn) btn.classList.add('active-tab');

    const statusEl = document.getElementById('power-mode-desc');
    if (statusEl) {
      if (mode === 'eco') statusEl.textContent = "Eco Mode: Battery saver active, CPU throttled for maximum battery life.";
      if (mode === 'balanced') statusEl.textContent = "Balanced Mode: Standard power profile for everyday performance.";
      if (mode === 'turbo') statusEl.textContent = "Turbo Mode: High performance unlocked, maximum CPU clock frequency.";
    }
  }

  function setBrightness(val) {
    const desktop = document.getElementById('desktop');
    if (desktop) {
      const opacity = val / 100;
      desktop.style.filter = `brightness(${opacity})`;
    }
  }

  function toggleLauncher() {
    const launcher = document.getElementById('app-launcher');
    if (launcher) launcher.classList.toggle('hidden');
  }

  function closeLauncher(e) {
    if (e.target.id === 'app-launcher') {
      document.getElementById('app-launcher').classList.add('hidden');
    }
  }

  function setWallpaper(wallpaperClass) {
    document.body.className = `theme-default ${wallpaperClass}`;
  }

  function refreshDesktop() {
    window.location.reload();
  }

  function getFile(path) { return vfs[path] || null; }
  function saveFile(path, content) { vfs[path] = { type: "file", content: content }; }
  function getUptime() { return "03:45:12"; }

  function escapeHtml(str) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  return {
    init,
    notify,
    playSoundChime,
    getDaemons: () => daemons,
    getCurrentWorkspace: () => currentWorkspace,
    switchWorkspace,
    toggleSpotlight,
    renderSpotlightResults,
    lockSession,
    unlockSession,
    selectDesktopIcon,
    toggleLanguage,
    setSystemFont,
    createNewFolder,
    copyItem,
    cutItem,
    pasteItem,
    deleteSelectedItemFromDesktop,
    openSelectedDesktopItem,
    deleteItem,
    showSubmenu,
    hideSubmenu,
    hideAllSubmenus,
    setDesktopIconSize,
    toggleDesktopIcons,
    sortDesktopIcons,
    toggleTrayPopover: () => togglePopover('tray-popover'),
    toggleCalendarPopover: () => togglePopover('calendar-popover'),
    toggleWifiPopover: () => togglePopover('wifi-popover'),
    toggleBatteryPopover: () => togglePopover('battery-popover'),
    toggleEnergySaver,
    toggleAirplaneMode,
    selectWifi,
    setPowerMode,
    setBrightness,
    setVolume,
    toggleLauncher,
    closeLauncher,
    setWallpaper,
    refreshDesktop,
    getFile,
    saveFile,
    getUptime,
    switchCalendarView,
    selectCalendarMonth,
    selectCalendarYear,
    selectCalendarDay,
    prevCalendarPage,
    nextCalendarPage
  };
})();
