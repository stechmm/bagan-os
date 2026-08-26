# Bagan OS

Bagan OS is a Myanmar-first desktop Linux distribution built on Kubuntu 24.04 LTS.
The project is currently in the **0.1 development phase**.

## Goals

- A familiar KDE Plasma desktop for people moving from Windows
- Myanmar Unicode fonts and input configured from first boot
- A bilingual onboarding experience in Myanmar and English
- Reproducible packages and ISO builds
- Ubuntu LTS security updates without maintaining a custom kernel

## Repository layout

```text
apps/bagan-welcome/       First-run desktop application
branding/                 Bagan visual identity and KDE defaults
config/package-lists/     Packages included in the future live ISO
debian/                   Debian package metadata
scripts/                  Developer checks and local launch helpers
tests/                    Fast repository tests
```

## Run Bagan Welcome on Kubuntu 24.04

```bash
sudo apt update
sudo apt install python3-pyqt6 fonts-noto-core fonts-noto-extra
python3 apps/bagan-welcome/main.py
```

## Run checks

```bash
bash scripts/check.sh
```

## Build the `.deb` package

```bash
sudo apt install debhelper dh-python python3-all
dpkg-buildpackage -us -uc -b
```

The old web-desktop prototype is preserved on the `legacy-v3` branch.

