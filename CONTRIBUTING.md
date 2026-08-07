# Contributing to Bagan OS (ပုဂံ OS)

Thank you for your interest in contributing to **Bagan OS**! We welcome open-source contributions, bug reports, feature requests, and new applications for the **Bagan App Store**.

---

## 🚀 How to Build an Application for Bagan App Store

Bagan OS applications can be written using **JavaScript / Canvas HTML5** or compiled **WebAssembly / C** using `bagan_sdk.h`.

### Step 1: Create Your Application Module

Define your app inside `js/apps/my_app.js`:

```javascript
const MyApp = (function () {
  function init(containerEl, params) {
    containerEl.innerHTML = `
      <div style="padding: 20px; color: var(--accent-cyan);">
        <h2>Hello from My Open Source Bagan App!</h2>
      </div>
    `;
  }

  return { init };
})();
```

### Step 2: Register in Bagan Software Store (`js/apps/appstore.js`)

Add your app metadata to `appCatalog`:

```javascript
{
  id: "my_app",
  name: "My Custom App",
  category: "utilities",
  developer: "Your Name / GitHub Handle",
  version: "v1.0.0",
  rating: "5.0 ★",
  icon: "star",
  glowClass: "cyan-glow",
  description: "A cool open-source utility built for Bagan OS.",
  installed: false,
  render: (body, params) => MyApp.init(body, params)
}
```

---

## 🛠️ Code Style & Pull Requests

1. Fork the repository on GitHub.
2. Create a feature branch: `git checkout -b feature/my-new-app`
3. Commit your changes: `git commit -m 'Add My Custom App to Bagan App Store'`
4. Push to branch: `git push origin feature/my-new-app`
5. Open a Pull Request!
