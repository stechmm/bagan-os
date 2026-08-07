/* ==========================================================================
   BAGAN OS - MY SPACE (THIS PC & UNIFIED FILE EXPLORER DELEGATE) APP
   ========================================================================== */

const MySpaceApp = (function () {
  function init(containerEl, params) {
    if (window.ExplorerApp) {
      ExplorerApp.init(containerEl, { initialPath: "MySpace" });
    }
  }

  function render(containerEl, params) {
    if (window.ExplorerApp) {
      ExplorerApp.render(containerEl, { initialPath: "MySpace" });
    }
  }

  return {
    init,
    render
  };
})();
