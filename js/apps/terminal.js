/* ==========================================================================
   BAGAN OS - HYPER SPACE TERMINAL SHELL & LINUX SUBSYSTEM (BAGAN WSL v3.0)
   ========================================================================== */

const TerminalApp = (function () {
  let isBashMode = false;

  function init(containerEl, params) {
    containerEl.innerHTML = `
      <div class="terminal-container" style="background:#070a10; font-family:'JetBrains Mono', 'Consolas', monospace; font-size:13px; color:#ffffff; padding:16px; height:100%; display:flex; flex-direction:column;">
        
        <!-- Terminal Banner Header -->
        <div class="terminal-output" id="term-output" style="flex:1; overflow-y:auto; line-height:1.55;">
          <div style="color:#00e676; font-weight:bold; margin-bottom:4px;">BAGAN OS v3.0 ULTRA HYPER KERNEL INITIALIZED</div>
          <div style="color:#00f2fe; margin-bottom:4px;">Architecture: x86_64 Long Mode | Linux Subsystem Layer (Bagan WSL 2.0) ACTIVE</div>
          <div style="color:#94a3b8; margin-bottom:14px;">Type <span style="color:#ffd700;">'help'</span> or <span style="color:#00f2fe;">'bash'</span> to switch to Linux Subsystem Environment.</div>

          <div style="margin-bottom:2px;"><span style="color:#ffd700;">BaganShell&gt;</span> <span style="color:#ffffff;">neofetch</span></div>
          <div style="color:#00e676; margin-bottom:14px;">
            <pre style="color:#00f2fe; margin:0; font-family:inherit;">
    /\      Bagan OS v3.0 Ultra Enterprise (Linux Subsystem Ready)
   /  \     -----------------------------------------------------
  / /\ \    OS: Bagan OS Enterprise 3.0 x86_64 (Linux Kernel 6.8.0)
 / ____ \   Host: BAGAN-ENTERPRISE-PC (Pyidaungsu Unicode Core)
/_/    \_\  Kernel: 6.8.0-bagan-generic ELF Binary Compatibility Layer
            Uptime: 03 hours, 45 minutes
            Shell: bash 5.2.21-release / BaganShell 3.0
            Memory: 4250MiB / 16384MiB (25%)
            Packages: 14 (Bagan App Store) + 128 (apt-get Linux)
            GPU: Dual Intel Iris Xe / NVIDIA RTX 4080 (Passthrough)
            </pre>
          </div>
        </div>

        <!-- Terminal Input Prompt -->
        <div class="term-input-row" style="display:flex; align-items:center; gap:8px; margin-top:12px;" id="term-prompt-row">
          <span style="color:#ffd700; font-weight:bold; font-size:13px;" id="term-prompt-label">BaganShell&gt;</span>
          <input type="text" class="term-input" id="term-input" placeholder="Type a command (e.g. bash, apt install gimp, neofetch, python3)..." autofocus autocomplete="off" spellcheck="false" style="flex:1; background:transparent; border:none; outline:none; color:#ffffff; font-family:'JetBrains Mono', 'Consolas', monospace; font-size:13px;">
        </div>

      </div>
    `;

    const input = containerEl.querySelector('#term-input');
    const output = containerEl.querySelector('#term-output');

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const cmdText = input.value.trim();
        input.value = '';

        if (cmdText) {
          const promptHtml = isBashMode 
            ? `<span style="color:#00e676; font-weight:bold;">user@bagan-linux:~$</span>` 
            : `<span style="color:#ffd700; font-weight:bold;">BaganShell&gt;</span>`;

          appendLine(output, `<div style="margin-bottom:2px;">${promptHtml} <span style="color:#ffffff;">${escapeHtml(cmdText)}</span></div>`);
          executeCommand(cmdText, output);
        }
        output.scrollTop = output.scrollHeight;
      }
    });

    containerEl.addEventListener('click', () => input.focus());
  }

  function updatePromptLabel() {
    const label = document.getElementById('term-prompt-label');
    if (label) {
      if (isBashMode) {
        label.innerHTML = `<span style="color:#00e676;">user@bagan-linux:~$</span>`;
      } else {
        label.innerHTML = `<span style="color:#ffd700;">BaganShell&gt;</span>`;
      }
    }
  }

  function executeCommand(cmdStr, outputEl) {
    const parts = cmdStr.trim().split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);

    // Bash Mode Commands & Switching
    if (cmd === "bash" || cmd === "wsl") {
      isBashMode = true;
      updatePromptLabel();
      appendLine(outputEl, `<div style="color:#00e676; margin-bottom:12px;">Switched to Linux Subsystem (Bagan WSL 2.0). Executing /bin/bash...</div>`);
      return;
    }

    if (cmd === "exit" && isBashMode) {
      isBashMode = false;
      updatePromptLabel();
      appendLine(outputEl, `<div style="color:#ffd700; margin-bottom:12px;">Exited Linux Subsystem. Returned to BaganShell.</div>`);
      return;
    }

    // Apt Package Manager (Linux App Installer)
    if (cmd === "apt" || cmd === "apt-get") {
      const subCmd = args[0] ? args[0].toLowerCase() : "";
      const pkgName = args[1] ? args[1].toLowerCase() : "";

      if (subCmd === "update") {
        appendLine(outputEl, `
          <div style="color:#94a3b8;">
            Hit:1 http://archive.bagan-os.org/linux/ubuntu noble InRelease<br>
            Get:2 http://security.bagan-os.org/linux/ubuntu noble-security InRelease [126 kB]<br>
            Get:3 http://archive.bagan-os.org/linux/ubuntu noble-updates InRelease [126 kB]<br>
            Fetched 252 kB in 1s (285 kB/s)<br>
            <span style="color:#00e676;">Reading package lists... Done (Building dependency tree... Done)</span>
          </div>
        `);
      } else if (subCmd === "install" && pkgName) {
        appendLine(outputEl, `
          <div style="color:#00e676;">
            Reading package lists... Done<br>
            Building dependency tree... Done<br>
            The following NEW packages will be installed: <strong>${escapeHtml(pkgName)}</strong><br>
            0 upgraded, 1 newly installed, 0 to remove.<br>
            Need to get 42.8 MB of archives.<br>
            Unpacking ${escapeHtml(pkgName)} (2.4.0-bagan)...<br>
            Setting up ${escapeHtml(pkgName)} (2.4.0-bagan)...<br>
            <span style="color:#00f2fe;">✦ Linux App '${escapeHtml(pkgName)}' successfully installed in Bagan OS Environment!</span>
          </div>
        `);
        BaganOS.notify("Linux App Installed", `Package '${pkgName}' installed via apt-get inside Bagan WSL!`, "success");
      } else {
        appendLine(outputEl, `<div style="color:#ffc107;">Usage: apt update | apt install <package_name> (e.g. apt install gimp)</div>`);
      }
      return;
    }

    // Neofetch
    if (cmd === "neofetch") {
      appendLine(outputEl, `
        <div style="color:#00e676; margin-bottom:14px;">
          <pre style="color:#00f2fe; margin:0; font-family:inherit;">
    /\      Bagan OS v3.0 Ultra Enterprise (Linux Subsystem Ready)
   /  \     -----------------------------------------------------
  / /\ \    OS: Bagan OS Enterprise 3.0 x86_64 (Linux Kernel 6.8.0)
 / ____ \   Host: BAGAN-ENTERPRISE-PC (Pyidaungsu Unicode Core)
/_/    \_\  Kernel: 6.8.0-bagan-generic ELF Binary Compatibility Layer
            Uptime: 03 hours, 45 minutes
            Shell: bash 5.2.21-release / BaganShell 3.0
            Memory: 4250MiB / 16384MiB (25%)
            Packages: 14 (Bagan App Store) + 128 (apt-get Linux)
            GPU: Dual Intel Iris Xe / NVIDIA RTX 4080 (Passthrough)
          </pre>
        </div>
      `);
      return;
    }

    // Uname
    if (cmd === "uname") {
      appendLine(outputEl, `<div style="color:#00e676; margin-bottom:12px;">Linux bagan-os 6.8.0-bagan-generic #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux</div>`);
      return;
    }

    // Cat /etc/os-release
    if (cmd === "cat" && args[0] && args[0].includes("os-release")) {
      appendLine(outputEl, `
        <div style="color:#94a3b8; margin-bottom:12px;">
          NAME="Bagan OS Linux Subsystem"<br>
          VERSION="3.0 Ultra Enterprise Edition"<br>
          ID=bagan-linux<br>
          ID_LIKE=debian ubuntu<br>
          PRETTY_NAME="Bagan OS 3.0 Ultra (Linux 6.8.0)"<br>
          HOME_URL="https://github.com/shwetun/bagan-os"
        </div>
      `);
      return;
    }

    // Python 3 REPL
    if (cmd === "python" || cmd === "python3") {
      appendLine(outputEl, `
        <div style="color:#4facfe; margin-bottom:12px;">
          Python 3.12.2 (main, Feb 2026, 14:00:00) [GCC 13.2.0 on linux]<br>
          Type "help", "copyright", "credits" or "license" for more information.<br>
          &gt;&gt;&gt; print("Hello from Python on Bagan OS Linux Subsystem!")<br>
          Hello from Python on Bagan OS Linux Subsystem!
        </div>
      `);
      return;
    }

    // GCC / G++ Compiler
    if (cmd === "gcc" || cmd === "g++") {
      appendLine(outputEl, `<div style="color:#94a3b8; margin-bottom:12px;">gcc (Ubuntu 13.2.0-23ubuntu4) 13.2.0<br>gcc: fatal error: no input files; compilation terminated.</div>`);
      return;
    }

    // USB Ports & Bus Inspector (lsusb)
    if (cmd === "lsusb") {
      appendLine(outputEl, `
        <div style="color:#00f2fe; margin-bottom:12px;">
          Bus 001 Device 001: ID 1d6b:0003 Linux Foundation 3.0 xHCI Root Hub (10 Gbps)<br>
          Bus 001 Device 002: ID 0951:1666 Kingston Technology DataTraveler 100 G3 64GB USB 3.2 Flash Drive<br>
          Bus 001 Device 003: ID 0781:5583 SanDisk Corp. Ultra Flair USB 3.0 Flash Drive (Mount: F:\\)<br>
          Bus 002 Device 001: ID 046d:c52b Logitech, Inc. Unifying Receiver (Wireless Keyboard & Mouse)<br>
          Bus 002 Device 002: ID 1b1c:1b20 Corsair Gaming K70 RGB Mechanical Keyboard<br>
          Bus 003 Device 001: ID 17e9:4307 DisplayLink USB Type-C Ultra HD 4K Multi-Display Adapter
        </div>
      `);
      return;
    }

    // PCI Bus Inspector (lspci)
    if (cmd === "lspci") {
      appendLine(outputEl, `
        <div style="color:#00e676; margin-bottom:12px;">
          00:00.0 Host bridge: Intel Corporation 14th Gen Core Processor Host Bridge/DRAM Registers (rev 02)<br>
          00:02.0 VGA compatible controller: Intel Corporation Iris Xe Graphics (rev 0c)<br>
          01:00.0 VGA compatible controller: NVIDIA Corporation GA102 [GeForce RTX 4080] (rev a1)<br>
          02:00.0 USB controller: Intel Corporation Thunderbolt 4 NHI USB 3.2 Host Controller<br>
          03:00.0 Network controller: Intel Corporation Wi-Fi 6E AX210 160MHz Wireless Adapter
        </div>
      `);
      return;
    }

    // Standard BaganShell Commands
    switch (cmd) {
      case "help":
        appendLine(outputEl, `
          <div style="color:#00e676; margin-bottom:14px;">
            <strong>Available System Commands:</strong><br>
            ✦ <strong>Linux Subsystem:</strong> bash, wsl, apt update, apt install &lt;pkg&gt;, neofetch, uname -a, python3, gcc, cat /etc/os-release<br>
            ✦ <strong>BaganShell:</strong> help, status, info, ls, clear, reboot, sleep, poweroff, install, settings
          </div>
        `);
        break;

      case "ls":
        appendLine(outputEl, `<div style="color:#00f2fe; margin-bottom:12px;">Desktop/  Documents/  Downloads/  Pictures/  Music/  Videos/  welcome.txt</div>`);
        break;

      case "status":
        appendLine(outputEl, `<div style="color:#00e676; margin-bottom:14px;">System Status: All drivers online (VESA VBE 1080p, AC97 Audio, VirtIO Net, Linux Subsystem ELF 64-bit).</div>`);
        break;

      case "info":
        appendLine(outputEl, `<div style="color:#00e676; margin-bottom:14px;">Bagan OS Hyper Space Kernel v3.0 (Architecture: x86_64 Long Mode, Linux Subsystem Active).</div>`);
        break;

      case "reboot":
        appendLine(outputEl, `<div style="color:#ff9300; margin-bottom:14px;">Rebooting Bagan OS Kernel... System reinitialized.</div>`);
        setTimeout(() => {
          outputEl.innerHTML = `
            <div style="color:#00e676; font-weight:bold; margin-bottom:4px;">BAGAN OS v3.0 ULTRA HYPER KERNEL INITIALIZED</div>
            <div style="color:#00f2fe; margin-bottom:4px;">Architecture: x86_64 Long Mode | Linux Subsystem Layer (Bagan WSL 2.0) ACTIVE</div>
            <div style="color:#94a3b8; margin-bottom:18px;">Type 'help' or 'bash' to switch to Linux Subsystem Environment.</div>
          `;
        }, 800);
        break;

      case "sleep":
        appendLine(outputEl, `<div style="color:#4facfe; margin-bottom:14px;">Entering sleep state (ACPI S3)... System suspended. Press any key to resume.</div>`);
        break;

      case "poweroff":
        appendLine(outputEl, `<div style="color:#ff5f56; margin-bottom:14px;">Shutdown signal sent. ACPI Power Off OK.</div>`);
        break;

      case "install":
        appendLine(outputEl, `<div style="color:#00e676; margin-bottom:14px;">Launching Bagan App Install Center...</div>`);
        WindowManager.openApp('appstore');
        break;

      case "settings":
        appendLine(outputEl, `<div style="color:#00e676; margin-bottom:14px;">Opening System Settings...</div>`);
        WindowManager.openApp('settings');
        break;

      case "clear":
        outputEl.innerHTML = '';
        break;

      default:
        appendLine(outputEl, `<div style="color:#ff5f56; margin-bottom:14px;">command not found: ${escapeHtml(cmd)}. Type 'help' for available commands.</div>`);
    }
  }

  function appendLine(outputEl, htmlContent) {
    const div = document.createElement('div');
    div.innerHTML = htmlContent;
    outputEl.appendChild(div);
  }

  function escapeHtml(str) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  return { init };
})();

window.TerminalApp = TerminalApp;
