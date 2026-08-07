/* ==========================================================================
   BAGAN OS - WORLD CLOCK, STOPWATCH & TIMER SUITE APP
   ========================================================================== */

const ClockApp = (function () {
  let activeTab = "world";

  // Stopwatch state
  let swStartTime = 0;
  let swElapsedTime = 0;
  let swTimerId = null;
  let swLaps = [];

  // Countdown timer state
  let tmSecondsLeft = 300;
  let tmInitialSeconds = 300;
  let tmTimerId = null;

  function init(containerEl, params) {
    activeTab = "world";

    containerEl.innerHTML = `
      <div style="height:100%; display:flex; flex-direction:column; background:#080c14; color:var(--text-primary);">
        
        <!-- App Navigation Tabs -->
        <div style="height:42px; background:rgba(0,0,0,0.3); border-bottom:1px solid rgba(255,255,255,0.08); display:flex; align-items:center; padding:0 14px; gap:10px;">
          <button class="notepad-btn active-tab" onclick="ClockApp.switchTab('world', this)"><i data-lucide="globe"></i> World Clock</button>
          <button class="notepad-btn" onclick="ClockApp.switchTab('stopwatch', this)"><i data-lucide="timer"></i> Stopwatch</button>
          <button class="notepad-btn" onclick="ClockApp.switchTab('timer', this)"><i data-lucide="hourglass"></i> Countdown Timer</button>
        </div>

        <!-- Tab Content Body -->
        <div style="flex:1; padding:20px; overflow-y:auto;" id="clock-content-area">
          ${renderWorldClock()}
        </div>

      </div>
    `;

    if (window.lucide) lucide.createIcons();
    startWorldClockLoop();
  }

  function switchTab(tabName, btn) {
    activeTab = tabName;
    const content = document.getElementById('clock-content-area');
    document.querySelectorAll('.notepad-btn').forEach(b => b.classList.remove('active-tab'));
    if (btn) btn.classList.add('active-tab');

    if (!content) return;

    if (tabName === 'world') {
      content.innerHTML = renderWorldClock();
      startWorldClockLoop();
    } else if (tabName === 'stopwatch') {
      content.innerHTML = renderStopwatch();
    } else if (tabName === 'timer') {
      content.innerHTML = renderTimer();
    }

    if (window.lucide) lucide.createIcons();
  }

  // WORLD CLOCK TAB
  function renderWorldClock() {
    return `
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
        <div style="background:rgba(0,0,0,0.3); border:1px solid rgba(0,242,254,0.3); border-radius:var(--radius-md); padding:16px;">
          <div style="font-size:12px; color:var(--accent-cyan); font-weight:600;">🇲🇲 YANGON (LOCAL)</div>
          <div style="font-size:32px; font-weight:700; font-family:'JetBrains Mono', monospace; margin:6px 0;" id="clk-yangon">10:42:00 AM</div>
          <div style="font-size:11px; color:var(--text-muted);">GMT +6:30 • Standard Time</div>
        </div>

        <div style="background:rgba(0,0,0,0.3); border:1px solid rgba(255,255,255,0.1); border-radius:var(--radius-md); padding:16px;">
          <div style="font-size:12px; color:var(--accent-purple); font-weight:600;">🇯🇵 TOKYO</div>
          <div style="font-size:32px; font-weight:700; font-family:'JetBrains Mono', monospace; margin:6px 0;" id="clk-tokyo">01:12:00 PM</div>
          <div style="font-size:11px; color:var(--text-muted);">GMT +9:00 • Japan Standard Time</div>
        </div>

        <div style="background:rgba(0,0,0,0.3); border:1px solid rgba(255,255,255,0.1); border-radius:var(--radius-md); padding:16px;">
          <div style="font-size:12px; color:var(--accent-blue); font-weight:600;">🇬🇧 LONDON</div>
          <div style="font-size:32px; font-weight:700; font-family:'JetBrains Mono', monospace; margin:6px 0;" id="clk-london">05:12:00 AM</div>
          <div style="font-size:11px; color:var(--text-muted);">GMT +0:00 • Greenwich Mean Time</div>
        </div>

        <div style="background:rgba(0,0,0,0.3); border:1px solid rgba(255,255,255,0.1); border-radius:var(--radius-md); padding:16px;">
          <div style="font-size:12px; color:var(--accent-orange); font-weight:600;">🇺🇸 NEW YORK</div>
          <div style="font-size:32px; font-weight:700; font-family:'JetBrains Mono', monospace; margin:6px 0;" id="clk-ny">12:12:00 AM</div>
          <div style="font-size:11px; color:var(--text-muted);">GMT -5:00 • Eastern Time</div>
        </div>
      </div>
    `;
  }

  function startWorldClockLoop() {
    function update() {
      const now = new Date();
      const yangonEl = document.getElementById('clk-yangon');
      const tokyoEl = document.getElementById('clk-tokyo');
      const londonEl = document.getElementById('clk-london');
      const nyEl = document.getElementById('clk-ny');

      if (yangonEl) yangonEl.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      if (tokyoEl) {
        const tokyoTime = new Date(now.getTime() + (2.5 * 3600 * 1000));
        tokyoEl.textContent = tokyoTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      }
      if (londonEl) {
        const londonTime = new Date(now.getTime() - (6.5 * 3600 * 1000));
        londonEl.textContent = londonTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      }
      if (nyEl) {
        const nyTime = new Date(now.getTime() - (11.5 * 3600 * 1000));
        nyEl.textContent = nyTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      }
    }
    update();
  }

  // STOPWATCH TAB
  function renderStopwatch() {
    return `
      <div style="text-align:center; padding:10px 0;">
        <div style="font-size:52px; font-weight:700; font-family:'JetBrains Mono', monospace; color:var(--accent-cyan); margin-bottom:20px;" id="sw-display">00:00.00</div>
        
        <div style="display:flex; justify-content:center; gap:16px; margin-bottom:24px;">
          <button class="notepad-btn" style="background:var(--accent-cyan); color:#000; font-weight:bold; padding:8px 24px;" onclick="ClockApp.toggleStopwatch()">Start / Pause</button>
          <button class="notepad-btn" style="padding:8px 20px;" onclick="ClockApp.lapStopwatch()">Lap</button>
          <button class="notepad-btn" style="color:var(--accent-orange); padding:8px 20px;" onclick="ClockApp.resetStopwatch()">Reset</button>
        </div>

        <div style="background:rgba(0,0,0,0.3); border:1px solid rgba(255,255,255,0.1); border-radius:var(--radius-md); padding:12px; max-height:160px; overflow-y:auto; font-family:'JetBrains Mono', monospace; font-size:12px; text-align:left;" id="sw-laps">
          <div style="color:var(--text-muted);">Lap History:</div>
        </div>
      </div>
    `;
  }

  function toggleStopwatch() {
    const display = document.getElementById('sw-display');
    if (!swTimerId) {
      swStartTime = Date.now() - swElapsedTime;
      swTimerId = setInterval(() => {
        swElapsedTime = Date.now() - swStartTime;
        const mins = String(Math.floor(swElapsedTime / 60000)).padStart(2, '0');
        const secs = String(Math.floor((swElapsedTime % 60000) / 1000)).padStart(2, '0');
        const ms = String(Math.floor((swElapsedTime % 1000) / 10)).padStart(2, '0');
        if (display) display.textContent = `${mins}:${secs}.${ms}`;
      }, 30);
    } else {
      clearInterval(swTimerId);
      swTimerId = null;
    }
  }

  function lapStopwatch() {
    const display = document.getElementById('sw-display');
    const lapsEl = document.getElementById('sw-laps');
    if (display && lapsEl && swElapsedTime > 0) {
      swLaps.push(display.textContent);
      const div = document.createElement('div');
      div.style.padding = '4px 0';
      div.style.borderBottom = '1px solid rgba(255,255,255,0.05)';
      div.innerHTML = `Lap ${swLaps.length}: <span style="color:var(--accent-green);">${display.textContent}</span>`;
      lapsEl.appendChild(div);
    }
  }

  function resetStopwatch() {
    if (swTimerId) clearInterval(swTimerId);
    swTimerId = null;
    swElapsedTime = 0;
    swLaps = [];
    const display = document.getElementById('sw-display');
    const lapsEl = document.getElementById('sw-laps');
    if (display) display.textContent = "00:00.00";
    if (lapsEl) lapsEl.innerHTML = '<div style="color:var(--text-muted);">Lap History:</div>';
  }

  // TIMER TAB
  function renderTimer() {
    return `
      <div style="text-align:center; padding:10px 0;">
        <div style="font-size:52px; font-weight:700; font-family:'JetBrains Mono', monospace; color:var(--accent-green); margin-bottom:16px;" id="tm-display">05:00</div>
        
        <div style="display:flex; justify-content:center; gap:10px; margin-bottom:20px;">
          <button class="notepad-btn" onclick="ClockApp.setTimerPreset(60)">1 Min</button>
          <button class="notepad-btn" onclick="ClockApp.setTimerPreset(300)">5 Min</button>
          <button class="notepad-btn" onclick="ClockApp.setTimerPreset(600)">10 Min</button>
        </div>

        <div style="display:flex; justify-content:center; gap:16px;">
          <button class="notepad-btn" style="background:var(--accent-green); color:#000; font-weight:bold; padding:8px 24px;" onclick="ClockApp.toggleTimer()">Start / Pause</button>
          <button class="notepad-btn" style="color:var(--accent-orange); padding:8px 20px;" onclick="ClockApp.resetTimer()">Reset</button>
        </div>
      </div>
    `;
  }

  function setTimerPreset(sec) {
    tmInitialSeconds = sec;
    tmSecondsLeft = sec;
    updateTimerDisplay();
  }

  function toggleTimer() {
    if (!tmTimerId) {
      tmTimerId = setInterval(() => {
        if (tmSecondsLeft > 0) {
          tmSecondsLeft--;
          updateTimerDisplay();
        } else {
          clearInterval(tmTimerId);
          tmTimerId = null;
          alert("⏰ Timer Finished!");
        }
      }, 1000);
    } else {
      clearInterval(tmTimerId);
      tmTimerId = null;
    }
  }

  function resetTimer() {
    if (tmTimerId) clearInterval(tmTimerId);
    tmTimerId = null;
    tmSecondsLeft = tmInitialSeconds;
    updateTimerDisplay();
  }

  function updateTimerDisplay() {
    const display = document.getElementById('tm-display');
    const mins = String(Math.floor(tmSecondsLeft / 60)).padStart(2, '0');
    const secs = String(tmSecondsLeft % 60).padStart(2, '0');
    if (display) display.textContent = `${mins}:${secs}`;
  }

  return {
    init,
    switchTab,
    toggleStopwatch,
    lapStopwatch,
    resetStopwatch,
    setTimerPreset,
    toggleTimer,
    resetTimer
  };
})();

window.ClockApp = ClockApp;

