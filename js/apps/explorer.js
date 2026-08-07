/* ==========================================================================
   BAGAN OS - MY SPACE & FILE EXPLORER (UNIFIED FILE MANAGER ENGINE v3.0)
   ========================================================================== */

const ExplorerApp = (function () {
  let currentPath = "MySpace";
  let isMySpaceExpanded = true;
  let selectedItemPath = null;
  let selectedItemName = null;
  let selectedIsDir = false;

  // Dynamic Storage Partitions Specifications
  let partitions = [
    {
      id: "part_c",
      label: "System Drive (C:)",
      mountPoint: "/",
      fileSystem: "BFS Journaling File System",
      totalSize: "128 GB",
      usedSize: "42.5 GB",
      freeSize: "85.5 GB",
      usedPercent: 33,
      icon: "hard-drive",
      glowClass: "cyan-glow",
      path: "/",
      isRemovable: false
    },
    {
      id: "part_d",
      label: "Data Volume (D:)",
      mountPoint: "/mnt/data",
      fileSystem: "NTFS / EXT4",
      totalSize: "512 GB",
      usedSize: "180.2 GB",
      freeSize: "331.8 GB",
      usedPercent: 35,
      icon: "hard-drive",
      glowClass: "purple-glow",
      path: "/home/user/Documents",
      isRemovable: false
    },
    {
      id: "part_e",
      label: "NVMe Fast Storage (E:)",
      mountPoint: "/mnt/nvme",
      fileSystem: "BFS High-Speed VFS",
      totalSize: "1.0 TB",
      usedSize: "240.0 GB",
      freeSize: "760.0 GB",
      usedPercent: 24,
      icon: "zap",
      glowClass: "green-glow",
      path: "/home/user",
      isRemovable: false
    },
    {
      id: "part_f",
      label: "USB Flash Drive (F:)",
      mountPoint: "/media/usb",
      fileSystem: "exFAT / FAT32",
      totalSize: "32 GB",
      usedSize: "8.4 GB",
      freeSize: "23.6 GB",
      usedPercent: 26,
      icon: "usb",
      glowClass: "orange-glow",
      path: "/home/user/Pictures",
      isRemovable: true
    }
  ];

  // 6 Standard System Folders
  const systemFolders = [
    { name: "Desktop", path: "/home/user/Desktop", icon: "monitor", color: "var(--accent-cyan)" },
    { name: "Documents", path: "/home/user/Documents", icon: "file-text", color: "var(--accent-purple)" },
    { name: "Downloads", path: "/home/user/Downloads", icon: "download", color: "var(--accent-blue)" },
    { name: "Pictures", path: "/home/user/Pictures", icon: "image", color: "var(--accent-green)" },
    { name: "Music", path: "/home/user/Music", icon: "music", color: "var(--accent-magenta)" },
    { name: "Videos", path: "/home/user/Videos", icon: "video", color: "var(--accent-orange)" }
  ];

  function init(containerEl, params) {
    render(containerEl, params);
  }

  function render(containerEl, params = {}) {
    if (params && params.initialPath) {
      currentPath = params.initialPath;
    } else {
      currentPath = "MySpace";
    }

    containerEl.innerHTML = `
      <div style="height:100%; display:flex; flex-direction:column; background:var(--bg-dark-base); color:var(--text-primary);" onclick="ExplorerApp.clearSelection(event)">
        
        <!-- Editable Interactive Top Address Bar & Copy/Cut/Paste Actions -->
        <div style="height:42px; background:rgba(0,0,0,0.3); border-bottom:1px solid rgba(255,255,255,0.08); display:flex; align-items:center; padding:0 12px; gap:8px;">
          <button class="notepad-btn" style="padding:4px 8px;" onclick="ExplorerApp.navigateUp()" title="Go Up / Parent Directory"><i data-lucide="arrow-up" style="width:14px; height:14px;"></i></button>
          
          <!-- Directly Editable Address Bar -->
          <div style="flex:1; display:flex; align-items:center; gap:8px; background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.1); padding:2px 10px; border-radius:var(--radius-sm); font-size:12px; font-family:'JetBrains Mono', monospace;" id="explorer-path-container">
            <i data-lucide="${currentPath === 'MySpace' ? 'monitor' : 'folder'}" style="width:14px; height:14px; color:var(--accent-cyan); flex-shrink:0;"></i>
            <input type="text" id="explorer-address-input" value="${currentPath === 'MySpace' ? 'My Space' : currentPath}" style="background:transparent; border:none; outline:none; color:#fff; font-size:12px; font-family:'JetBrains Mono', monospace; width:100%;" onkeydown="if(event.key==='Enter') ExplorerApp.navigateToCustomPath(this.value)" onfocus="this.select()" title="Type file path and press Enter to navigate (e.g. /home/user/Documents or My Space)">
          </div>

          <!-- Actions Toolbar: New Folder, Copy, Cut, Paste, Delete -->
          <button class="notepad-btn" style="padding:4px 8px; color:var(--accent-gold);" onclick="BaganOS.createNewFolder(ExplorerApp.getCurrentPath())" title="New Folder"><i data-lucide="folder-plus" style="width:14px; height:14px;"></i> New Folder</button>
          <button class="notepad-btn" style="padding:4px 8px;" onclick="ExplorerApp.copySelectedItem()" title="Copy Item (Ctrl+C)"><i data-lucide="copy" style="width:14px; height:14px;"></i> Copy</button>
          <button class="notepad-btn" style="padding:4px 8px;" onclick="ExplorerApp.cutSelectedItem()" title="Cut Item (Ctrl+X)"><i data-lucide="scissors" style="width:14px; height:14px;"></i> Cut</button>
          <button class="notepad-btn" style="padding:4px 8px; color:var(--accent-cyan);" onclick="BaganOS.pasteItem(ExplorerApp.getCurrentPath())" title="Paste Item (Ctrl+V)"><i data-lucide="clipboard" style="width:14px; height:14px;"></i> Paste</button>
          <button class="notepad-btn" style="padding:4px 8px; color:#ff5f56;" onclick="ExplorerApp.deleteSelectedItem()" title="Delete Selected Item"><i data-lucide="trash-2" style="width:14px; height:14px;"></i> Delete</button>

          <div style="width:180px; display:flex; align-items:center; gap:6px; background:rgba(0,0,0,0.3); border:1px solid rgba(255,255,255,0.12); padding:4px 10px; border-radius:var(--radius-sm);">
            <i data-lucide="search" style="width:14px; height:14px; color:var(--text-muted);"></i>
            <input type="text" placeholder="Search..." style="background:transparent; border:none; outline:none; color:#fff; font-size:11px; width:100%;" oninput="ExplorerApp.searchFiles(this.value)">
          </div>
        </div>

        <!-- Main Body: Sidebar Tree & Main Content Grid -->
        <div style="flex:1; display:flex; overflow:hidden;">
          
          <!-- Compact Navigation Sidebar Pane -->
          <div style="width:215px; background:rgba(0,0,0,0.35); border-right:1px solid rgba(255,255,255,0.08); padding:10px 8px; display:flex; flex-direction:column; gap:10px; overflow-y:auto;">
            
            <!-- My Space Main Root Tree Node -->
            <div>
              <div class="sidebar-item ${currentPath === 'MySpace' ? 'active' : ''}" onclick="ExplorerApp.toggleMySpaceExpand()">
                <i data-lucide="${isMySpaceExpanded ? 'chevron-down' : 'chevron-right'}" style="width:12px; height:12px;"></i>
                <i data-lucide="monitor" style="width:14px; height:14px; color:var(--accent-cyan);"></i>
                <span style="font-weight:700; font-size:13px;">My Space</span>
              </div>

              <!-- Nested Single-Line Tree Items under My Space (System Folders & Drives) -->
              <div id="myspace-tree-children" class="${isMySpaceExpanded ? '' : 'hidden'}">
                
                <!-- System Folders Section -->
                <div style="font-size:10px; font-weight:700; color:var(--text-muted); text-transform:uppercase; margin:6px 0 2px 22px;">Folders</div>
                ${systemFolders.map(folder => `
                  <div class="sidebar-item sidebar-subitem ${currentPath === folder.path ? 'active' : ''}" onclick="ExplorerApp.navigateTo('${folder.path}')">
                    <i data-lucide="${folder.icon}" style="width:13px; height:13px; color:${folder.color};"></i>
                    <span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${folder.name}</span>
                  </div>
                `).join('')}

                <!-- Devices & Drives Section -->
                <div style="font-size:10px; font-weight:700; color:var(--text-muted); text-transform:uppercase; margin:8px 0 2px 22px;">Drives</div>
                ${partitions.map(part => `
                  <div class="sidebar-item sidebar-subitem ${currentPath === part.path ? 'active' : ''}" onclick="ExplorerApp.navigateTo('${part.path}')">
                    <i data-lucide="${part.icon}" style="width:13px; height:13px; color:var(--accent-cyan);"></i>
                    <span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${part.label}</span>
                  </div>
                `).join('')}

              </div>
            </div>

          </div>

          <!-- Main Content View Area -->
          <div style="flex:1; padding:16px; overflow-y:auto;" id="explorer-main-view">
            ${currentPath === "MySpace" ? renderMySpaceHomeView() : renderDirectoryView(currentPath)}
          </div>

        </div>

      </div>
    `;

    if (window.lucide) lucide.createIcons();
  }

  function getCurrentPath() {
    return currentPath === "MySpace" ? "/home/user/Desktop" : currentPath;
  }

  function toggleMySpaceExpand() {
    isMySpaceExpanded = !isMySpaceExpanded;
    if (currentPath !== "MySpace") {
      navigateTo("MySpace");
    } else {
      const treeEl = document.getElementById('myspace-tree-children');
      if (treeEl) treeEl.classList.toggle('hidden', !isMySpaceExpanded);
    }
  }

  // My Space Main Workspace View
  function renderMySpaceHomeView() {
    return `
      <div>
        <!-- Section 1: System Folders -->
        <div style="font-size:12px; font-weight:700; color:var(--accent-cyan); text-transform:uppercase; letter-spacing:0.5px; margin-bottom:10px; display:flex; align-items:center; gap:6px;">
          <i data-lucide="folder" style="width:14px; height:14px;"></i> Folders (${systemFolders.length})
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(160px, 1fr)); gap:12px; margin-bottom:24px;">
          ${systemFolders.map(folder => `
            <div style="display:flex; align-items:center; gap:10px; padding:10px 12px; border-radius:var(--radius-md); background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.08); cursor:pointer; transition:all 0.2s;" class="explorer-grid-item" onclick="ExplorerApp.selectGridItem(event, this, '${folder.path}', '${folder.name}', true)" ondblclick="ExplorerApp.navigateTo('${folder.path}')">
              <i data-lucide="${folder.icon}" style="width:26px; height:26px; color:${folder.color}; flex-shrink:0;"></i>
              <div>
                <div style="font-size:12px; font-weight:600;">${folder.name}</div>
                <div style="font-size:10px; color:var(--text-muted);">System Folder</div>
              </div>
            </div>
          `).join('')}
        </div>

        <!-- Section 2: Devices and drives -->
        <div style="font-size:12px; font-weight:700; color:var(--accent-purple); text-transform:uppercase; letter-spacing:0.5px; margin-bottom:10px; display:flex; justify-content:space-between; align-items:center;">
          <span style="display:flex; align-items:center; gap:6px;"><i data-lucide="hard-drive" style="width:14px; height:14px;"></i> Devices and drives (${partitions.length})</span>
          <button class="notepad-btn" style="padding:2px 8px; font-size:11px; color:var(--accent-orange);" onclick="ExplorerApp.simulatePlugDrive()"><i data-lucide="plug"></i> Plug USB</button>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(260px, 1fr)); gap:14px;">
          ${partitions.map(drive => `
            <div style="background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.08); border-radius:var(--radius-md); padding:14px; cursor:pointer; transition:all 0.2s;" class="explorer-grid-item" onclick="ExplorerApp.selectGridItem(event, this, '${drive.path}', '${drive.label}', true)" ondblclick="ExplorerApp.navigateTo('${drive.path}')">
              <div style="display:flex; gap:10px; margin-bottom:8px;">
                <div class="icon-wrapper ${drive.glowClass}" style="width:40px; height:40px; flex-shrink:0;">
                  <i data-lucide="${drive.icon}"></i>
                </div>
                <div style="flex:1;">
                  <div style="font-weight:700; font-size:13px; display:flex; justify-content:space-between; align-items:center;">
                    <span>${drive.label}</span>
                    ${drive.isRemovable ? `<button class="notepad-btn" style="padding:1px 5px; font-size:10px; color:#ff5f56;" title="Safely Eject Hardware" onclick="event.stopPropagation(); ExplorerApp.ejectDrive('${drive.id}')">⏏️ Eject</button>` : ''}
                  </div>
                  <div style="font-size:10px; color:var(--text-muted);">${drive.fileSystem}</div>
                </div>
              </div>

              <div style="font-size:10px; color:var(--text-secondary); margin-bottom:4px; display:flex; justify-content:space-between;">
                <span>${drive.freeSize} free</span>
                <span>${drive.totalSize} total</span>
              </div>

              <div style="height:5px; background:rgba(255,255,255,0.1); border-radius:3px; overflow:hidden;">
                <div style="width:${drive.usedPercent}%; height:100%; background:${drive.usedPercent > 80 ? '#ff5f56' : 'var(--accent-cyan)'};"></div>
              </div>
            </div>
          `).join('')}
        </div>

      </div>
    `;
  }

  // Windows-Style Icon Thumbnail Renderer
  function getFileThumbnail(fileName, isDir) {
    if (isDir) {
      return `<div style="font-size:32px; color:var(--accent-cyan); margin-bottom:4px;"><i data-lucide="folder"></i></div>`;
    }

    const ext = fileName.split('.').pop().toLowerCase();

    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) {
      return `
        <div style="width:42px; height:42px; border-radius:8px; background:rgba(0,242,254,0.15); border:1px solid var(--accent-cyan); display:flex; align-items:center; justify-content:center; margin-bottom:4px;">
          <i data-lucide="image" style="color:var(--accent-cyan); width:24px; height:24px;"></i>
        </div>
      `;
    } else if (['mp4', 'mkv', 'webm', 'avi'].includes(ext)) {
      return `
        <div style="width:42px; height:42px; border-radius:8px; background:rgba(255,147,0,0.15); border:1px solid var(--accent-orange); display:flex; align-items:center; justify-content:center; margin-bottom:4px;">
          <i data-lucide="video" style="color:var(--accent-orange); width:24px; height:24px;"></i>
        </div>
      `;
    } else if (['mp3', 'wav', 'flac', 'ogg'].includes(ext)) {
      return `
        <div style="width:42px; height:42px; border-radius:8px; background:rgba(225,0,255,0.15); border:1px solid var(--accent-magenta); display:flex; align-items:center; justify-content:center; margin-bottom:4px;">
          <i data-lucide="music" style="color:var(--accent-magenta); width:24px; height:24px;"></i>
        </div>
      `;
    } else if (['c', 'js', 'html', 'css', 'py', 'json'].includes(ext)) {
      return `
        <div style="width:42px; height:42px; border-radius:8px; background:rgba(127,0,255,0.15); border:1px solid var(--accent-purple); display:flex; align-items:center; justify-content:center; margin-bottom:4px;">
          <i data-lucide="code-2" style="color:var(--accent-purple); width:24px; height:24px;"></i>
        </div>
      `;
    } else if (['pdf', 'txt', 'doc', 'docx'].includes(ext)) {
      return `
        <div style="width:42px; height:42px; border-radius:8px; background:rgba(79,172,254,0.15); border:1px solid var(--accent-blue); display:flex; align-items:center; justify-content:center; margin-bottom:4px;">
          <i data-lucide="file-text" style="color:var(--accent-blue); width:24px; height:24px;"></i>
        </div>
      `;
    } else if (['bagan', 'exe'].includes(ext)) {
      return `
        <div style="width:42px; height:42px; border-radius:8px; background:rgba(0,230,118,0.15); border:1px solid var(--accent-green); display:flex; align-items:center; justify-content:center; margin-bottom:4px;">
          <i data-lucide="cpu" style="color:var(--accent-green); width:24px; height:24px;"></i>
        </div>
      `;
    }

    return `<div style="font-size:32px; color:var(--text-secondary); margin-bottom:4px;"><i data-lucide="file"></i></div>`;
  }

  // Directory Content View
  function renderDirectoryView(path) {
    const node = BaganOS.getFile(path);
    if (!node || node.type !== "dir") {
      return `
        <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; color:var(--text-muted); gap:10px;">
          <i data-lucide="folder-open" style="width:42px; height:42px; opacity:0.4;"></i>
          <span>Directory or File System is empty</span>
        </div>
      `;
    }

    if (node.children.length === 0) {
      return `
        <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; color:var(--text-muted); gap:10px;">
          <i data-lucide="folder-open" style="width:42px; height:42px; opacity:0.4;"></i>
          <span>Folder is empty</span>
        </div>
      `;
    }

    return `
      <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(105px, 1fr)); gap:14px;">
        ${node.children.map(childName => {
          const childPath = path === "/" ? `/${childName}` : `${path}/${childName}`;
          const childNode = BaganOS.getFile(childPath);
          const isDir = childNode && childNode.type === "dir";

          return `
            <div style="display:flex; flex-direction:column; align-items:center; padding:10px 6px; border-radius:var(--radius-md); background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.06); cursor:pointer; transition:all 0.2s;" class="explorer-grid-item" onclick="ExplorerApp.selectGridItem(event, this, '${childPath}', '${childName}', ${isDir})" ondblclick="ExplorerApp.openItem('${childPath}', ${isDir})">
              ${getFileThumbnail(childName, isDir)}
              <span style="font-size:11px; font-weight:500; text-align:center; word-break:break-all; line-height:1.2;">${childName}</span>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function navigateToCustomPath(pathInput) {
    let cleanPath = pathInput.trim();
    if (!cleanPath || cleanPath.toLowerCase() === 'my space' || cleanPath.toLowerCase() === 'myspace') {
      navigateTo("MySpace");
      return;
    }

    if (!cleanPath.startsWith('/') && cleanPath !== "MySpace") {
      cleanPath = '/' + cleanPath;
    }

    const node = BaganOS.getFile(cleanPath);
    if (node) {
      if (node.type === "dir") {
        navigateTo(cleanPath);
      } else {
        openItem(cleanPath, false);
      }
    } else {
      const matchedPart = partitions.find(p => p.path.toLowerCase() === cleanPath.toLowerCase() || p.label.toLowerCase().includes(cleanPath.toLowerCase()));
      if (matchedPart) {
        navigateTo(matchedPart.path);
      } else {
        alert(`❌ Path not found: "${cleanPath}"\nAvailable paths:\n- My Space\n- /\n- /home/user\n- /home/user/Desktop\n- /home/user/Documents\n- /home/user/Pictures`);
      }
    }
  }

  function selectGridItem(e, el, itemPath, itemName, isDir) {
    e.stopPropagation();
    document.querySelectorAll('.explorer-grid-item').forEach(item => item.classList.remove('selected'));
    if (el) el.classList.add('selected');

    selectedItemPath = itemPath;
    selectedItemName = itemName;
    selectedIsDir = isDir;
  }

  function clearSelection(e) {
    if (!e.target.closest('.explorer-grid-item')) {
      document.querySelectorAll('.explorer-grid-item').forEach(item => item.classList.remove('selected'));
      selectedItemPath = null;
      selectedItemName = null;
      selectedIsDir = false;
    }
  }

  function copySelectedItem() {
    if (!selectedItemPath) {
      alert("Please select a file or folder first to copy!");
      return;
    }
    BaganOS.copyItem(selectedItemPath, selectedItemName, selectedIsDir);
  }

  function cutSelectedItem() {
    if (!selectedItemPath) {
      alert("Please select a file or folder first to cut!");
      return;
    }
    BaganOS.cutItem(selectedItemPath, selectedItemName, selectedIsDir);
  }

  function deleteSelectedItem() {
    if (!selectedItemPath) {
      alert("Please select a file or folder first to delete!");
      return;
    }
    BaganOS.deleteItem(selectedItemPath, selectedItemName);
  }

  function searchFiles(query) {
    const mainView = document.getElementById('explorer-main-view');
    if (!mainView) return;

    const q = query.toLowerCase().trim();
    if (!q) {
      navigateTo(currentPath);
      return;
    }

    mainView.innerHTML = `
      <div style="font-size:12px; font-weight:700; color:var(--accent-cyan); margin-bottom:12px;">Search Results for "${q}":</div>
      <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(105px, 1fr)); gap:14px;">
        <div style="display:flex; flex-direction:column; align-items:center; padding:10px 6px; border-radius:var(--radius-md); background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.06); cursor:pointer;" onclick="ExplorerApp.selectGridItem(event, this, '/home/user/welcome.txt', 'welcome.txt', false)" ondblclick="ExplorerApp.openItem('/home/user/welcome.txt', false)">
          ${getFileThumbnail('welcome.txt', false)}
          <span style="font-size:11px; font-weight:500;">welcome.txt</span>
        </div>
      </div>
    `;
    if (window.lucide) lucide.createIcons();
  }

  function ejectDrive(driveId, e) {
    if (e) e.stopPropagation();
    const driveIndex = partitions.findIndex(p => p.id === driveId);
    if (driveIndex !== -1) {
      const driveName = partitions[driveIndex].label;
      partitions.splice(driveIndex, 1);
      BaganOS.notify("USB Drive Ejected", `${driveName} safely removed from USB Port.`, "info");
      refresh();
    }
  }

  function simulatePlugDrive() {
    const newDrive = {
      id: `part_usb_${Date.now()}`,
      label: "Kingston USB 3.2 Flash (G:)",
      mountPoint: "/media/usb_g",
      fileSystem: "FAT32 / exFAT",
      totalSize: "64 GB",
      usedSize: "12.4 GB",
      freeSize: "51.6 GB",
      usedPercent: 19,
      icon: "usb",
      glowClass: "cyan-glow",
      path: "/home/user",
      isRemovable: true
    };
    partitions.push(newDrive);
    BaganOS.notify("USB Device Plugged", "Kingston 64GB USB 3.2 Flash Drive detected & mounted at G:\\", "success");
    refresh();
  }

  function navigateTo(path) {
    currentPath = path;
    const addressInput = document.getElementById('explorer-address-input');
    const mainView = document.getElementById('explorer-main-view');

    if (addressInput) {
      addressInput.value = (currentPath === "MySpace") ? 'My Space' : currentPath;
    }
    if (mainView) {
      mainView.innerHTML = (currentPath === "MySpace") ? renderMySpaceHomeView() : renderDirectoryView(currentPath);
    }
    if (window.lucide) lucide.createIcons();
  }

  function navigateUp() {
    if (currentPath === "MySpace") return;
    if (currentPath === "/") {
      navigateTo("MySpace");
      return;
    }
    const parts = currentPath.split('/').filter(p => p);
    parts.pop();
    if (parts.length === 0) {
      navigateTo("MySpace");
    } else {
      navigateTo("/" + parts.join('/'));
    }
  }

  function openItem(path, isDir) {
    if (isDir) {
      navigateTo(path);
    } else {
      const file = BaganOS.getFile(path);
      if (file) {
        WindowManager.openApp('notepad', { filePath: path, content: file.content });
      }
    }
  }

  function refresh() {
    const el = document.getElementById('explorer-main-view');
    if (el) {
      const container = el.closest('.window-body');
      if (container) render(container);
    }
  }

  return {
    init,
    render,
    navigateTo,
    navigateToCustomPath,
    navigateUp,
    getCurrentPath,
    toggleMySpaceExpand,
    selectGridItem,
    clearSelection,
    copySelectedItem,
    cutSelectedItem,
    deleteSelectedItem,
    openItem,
    searchFiles,
    ejectDrive,
    simulatePlugDrive,
    refresh
  };
})();

window.ExplorerApp = ExplorerApp;

