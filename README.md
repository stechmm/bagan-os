# Bagan OS (ပုဂံ OS) 2026 Enterprise Edition v3.0

> **ပထမဆုံး မြန်မာ Open-Source Desktop Operating System**  
> Myanmar's First Open-Source Desktop OS with AI Engine, Universal App Compatibility & Glassmorphism UI

---

## ✨ Features

| Feature | Description |
|---|---|
| 🎨 **Royal Cyan Glassmorphism Desktop** | Custom liquid glass UI with Pyidaungsu Myanmar Unicode fonts |
| 🤖 **Bagan AI Engine** | Ollama 1-Click Model Downloader (DeepSeek-R1, Llama 3.1, Gemma 2) |
| 🪟 **Windows App Compatibility** | WINE 9.0 + DXVK 2.3 GPU acceleration for .exe / .msi apps |
| 🐧 **Linux App Support** | Bagan WSL Engine for native .deb / .elf apps |
| 🔌 **Hardware Auto-Detection** | USB 3.2 Plug-and-Play, GPU Drivers, Docker Engine |
| 📟 **Myanmar Unicode** | Full Pyidaungsu & Myanmar3 font rendering throughout |

---

## 🚀 Build ISO from GitHub Actions

```bash
git clone https://github.com/YOUR_USERNAME/bagan-os.git
cd bagan-os
git push origin main   # GitHub Actions auto-builds ISO
```

Then: **Actions → build_iso.yml → Artifacts → Download ISO**

---

## 🛠️ Manual Build (Ubuntu/Debian/VPS)

```bash
# Install build tools
sudo apt install xorriso squashfs-tools grub-pc-bin grub-efi-amd64-bin debootstrap

# Build production ISO
sudo bash iso_builder/scripts/build_live_iso.sh
```

---

## 💿 Flash & Boot

```bash
# Flash to USB (Linux)
sudo dd if=bagan_os_2026_enterprise.iso of=/dev/sdX bs=4M status=progress

# Windows: Use Rufus or Balena Etcher
```

Boot your laptop from USB → **Bagan OS Desktop appears automatically!**

---

## 📐 Architecture

```
Linux Kernel 6.8 (Ubuntu Noble Base)
    └── systemd
        ├── bagan-webserver.service   (python3 http.server port 8080)
        ├── bagan-desktop.service     (chromium --kiosk http://127.0.0.1:8080)
        └── Bagan OS Desktop Shell    (HTML + CSS + JS Glassmorphism UI)
```

---

## 📜 License

MIT License — Free to use, modify and distribute

---

*Bagan OS (ပုဂံ OS) — Built with ❤️ for Myanmar*
