/* ==========================================================================
   BAGAN OS - WINDOW MANAGER ENGINE (PERFECT MOUSE OFFSET DRAG LOCK v3.0)
   ========================================================================== */

const WindowManager = (function () {
  let windows = {};
  let zIndexCounter = 100;
  let activeWindowId = null;
  let isDragging = false;
  let dragWinId = null;
  let dragOffsetX = 0;
  let dragOffsetY = 0;

  // Standard System App Module Configs
  const defaultConfigs = {
    myspace: { title: "My Space", icon: "monitor", width: 920, height: 560, appModule: "ExplorerApp" },
    explorer: { title: "My Space - File Manager", icon: "folder-open", width: 920, height: 560, appModule: "ExplorerApp" },
    deepseek_ai: { title: "Bagan AI Engine (Ollama Free Models)", icon: "bot", width: 880, height: 580, appModule: "BaganAIApp" },
    sys_tweak: { title: "Bagan System Tweaker", icon: "sliders", width: 860, height: 540, appModule: "SystemTweakApp" },
    bagan_archiver: { title: "Bagan Archiver Pro (WinRAR)", icon: "archive", width: 880, height: 540, appModule: "ArchiverApp" },
    terminal: { title: "Bagan Shell Terminal", icon: "terminal", width: 780, height: 480, appModule: "TerminalApp" },
    code_ide: { title: "Bagan Code Studio IDE", icon: "code-2", width: 960, height: 580, appModule: "CodeIDEApp" },
    browser: { title: "Web Browser", icon: "globe", width: 960, height: 580, appModule: "BrowserApp" },
    sysmon: { title: "System Monitor", icon: "activity", width: 860, height: 520, appModule: "SysMonApp" },
    settings: { title: "System Settings", icon: "settings", width: 840, height: 540, appModule: "SettingsApp" },
    notepad: { title: "Bagan Notes", icon: "file-text", width: 740, height: 480, appModule: "NotepadApp" },
    calculator: { title: "Calculator", icon: "calculator", width: 360, height: 460, appModule: "CalculatorApp" },
    snake_game: { title: "Cyber Snake 2026", icon: "gamepad-2", width: 620, height: 500, appModule: "SnakeGameApp" },
    media_viewer: { title: "Media Player", icon: "image", width: 840, height: 540, appModule: "MediaViewerApp" },
    music_player: { title: "Music Player", icon: "music", width: 820, height: 500, appModule: "MusicPlayerApp" },
    clock_app: { title: "World Clock & Stopwatch", icon: "clock", width: 720, height: 480, appModule: "ClockApp" },
    appstore: { title: "Bagan App Store", icon: "shopping-bag", width: 920, height: 560, appModule: "AppStoreApp" },
    gimp_linux: { title: "GIMP Image Editor (Linux Subsystem)", icon: "palette", width: 960, height: 600, appModule: "AppStoreApp" },
    vlc_linux: { title: "VLC Media Player (Linux Subsystem)", icon: "video", width: 880, height: 520, appModule: "AppStoreApp" },
    npp_win: { title: "Notepad++ v8.6 (Windows WINE Engine)", icon: "file-code-2", width: 860, height: 540, appModule: "AppStoreApp" },
    photoshop_win: { title: "Adobe Photoshop CS6 (Windows WINE Engine)", icon: "image", width: 960, height: 600, appModule: "AppStoreApp" },
    rufus_win: { title: "Rufus USB Creator (Windows WINE Engine)", icon: "hard-drive", width: 840, height: 520, appModule: "AppStoreApp" }
  };

  function init() {
    setupDragListeners();
  }

  function openApp(appKey, params = {}) {
    const config = defaultConfigs[appKey];
    if (!config) return;

    if (windows[appKey]) {
      const winEl = document.getElementById(`window-${appKey}`);
      if (winEl) {
        if (windows[appKey].minimized) {
          restoreWindow(appKey);
        }
        focusWindow(appKey);
        return;
      }
    }

    createWindow(appKey, config, params);
  }

  function resolveAppModule(moduleName) {
    if (window[moduleName]) return window[moduleName];
    try {
      return eval(moduleName);
    } catch (e) {
      return null;
    }
  }

  function createWindow(appKey, config, params) {
    const winContainer = document.getElementById('window-container');
    if (!winContainer) return;

    const winId = appKey;
    zIndexCounter++;

    // Calculate center screen positioning inside window-container (top: 38px)
    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;
    const initialWidth = Math.min(config.width, screenWidth - 40);
    const initialHeight = Math.min(config.height, screenHeight - 120);
    const initialLeft = Math.max(20, (screenWidth - initialWidth) / 2 + (Object.keys(windows).length * 20));
    const initialTop = Math.max(10, (screenHeight - initialHeight - 38) / 2 - 20 + (Object.keys(windows).length * 15));

    const currentWS = window.BaganOS ? BaganOS.getCurrentWorkspace() : 1;

    windows[winId] = {
      id: winId,
      title: config.title,
      icon: config.icon,
      width: initialWidth,
      height: initialHeight,
      left: initialLeft,
      top: initialTop,
      zIndex: zIndexCounter,
      minimized: false,
      maximized: false,
      workspace: currentWS,
      savedState: null
    };

    const win = document.createElement('div');
    win.id = `window-${winId}`;
    win.className = `window focused`;
    win.style.cssText = `
      width: ${initialWidth}px;
      height: ${initialHeight}px;
      left: ${initialLeft}px;
      top: ${initialTop}px;
      z-index: ${zIndexCounter};
    `;

    win.innerHTML = `
      <div class="window-header" onmousedown="WindowManager.startDragWindow(event, '${winId}')" ondblclick="WindowManager.toggleMaximize('${winId}')">
        <div class="window-title">
          <i data-lucide="${config.icon}" class="win-title-icon"></i>
          <span class="win-title-text">${config.title}</span>
        </div>
        <div class="window-controls bagan-controls">
          <button class="control-btn btn-minimize" onclick="WindowManager.minimizeWindow('${winId}')" title="Minimize">
            <span class="ctrl-icon">-</span>
          </button>
          <button class="control-btn btn-maximize" onclick="WindowManager.toggleMaximize('${winId}')" title="Maximize Screen">
            <span class="ctrl-icon">□</span>
          </button>
          <button class="control-btn btn-close" onclick="WindowManager.closeWindow('${winId}')" title="Close Window">
            <span class="ctrl-icon">✕</span>
          </button>
        </div>
      </div>
      <div class="window-body" id="body-${winId}"></div>
    `;

    win.addEventListener('mousedown', () => focusWindow(winId));
    winContainer.appendChild(win);

    if (window.lucide) lucide.createIcons();

    // Mount App Module Content
    const bodyEl = document.getElementById(`body-${winId}`);
    const appMod = resolveAppModule(config.appModule);
    if (bodyEl && appMod) {
      if (typeof appMod.init === 'function') {
        appMod.init(bodyEl, params);
      } else if (typeof appMod.render === 'function') {
        appMod.render(bodyEl, params);
      }
    }

    updateActiveAppTitle(config.title);
    updateDockIndicator(winId, true);
    focusWindow(winId);
  }

  function startDragWindow(e, winId) {
    if (e.target.closest('.window-controls')) return;

    const winState = windows[winId];
    if (!winState) return;

    if (winState.maximized) {
      unmaximizeWindow(winId);
      
      const mouseX = e.clientX;
      const restoredWidth = winState.width || 860;
      let newLeft = mouseX - restoredWidth / 2;
      if (newLeft < 0) newLeft = 0;
      if (newLeft + restoredWidth > window.innerWidth) newLeft = window.innerWidth - restoredWidth;

      const containerY = Math.max(0, e.clientY - 38 - 15);
      const winEl = document.getElementById(`window-${winId}`);
      if (winEl) {
        winEl.style.left = `${newLeft}px`;
        winEl.style.top = `${containerY}px`;
      }
      winState.left = newLeft;
      winState.top = containerY;
    }

    isDragging = true;
    dragWinId = winId;
    focusWindow(winId);

    const winEl = document.getElementById(`window-${dragWinId}`);
    if (winEl) {
      winEl.classList.add('is-dragging');
      document.body.classList.add('is-dragging-window');
      const rect = winEl.getBoundingClientRect();
      // Store exact offset of cursor relative to window's bounding box
      dragOffsetX = e.clientX - rect.left;
      dragOffsetY = e.clientY - rect.top;
    }
  }

  function setupDragListeners() {
    document.addEventListener('mousemove', (e) => {
      if (!isDragging || !dragWinId) return;

      const winEl = document.getElementById(`window-${dragWinId}`);
      if (!winEl) return;

      let targetScreenX = e.clientX - dragOffsetX;
      let targetScreenY = e.clientY - dragOffsetY;

      // Restrict top edge so window cannot go above Top Bar (38px)
      targetScreenY = Math.max(38, Math.min(targetScreenY, window.innerHeight - 60));
      targetScreenX = Math.max(-200, Math.min(targetScreenX, window.innerWidth - 100));

      // Container Y adjustment (window-container is at top: 38px)
      const containerY = targetScreenY - 38;

      winEl.style.left = `${targetScreenX}px`;
      winEl.style.top = `${containerY}px`;

      if (windows[dragWinId]) {
        windows[dragWinId].left = targetScreenX;
        windows[dragWinId].top = containerY;
      }
    });

    document.addEventListener('mouseup', () => {
      if (isDragging && dragWinId) {
        const winEl = document.getElementById(`window-${dragWinId}`);
        if (winEl) winEl.classList.remove('is-dragging');
      }
      isDragging = false;
      dragWinId = null;
      document.body.classList.remove('is-dragging-window');
    });
  }

  function focusWindow(winId) {
    if (!windows[winId]) return;

    Object.keys(windows).forEach(id => {
      const el = document.getElementById(`window-${id}`);
      if (el) el.classList.remove('focused');
    });

    zIndexCounter++;
    windows[winId].zIndex = zIndexCounter;

    const winEl = document.getElementById(`window-${winId}`);
    if (winEl) {
      winEl.style.zIndex = zIndexCounter;
      winEl.classList.add('focused');
    }

    activeWindowId = winId;
    updateActiveAppTitle(windows[winId].title);
  }

  function maximizeWindow(winId) {
    const winState = windows[winId];
    const winEl = document.getElementById(`window-${winId}`);
    if (!winState || !winEl) return;

    winState.savedState = {
      left: winEl.style.left,
      top: winEl.style.top,
      width: winEl.style.width,
      height: winEl.style.height
    };

    winState.maximized = true;
    winEl.classList.add('maximized');
    
    winEl.style.top = '0px';
    winEl.style.left = '0px';
    winEl.style.width = '100vw';
    winEl.style.height = 'calc(100vh - 38px - 64px)';
    winEl.style.borderRadius = '0px';
    winEl.style.borderTop = 'none';

    focusWindow(winId);
  }

  function unmaximizeWindow(winId) {
    const winState = windows[winId];
    const winEl = document.getElementById(`window-${winId}`);
    if (!winState || !winEl || !winState.maximized) return;

    winState.maximized = false;
    winEl.classList.remove('maximized');

    if (winState.savedState) {
      winEl.style.left = winState.savedState.left;
      winEl.style.top = winState.savedState.top;
      winEl.style.width = winState.savedState.width;
      winEl.style.height = winState.savedState.height;
    } else {
      winEl.style.width = `${winState.width}px`;
      winEl.style.height = `${winState.height}px`;
    }
    winEl.style.borderRadius = 'var(--radius-lg)';
    winEl.style.borderTop = '1px solid rgba(255, 255, 255, 0.12)';
  }

  function toggleMaximize(winId) {
    if (windows[winId] && windows[winId].maximized) {
      unmaximizeWindow(winId);
    } else {
      maximizeWindow(winId);
    }
  }

  function minimizeWindow(winId) {
    const winEl = document.getElementById(`window-${winId}`);
    if (!winEl || !windows[winId]) return;

    windows[winId].minimized = true;
    winEl.classList.add('minimized');
    updateDockIndicator(winId, true);
  }

  function restoreWindow(winId) {
    const winEl = document.getElementById(`window-${winId}`);
    if (!winEl || !windows[winId]) return;

    windows[winId].minimized = false;
    winEl.classList.remove('minimized');
    focusWindow(winId);
  }

  function closeWindow(winId) {
    const winEl = document.getElementById(`window-${winId}`);
    if (winEl) winEl.remove();

    delete windows[winId];
    updateDockIndicator(winId, false);

    const remainingWinIds = Object.keys(windows);
    if (remainingWinIds.length > 0) {
      focusWindow(remainingWinIds[remainingWinIds.length - 1]);
    } else {
      updateActiveAppTitle("Desktop");
    }
  }

  function arrangeCascade() {
    const winIds = Object.keys(windows).filter(id => !windows[id].minimized);
    let offset = 40;

    winIds.forEach((id, index) => {
      const winEl = document.getElementById(`window-${id}`);
      if (winEl) {
        if (windows[id].maximized) unmaximizeWindow(id);
        winEl.style.left = `${offset + index * 30}px`;
        winEl.style.top = `${offset + index * 30}px`;
        windows[id].left = offset + index * 30;
        windows[id].top = offset + index * 30;
      }
    });
  }

  function switchWorkspaceVisibility(workspaceNum) {
    let hasVisibleFocusedWindow = false;

    Object.keys(windows).forEach(id => {
      const winEl = document.getElementById(`window-${id}`);
      if (winEl) {
        if (windows[id].workspace !== workspaceNum) {
          winEl.style.display = 'none';
        } else if (!windows[id].minimized) {
          winEl.style.display = 'flex';
          focusWindow(id);
          hasVisibleFocusedWindow = true;
        }
      }
    });

    if (!hasVisibleFocusedWindow) {
      updateActiveAppTitle(`Desktop (Workspace ${workspaceNum})`);
    }
  }

  function updateActiveAppTitle(title) {
    const titleEl = document.getElementById('active-app-name');
    if (titleEl) titleEl.textContent = title;
  }

  function updateDockIndicator(appKey, isRunning) {
    const dockItem = document.querySelector(`.dock-item[data-app="${appKey}"]`);
    if (dockItem) {
      if (isRunning) {
        dockItem.classList.add('running');
      } else {
        dockItem.classList.remove('running');
      }
    }
  }

  return {
    init,
    openApp,
    startDragWindow,
    toggleMaximize,
    minimizeWindow,
    restoreWindow,
    closeWindow,
    arrangeCascade,
    switchWorkspaceVisibility
  };
})();

document.addEventListener('DOMContentLoaded', () => WindowManager.init());
