/* ==========================================================================
   BAGAN OS - MINI WEB BROWSER APP
   ========================================================================== */

const BrowserApp = (function () {
  let tabs = [
    { title: "Bagan OS Documentation", url: "https://wikipedia.org" }
  ];
  let activeTabIdx = 0;

  function init(containerEl, params) {
    containerEl.innerHTML = `
      <div style="height:100%; display:flex; flex-direction:column; background:#080c14; color:var(--text-primary);">
        
        <!-- Tab Bar Header -->
        <div style="height:34px; background:rgba(0,0,0,0.4); border-bottom:1px solid rgba(255,255,255,0.08); display:flex; align-items:center; padding:0 8px; gap:6px;" id="browser-tabs-container">
          <div class="sidebar-item active" style="padding:4px 10px; font-size:12px; margin:0; display:flex; align-items:center; gap:6px;">
            <i data-lucide="globe" style="width:12px; height:12px; color:var(--accent-cyan);"></i>
            <span>Bagan OS Web Preview</span>
          </div>
        </div>

        <!-- Address Toolbar Bar -->
        <div style="height:42px; background:rgba(0,0,0,0.25); border-bottom:1px solid rgba(255,255,255,0.08); display:flex; align-items:center; padding:0 12px; gap:8px;">
          <button class="notepad-btn" onclick="BrowserApp.reload()"><i data-lucide="rotate-cw"></i></button>
          <button class="notepad-btn" onclick="BrowserApp.goHome()"><i data-lucide="home"></i></button>

          <div style="flex:1; display:flex; align-items:center; gap:8px; background:rgba(0,0,0,0.4); border:1px solid rgba(255,255,255,0.12); padding:6px 12px; border-radius:var(--radius-md);">
            <i data-lucide="lock" style="width:12px; height:12px; color:var(--accent-green);"></i>
            <input type="text" id="browser-url-input" value="https://wikipedia.org" style="background:transparent; border:none; outline:none; color:#fff; font-size:13px; width:100%; font-family:'Inter', sans-serif;">
          </div>

          <button class="notepad-btn" style="background:var(--accent-cyan); color:#000; font-weight:bold; border:none;" onclick="BrowserApp.navigate()">Go</button>
        </div>

        <!-- Bookmarks Bar -->
        <div style="height:32px; background:rgba(0,0,0,0.15); border-bottom:1px solid rgba(255,255,255,0.05); display:flex; align-items:center; padding:0 14px; gap:14px; font-size:12px;">
          <span style="color:var(--text-muted); font-size:11px;">Bookmarks:</span>
          <span style="color:var(--accent-cyan); cursor:pointer;" onclick="BrowserApp.openBookmark('https://wikipedia.org')">🌐 Wikipedia</span>
          <span style="color:var(--accent-cyan); cursor:pointer;" onclick="BrowserApp.openBookmark('https://github.com')">🐙 GitHub</span>
          <span style="color:var(--accent-cyan); cursor:pointer;" onclick="BrowserApp.openBookmark('https://news.ycombinator.com')">⚡ Hacker News</span>
        </div>

        <!-- Web Content Iframe Container -->
        <div style="flex:1; background:#ffffff; position:relative;">
          <iframe id="browser-iframe" src="https://wikipedia.org" style="width:100%; height:100%; border:none;" sandbox="allow-scripts allow-same-origin allow-forms"></iframe>
        </div>

      </div>
    `;

    if (window.lucide) lucide.createIcons();
  }

  function navigate() {
    const input = document.getElementById('browser-url-input');
    const iframe = document.getElementById('browser-iframe');
    if (!input || !iframe) return;

    let url = input.value.trim();
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
      input.value = url;
    }
    iframe.src = url;
  }

  function openBookmark(url) {
    const input = document.getElementById('browser-url-input');
    const iframe = document.getElementById('browser-iframe');
    if (input) input.value = url;
    if (iframe) iframe.src = url;
  }

  function reload() {
    const iframe = document.getElementById('browser-iframe');
    if (iframe) iframe.src = iframe.src;
  }

  function goHome() {
    openBookmark('https://wikipedia.org');
  }

  return {
    init,
    navigate,
    openBookmark,
    reload,
    goHome
  };
})();

window.BrowserApp = BrowserApp;

