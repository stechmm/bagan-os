/* ==========================================================================
   BAGAN OS - MEDIA VIEWER & MULTI-FORMAT VIDEO PLAYER APP
   ========================================================================== */

const MediaViewerApp = (function () {
  let zoomLevel = 1.0;
  let rotationAngle = 0;
  let currentFilePath = "assets/start_logo.png";
  let isVideoMode = false;

  function init(containerEl, params) {
    if (params && params.filePath) {
      currentFilePath = params.filePath;
    }

    zoomLevel = 1.0;
    rotationAngle = 0;
    isVideoMode = isVideoFile(currentFilePath);

    containerEl.innerHTML = `
      <div style="height:100%; display:flex; flex-direction:column; background:#080b10; color:var(--text-primary);">
        
        <!-- Media Toolbar -->
        <div style="height:40px; background:rgba(0,0,0,0.3); border-bottom:1px solid rgba(255,255,255,0.08); display:flex; align-items:center; padding:0 14px; gap:10px;">
          ${!isVideoMode ? `
            <button class="notepad-btn" onclick="MediaViewerApp.zoom(0.2)" title="Zoom In"><i data-lucide="zoom-in"></i></button>
            <button class="notepad-btn" onclick="MediaViewerApp.zoom(-0.2)" title="Zoom Out"><i data-lucide="zoom-out"></i></button>
            <button class="notepad-btn" onclick="MediaViewerApp.rotate()" title="Rotate 90°"><i data-lucide="rotate-cw"></i></button>
            <button class="notepad-btn" onclick="MediaViewerApp.resetView()" title="Reset Scale">Reset</button>
            <div style="height:18px; width:1px; background:rgba(255,255,255,0.15); margin:0 4px;"></div>
            <button class="notepad-btn" style="color:var(--accent-cyan);" onclick="MediaViewerApp.setAsWallpaper()"><i data-lucide="image"></i> Set as Wallpaper</button>
          ` : `
            <span style="font-size:12px; font-weight:700; color:var(--accent-green);">🎬 Multi-Format Video Player Engine</span>
          `}
          
          <div style="flex:1;"></div>
          <span style="font-size:12px; color:var(--text-muted);" id="media-filename">${currentFilePath}</span>
        </div>

        <!-- Main Display Container (Video or Image) -->
        <div style="flex:1; display:flex; align-items:center; justify-content:center; overflow:hidden; position:relative; padding:16px; background:radial-gradient(circle, rgba(20,28,45,0.8) 0%, rgba(5,8,16,1) 100%);" id="media-display-box">
          ${isVideoMode ? `
            <video id="gallery-main-video" controls autoplay style="width:100%; max-height:90%; border-radius:var(--radius-md); box-shadow:0 10px 40px rgba(0,0,0,0.8);">
              <source src="${currentFilePath}" type="video/mp4">
              Your browser does not support HTML5 Video.
            </video>
          ` : `
            <img src="${currentFilePath}" id="gallery-main-img" alt="Media Preview" style="max-width:90%; max-height:85%; object-fit:contain; border-radius:var(--radius-sm); box-shadow:0 10px 40px rgba(0,0,0,0.8); transition:transform 0.2s cubic-bezier(0.4, 0, 0.2, 1); transform-origin:center center;">
          `}
        </div>

        <!-- Image & Sample Video Selector Bar -->
        <div style="height:60px; background:rgba(0,0,0,0.3); border-top:1px solid rgba(255,255,255,0.08); display:flex; align-items:center; justify-content:center; gap:14px; padding:0 14px;">
          <img src="assets/start_logo.png" onclick="MediaViewerApp.loadImage('assets/start_logo.png')" class="wallpaper-thumb" style="width:42px; height:42px; object-fit:cover; border-radius:8px;" title="Bagan Emblem">
          <div class="wallpaper-thumb wallpaper-1" onclick="MediaViewerApp.loadImage('preset-wallpaper-1')" style="width:50px; height:38px; border-radius:8px;" title="Cosmic Nebula"></div>
          <div class="wallpaper-thumb wallpaper-2" onclick="MediaViewerApp.loadImage('preset-wallpaper-2')" style="width:50px; height:38px; border-radius:8px;" title="Deep Ocean Blue"></div>
          <div class="wallpaper-thumb wallpaper-3" onclick="MediaViewerApp.loadImage('preset-wallpaper-3')" style="width:50px; height:38px; border-radius:8px;" title="Cyberpunk Neon"></div>
          <button class="notepad-btn" style="color:var(--accent-cyan);" onclick="MediaViewerApp.loadImage('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4')"><i data-lucide="video"></i> Sample MP4/MKV Video</button>
        </div>

      </div>
    `;

    if (window.lucide) lucide.createIcons();
  }

  function isVideoFile(path) {
    const p = path.toLowerCase();
    return p.endsWith('.mp4') || p.endsWith('.webm') || p.endsWith('.mkv') || p.endsWith('.avi') || p.includes('gtv-videos-bucket');
  }

  function loadImage(src) {
    currentFilePath = src;
    isVideoMode = isVideoFile(src);

    const displayBox = document.getElementById('media-display-box');
    const nameEl = document.getElementById('media-filename');

    if (!displayBox) return;

    if (nameEl) nameEl.textContent = src;

    if (isVideoMode) {
      displayBox.innerHTML = `
        <video id="gallery-main-video" controls autoplay style="width:100%; max-height:90%; border-radius:var(--radius-md); box-shadow:0 10px 40px rgba(0,0,0,0.8);">
          <source src="${src}" type="video/mp4">
        </video>
      `;
    } else {
      displayBox.innerHTML = `
        <img src="${src}" id="gallery-main-img" alt="Media Preview" style="max-width:90%; max-height:85%; object-fit:contain; border-radius:var(--radius-sm); box-shadow:0 10px 40px rgba(0,0,0,0.8); transition:transform 0.2s cubic-bezier(0.4, 0, 0.2, 1); transform-origin:center center;">
      `;
      zoomLevel = 1.0;
      rotationAngle = 0;
    }
  }

  function zoom(delta) {
    zoomLevel = Math.max(0.4, Math.min(3.0, zoomLevel + delta));
    updateTransform();
  }

  function rotate() {
    rotationAngle = (rotationAngle + 90) % 360;
    updateTransform();
  }

  function resetView() {
    zoomLevel = 1.0;
    rotationAngle = 0;
    updateTransform();
  }

  function updateTransform() {
    const imgEl = document.getElementById('gallery-main-img');
    if (imgEl) {
      imgEl.style.transform = `scale(${zoomLevel}) rotate(${rotationAngle}deg)`;
    }
  }

  function setAsWallpaper() {
    if (currentFilePath.includes('wallpaper-1')) {
      BaganOS.setWallpaper('wallpaper-1');
    } else if (currentFilePath.includes('wallpaper-2')) {
      BaganOS.setWallpaper('wallpaper-2');
    } else if (currentFilePath.includes('wallpaper-3')) {
      BaganOS.setWallpaper('wallpaper-3');
    } else {
      BaganOS.setCustomWallpaper(currentFilePath);
    }
    BaganOS.notify("Wallpaper Updated", "Desktop background changed successfully!", "success");
  }

  return {
    init,
    loadImage,
    zoom,
    rotate,
    resetView,
    setAsWallpaper
  };
})();

window.MediaViewerApp = MediaViewerApp;

