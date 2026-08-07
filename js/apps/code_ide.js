/* ==========================================================================
   BAGAN OS - CODE STUDIO IDE & NATIVE .BAGAN PACKAGE COMPILER
   ========================================================================== */

const CodeIDEApp = (function () {
  let sampleCode = `// Bagan OS Native C Application Sample
#include "bagan_sdk.h"

int main(void) {
    uint32_t win = bagan_create_window("Hello Bagan OS", 450, 320);
    bagan_draw_text(win, "Welcome to Bagan OS Native Platform!", 20, 40, COLOR_CYAN);
    bagan_draw_rect(win, 20, 80, 410, 180, COLOR_PANEL_BG);
    bagan_draw_text(win, "✦ 0% Compatibility Overhead", 40, 120, COLOR_GREEN);
    bagan_draw_text(win, "✦ Multiboot2 Microkernel Native", 40, 150, COLOR_WHITE);
    return 0;
}`;

  function init(containerEl, params) {
    containerEl.innerHTML = `
      <div style="height:100%; display:flex; flex-direction:column; background:#080b10; color:var(--text-primary);">
        
        <!-- IDE Action Bar -->
        <div style="height:44px; background:rgba(0,0,0,0.3); border-bottom:1px solid rgba(255,255,255,0.08); display:flex; align-items:center; justify-content:space-between; padding:0 14px;">
          <div style="display:flex; align-items:center; gap:10px;">
            <button class="notepad-btn" style="background:var(--accent-green); color:#000; font-weight:bold;" onclick="CodeIDEApp.runCode()"><i data-lucide="play"></i> Run Sandbox</button>
            <button class="notepad-btn" style="color:var(--accent-cyan); border-color:var(--accent-cyan);" onclick="CodeIDEApp.buildBaganPackage()"><i data-lucide="package"></i> Build .bagan Package</button>
          </div>
          <span style="font-size:12px; font-family:'JetBrains Mono', monospace; color:var(--accent-cyan);">bagan_app.c (Bagan Platform SDK v1.0)</span>
        </div>

        <!-- Main IDE Body -->
        <div style="flex:1; display:flex;">
          
          <!-- Code Editor Area -->
          <div style="flex:1; display:flex; flex-direction:column; border-right:1px solid rgba(255,255,255,0.08);">
            <textarea id="ide-code-input" style="flex:1; background:#050810; color:#00e676; border:none; outline:none; padding:16px; font-family:'JetBrains Mono', monospace; font-size:13px; line-height:1.5; resize:none;" spellcheck="false">${sampleCode}</textarea>
          </div>

          <!-- Console Output Sandbox Log -->
          <div style="width:320px; background:rgba(0,0,0,0.4); display:flex; flex-direction:column; padding:14px;">
            <div style="font-size:12px; font-weight:700; color:var(--text-secondary); margin-bottom:10px; display:flex; align-items:center; gap:6px;">
              <i data-lucide="terminal" style="width:14px; height:14px; color:var(--accent-cyan);"></i> Compiler & Sandbox Log
            </div>
            <div style="flex:1; background:#000; border:1px solid rgba(255,255,255,0.1); border-radius:var(--radius-sm); padding:10px; font-family:'JetBrains Mono', monospace; font-size:11px; color:#a0aec0; overflow-y:auto;" id="ide-console-output">
              Bagan OS Compiler Engine Ready.<br>
              Target: x86_64 Bagan Native Binary<br>
              Type or edit C code and click "Build .bagan Package".
            </div>
          </div>

        </div>

      </div>
    `;

    if (window.lucide) lucide.createIcons();
  }

  function runCode() {
    const consoleEl = document.getElementById('ide-console-output');
    if (!consoleEl) return;

    consoleEl.innerHTML += `<br><span style="color:#00f2fe;">[Execution Started] Running in Bagan Sandbox...</span>`;
    setTimeout(() => {
      consoleEl.innerHTML += `<br><span style="color:#00e676;">[SYS] Window Created (ID: 0x4B21)</span><br><span style="color:#00e676;">[SYS] Framebuffer Render OK (1024x768)</span><br><span style="color:#00f2fe;">[Process Exited Code 0]</span>`;
      consoleEl.scrollTop = consoleEl.scrollHeight;
    }, 600);
  }

  function buildBaganPackage() {
    const consoleEl = document.getElementById('ide-console-output');
    if (!consoleEl) return;

    const appName = prompt("Enter Application Name for .bagan package:", "MyCustomApp");
    if (!appName) return;

    const appId = appName.toLowerCase().replace(/[^a-z0-9]/g, '_');

    consoleEl.innerHTML += `<br><span style="color:#ff9300;">[Compiler] Building ${appName}.bagan package...</span>`;
    consoleEl.innerHTML += `<br><span style="color:#a0aec0;">Generating manifest.json & compiling main.bin (x86_64)...</span>`;

    setTimeout(() => {
      // Dynamically register newly built .bagan app into OS Package Manager!
      WindowManager.registerApp(appId, {
        title: appName,
        icon: "box",
        width: 600,
        height: 400,
        render: (body) => {
          body.innerHTML = `
            <div style="padding:24px; background:#080c14; height:100%; color:#fff; text-align:center;">
              <h2 style="color:var(--accent-cyan); margin-bottom:12px;">🎉 ${appName} Running Natively!</h2>
              <p style="color:var(--text-secondary); margin-bottom:20px;">Built with Bagan OS Code Studio & SDK Compiler v1.0.</p>
              <div style="background:rgba(0,230,118,0.1); border:1px solid rgba(0,230,118,0.3); padding:16px; border-radius:12px; color:var(--accent-green);">
                ✦ Native x86_64 Execution Code 0<br>
                ✦ 0% Compatibility Overhead
              </div>
            </div>
          `;
        }
      });

      consoleEl.innerHTML += `<br><span style="color:#00e676;">✦ Success: ${appName}.bagan package built and installed into Bagan OS Software Store & Desktop Grid!</span>`;
      consoleEl.scrollTop = consoleEl.scrollHeight;
      BaganOS.notify("Package Built", `${appName}.bagan package compiled and installed!`, "success");
    }, 1200);
  }

  return {
    init,
    runCode,
    buildBaganPackage
  };
})();

window.CodeIDEApp = CodeIDEApp;

