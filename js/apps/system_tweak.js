/* ==========================================================================
   BAGAN OS - SYSTEM TWEAKER & THEME / ICON PACK ENGINE v3.0 ULTRA
   ========================================================================== */

const SystemTweakApp = (function () {
  let activeTheme = "bagan";
  let activeIconPack = "bagan";

  // 3 Theme Definitions
  const themes = {
    bagan: {
      name: "Bagan Royal Theme",
      desc: "Ancient Bagan golden hour sunset, warm amber/gold glow, royal dark glass.",
      wallpaperClass: "wallpaper-bagan",
      accentCyan: "#ffd700",
      bgBase: "#060911"
    },
    cyberpunk: {
      name: "Cyberpunk Neon Theme",
      desc: "High-contrast electric neon cyan & hot pink glow with futuristic dark glass.",
      wallpaperClass: "wallpaper-3",
      accentCyan: "#00f2fe",
      bgBase: "#050812"
    },
    ocean: {
      name: "Deep Ocean Sapphire Theme",
      desc: "Calm abyssal ocean blue gradients with smooth glass translucency.",
      wallpaperClass: "wallpaper-2",
      accentCyan: "#4facfe",
      bgBase: "#071322"
    }
  };

  // 3 Icon Packs Definitions
  const iconPacks = {
    bagan: {
      name: "Bagan Royal Gold Icons",
      desc: "Precious gold outlined icon pack inspired by ancient Bagan art.",
      class: "iconpack-bagan"
    },
    transformer: {
      name: "Transformer Cyber Icons",
      desc: "Futuristic glowing cyan & purple vector icons.",
      class: "iconpack-transformer"
    },
    rangoon: {
      name: "Rangoon Emerald Icons",
      desc: "Vibrant emerald green & jade outlined icon suite.",
      class: "iconpack-rangoon"
    }
  };

  function init(containerEl, params) {
    render(containerEl);
  }

  function render(containerEl) {
    containerEl.innerHTML = `
      <div style="height:100%; display:flex; flex-direction:column; background:var(--bg-dark-base); color:var(--text-primary); padding:18px; overflow-y:auto;">
        
        <!-- Header -->
        <div style="margin-bottom:18px; border-bottom:1px solid rgba(255,255,255,0.08); padding-bottom:12px;">
          <h3 style="font-size:16px; font-weight:700; color:var(--accent-orange); display:flex; align-items:center; gap:8px;">
            <i data-lucide="sliders"></i> Bagan OS System Tweaker & Personalization
          </h3>
          <div style="font-size:12px; color:var(--text-secondary); margin-top:2px;">Customize desktop visual styles, icon packs, and system glass effects.</div>
        </div>

        <!-- Section 1: Built-in Themes -->
        <div style="font-size:13px; font-weight:700; color:var(--text-primary); margin-bottom:10px;">Select Visual Theme</div>
        <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:14px; margin-bottom:22px;">
          ${Object.keys(themes).map(key => {
            const theme = themes[key];
            const isSelected = activeTheme === key;
            return `
              <div style="background:rgba(255,255,255,0.04); border:2px solid ${isSelected ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.08)'}; border-radius:var(--radius-md); padding:14px; cursor:pointer; transition:all 0.2s;" onclick="SystemTweakApp.selectTheme('${key}')">
                <div style="font-size:13px; font-weight:700; color:${theme.accentCyan}; margin-bottom:4px;">${theme.name}</div>
                <div style="font-size:11px; color:var(--text-secondary); line-height:1.4;">${theme.desc}</div>
              </div>
            `;
          }).join('')}
        </div>

        <!-- Section 2: Custom Icon Packs -->
        <div style="font-size:13px; font-weight:700; color:var(--text-primary); margin-bottom:10px;">Select Icon Suite</div>
        <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:14px; margin-bottom:22px;">
          ${Object.keys(iconPacks).map(key => {
            const pack = iconPacks[key];
            const isSelected = activeIconPack === key;
            return `
              <div style="background:rgba(255,255,255,0.04); border:2px solid ${isSelected ? 'var(--accent-green)' : 'rgba(255,255,255,0.08)'}; border-radius:var(--radius-md); padding:14px; cursor:pointer; transition:all 0.2s;" onclick="SystemTweakApp.selectIconPack('${key}')">
                <div style="font-size:13px; font-weight:700; color:var(--accent-green); margin-bottom:4px;">${pack.name}</div>
                <div style="font-size:11px; color:var(--text-secondary); line-height:1.4;">${pack.desc}</div>
              </div>
            `;
          }).join('')}
        </div>

        <!-- Apply Button Bar -->
        <div style="margin-top:auto; padding-top:14px; border-top:1px solid rgba(255,255,255,0.08); display:flex; justify-content:flex-end;">
          <button class="notepad-btn" style="background:var(--accent-cyan); color:#000; font-weight:bold; height:36px; padding:0 20px;" onclick="SystemTweakApp.applySettings()">Apply System Tweaks</button>
        </div>

      </div>
    `;

    if (window.lucide) lucide.createIcons();
  }

  function selectTheme(key) {
    activeTheme = key;
    const theme = themes[key];
    if (theme) {
      BaganOS.setWallpaper(theme.wallpaperClass);
    }
    refresh();
  }

  function selectIconPack(key) {
    activeIconPack = key;
    const pack = iconPacks[key];
    if (pack) {
      document.body.classList.remove("iconpack-bagan", "iconpack-transformer", "iconpack-rangoon");
      document.body.classList.add(pack.class);
    }
    refresh();
  }

  function refresh() {
    const el = document.getElementById('window-body-sys_tweak');
    const container = document.querySelector('#window-sys_tweak .window-body');
    if (container) render(container);
  }

  function applySettings() {
    alert(`Tweaks Applied Successfully!\nActive Theme: ${themes[activeTheme].name}\nIcon Pack: ${iconPacks[activeIconPack].name}`);
  }

  return {
    init,
    render,
    selectTheme,
    selectIconPack,
    applySettings
  };
})();

window.SystemTweakerApp = SystemTweakApp;
