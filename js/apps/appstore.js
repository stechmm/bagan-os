/* ==========================================================================
   BAGAN OS - UNIVERSAL APP STORE & DUAL COMPATIBILITY ENGINE (LINUX + WINDOWS v3.0)
   ========================================================================== */

const AppStoreApp = (function () {
  let currentCategory = "all";
  let installedApps = new Set([
    "myspace", "deepseek_ai", "bagan_archiver", "sys_tweak", "media_viewer", 
    "music_player", "browser", "clock_app", "code_ide", "terminal", "explorer", "sysmon", "notepad"
  ]);

  const appCatalog = [
    {
      id: "deepseek_ai",
      name: "Bagan AI Engine",
      category: "ai",
      developer: "Bagan AI Labs & Ollama",
      version: "v3.0 Ultra",
      rating: "5.0 ★",
      icon: "bot",
      glowClass: "cyan-glow",
      description: "Built-in free AI engine powered by Ollama Open Models (DeepSeek-R1, Llama 3.1, Qwen 2.5). Zero Account Required.",
      installed: true,
      render: (body, params) => BaganAIApp.init(body, params)
    },
    // WINDOWS APPS (.EXE VIA BAGAN WINE ENGINE)
    {
      id: "npp_win",
      name: "Notepad++ (Windows .exe)",
      category: "windows",
      developer: "Don Ho (Wine 9.0 Engine)",
      version: "v8.6.2",
      rating: "4.9 ★",
      icon: "file-code-2",
      glowClass: "green-glow",
      description: "Popular Windows text & source code editor running via Bagan WINE 9.0 Compatibility Layer.",
      installed: true,
      render: (body) => {
        body.innerHTML = `
          <div style="height:100%; display:flex; flex-direction:column; background:#181e2b; color:#fff; padding:18px;">
            <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid rgba(255,255,255,0.1); padding-bottom:12px; margin-bottom:16px;">
              <div style="display:flex; align-items:center; gap:10px;">
                <i data-lucide="file-code-2" style="color:var(--accent-green); width:28px; height:28px;"></i>
                <div>
                  <h3 style="font-size:16px; font-weight:700; color:var(--accent-green);">Notepad++ v8.6 (Windows Executable)</h3>
                  <div style="font-size:11px; color:var(--text-secondary);">Binary: C:\\Program Files\\Notepad++\\notepad++.exe | Translator: WINE64 9.0 Pro</div>
                </div>
              </div>
              <span style="font-size:11px; background:rgba(0,242,254,0.15); color:var(--accent-cyan); padding:3px 10px; border-radius:12px; border:1px solid rgba(0,242,254,0.3);">WIN32/64 EXE RUNNING</span>
            </div>
            <div style="flex:1; background:#070a12; border:1px solid rgba(0,230,118,0.3); border-radius:var(--radius-md); padding:14px; display:flex; flex-direction:column;">
              <div style="font-size:12px; color:var(--accent-green); margin-bottom:8px; font-family:'JetBrains Mono', monospace;">// Notepad++ Windows Source Code Document</div>
              <textarea style="flex:1; background:transparent; border:none; outline:none; color:#00e676; font-family:'JetBrains Mono', monospace; font-size:13px; resize:none;" spellcheck="false">// Welcome to Notepad++ running on Bagan OS via WINE 9.0 Translator Engine!
#include <stdio.h>

int main() {
    printf("Bagan OS Universal App Execution Engine: Win32 PE Binary OK!\\n");
    return 0;
}</textarea>
            </div>
          </div>
        `;
        if (window.lucide) lucide.createIcons();
      }
    },
    {
      id: "photoshop_win",
      name: "Adobe Photoshop CS6 (Windows)",
      category: "windows",
      developer: "Adobe Systems (Wine 9.0 Engine)",
      version: "v13.0 Portable",
      rating: "5.0 ★",
      icon: "image",
      glowClass: "blue-glow",
      description: "Industry standard Windows photo editing suite running seamlessly via Bagan WINE Direct3D engine.",
      installed: true,
      render: (body) => {
        body.innerHTML = `
          <div style="height:100%; display:flex; flex-direction:column; background:#0a0f1d; color:#fff; padding:18px;">
            <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid rgba(255,255,255,0.1); padding-bottom:12px; margin-bottom:16px;">
              <div style="display:flex; align-items:center; gap:10px;">
                <i data-lucide="image" style="color:var(--accent-blue); width:28px; height:28px;"></i>
                <div>
                  <h3 style="font-size:16px; font-weight:700; color:var(--accent-blue);">Adobe Photoshop CS6 Extended (Windows PE)</h3>
                  <div style="font-size:11px; color:var(--text-secondary);">Binary: Photoshop.exe | Graphics Driver: OpenGL / Vulkan DirectX Pass-through</div>
                </div>
              </div>
              <span style="font-size:11px; background:rgba(0,242,254,0.15); color:var(--accent-cyan); padding:3px 10px; border-radius:12px; border:1px solid rgba(0,242,254,0.3);">WIN32 EXE RUNNING</span>
            </div>
            <div style="flex:1; border:2px dashed rgba(79,172,254,0.4); border-radius:var(--radius-md); display:flex; flex-direction:column; align-items:center; justify-content:center; gap:12px; background:rgba(0,0,0,0.4);">
              <i data-lucide="layers" style="width:54px; height:54px; color:var(--accent-blue); opacity:0.8;"></i>
              <div style="font-size:14px; font-weight:600; color:var(--accent-blue);">Photoshop CS6 Layers & Canvas Ready</div>
              <div style="font-size:12px; color:var(--text-muted);">Supports PSD, PNG, RAW, TIFF files with full pressure tablet support.</div>
            </div>
          </div>
        `;
        if (window.lucide) lucide.createIcons();
      }
    },
    {
      id: "rufus_win",
      name: "Rufus USB Creator (Windows)",
      category: "windows",
      developer: "Pete Batard (Wine Engine)",
      version: "v4.4.exe",
      rating: "4.8 ★",
      icon: "hard-drive",
      glowClass: "orange-glow",
      description: "Create bootable USB flash drives for Windows & Linux ISOs using native Windows .exe utility.",
      installed: false,
      render: (body, params) => SystemTweakApp.init(body, params)
    },

    // LINUX APPS (.DEB / .ELF VIA BAGAN WSL ENGINE)
    {
      id: "gimp_linux",
      name: "GIMP Image Editor (Linux)",
      category: "linux",
      developer: "GIMP GNU Project (Linux ELF)",
      version: "v2.10.36",
      rating: "4.9 ★",
      icon: "palette",
      glowClass: "purple-glow",
      description: "Professional open-source raster graphics editor running via Bagan Linux Subsystem.",
      installed: true,
      render: (body) => {
        body.innerHTML = `
          <div style="height:100%; display:flex; flex-direction:column; background:#121824; color:#fff; padding:18px;">
            <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid rgba(255,255,255,0.1); padding-bottom:12px; margin-bottom:16px;">
              <div style="display:flex; align-items:center; gap:10px;">
                <i data-lucide="palette" style="color:var(--accent-purple); width:28px; height:28px;"></i>
                <div>
                  <h3 style="font-size:16px; font-weight:700; color:var(--accent-purple);">GIMP 2.10 GNU Image Manipulator (Linux Subsystem)</h3>
                  <div style="font-size:11px; color:var(--text-secondary);">Executable: /usr/bin/gimp | Architecture: x86_64 ELF 64-bit</div>
                </div>
              </div>
              <span style="font-size:11px; background:rgba(0,230,118,0.15); color:var(--accent-green); padding:3px 10px; border-radius:12px; border:1px solid rgba(0,230,118,0.3);">LINUX ELF RUNNING</span>
            </div>
            <div style="flex:1; border:2px dashed rgba(157,78,221,0.4); border-radius:var(--radius-md); display:flex; flex-direction:column; align-items:center; justify-content:center; gap:12px; background:rgba(0,0,0,0.3);">
              <i data-lucide="image" style="width:54px; height:54px; color:var(--accent-purple); opacity:0.6;"></i>
              <div style="font-size:14px; font-weight:600;">GIMP Linux Workspace Active</div>
              <div style="font-size:12px; color:var(--text-muted);">Layers, Filters, Color Curves & Pyidaungsu Unicode Text Tool Ready.</div>
            </div>
          </div>
        `;
        if (window.lucide) lucide.createIcons();
      }
    },
    {
      id: "vlc_linux",
      name: "VLC Media Player (Linux)",
      category: "linux",
      developer: "VideoLAN Organization (Linux ELF)",
      version: "v3.0.20",
      rating: "5.0 ★",
      icon: "video",
      glowClass: "orange-glow",
      description: "Universal multimedia framework and player for Linux binaries.",
      installed: true,
      render: (body) => {
        body.innerHTML = `
          <div style="height:100%; display:flex; flex-direction:column; background:#0e1420; color:#fff; padding:18px;">
            <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid rgba(255,255,255,0.1); padding-bottom:12px; margin-bottom:16px;">
              <div style="display:flex; align-items:center; gap:10px;">
                <i data-lucide="video" style="color:var(--accent-orange); width:28px; height:28px;"></i>
                <div>
                  <h3 style="font-size:16px; font-weight:700; color:var(--accent-orange);">VLC Media Player (Linux Subsystem)</h3>
                  <div style="font-size:11px; color:var(--text-secondary);">Executable: /usr/bin/vlc | Hardware Acceleration: VAAPI / VDPAU</div>
                </div>
              </div>
              <span style="font-size:11px; background:rgba(0,230,118,0.15); color:var(--accent-green); padding:3px 10px; border-radius:12px; border:1px solid rgba(0,230,118,0.3);">LINUX ELF RUNNING</span>
            </div>
            <div style="flex:1; border:1px solid rgba(255,145,0,0.3); border-radius:var(--radius-md); background:#000; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:12px;">
              <i data-lucide="film" style="width:54px; height:54px; color:var(--accent-orange); opacity:0.8;"></i>
              <div style="font-size:14px; font-weight:600; color:var(--accent-orange);">VLC Media Pipeline Active</div>
              <div style="font-size:12px; color:var(--text-muted);">Supports 4K H.265/HEVC, AV1, MKV, MP4, FLAC streaming.</div>
            </div>
          </div>
        `;
        if (window.lucide) lucide.createIcons();
      }
    },
    {
      id: "vscode_linux",
      name: "VS Code for Linux",
      category: "linux",
      developer: "Microsoft / Linux Foundation",
      version: "v1.87.0",
      rating: "4.9 ★",
      icon: "code-2",
      glowClass: "cyan-glow",
      description: "Code editing redefined. Powerful source code editor for Linux environment.",
      installed: false,
      render: (body, params) => CodeIDEApp.init(body, params)
    },
    {
      id: "media_viewer",
      name: "Bagan Media Viewer",
      category: "utilities",
      developer: "Bagan Graphics Team",
      version: "v1.5.0",
      rating: "4.9 ★",
      icon: "image",
      glowClass: "cyan-glow",
      description: "High-resolution photo gallery, image zoom, rotation, and wallpaper changer.",
      installed: true,
      render: (body, params) => MediaViewerApp.init(body, params)
    },
    {
      id: "browser",
      name: "Bagan Mini Web Browser",
      category: "utilities",
      developer: "Bagan Web Team",
      version: "v3.0.0",
      rating: "4.7 ★",
      icon: "globe",
      glowClass: "green-glow",
      description: "Tabbed mini web browser with address bar, bookmarks, and web engine preview.",
      installed: true,
      render: (body, params) => BrowserApp.init(body, params)
    },
    {
      id: "calculator",
      name: "Bagan Calculator",
      category: "utilities",
      developer: "Bagan OS Tools",
      version: "v1.0.0",
      rating: "4.8 ★",
      icon: "calculator",
      glowClass: "orange-glow",
      description: "Standard & scientific calculator with calculation history log.",
      installed: true,
      render: (body, params) => CalculatorApp.init(body, params)
    },
    {
      id: "snake_game",
      name: "Cyber Snake 2026",
      category: "games",
      developer: "Bagan Arcade Studios",
      version: "v2.0.1",
      rating: "4.9 ★",
      icon: "gamepad-2",
      glowClass: "magenta-glow",
      description: "Classic neon snake arcade game with high score board and cyber audio.",
      installed: true,
      render: (body, params) => SnakeGameApp.init(body, params)
    }
  ];

  function init(containerEl, params) {
    render(containerEl);
  }

  function render(containerEl) {
    containerEl.innerHTML = `
      <div style="height:100%; display:flex; flex-direction:column; background:var(--bg-dark-base); color:var(--text-primary); padding:18px; overflow-y:auto;">
        
        <!-- Header -->
        <div style="margin-bottom:18px; border-bottom:1px solid rgba(255,255,255,0.08); padding-bottom:12px; display:flex; justify-content:space-between; align-items:center;">
          <div>
            <h3 style="font-size:16px; font-weight:700; color:var(--accent-magenta); display:flex; align-items:center; gap:8px;">
              <i data-lucide="shopping-bag"></i> Bagan OS Universal App Store (Linux + Windows Support)
            </h3>
            <div style="font-size:12px; color:var(--text-secondary); margin-top:2px;">Run native Bagan OS, Linux (.deb/.elf), and Windows (.exe/.msi) applications seamlessly.</div>
          </div>

          <!-- Search Filter Box -->
          <div style="display:flex; align-items:center; gap:6px; background:rgba(0,0,0,0.3); border:1px solid rgba(255,255,255,0.12); padding:6px 12px; border-radius:var(--radius-md); width:230px;">
            <i data-lucide="search" style="width:14px; height:14px; color:var(--text-muted);"></i>
            <input type="text" placeholder="Search .exe, .deb, Linux, Windows..." style="background:transparent; border:none; outline:none; color:#fff; font-size:12px; width:100%;" oninput="AppStoreApp.filterApps(this.value)">
          </div>
        </div>

        <!-- Category Tabs Bar (Dedicated Windows & Linux Tabs!) -->
        <div style="display:flex; gap:8px; margin-bottom:18px;">
          <button class="notepad-btn ${currentCategory === 'all' ? 'active-tab' : ''}" onclick="AppStoreApp.setCategory('all')">All Apps</button>
          <button class="notepad-btn ${currentCategory === 'windows' ? 'active-tab' : ''}" style="color:var(--accent-cyan); border-color:rgba(0,242,254,0.4);" onclick="AppStoreApp.setCategory('windows')"><i data-lucide="monitor"></i> 🪟 Windows (.exe / WINE 9.0)</button>
          <button class="notepad-btn ${currentCategory === 'linux' ? 'active-tab' : ''}" style="color:var(--accent-green); border-color:rgba(0,230,118,0.4);" onclick="AppStoreApp.setCategory('linux')"><i data-lucide="terminal"></i> 🐧 Linux (.deb / WSL)</button>
          <button class="notepad-btn ${currentCategory === 'ai' ? 'active-tab' : ''}" onclick="AppStoreApp.setCategory('ai')">AI Tools</button>
          <button class="notepad-btn ${currentCategory === 'utilities' ? 'active-tab' : ''}" onclick="AppStoreApp.setCategory('utilities')">Utilities</button>
          <button class="notepad-btn ${currentCategory === 'games' ? 'active-tab' : ''}" onclick="AppStoreApp.setCategory('games')">Games</button>
        </div>

        <!-- Catalog Items Grid -->
        <div id="store-app-grid" style="flex:1;">
          ${renderAppGrid()}
        </div>

      </div>
    `;

    if (window.lucide) lucide.createIcons();
  }

  function setCategory(cat) {
    currentCategory = cat;
    refresh();
  }

  function filterApps(query) {
    const grid = document.getElementById('store-app-grid');
    if (grid) {
      grid.innerHTML = renderAppGrid(query);
      if (window.lucide) lucide.createIcons();
    }
  }

  function renderAppGrid(filterQuery = "") {
    const q = filterQuery.toLowerCase();
    const filtered = appCatalog.filter(app => {
      const matchCategory = (currentCategory === "all" || app.category === currentCategory);
      const matchSearch = app.name.toLowerCase().includes(q) || app.description.toLowerCase().includes(q);
      return matchCategory && matchSearch;
    });

    if (filtered.length === 0) {
      return '<div style="color:var(--text-muted); padding:30px; text-align:center;">No apps found matching your query.</div>';
    }

    return `
      <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(280px, 1fr)); gap:14px;">
        ${filtered.map(app => `
          <div style="background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.08); border-radius:var(--radius-md); padding:14px; display:flex; flex-direction:column; justify-content:space-between; transition:transform 0.2s;" class="app-store-card">
            <div style="display:flex; gap:12px; margin-bottom:10px;">
              <div class="icon-wrapper ${app.glowClass}" style="width:48px; height:48px; flex-shrink:0;">
                <i data-lucide="${app.icon}"></i>
              </div>
              <div>
                <div style="font-weight:600; font-size:14px;">${app.name}</div>
                <div style="font-size:11px; color:var(--text-muted);">${app.developer} • ${app.rating}</div>
                <div style="font-size:10px; color:var(--accent-cyan);">${app.version}</div>
              </div>
            </div>

            <p style="font-size:12px; color:var(--text-secondary); margin-bottom:14px; line-height:1.4; flex:1;">${app.description}</p>

            <div style="display:flex; justify-content:space-between; align-items:center;">
              <span style="font-size:11px; color:var(--accent-green); font-weight:bold;">UNIVERSAL RUNNER</span>
              <button class="notepad-btn" style="${installedApps.has(app.id) ? 'background:rgba(255,255,255,0.1); color:var(--text-secondary);' : 'background:var(--accent-cyan); color:#000; font-weight:bold;'}" onclick="AppStoreApp.toggleInstall('${app.id}')">
                ${installedApps.has(app.id) ? 'Open App' : 'Install Universal App'}
              </button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function toggleInstall(appId) {
    const app = appCatalog.find(a => a.id === appId);
    if (!app) return;

    if (installedApps.has(appId)) {
      WindowManager.openApp(appId);
    } else {
      installedApps.add(appId);
      BaganOS.notify("Universal App Installed", `${app.name} installed successfully via Bagan Universal Execution Engine!`, "success");
      refresh();
    }
  }

  function refresh() {
    const container = document.querySelector('#window-appstore .window-body');
    if (container) render(container);
  }

  return {
    init,
    setCategory,
    filterApps,
    toggleInstall,
    getCatalog: () => appCatalog
  };
})();

window.AppStoreApp = AppStoreApp;
