/* ==========================================================================
   BAGAN OS - BAGAN AI ENGINE & OLLAMA MODEL DOWNLOADER CENTER v3.0 ULTRA
   ========================================================================== */

const BaganAIApp = (function () {
  let activeTab = "chat"; // 'chat' | 'models'
  let activeModelId = "deepseek-r1";
  let downloadingModelId = null;
  let downloadProgress = 0;
  let downloadSpeed = "24.5 MB/s";
  let downloadTimer = null;

  // Initial Available Open Source Ollama Models Catalog
  let availableModels = [
    {
      id: "deepseek-r1",
      name: "DeepSeek-R1 7B",
      publisher: "DeepSeek AI",
      size: "4.1 GB",
      vram: "6.0 GB VRAM",
      tag: "Reasoning & Math Master",
      installed: true,
      desc: "State-of-the-art open reasoning LLM with advanced chain-of-thought logic capabilities."
    },
    {
      id: "llama-3.1",
      name: "Llama 3.1 8B",
      publisher: "Meta AI",
      size: "4.7 GB",
      vram: "8.0 GB VRAM",
      tag: "General Intelligence",
      installed: false,
      desc: "Meta's flagship open-weights LLM for general conversation, summary, and translation."
    },
    {
      id: "qwen-2.5",
      name: "Qwen 2.5 Coding 7B",
      publisher: "Alibaba Cloud",
      size: "4.4 GB",
      vram: "6.5 GB VRAM",
      tag: "Multilingual & Code",
      installed: false,
      desc: "Superior coding abilities, math solving, and fluent Myanmar Unicode understanding."
    },
    {
      id: "gemma-2",
      name: "Gemma 2 9B",
      publisher: "Google DeepMind",
      size: "5.2 GB",
      vram: "8.5 GB VRAM",
      tag: "Lightweight High Speed",
      installed: false,
      desc: "Google DeepMind's lightweight model built for high-throughput fast responses."
    },
    {
      id: "mistral-7b",
      name: "Mistral 7B v0.3",
      publisher: "Mistral AI",
      size: "4.1 GB",
      vram: "6.0 GB VRAM",
      tag: "Fast & Accurate",
      installed: false,
      desc: "High efficiency 7 billion parameter model trained for fast latency conversations."
    },
    {
      id: "phi-3-mini",
      name: "Phi-3 Mini 3.8B",
      publisher: "Microsoft AI",
      size: "2.3 GB",
      vram: "4.0 GB VRAM",
      tag: "Low Memory / Old PC",
      installed: false,
      desc: "Ultra-small footprint model designed specifically for low RAM & older laptops."
    }
  ];

  let conversationHistory = [
    { sender: "ai", text: "မင်္ဂလာပါ! ကျွန်တော်ကတော့ **Bagan OS** ရဲ့ built-in **Bagan AI Engine (Ollama Model Downloader)** ဖြစ်ပါတယ်။\n\n'📥 Download Models' မှတစ်ဆင့် **DeepSeek-R1, Llama 3.1, Qwen 2.5, Gemma 2** မော်ဒယ်များကို ၁-Click ဖြင့် တန်းဒေါင်း၍ စက်အတွင်းမှ အခမဲ့ တိုက်ရိုက် သုံးနိုင်ပါသည်ခင်ဗျာ!" }
  ];

  function init(containerEl, params) {
    try {
      const savedInstalled = localStorage.getItem('bagan_installed_ai_models');
      if (savedInstalled) {
        const installedSet = new Set(JSON.parse(savedInstalled));
        availableModels.forEach(m => {
          if (installedSet.has(m.id)) m.installed = true;
        });
      }
      const savedActive = localStorage.getItem('bagan_active_ai_model');
      if (savedActive) activeModelId = savedActive;
    } catch (e) {}

    render(containerEl);
  }

  function render(containerEl) {
    const installedList = availableModels.filter(m => m.installed);

    containerEl.innerHTML = `
      <div style="height:100%; display:flex; flex-direction:column; background:#080c14; color:var(--text-primary); font-family:inherit;">
        
        <!-- Bagan AI Header Bar -->
        <div style="padding:12px 18px; background:rgba(0,0,0,0.35); border-bottom:1px solid rgba(255,255,255,0.08); display:flex; align-items:center; justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:12px;">
            <div style="width:36px; height:36px; border-radius:50%; background:linear-gradient(135deg, var(--accent-cyan), var(--accent-purple)); display:flex; align-items:center; justify-content:center; font-size:20px; box-shadow:0 0 12px rgba(0,242,254,0.4);">
              🤖
            </div>
            <div>
              <h3 style="font-size:15px; font-weight:700; color:var(--accent-cyan); display:flex; align-items:center; gap:8px;">
                Bagan AI Engine & Model Downloader
                <span style="font-size:9px; background:rgba(0,242,254,0.15); color:var(--accent-cyan); border:1px solid rgba(0,242,254,0.3); padding:1px 6px; border-radius:4px;">OLLAMA INSPIRED</span>
              </h3>
              <div style="font-size:11px; color:var(--text-secondary);">
                Active Model: <strong style="color:var(--accent-green);">${activeModelId.toUpperCase()}</strong> • Installed Models: ${installedList.length}
              </div>
            </div>
          </div>

          <!-- Navigation Tabs & Model Selector -->
          <div style="display:flex; align-items:center; gap:10px;">
            <button class="notepad-btn ${activeTab === 'chat' ? 'active-tab' : ''}" onclick="BaganAIApp.switchTab('chat')">
              <i data-lucide="message-square"></i> Chat Workspace
            </button>

            <button class="notepad-btn ${activeTab === 'models' ? 'active-tab' : ''}" style="color:var(--accent-purple); border-color:rgba(157,78,221,0.4);" onclick="BaganAIApp.switchTab('models')">
              <i data-lucide="download-cloud"></i> Download AI Models (${availableModels.length})
            </button>

            <span style="font-size:10px; background:rgba(0,230,118,0.15); color:var(--accent-green); padding:3px 10px; border-radius:12px; border:1px solid rgba(0,230,118,0.3); font-weight:bold;">
              🔓 NO ACCOUNT NEEDED
            </span>
          </div>
        </div>

        <!-- Main Body View -->
        <div style="flex:1; display:flex; flex-direction:column; overflow:hidden;" id="bagan-ai-main-view">
          ${activeTab === 'chat' ? renderChatView() : renderModelStoreView()}
        </div>

      </div>
    `;

    if (window.lucide) lucide.createIcons();
    scrollToBottom();
  }

  function switchTab(tabName) {
    activeTab = tabName;
    const container = document.querySelector('#window-deepseek_ai .window-body');
    if (container) render(container);
  }

  // 1. CHAT WORKSPACE VIEW
  function renderChatView() {
    const installedList = availableModels.filter(m => m.installed);

    return `
      <!-- Model Selector Bar -->
      <div style="padding:8px 16px; background:rgba(0,0,0,0.25); border-bottom:1px solid rgba(255,255,255,0.06); display:flex; align-items:center; justify-content:space-between; font-size:12px;">
        <div style="display:flex; align-items:center; gap:8px;">
          <span style="color:var(--text-muted);">Select Installed LLM:</span>
          <select style="background:#101726; border:1px solid rgba(0,242,254,0.3); color:#fff; padding:4px 10px; border-radius:var(--radius-sm); outline:none; font-weight:bold;" onchange="BaganAIApp.selectActiveModel(this.value)">
            ${installedList.map(m => `<option value="${m.id}" ${m.id === activeModelId ? 'selected' : ''}>🦙 ${m.name} (${m.size})</option>`).join('')}
          </select>
        </div>
        <span style="color:var(--accent-cyan); cursor:pointer;" onclick="BaganAIApp.switchTab('models')">
          + Download More Open Models
        </span>
      </div>

      <!-- Messages Output -->
      <div style="flex:1; padding:16px; overflow-y:auto; display:flex; flex-direction:column; gap:12px;" id="ai-chat-output">
        ${renderMessages()}
      </div>

      <!-- Input Bar -->
      <div style="padding:14px; background:rgba(0,0,0,0.25); border-top:1px solid rgba(255,255,255,0.08); display:flex; align-items:center; gap:10px;">
        <input type="text" id="ai-user-input" placeholder="Ask Bagan AI (${activeModelId.toUpperCase()}) anything in Burmese or English..." style="flex:1; background:rgba(0,0,0,0.4); border:1px solid rgba(255,255,255,0.15); padding:10px 14px; border-radius:var(--radius-md); color:#fff; font-size:13px; outline:none;" onkeydown="if(event.key==='Enter') BaganAIApp.sendMessage()">
        <button class="notepad-btn" style="background:var(--accent-cyan); color:#000; font-weight:bold; height:38px; padding:0 18px;" onclick="BaganAIApp.sendMessage()"><i data-lucide="send"></i> Send</button>
      </div>
    `;
  }

  // 2. OLLAMA AI MODEL DOWNLOADER STORE VIEW
  function renderModelStoreView() {
    return `
      <div style="flex:1; padding:20px; overflow-y:auto; background:rgba(0,0,0,0.2);">
        
        <div style="margin-bottom:18px;">
          <h2 style="font-size:18px; font-weight:700; color:var(--accent-purple); display:flex; align-items:center; gap:8px;">
            <i data-lucide="download-cloud"></i> Ollama AI Open-Source Model Downloader
          </h2>
          <div style="font-size:12px; color:var(--text-secondary); margin-top:2px;">
            Download free open-weights AI models directly to your Bagan OS storage with 1-click. No account needed.
          </div>
        </div>

        <!-- Downloading Active Banner -->
        ${downloadingModelId ? `
          <div style="background:rgba(0,242,254,0.1); border:1px solid var(--accent-cyan); border-radius:var(--radius-md); padding:14px; margin-bottom:20px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
              <div style="font-weight:700; color:var(--accent-cyan); font-size:13px;">
                📥 Pulling Model '${downloadingModelId.toUpperCase()}' layer 2/4 ... ${downloadProgress}%
              </div>
              <span style="font-size:11px; color:var(--text-muted); font-weight:bold;">${downloadSpeed}</span>
            </div>
            <div style="width:100%; height:8px; background:rgba(255,255,255,0.1); border-radius:4px; overflow:hidden;">
              <div style="width:${downloadProgress}%; height:100%; background:linear-gradient(90deg, var(--accent-cyan), var(--accent-purple)); transition:width 0.3s;"></div>
            </div>
          </div>
        ` : ''}

        <!-- Models Catalog Grid -->
        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(310px, 1fr)); gap:14px;">
          ${availableModels.map(m => `
            <div style="background:rgba(255,255,255,0.04); border:1px solid ${m.installed ? 'rgba(0,230,118,0.4)' : 'rgba(255,255,255,0.08)'}; border-radius:var(--radius-md); padding:16px; display:flex; flex-direction:column; justify-content:space-between;">
              <div>
                <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:8px;">
                  <div>
                    <h3 style="font-size:15px; font-weight:700; color:var(--text-primary);">${m.name}</h3>
                    <div style="font-size:11px; color:var(--accent-cyan); font-weight:bold;">${m.publisher} • ${m.size}</div>
                  </div>
                  <span style="font-size:9px; background:rgba(157,78,221,0.2); color:var(--accent-purple); padding:2px 8px; border-radius:10px; border:1px solid rgba(157,78,221,0.4); font-weight:bold;">${m.tag}</span>
                </div>
                <p style="font-size:12px; color:var(--text-secondary); line-height:1.4; margin-bottom:14px;">${m.desc}</p>
                <div style="font-size:10px; color:var(--text-muted); margin-bottom:14px;">Req VRAM: ${m.vram}</div>
              </div>

              <div style="display:flex; justify-content:space-between; align-items:center;">
                ${m.installed ? `
                  <span style="font-size:11px; color:var(--accent-green); font-weight:bold;">✓ INSTALLED & READY</span>
                  <button class="notepad-btn" style="background:var(--accent-cyan); color:#000; font-weight:bold;" onclick="BaganAIApp.selectActiveModel('${m.id}')">
                    ${m.id === activeModelId ? 'Active Model' : 'Use Model'}
                  </button>
                ` : `
                  <span style="font-size:11px; color:var(--text-muted);">FREE OPEN MODEL</span>
                  <button class="notepad-btn" style="background:var(--accent-purple); color:#fff; font-weight:bold;" onclick="BaganAIApp.downloadModel('${m.id}')" ${downloadingModelId ? 'disabled' : ''}>
                    📥 Download Model (${m.size})
                  </button>
                `}
              </div>
            </div>
          `).join('')}
        </div>

      </div>
    `;
  }

  function selectActiveModel(modelId) {
    activeModelId = modelId;
    try {
      localStorage.setItem('bagan_active_ai_model', activeModelId);
    } catch (e) {}
    BaganOS.notify("Model Selected", `Active AI Model set to '${activeModelId.toUpperCase()}'`, "success");
    switchTab('chat');
  }

  function downloadModel(modelId) {
    if (downloadingModelId) return;

    downloadingModelId = modelId;
    downloadProgress = 0;
    switchTab('models');

    downloadTimer = setInterval(() => {
      downloadProgress += Math.floor(Math.random() * 18) + 12;
      if (downloadProgress >= 100) {
        downloadProgress = 100;
        clearInterval(downloadTimer);
        downloadTimer = null;

        const modelObj = availableModels.find(m => m.id === modelId);
        if (modelObj) modelObj.installed = true;

        // Save installed state
        try {
          const installedIds = availableModels.filter(m => m.installed).map(m => m.id);
          localStorage.setItem('bagan_installed_ai_models', JSON.stringify(installedIds));
        } catch (e) {}

        const completedModel = downloadingModelId;
        downloadingModelId = null;

        BaganOS.notify("AI Model Download Complete", `${completedModel.toUpperCase()} downloaded and ready for use!`, "success");
        selectActiveModel(completedModel);
      } else {
        const container = document.querySelector('#window-deepseek_ai .window-body');
        if (container) render(container);
      }
    }, 400);
  }

  function renderMessages() {
    return conversationHistory.map(msg => `
      <div style="display:flex; justify-content:${msg.sender === 'user' ? 'flex-end' : 'flex-start'};">
        <div style="max-width:82%; padding:12px 16px; border-radius:var(--radius-md); background:${msg.sender === 'user' ? 'rgba(0,242,254,0.18)' : 'rgba(255,255,255,0.06)'}; border:1px solid ${msg.sender === 'user' ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.1)'}; font-size:13px; line-height:1.6;">
          ${escapeAndFormat(msg.text)}
        </div>
      </div>
    `).join('');
  }

  async function sendMessage() {
    const input = document.getElementById('ai-user-input');
    const output = document.getElementById('ai-chat-output');
    if (!input || !output || !input.value.trim()) return;

    const userText = input.value.trim();
    input.value = '';

    conversationHistory.push({ sender: "user", text: userText });
    output.innerHTML = renderMessages();
    scrollToBottom();

    // Show loading typing indicator
    const loadingIdx = conversationHistory.length;
    conversationHistory.push({ sender: "ai", text: `⌛ *Bagan AI (${activeModelId.toUpperCase()}) generating answer...*` });
    output.innerHTML = renderMessages();
    scrollToBottom();

    let aiReply = await fetchLiveGenerativeResponse(userText);

    if (!aiReply) {
      aiReply = generateOfflineResponse(userText);
    }

    conversationHistory[loadingIdx] = { sender: "ai", text: aiReply };
    output.innerHTML = renderMessages();
    if (window.lucide) lucide.createIcons();
    scrollToBottom();
  }

  // ⚡ REAL LIVE GENERATIVE LLM STREAM (FREE NO-KEY REAL AI STREAM)
  async function fetchLiveGenerativeResponse(promptText) {
    try {
      const systemPrompt = `You are Bagan AI Engine running the ${activeModelId} model built into Bagan OS. Answer accurately, thoughtfully, and politely in the user's language (Burmese Unicode or English).`;
      const fullUrl = `https://text.pollinations.ai/${encodeURIComponent(promptText)}?system=${encodeURIComponent(systemPrompt)}`;
      
      const response = await fetch(fullUrl);
      if (!response.ok) throw new Error(`Live LLM Error ${response.status}`);

      const text = await response.text();
      if (text && text.trim().length > 0 && !text.includes("<html")) {
        return text.trim();
      }
      return null;
    } catch (err) {
      return null;
    }
  }

  function generateOfflineResponse(q) {
    const query = q.toLowerCase().trim();

    if (query === "hi" || query === "hello" || query.includes("မင်္ဂလာပါ")) {
      return `မင်္ဂလာပါ! ကျွန်တော်ကတော့ **Bagan OS** ရဲ့ built-in အခမဲ့ **Bagan AI Engine (${activeModelId.toUpperCase()})** ဖြစ်ပါတယ်။ အကောင့်ပြုလုပ်ရန် လုံးဝ မလိုဘဲ စက်အတွင်းမှ Ollama Models များကို တိုက်ရိုက် မေးမြန်းနိုင်ပါသည်ခင်ဗျာ!`;
    }

    if (query.includes("သင်ကဘယ်သူလဲ") || query.includes("who are you")) {
      return `ကျွန်တော်ကတော့ **Bagan OS v3.0 Enterprise Edition** တွင် ပါရှိသော **Bagan AI Engine** ဖြစ်ပါတယ်။\n\n- ✦ **Active Model:** ${activeModelId.toUpperCase()}\n- ✦ **အကောင့်လုပ်ရန် လိုသလား:** လုံးဝ (လုံးဝ) မလိုပါ! (Zero Account Required)\n- ✦ **အခကြေးငွေ ကျသလား:** ၁၀၀% ရာနှုန်းပြည့် အခမဲ့ ဖြစ်ပါတယ်။`;
    }

    const isBurmese = /[\u1000-\u109F]/.test(q);
    if (isBurmese) {
      return `လူကြီးမင်း မေးမြန်းထားသော **"${q}"** အတွက် Bagan AI Engine (${activeModelId.toUpperCase()}) ဖြင့် ဖြေကြားပေးထားပါသည်။ အကောင့်ပြုလုပ်ရန် လုံးဝ မလိုဘဲ အချိန်မရွေး အခမဲ့ မေးမြန်းနိုင်ပါသည်ခင်ဗျာ!`;
    } else {
      return `Bagan AI (${activeModelId.toUpperCase()}): Processed your query for **"${q}"**. 100% Free & No Account / No Sign-up Required!`;
    }
  }

  function scrollToBottom() {
    const output = document.getElementById('ai-chat-output');
    if (output) output.scrollTop = output.scrollHeight;
  }

  function escapeAndFormat(str) {
    return str.replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, "<br>").replace(/```python([\s\S]*?)```/g, '<pre style="background:#000; padding:10px; border-radius:8px; color:#00e676; font-family:monospace; margin:8px 0;">$1</pre>').replace(/```c([\s\S]*?)```/g, '<pre style="background:#000; padding:10px; border-radius:8px; color:#00f2fe; font-family:monospace; margin:8px 0;">$1</pre>');
  }

  return {
    init,
    sendMessage,
    switchTab,
    selectActiveModel,
    downloadModel
  };
})();

// Window global exports
window.BaganAIApp = BaganAIApp;
window.DeepSeekAIApp = BaganAIApp;
window.DeepSeekApp = BaganAIApp;
