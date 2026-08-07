/* ==========================================================================
   BAGAN OS - SYSTEM RESOURCE & BACKGROUND DAEMONS MONITOR APP
   ========================================================================== */

const SysMonApp = (function () {
  let animFrameId = null;
  let activeTab = "resources";

  function init(containerEl, params) {
    activeTab = "resources";

    containerEl.innerHTML = `
      <div style="height:100%; display:flex; flex-direction:column; background:#080c14; padding:16px; color:var(--text-primary);">
        
        <!-- SysMon Header Tabs -->
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; border-bottom:1px solid rgba(255,255,255,0.08); padding-bottom:10px;">
          <div style="display:flex; gap:10px;">
            <button class="notepad-btn active-tab" onclick="SysMonApp.switchTab('resources', this)"><i data-lucide="cpu"></i> System Performance</button>
            <button class="notepad-btn" onclick="SysMonApp.switchTab('services', this)"><i data-lucide="server"></i> Background Daemons (7)</button>
          </div>
          <span style="font-size:11px; color:var(--accent-cyan); background:rgba(0,242,254,0.1); padding:2px 8px; border-radius:10px;">Bagan OS Core Engine</span>
        </div>

        <!-- Main Tab Content Area -->
        <div style="flex:1; overflow-y:auto;" id="sysmon-tab-area">
          ${renderResourcesTab()}
        </div>

      </div>
    `;

    if (window.lucide) lucide.createIcons();
    startCpuChart(containerEl);
  }

  function switchTab(tabName, btn) {
    activeTab = tabName;
    const tabArea = document.getElementById('sysmon-tab-area');
    document.querySelectorAll('.notepad-btn').forEach(b => b.classList.remove('active-tab'));
    if (btn) btn.classList.add('active-tab');

    if (!tabArea) return;

    if (tabName === 'resources') {
      tabArea.innerHTML = renderResourcesTab();
      startCpuChart(document.body);
    } else if (tabName === 'services') {
      tabArea.innerHTML = renderServicesTab();
    }

    if (window.lucide) lucide.createIcons();
  }

  function renderResourcesTab() {
    return `
      <!-- Resource Graphs Grid -->
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-bottom:16px;">
        <div style="background:rgba(0,0,0,0.3); border:1px solid rgba(0,242,254,0.2); border-radius:var(--radius-md); padding:12px;">
          <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
            <span style="font-size:12px; font-weight:600; color:var(--accent-cyan);">CPU Usage: <span id="sysmon-cpu-pct">14%</span></span>
            <span style="font-size:11px; color:var(--text-muted);">8 Cores • 3.4GHz</span>
          </div>
          <canvas id="sysmon-cpu-canvas" width="280" height="90" style="width:100%; height:90px;"></canvas>
        </div>

        <div style="background:rgba(0,0,0,0.3); border:1px solid rgba(127,0,255,0.2); border-radius:var(--radius-md); padding:12px;">
          <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
            <span style="font-size:12px; font-weight:600; color:var(--accent-purple);">Memory Usage: <span id="sysmon-ram-pct">1.4 GB / 8.0 GB</span></span>
            <span style="font-size:11px; color:var(--text-muted);">DDR5 Unified</span>
          </div>
          <canvas id="sysmon-ram-canvas" width="280" height="90" style="width:100%; height:90px;"></canvas>
        </div>
      </div>

      <!-- Active System Processes Table -->
      <div style="background:rgba(0,0,0,0.3); border:1px solid rgba(255,255,255,0.08); border-radius:var(--radius-md); padding:12px;">
        <div style="font-size:12px; font-weight:700; margin-bottom:10px; color:var(--text-secondary);">Active System Tasks & Windows</div>
        <table style="width:100%; font-size:12px; text-align:left; border-collapse:collapse;">
          <thead>
            <tr style="color:var(--text-muted); border-bottom:1px solid rgba(255,255,255,0.1);">
              <th style="padding:6px;">Process Name</th>
              <th style="padding:6px;">PID</th>
              <th style="padding:6px;">CPU</th>
              <th style="padding:6px;">RAM</th>
              <th style="padding:6px;">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="padding:6px; font-weight:600; color:var(--accent-cyan);">bagan_kernel.bin (Linux 6.8.0)</td>
              <td style="padding:6px; color:var(--text-muted);">1</td>
              <td style="padding:6px;">0.8%</td>
              <td style="padding:6px;">12.4 MB</td>
              <td style="padding:6px; color:var(--accent-green);">RUNNING</td>
            </tr>
            <tr>
              <td style="padding:6px; font-weight:600; color:var(--accent-green);">dockerd (Linux Container Daemon)</td>
              <td style="padding:6px; color:var(--text-muted);">88</td>
              <td style="padding:6px;">0.1%</td>
              <td style="padding:6px;">18.6 MB</td>
              <td style="padding:6px; color:var(--accent-green);">0% OVERHEAD NATIVE</td>
            </tr>
            <tr>
              <td style="padding:6px; font-weight:600; color:var(--accent-purple);">wine64-preloader (DXVK Vulkan)</td>
              <td style="padding:6px; color:var(--text-muted);">104</td>
              <td style="padding:6px;">0.4%</td>
              <td style="padding:6px;">32.1 MB</td>
              <td style="padding:6px; color:var(--accent-green);">GPU ACCELERATED</td>
            </tr>
            <tr>
              <td style="padding:6px; font-weight:600; color:var(--accent-purple);">WindowManager.js</td>
              <td style="padding:6px; color:var(--text-muted);">12</td>
              <td style="padding:6px;">1.2%</td>
              <td style="padding:6px;">24.8 MB</td>
              <td style="padding:6px; color:var(--accent-green);">RUNNING</td>
            </tr>
            <tr>
              <td style="padding:6px; font-weight:600;">Bagan Software Store</td>
              <td style="padding:6px; color:var(--text-muted);">45</td>
              <td style="padding:6px;">0.3%</td>
              <td style="padding:6px;">18.1 MB</td>
              <td style="padding:6px; color:var(--accent-cyan);">SLEEPING</td>
            </tr>
          </tbody>
        </table>
      </div>
    `;
  }

  function renderServicesTab() {
    const daemons = BaganOS.getDaemons();

    return `
      <div style="background:rgba(0,0,0,0.3); border:1px solid rgba(255,255,255,0.08); border-radius:var(--radius-md); padding:14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <div style="font-size:13px; font-weight:700; color:var(--accent-cyan);">Active System Background Daemons</div>
          <button class="notepad-btn" onclick="BaganOS.notify('Daemons Health Check', 'All 7 system services are healthy.', 'success')">Health Check</button>
        </div>

        <table style="width:100%; font-size:12px; text-align:left; border-collapse:collapse;">
          <thead>
            <tr style="color:var(--text-muted); border-bottom:1px solid rgba(255,255,255,0.1);">
              <th style="padding:8px;">Daemon Name</th>
              <th style="padding:8px;">PID</th>
              <th style="padding:8px;">Description</th>
              <th style="padding:8px;">RAM</th>
              <th style="padding:8px;">Status</th>
              <th style="padding:8px; text-align:right;">Action</th>
            </tr>
          </thead>
          <tbody>
            ${Object.keys(daemons).map(key => {
              const d = daemons[key];
              return `
                <tr style="border-bottom:1px solid rgba(255,255,255,0.04);">
                  <td style="padding:8px; font-weight:700; font-family:'JetBrains Mono', monospace; color:var(--accent-green);">${key}</td>
                  <td style="padding:8px; color:var(--text-muted);">${d.pid}</td>
                  <td style="padding:8px; color:var(--text-secondary);">${d.desc}</td>
                  <td style="padding:8px;">${d.memory}</td>
                  <td style="padding:8px;">
                    <span style="font-size:10px; background:rgba(0,230,118,0.15); color:var(--accent-green); padding:2px 6px; border-radius:8px; border:1px solid rgba(0,230,118,0.3);">${d.status}</span>
                  </td>
                  <td style="padding:8px; text-align:right;">
                    <button class="notepad-btn" style="padding:2px 8px; font-size:11px;" onclick="BaganOS.restartDaemon('${key}')">Restart</button>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function startCpuChart(containerEl) {
    const cpuCanvas = document.getElementById('sysmon-cpu-canvas');
    const ramCanvas = document.getElementById('sysmon-ram-canvas');
    if (!cpuCanvas || !ramCanvas) return;

    const cpuCtx = cpuCanvas.getContext('2d');
    const ramCtx = ramCanvas.getContext('2d');
    const points = 30;
    const cpuData = Array(points).fill(15);
    const ramData = Array(points).fill(25);

    function animate() {
      cpuData.shift();
      cpuData.push(Math.floor(Math.random() * 25 + 10));

      ramData.shift();
      ramData.push(22 + Math.floor(Math.random() * 4));

      drawChart(cpuCtx, cpuCanvas, cpuData, '#00f2fe');
      drawChart(ramCtx, ramCanvas, ramData, '#7f00ff');

      const cpuPct = document.getElementById('sysmon-cpu-pct');
      if (cpuPct) cpuPct.textContent = `${cpuData[cpuData.length - 1]}%`;

      animFrameId = requestAnimationFrame(animate);
    }

    animate();
  }

  function drawChart(ctx, canvas, data, color) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;

    const step = canvas.width / (data.length - 1);
    data.forEach((val, i) => {
      const x = i * step;
      const y = canvas.height - (val / 100 * canvas.height);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });

    ctx.stroke();
  }

  return {
    init,
    switchTab
  };
})();

window.SysMonApp = SysMonApp;

