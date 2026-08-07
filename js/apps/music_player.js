/* ==========================================================================
   BAGAN OS - MUSIC PLAYER & AUDIO VISUALIZER APP
   ========================================================================== */

const MusicPlayerApp = (function () {
  let isPlaying = false;
  let animFrameId = null;
  let currentTrackIdx = 0;

  const playlist = [
    { title: "Bagan Hyper Space Synthwave", artist: "Bagan Audio Engine", duration: "03:45", color: "#00f2fe" },
    { title: "Cyberpunk Matrix Pulse", artist: "AGY Cyber Labs", duration: "04:12", color: "#7f00ff" },
    { title: "Aether Glass Ambient Chill", artist: "DeepMind Soundworks", duration: "02:58", color: "#00f5a0" }
  ];

  function init(containerEl, params) {
    isPlaying = false;
    currentTrackIdx = 0;

    containerEl.innerHTML = `
      <div style="height:100%; display:flex; flex-direction:column; background:#080c14; padding:18px; color:var(--text-primary);">
        
        <!-- Track Header -->
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <div>
            <h3 style="font-size:16px; font-weight:700;" id="music-title">${playlist[0].title}</h3>
            <div style="font-size:12px; color:var(--text-secondary);" id="music-artist">${playlist[0].artist}</div>
          </div>
          <span style="font-size:11px; background:rgba(0,242,254,0.15); color:var(--accent-cyan); padding:4px 10px; border-radius:12px; border:1px solid rgba(0,242,254,0.3);">HQ AUDIO 320kbps</span>
        </div>

        <!-- Canvas Spectrum Visualizer -->
        <div style="background:rgba(0,0,0,0.4); border:1px solid rgba(255,255,255,0.1); border-radius:var(--radius-md); padding:10px; margin-bottom:14px; position:relative;">
          <canvas id="music-visualizer" width="560" height="120" style="width:100%; height:120px;"></canvas>
        </div>

        <!-- Playback Controls -->
        <div style="display:flex; flex-direction:column; gap:12px;">
          <!-- Progress Bar -->
          <div style="display:flex; align-items:center; gap:10px; font-size:12px; font-family:'JetBrains Mono', monospace;">
            <span id="music-cur-time">01:24</span>
            <input type="range" min="0" max="100" value="38" style="flex:1; accent-color:var(--accent-cyan);" id="music-progress">
            <span id="music-dur-time">${playlist[0].duration}</span>
          </div>

          <!-- Action Buttons -->
          <div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px;">
            <div style="display:flex; align-items:center; gap:8px; width:120px;">
              <i data-lucide="volume-2" style="width:16px; height:16px; color:var(--text-secondary);"></i>
              <input type="range" min="0" max="100" value="80" style="width:70px; accent-color:var(--accent-cyan);">
            </div>

            <div style="display:flex; align-items:center; gap:16px;">
              <button class="notepad-btn" onclick="MusicPlayerApp.prevTrack()"><i data-lucide="skip-back"></i></button>
              <button class="notepad-btn" id="play-pause-btn" style="width:44px; height:44px; border-radius:50%; background:var(--accent-cyan); color:#000; font-weight:bold; border:none; display:flex; align-items:center; justify-content:center;" onclick="MusicPlayerApp.togglePlay()">
                <i data-lucide="play" id="play-icon" style="fill:#000;"></i>
              </button>
              <button class="notepad-btn" onclick="MusicPlayerApp.nextTrack()"><i data-lucide="skip-forward"></i></button>
            </div>

            <div style="width:120px; text-align:right;">
              <button class="notepad-btn" style="color:var(--accent-green);" title="Repeat Track"><i data-lucide="repeat"></i></button>
            </div>
          </div>
        </div>

      </div>
    `;

    if (window.lucide) lucide.createIcons();
    startVisualizer(containerEl);
  }

  function startVisualizer(containerEl) {
    const canvas = containerEl.querySelector('#music-visualizer');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const bars = 32;

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const track = playlist[currentTrackIdx];
      const color = track ? track.color : "#00f2fe";

      for (let i = 0; i < bars; i++) {
        const barW = (canvas.width / bars) - 4;
        const x = i * (barW + 4);
        
        let height = 15;
        if (isPlaying) {
          height = Math.floor(Math.sin(i * 0.4 + Date.now() * 0.008) * 40 + 55);
        }

        const y = canvas.height - height;

        const grad = ctx.createLinearGradient(0, y, 0, canvas.height);
        grad.addColorStop(0, color);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0.1)');

        ctx.fillStyle = grad;
        ctx.fillRect(x, y, barW, height);
      }

      animFrameId = requestAnimationFrame(draw);
    }

    draw();
  }

  function togglePlay() {
    isPlaying = !isPlaying;
    const btnIcon = document.getElementById('play-icon');
    if (btnIcon) {
      if (isPlaying) {
        btnIcon.setAttribute('data-lucide', 'pause');
      } else {
        btnIcon.setAttribute('data-lucide', 'play');
      }
      if (window.lucide) lucide.createIcons();
    }
  }

  function nextTrack() {
    currentTrackIdx = (currentTrackIdx + 1) % playlist.length;
    updateTrackInfo();
  }

  function prevTrack() {
    currentTrackIdx = (currentTrackIdx - 1 + playlist.length) % playlist.length;
    updateTrackInfo();
  }

  function updateTrackInfo() {
    const t = playlist[currentTrackIdx];
    const titleEl = document.getElementById('music-title');
    const artistEl = document.getElementById('music-artist');
    const durEl = document.getElementById('music-dur-time');

    if (titleEl) titleEl.textContent = t.title;
    if (artistEl) artistEl.textContent = t.artist;
    if (durEl) durEl.textContent = t.duration;
  }

  return {
    init,
    togglePlay,
    nextTrack,
    prevTrack
  };
})();

window.MusicPlayerApp = MusicPlayerApp;

