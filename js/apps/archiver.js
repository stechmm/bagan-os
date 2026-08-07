/* ==========================================================================
   BAGAN OS - BAGAN ARCHIVER PRO (WINRAR / 7-ZIP COMPRESSION & EXTRACTION ENGINE v3.0)
   ========================================================================== */

const ArchiverApp = (function () {
  let activeArchive = "Bagan_OS_Drivers_v3.0.rar";

  const sampleArchives = {
    "Bagan_OS_Drivers_v3.0.rar": {
      type: "RAR",
      size: "45.2 MB",
      packedSize: "18.4 MB",
      ratio: "59%",
      encrypted: false,
      files: [
        { name: "vesa_gpu_vbe30.sys", size: "12.4 MB", packed: "5.1 MB", type: "SYS File", date: "2026-08-01 10:30" },
        { name: "realtek_wifi_5g.driver", size: "8.6 MB", packed: "3.4 MB", type: "DRIVER", date: "2026-08-03 14:15" },
        { name: "sound_synthesizer.dll", size: "14.2 MB", packed: "6.2 MB", type: "DLL Library", date: "2026-08-05 09:20" },
        { name: "readme_install.txt", size: "12 KB", packed: "4 KB", type: "Text Document", date: "2026-08-06 18:00" }
      ]
    },
    "Myanmar_Fonts_Pack.zip": {
      type: "ZIP",
      size: "24.8 MB",
      packedSize: "12.1 MB",
      ratio: "51%",
      encrypted: false,
      files: [
        { name: "Pyidaungsu-Regular.ttf", size: "8.4 MB", packed: "4.1 MB", type: "TrueType Font", date: "2026-07-20 11:00" },
        { name: "Pyidaungsu-Bold.ttf", size: "8.6 MB", packed: "4.2 MB", type: "TrueType Font", date: "2026-07-20 11:00" },
        { name: "Myanmar3-Unicode.ttf", size: "7.8 MB", packed: "3.8 MB", type: "TrueType Font", date: "2026-07-15 16:30" }
      ]
    },
    "Bagan_OS_Installer_x64.iso": {
      type: "ISO Image",
      size: "2.4 GB",
      packedSize: "2.4 GB",
      ratio: "0%",
      encrypted: false,
      files: [
        { name: "boot/grub.cfg", size: "4 KB", packed: "4 KB", type: "CFG File", date: "2026-08-07 00:00" },
        { name: "boot/vmlinuz-bagan-6.10", size: "14.8 MB", packed: "14.8 MB", type: "Kernel Image", date: "2026-08-07 00:00" },
        { name: "boot/initrd.img", size: "48.2 MB", packed: "48.2 MB", type: "Initrd Archive", date: "2026-08-07 00:00" },
        { name: "system.squashfs", size: "2.3 GB", packed: "2.3 GB", type: "SquashFS Image", date: "2026-08-07 00:00" }
      ]
    },
    "DeepSeek_Offline_AI.7z": {
      type: "7Z",
      size: "1.8 GB",
      packedSize: "820 MB",
      ratio: "54%",
      encrypted: true,
      files: [
        { name: "deepseek_v3_q4.gguf", size: "1.7 GB", packed: "780 MB", type: "GGUF Model", date: "2026-08-04 22:10" },
        { name: "tokenizer_mm.json", size: "45 MB", packed: "18 MB", type: "JSON Data", date: "2026-08-04 22:10" },
        { name: "license.txt", size: "8 KB", packed: "3 KB", type: "Text Document", date: "2026-08-04 22:10" }
      ]
    }
  };

  function render(containerEl, params) {
    containerEl.innerHTML = `
      <div style="height:100%; display:flex; flex-direction:column; background:var(--bg-dark-base); color:var(--text-primary);">
        
        <!-- WinRAR Style Main Toolbar -->
        <div style="padding:10px 14px; background:rgba(18, 26, 44, 0.9); border-bottom:1px solid rgba(255,255,255,0.08); display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
          <button class="notepad-btn" style="background:var(--accent-cyan) !important; color:#000; font-weight:bold;" onclick="ArchiverApp.extractCurrentArchive()">
            <i data-lucide="archive-restore"></i> Extract To... (ဖြည်ရန်)
          </button>
          <button class="notepad-btn" onclick="ArchiverApp.openCompressModal()">
            <i data-lucide="file-archive" style="color:var(--accent-gold);"></i> Add / Compress... (သိမ်းရန်)
          </button>
          <button class="notepad-btn" onclick="ArchiverApp.testArchive()">
            <i data-lucide="shield-check" style="color:var(--accent-green);"></i> Test Archive
          </button>
          <button class="notepad-btn" onclick="ArchiverApp.toggleLock()">
            <i data-lucide="lock" style="color:var(--accent-orange);"></i> Encrypt Lock
          </button>
          
          <div style="margin-left:auto; display:flex; align-items:center; gap:8px;">
            <span style="font-size:11px; color:var(--text-muted);">Select Preset Archive:</span>
            <select class="notepad-btn" style="background:rgba(0,0,0,0.4) !important; color:#fff;" onchange="ArchiverApp.loadArchive(this.value)">
              <option value="Bagan_OS_Drivers_v3.0.rar">Bagan_OS_Drivers_v3.0.rar (.RAR)</option>
              <option value="Myanmar_Fonts_Pack.zip">Myanmar_Fonts_Pack.zip (.ZIP)</option>
              <option value="Bagan_OS_Installer_x64.iso">Bagan_OS_Installer_x64.iso (.ISO)</option>
              <option value="DeepSeek_Offline_AI.7z">DeepSeek_Offline_AI.7z (.7Z)</option>
            </select>
          </div>
        </div>

        <!-- Extraction Progress Indicator (Hidden by default) -->
        <div id="archiver-progress-bar" style="padding:10px 16px; background:rgba(0,242,254,0.1); border-bottom:1px solid var(--accent-cyan); display:none;">
          <div style="display:flex; justify-content:space-between; font-size:11px; font-weight:700; margin-bottom:4px;">
            <span id="archiver-progress-title" style="color:var(--accent-cyan);">Extracting Bagan_OS_Drivers_v3.0.rar...</span>
            <span id="archiver-progress-percent" style="color:var(--accent-cyan);">0%</span>
          </div>
          <div style="height:6px; background:rgba(255,255,255,0.1); border-radius:3px; overflow:hidden;">
            <div id="archiver-progress-fill" style="width:0%; height:100%; background:linear-gradient(90deg, var(--accent-cyan), var(--accent-purple)); transition:width 0.1s ease;"></div>
          </div>
        </div>

        <!-- Archive File Tree / Details Area -->
        <div style="flex:1; padding:14px; overflow-y:auto;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
            <div style="display:flex; align-items:center; gap:8px;">
              <i data-lucide="archive" style="color:var(--accent-gold); width:18px; height:18px;"></i>
              <span style="font-weight:700; font-size:14px;" id="archive-name-heading">Bagan_OS_Drivers_v3.0.rar</span>
              <span style="font-size:10px; background:rgba(255,215,0,0.15); color:var(--accent-gold); padding:2px 8px; border-radius:10px; border:1px solid rgba(255,215,0,0.3);" id="archive-type-tag">RAR Archive</span>
            </div>
            <div style="font-size:11px; color:var(--text-secondary);" id="archive-meta-stats">
              Total Size: 45.2 MB | Compressed: 18.4 MB (59% Saved)
            </div>
          </div>

          <!-- File Grid / Table -->
          <table style="width:100%; border-collapse:collapse; font-size:12px; text-align:left;">
            <thead>
              <tr style="background:rgba(255,255,255,0.06); border-bottom:1px solid rgba(255,255,255,0.1); color:var(--text-secondary);">
                <th style="padding:8px 12px;">Name</th>
                <th style="padding:8px 12px;">Original Size</th>
                <th style="padding:8px 12px;">Packed Size</th>
                <th style="padding:8px 12px;">Type</th>
                <th style="padding:8px 12px;">Modified Date</th>
              </tr>
            </thead>
            <tbody id="archiver-files-tbody">
              ${renderFileRows("Bagan_OS_Drivers_v3.0.rar")}
            </tbody>
          </table>
        </div>

        <!-- Footer Status -->
        <div style="padding:8px 14px; background:rgba(0,0,0,0.4); border-top:1px solid rgba(255,255,255,0.08); font-size:11px; color:var(--text-muted); display:flex; justify-content:space-between;">
          <span>Status: Archive Healthy • CRC32 Verified</span>
          <span>Bagan Archiver Engine v3.0 Ultra (LZMA2/Huffman/RARExtract)</span>
        </div>

      </div>
    `;

    if (window.lucide) lucide.createIcons();
  }

  function renderFileRows(archiveKey) {
    const data = sampleArchives[archiveKey];
    if (!data) return '';

    return data.files.map(f => `
      <tr style="border-bottom:1px solid rgba(255,255,255,0.04); transition:background 0.15s;" onmouseover="this.style.background='rgba(0,242,254,0.1)'" onmouseout="this.style.background='transparent'">
        <td style="padding:8px 12px; display:flex; align-items:center; gap:8px;">
          <i data-lucide="${f.name.endsWith('.txt') ? 'file-text' : f.name.endsWith('.ttf') ? 'type' : 'file-code'}" style="width:14px; height:14px; color:var(--accent-cyan);"></i>
          <span>${f.name}</span>
        </td>
        <td style="padding:8px 12px; font-family:'JetBrains Mono', monospace;">${f.size}</td>
        <td style="padding:8px 12px; font-family:'JetBrains Mono', monospace; color:var(--accent-gold);">${f.packed}</td>
        <td style="padding:8px 12px; color:var(--text-secondary);">${f.type}</td>
        <td style="padding:8px 12px; color:var(--text-muted);">${f.date}</td>
      </tr>
    `).join('');
  }

  function loadArchive(key) {
    activeArchive = key;
    const data = sampleArchives[key];
    if (!data) return;

    const heading = document.getElementById('archive-name-heading');
    const tag = document.getElementById('archive-type-tag');
    const meta = document.getElementById('archive-meta-stats');
    const tbody = document.getElementById('archiver-files-tbody');

    if (heading) heading.textContent = key;
    if (tag) tag.textContent = `${data.type} Archive`;
    if (meta) meta.textContent = `Total Size: ${data.size} | Compressed: ${data.packedSize} (${data.ratio} Saved)`;
    if (tbody) tbody.innerHTML = renderFileRows(key);

    if (window.lucide) lucide.createIcons();
    BaganOS.notify("Archive Loaded", `Opened ${key} (${data.type} Format)`, "info");
  }

  function extractCurrentArchive() {
    const progressBox = document.getElementById('archiver-progress-bar');
    const progressTitle = document.getElementById('archiver-progress-title');
    const progressPercent = document.getElementById('archiver-progress-percent');
    const progressFill = document.getElementById('archiver-progress-fill');

    if (!progressBox) return;

    progressBox.style.display = 'block';
    progressTitle.textContent = `Extracting ${activeArchive} to /home/user/Documents...`;

    let percent = 0;
    const interval = setInterval(() => {
      percent += 5;
      if (progressPercent) progressPercent.textContent = `${percent}%`;
      if (progressFill) progressFill.style.width = `${percent}%`;

      if (percent >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          progressBox.style.display = 'none';
          BaganOS.notify("Extraction Complete", `Successfully extracted ${activeArchive} to /home/user/Documents!`, "success");
        }, 300);
      }
    }, 50);
  }

  function openCompressModal() {
    const archiveName = prompt("Create New Compressed Archive Name (.zip or .7z):", "My_Backup_Files.zip");
    if (!archiveName) return;

    BaganOS.notify("Creating Archive", `Compressing files into ${archiveName} with High Ratio...`, "info");
    setTimeout(() => {
      BaganOS.notify("Archive Created", `Saved ${archiveName} into My Space / Documents!`, "success");
    }, 1200);
  }

  function testArchive() {
    BaganOS.notify("Archive Test", `Verifying checksums of ${activeArchive}... CRC32 OK! 0 Errors found.`, "success");
  }

  function toggleLock() {
    alert(`Security Protection: ${activeArchive} AES-256 Bit Passphrase Lock enabled.`);
  }

  return {
    init: render,
    render,
    loadArchive,
    extractCurrentArchive,
    openCompressModal,
    testArchive,
    toggleLock
  };
})();

window.ArchiverApp = ArchiverApp;

