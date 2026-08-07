/* ==========================================================================
   BAGAN OS - NOTEPAD / TEXT EDITOR APP
   ========================================================================== */

const NotepadApp = (function () {
  function init(containerEl, params = {}) {
    const currentFilePath = params.filePath || "/home/user/welcome.txt";
    const fileNode = BaganOS.getFile(currentFilePath);
    const initialContent = fileNode && fileNode.type === 'file' ? fileNode.content : "Start typing notes in Bagan OS...";

    containerEl.innerHTML = `
      <div class="notepad-container">
        <div class="notepad-toolbar">
          <button class="notepad-btn" onclick="NotepadApp.saveFile('${currentFilePath}')">
            <i data-lucide="save"></i> Save File
          </button>
          <span style="font-size:12px; color:var(--text-muted);" id="notepad-filepath">${currentFilePath}</span>
          <div style="flex:1;"></div>
          <span style="font-size:11px; color:var(--accent-green);" id="notepad-status">Saved</span>
        </div>
        <textarea class="notepad-textarea" id="notepad-textarea" placeholder="Write something in Bagan Notes...">${initialContent}</textarea>
      </div>
    `;

    const textarea = containerEl.querySelector('#notepad-textarea');
    const status = containerEl.querySelector('#notepad-status');

    textarea.addEventListener('input', () => {
      if (status) {
        status.textContent = 'Unsaved changes*';
        status.style.color = 'var(--accent-orange)';
      }
    });

    if (window.lucide) lucide.createIcons();
  }

  function saveFile(path) {
    const textarea = document.getElementById('notepad-textarea');
    const status = document.getElementById('notepad-status');
    if (!textarea) return;

    const content = textarea.value;
    BaganOS.writeFile(path, content);

    if (status) {
      status.textContent = 'Saved';
      status.style.color = 'var(--accent-green)';
    }
  }

  return { init, saveFile };
})();

window.NotepadApp = NotepadApp;

