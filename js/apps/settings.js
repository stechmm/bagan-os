/* ==========================================================================
   BAGAN OS - LUXURY SYSTEM SETTINGS ENGINE & HARDWARE DRIVERS CENTER v3.0
   ========================================================================== */

const SettingsApp = (function () {
  let activeTab = "home";
  let activeDisplayMode = "extend";
  let activeResolution = "1920x1080";
  let activeRefreshRate = "60Hz";
  let pcName = "BAGAN-ENTERPRISE-PC";

  function init(containerEl, params) {
    activeTab = (params && params.tab) ? params.tab : "home";
    render(containerEl);
  }

  function render(containerEl) {
    containerEl.innerHTML = `
      <div style="height:100%; display:flex; flex-direction:column; background:var(--bg-dark-base); color:var(--text-primary); font-family:inherit;">
        
        <!-- Top Search Bar Header -->
        <div style="height:44px; background:rgba(0,0,0,0.35); border-bottom:1px solid rgba(255,255,255,0.08); display:flex; align-items:center; padding:0 16px; justify-content:space-between;">
          <div style="font-size:13px; font-weight:700; color:var(--text-primary); display:flex; align-items:center; gap:8px;">
            <i data-lucide="settings" style="color:var(--accent-cyan); width:16px; height:16px;"></i> Bagan OS System Settings
          </div>
          
          <div style="width:320px; display:flex; align-items:center; gap:8px; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.12); padding:4px 12px; border-radius:var(--radius-md);">
            <i data-lucide="search" style="width:14px; height:14px; color:var(--text-muted);"></i>
            <input type="text" placeholder="Find a setting (e.g. driver, docker, gpu, display)..." style="background:transparent; border:none; outline:none; color:#fff; font-size:12px; width:100%;" oninput="SettingsApp.filterSettings(this.value)">
          </div>
        </div>

        <!-- Main Body: Left Sidebar Pane & Main Content -->
        <div style="flex:1; display:flex; overflow:hidden;">
          
          <!-- Left Navigation Sidebar -->
          <div style="width:240px; background:rgba(0,0,0,0.4); border-right:1px solid rgba(255,255,255,0.08); padding:14px 10px; display:flex; flex-direction:column; gap:4px; overflow-y:auto;">
            
            <!-- User Profile Header Card -->
            <div style="display:flex; align-items:center; gap:10px; padding:10px; background:rgba(255,255,255,0.04); border-radius:var(--radius-md); border:1px solid rgba(255,255,255,0.08); margin-bottom:12px;">
              <div style="width:38px; height:38px; border-radius:50%; background:linear-gradient(135deg, var(--accent-cyan), var(--accent-purple)); display:flex; align-items:center; justify-content:center; color:#000; font-weight:800; font-size:16px; box-shadow:0 0 10px rgba(0,242,254,0.4);">
                ST
              </div>
              <div style="overflow:hidden;">
                <div style="font-size:12px; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">Shwe Tun</div>
                <div style="font-size:10px; color:var(--text-secondary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">shwetun@bagan-os.org</div>
              </div>
            </div>

            <!-- Categories Navigation Items -->
            <div class="sidebar-item ${activeTab==='home'?'active':''}" onclick="SettingsApp.switchTab('home', this)">
              <i data-lucide="home" style="color:var(--accent-gold);"></i>
              <span>Home Overview</span>
            </div>

            <div class="sidebar-item ${activeTab==='kernel_drivers'?'active':''}" onclick="SettingsApp.switchTab('kernel_drivers', this)">
              <i data-lucide="cpu" style="color:var(--accent-green);"></i>
              <span>Hardware Drivers & Kernel</span>
            </div>
            
            <div class="sidebar-item ${activeTab==='system'?'active':''}" onclick="SettingsApp.switchTab('system', this)">
              <i data-lucide="tv" style="color:var(--accent-cyan);"></i>
              <span>System & Displays</span>
            </div>

            <div class="sidebar-item ${activeTab==='network'?'active':''}" onclick="SettingsApp.switchTab('network', this)">
              <i data-lucide="wifi" style="color:var(--accent-green);"></i>
              <span>Network & Internet</span>
            </div>

            <div class="sidebar-item ${activeTab==='personalization'?'active':''}" onclick="SettingsApp.switchTab('personalization', this)">
              <i data-lucide="palette" style="color:var(--accent-purple);"></i>
              <span>Personalization & Fonts</span>
            </div>

            <div class="sidebar-item ${activeTab==='apps'?'active':''}" onclick="SettingsApp.switchTab('apps', this)">
              <i data-lucide="layout-grid" style="color:var(--accent-magenta);"></i>
              <span>Apps & Utilities</span>
            </div>

            <div class="sidebar-item ${activeTab==='language'?'active':''}" onclick="SettingsApp.switchTab('language', this)">
              <i data-lucide="languages" style="color:var(--accent-orange);"></i>
              <span>Time & Language</span>
            </div>

            <div class="sidebar-item ${activeTab==='security'?'active':''}" onclick="SettingsApp.switchTab('security', this)">
              <i data-lucide="shield-check" style="color:var(--accent-blue);"></i>
              <span>Privacy & Security</span>
            </div>

          </div>

          <!-- Main Content View Area -->
          <div style="flex:1; padding:22px; overflow-y:auto;" id="settings-main-content">
            ${renderTabContent(activeTab)}
          </div>

        </div>

      </div>
    `;

    if (window.lucide) lucide.createIcons();
  }

  function switchTab(tabName, btn) {
    activeTab = tabName;
    const content = document.getElementById('settings-main-content');
    document.querySelectorAll('.sidebar-item').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');

    if (!content) return;
    content.innerHTML = renderTabContent(tabName);

    if (window.lucide) lucide.createIcons();
  }

  function renderTabContent(tabName) {
    if (tabName === 'home') return renderHomeTab();
    if (tabName === 'kernel_drivers') return renderKernelDriversTab();
    if (tabName === 'system') return renderSystemDisplayTab();
    if (tabName === 'network') return renderNetworkTab();
    if (tabName === 'personalization') return renderPersonalizationTab();
    if (tabName === 'apps') return renderAppsTab();
    if (tabName === 'language') return renderLanguageTab();
    if (tabName === 'security') return renderSecurityTab();
    return renderHomeTab();
  }

  // 1. HOME DASHBOARD OVERVIEW
  function renderHomeTab() {
    return `
      <div>
        <h2 style="font-size:24px; font-weight:700; margin-bottom:16px;">Home Overview</h2>

        <!-- Hero Device Header Card -->
        <div style="background:rgba(255,255,255,0.04); border:1px solid rgba(0,242,254,0.25); border-radius:var(--radius-lg); padding:18px; margin-bottom:20px; display:flex; align-items:center; gap:18px; box-shadow:0 8px 24px rgba(0,0,0,0.4);">
          
          <div style="width:130px; height:80px; border-radius:var(--radius-md); background:linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.6)), url('assets/bagan_wallpaper.jpg') center/cover; border:2px solid var(--accent-cyan); display:flex; align-items:center; justify-content:center; flex-shrink:0;">
            <i data-lucide="laptop" style="width:32px; height:32px; color:var(--accent-cyan);"></i>
          </div>

          <div style="flex:1;">
            <div style="font-size:18px; font-weight:700; color:var(--text-primary); display:flex; align-items:center; gap:10px;">
              <span>${pcName}</span>
              <button class="notepad-btn" style="padding:2px 8px; font-size:10px; color:var(--accent-cyan);" onclick="SettingsApp.renamePC()">Rename</button>
            </div>
            <div style="font-size:12px; color:var(--text-secondary); margin-top:2px;">Bagan OS Enterprise 3.0 Ultra • Real Linux Kernel 6.8.0-bagan</div>
            <div style="font-size:11px; color:var(--accent-green); margin-top:6px; font-weight:bold;">✦ 100% Native Drivers Online • Docker Container Engine Active • WINE 9.0 DXVK Ready</div>
          </div>

        </div>

        <div style="display:grid; grid-template-columns:repeat(2, 1fr); gap:14px;">
          <div style="background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.08); border-radius:var(--radius-md); padding:14px;">
            <div style="font-size:13px; font-weight:700; color:var(--accent-cyan); margin-bottom:6px;">Linux Subsystem & Docker</div>
            <div style="font-size:12px; color:var(--text-secondary);">Docker Daemon status: 100% Native Speed (0% Overhead).</div>
          </div>
          <div style="background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.08); border-radius:var(--radius-md); padding:14px;">
            <div style="font-size:13px; font-weight:700; color:var(--accent-purple); margin-bottom:6px;">Photoshop GPU Engine</div>
            <div style="font-size:12px; color:var(--text-secondary);">DXVK 2.3 DirectX to Vulkan GPU acceleration active.</div>
          </div>
        </div>
      </div>
    `;
  }

  // 2. HARDWARE DRIVERS & KERNEL MANAGEMENT CENTER
  function renderKernelDriversTab() {
    return `
      <div>
        <h2 style="font-size:22px; font-weight:700; margin-bottom:6px; color:var(--accent-green); display:flex; align-items:center; gap:8px;">
          <i data-lucide="cpu"></i> Hardware Drivers & Kernel Management Center
        </h2>
        <div style="font-size:12px; color:var(--text-secondary); margin-bottom:20px;">Official Linux Kernel v6.8 Base powering native drivers, Docker containers & Vulkan GPU acceleration.</div>

        <!-- Driver Status Table Card -->
        <div style="background:rgba(0,0,0,0.35); border:1px solid rgba(0,230,118,0.3); border-radius:var(--radius-md); padding:16px; margin-bottom:20px;">
          <div style="font-size:14px; font-weight:700; color:var(--accent-green); margin-bottom:12px;">Active System Driver Status Table</div>
          
          <div style="display:flex; flex-direction:column; gap:10px;">
            <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 12px; background:rgba(255,255,255,0.04); border-radius:6px;">
              <div>
                <div style="font-size:13px; font-weight:600;">🐧 Official Linux Kernel 6.8.0-bagan Base</div>
                <div style="font-size:11px; color:var(--text-muted);">Architecture: x86_64 Long Mode | SMP Preempt Dynamic</div>
              </div>
              <span style="font-size:11px; background:rgba(0,230,118,0.2); color:var(--accent-green); padding:3px 10px; border-radius:12px; font-weight:bold;">100% NATIVE ACTIVE</span>
            </div>

            <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 12px; background:rgba(255,255,255,0.04); border-radius:6px;">
              <div>
                <div style="font-size:13px; font-weight:600;">🎮 NVIDIA GeForce / Intel Iris / AMD Radeon GPU Driver</div>
                <div style="font-size:11px; color:var(--text-muted);">DXVK 2.3 DirectX-to-Vulkan Pipeline (Photoshop Hardware Acceleration)</div>
              </div>
              <span style="font-size:11px; background:rgba(0,230,118,0.2); color:var(--accent-green); padding:3px 10px; border-radius:12px; font-weight:bold;">VULKAN GPU ACTIVE</span>
            </div>

            <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 12px; background:rgba(255,255,255,0.04); border-radius:6px;">
              <div>
                <div style="font-size:13px; font-weight:600;">🐳 Docker Engine Container Daemon</div>
                <div style="font-size:11px; color:var(--text-muted);">Linux cgroups v2 & namespaces (0% Emulation Overhead)</div>
              </div>
              <span style="font-size:11px; background:rgba(0,242,254,0.2); color:var(--accent-cyan); padding:3px 10px; border-radius:12px; font-weight:bold;">FULL SPEED RUNNING</span>
            </div>

            <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 12px; background:rgba(255,255,255,0.04); border-radius:6px;">
              <div>
                <div style="font-size:13px; font-weight:600;">📶 Wi-Fi 6E / Bluetooth 5.4 / Audio AC97/Pulse Drivers</div>
                <div style="font-size:11px; color:var(--text-muted);">Realtek RTL8852 / Intel AX210 PCI Express Bus</div>
              </div>
              <span style="font-size:11px; background:rgba(0,230,118,0.2); color:var(--accent-green); padding:3px 10px; border-radius:12px; font-weight:bold;">ONLINE</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // 3. SYSTEM & DISPLAYS
  function renderSystemDisplayTab() {
    return `
      <h3 style="font-size:16px; font-weight:700; margin-bottom:14px; color:var(--accent-cyan); display:flex; align-items:center; gap:8px;">
        <i data-lucide="tv"></i> Displays & Multi-Monitor Projection Settings
      </h3>

      <div style="background:rgba(0,0,0,0.35); border:1px solid rgba(0,242,254,0.3); border-radius:var(--radius-md); padding:16px; margin-bottom:20px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <div>
            <div style="font-weight:700; font-size:14px; color:var(--accent-cyan);">Connected Displays</div>
            <div style="font-size:12px; color:var(--text-secondary);">Select a monitor to rearrange or change settings:</div>
          </div>
          <button class="notepad-btn" onclick="SettingsApp.identifyDisplays()"><i data-lucide="eye"></i> Identify Displays</button>
        </div>

        <div style="display:flex; justify-content:center; align-items:center; gap:20px; padding:20px 0; background:rgba(0,0,0,0.25); border-radius:var(--radius-sm); border:1px dashed rgba(255,255,255,0.15);">
          <div style="width:140px; height:90px; border:2px solid var(--accent-cyan); border-radius:8px; background:rgba(0,242,254,0.15); display:flex; flex-direction:column; align-items:center; justify-content:center; cursor:pointer; position:relative;" title="Primary Built-in Display 1">
            <span style="font-size:24px; font-weight:800; color:var(--accent-cyan);">1</span>
            <span style="font-size:10px; color:var(--text-secondary); margin-top:2px;">Built-in Display</span>
            <span style="position:absolute; top:4px; right:4px; font-size:9px; background:var(--accent-cyan); color:#000; padding:1px 4px; border-radius:4px; font-weight:bold;">Main</span>
          </div>
        </div>
      </div>
    `;
  }

  // 4. NETWORK & INTERNET
  function renderNetworkTab() {
    return `
      <h3 style="font-size:16px; font-weight:700; margin-bottom:14px; color:var(--accent-green); display:flex; align-items:center; gap:8px;">
        <i data-lucide="wifi"></i> Network & Wireless Connectivity
      </h3>
      <div style="background:rgba(0,0,0,0.3); border:1px solid rgba(0,230,118,0.3); border-radius:var(--radius-md); padding:16px;">
        <div style="font-size:13px; font-weight:700; color:var(--accent-green); margin-bottom:6px;">Connected Network</div>
        <div style="font-size:12px; color:var(--text-secondary);">SSID: Bagan-Fiber-5G • Signal: 100% • Speed: 540 Mbps</div>
      </div>
    `;
  }

  // 5. PERSONALIZATION & FONTS
  function renderPersonalizationTab() {
    return `
      <h3 style="font-size:16px; font-weight:700; margin-bottom:14px; color:var(--accent-purple); display:flex; align-items:center; gap:8px;">
        <i data-lucide="palette"></i> Desktop Wallpapers & Pyidaungsu Unicode Fonts
      </h3>
      <div style="background:rgba(0,0,0,0.3); border:1px solid rgba(157,78,221,0.3); border-radius:var(--radius-md); padding:16px;">
        <div style="font-size:13px; font-weight:700; color:var(--accent-purple); margin-bottom:6px;">Active Font Family</div>
        <div style="font-size:12px; color:var(--text-secondary);">Pyidaungsu Unicode + MM3 Compatibility Engine</div>
      </div>
    `;
  }

  // 6. APPS
  function renderAppsTab() {
    return `
      <h3 style="font-size:16px; font-weight:700; margin-bottom:14px; color:var(--accent-magenta); display:flex; align-items:center; gap:8px;">
        <i data-lucide="layout-grid"></i> Installed System Applications
      </h3>
      <div style="background:rgba(0,0,0,0.3); border:1px solid rgba(255,0,127,0.3); border-radius:var(--radius-md); padding:16px;">
        <div style="font-size:13px; font-weight:700; color:var(--accent-magenta); margin-bottom:6px;">System Applications</div>
        <div style="font-size:12px; color:var(--text-secondary);">My Space, DeepSeek AI, Bagan Archiver, Code IDE, Linux Subsystem, WINE Runner.</div>
      </div>
    `;
  }

  // 7. TIME & LANGUAGE
  function renderLanguageTab() {
    return `
      <h3 style="font-size:16px; font-weight:700; margin-bottom:14px; color:var(--accent-orange); display:flex; align-items:center; gap:8px;">
        <i data-lucide="languages"></i> Myanmar Unicode & Keyboard IME
      </h3>
      <div style="background:rgba(0,0,0,0.3); border:1px solid rgba(255,147,0,0.3); border-radius:var(--radius-md); padding:16px;">
        <div style="font-size:13px; font-weight:700; color:var(--accent-orange); margin-bottom:6px;">Smart Subscript Reordering Engine</div>
        <div style="font-size:12px; color:var(--text-secondary);">Shortcut: Ctrl + Shift or click status bar badge.</div>
      </div>
    `;
  }

  // 8. PRIVACY & SECURITY
  function renderSecurityTab() {
    return `
      <h3 style="font-size:16px; font-weight:700; margin-bottom:14px; color:#ff5f56; display:flex; align-items:center; gap:8px;">
        <i data-lucide="shield-check"></i> Privacy & Session Security
      </h3>
      <div style="background:rgba(0,0,0,0.3); border:1px solid rgba(255,95,86,0.3); border-radius:var(--radius-md); padding:16px;">
        <div style="font-size:13px; font-weight:700; color:#ff5f56; margin-bottom:6px;">Default Admin PIN</div>
        <div style="font-size:12px; color:var(--text-secondary);">Session Lock: Ctrl + Alt + L (Default PIN: 1234)</div>
      </div>
    `;
  }

  function setDisplayMode(mode) {
    activeDisplayMode = mode;
    const content = document.getElementById('settings-main-content');
    if (content) content.innerHTML = renderSystemDisplayTab();
    if (window.lucide) lucide.createIcons();
  }

  function setResolution(res) { activeResolution = res; }
  function setRefreshRate(hz) { activeRefreshRate = hz; }
  function identifyDisplays() { alert("Display 1: Built-in Screen • Display 2: HDMI External Monitor"); }

  function handleCustomWallpaperUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (event) {
      const desktop = document.getElementById('desktop');
      if (desktop) {
        desktop.style.backgroundImage = `url('${event.target.result}')`;
        desktop.style.backgroundSize = 'cover';
      }
    };
    reader.readAsDataURL(file);
  }

  function filterSettings(query) {
    const q = query.toLowerCase().trim();
    if (!q) return;
    if (q.includes('driver') || q.includes('docker') || q.includes('gpu') || q.includes('kern')) switchTab('kernel_drivers');
    else if (q.includes('dis') || q.includes('screen') || q.includes('moni')) switchTab('system');
    else if (q.includes('wall') || q.includes('font') || q.includes('them')) switchTab('personalization');
    else if (q.includes('wifi') || q.includes('net')) switchTab('network');
    else if (q.includes('pin') || q.includes('lock') || q.includes('sec')) switchTab('security');
    else if (q.includes('lang') || q.includes('key')) switchTab('language');
  }

  function renamePC() {
    const newName = prompt("Enter New System Hostname:", pcName);
    if (newName && newName.trim()) {
      pcName = newName.trim().toUpperCase();
      const content = document.getElementById('settings-main-content');
      if (content) content.innerHTML = renderHomeTab();
      if (window.lucide) lucide.createIcons();
    }
  }

  return {
    init,
    switchTab,
    setDisplayMode,
    setResolution,
    setRefreshRate,
    identifyDisplays,
    handleCustomWallpaperUpload,
    renamePC,
    filterSettings
  };
})();

window.SettingsApp = SettingsApp;
