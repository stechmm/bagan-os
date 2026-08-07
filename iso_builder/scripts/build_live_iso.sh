#!/usr/bin/env bash
# =============================================================================
# Bagan OS 2026 Enterprise Edition
# Production Live ISO Builder — Ubuntu 24.04 LTS Minimal Base
#
# Architecture:
#   Ubuntu 24.04 Kernel + Drivers (Hidden)
#   └── Chromium Kiosk Mode
#       └── Bagan OS HTML/CSS/JS Desktop Shell (Full Screen, No Ubuntu UI)
# =============================================================================
set -euo pipefail

BAGAN_VERSION="3.0.0"
WORK_DIR="/tmp/bagan_build"
CHROOT_DIR="${WORK_DIR}/chroot"
ISO_ROOT="${WORK_DIR}/iso_root"
SOURCE_DIR="$(cd "$(dirname "$0")/../.." && pwd)"
OUTPUT_ISO="${SOURCE_DIR}/bagan_os_2026_enterprise.iso"

echo ""
echo "╔══════════════════════════════════════════════════════╗"
echo "║   Bagan OS 2026 Enterprise v${BAGAN_VERSION} - ISO Builder    ║"
echo "║   Ubuntu 24.04 LTS Minimal + Bagan UI Shell          ║"
echo "╚══════════════════════════════════════════════════════╝"
echo ""

# Require root
if [[ $EUID -ne 0 ]]; then
  echo "[ERROR] Please run as root: sudo bash $0"
  exit 1
fi

# ===========================================================================
# PHASE 1: Prepare Directories
# ===========================================================================
echo "[1/7] Preparing build directories..."
rm -rf "${WORK_DIR}"
mkdir -p "${CHROOT_DIR}" "${ISO_ROOT}/live" "${ISO_ROOT}/boot/grub"
echo "  OK: Build dir at ${WORK_DIR}"

# ===========================================================================
# PHASE 2: Bootstrap Ubuntu 24.04 Minimal Root Filesystem
#           NO GNOME, NO Ubuntu Desktop — Kernel + Drivers only
# ===========================================================================
echo "[2/7] Bootstrapping Ubuntu 24.04 LTS minimal chroot (kernel + drivers only)..."
debootstrap \
  --arch=amd64 \
  --variant=minbase \
  --include=\
systemd,systemd-sysv,dbus,udev,sudo,bash,coreutils,\
util-linux,procps,iproute2,iputils-ping,net-tools,\
network-manager,wget,curl,ca-certificates,\
locales,tzdata,keyboard-configuration,\
linux-image-generic,\
firmware-linux-free,\
alsa-utils,pulseaudio \
  noble \
  "${CHROOT_DIR}" \
  http://archive.ubuntu.com/ubuntu/

echo "  OK: Ubuntu 24.04 minimal base bootstrapped"

# ===========================================================================
# PHASE 3: Chroot — Install Chromium + live-boot + create bagan user
# ===========================================================================
echo "[3/7] Installing Chromium Browser + Live Boot + Bagan runtime..."

# Mount virtual filesystems
mount --bind /proc "${CHROOT_DIR}/proc"
mount --bind /sys  "${CHROOT_DIR}/sys"
mount --bind /dev  "${CHROOT_DIR}/dev"

cat > "${CHROOT_DIR}/etc/apt/sources.list" << 'APT_EOF'
deb http://archive.ubuntu.com/ubuntu noble main restricted universe multiverse
deb http://archive.ubuntu.com/ubuntu noble-updates main restricted universe multiverse
deb http://security.ubuntu.com/ubuntu noble-security main restricted universe multiverse
APT_EOF

chroot "${CHROOT_DIR}" /bin/bash << 'CHROOT_EOF'
set -e
export DEBIAN_FRONTEND=noninteractive
export LANG=en_US.UTF-8

# Set locale
locale-gen en_US.UTF-8
echo "LANG=en_US.UTF-8" > /etc/default/locale

apt-get update -qq

# Install ONLY what we need — NO Ubuntu Desktop, NO GNOME
apt-get install -y --no-install-recommends \
  live-boot \
  live-tools \
  live-config \
  xorg \
  xserver-xorg-video-all \
  openbox \
  python3 \
  chromium-browser \
  fonts-noto \
  fonts-noto-cjk \
  unclutter \
  xdotool \
  bash-completion

# Create bagan user (auto-login, no password)
useradd -m -s /bin/bash -G sudo,audio,video,input,plugdev bagan
echo 'bagan:' | chpasswd
echo 'bagan ALL=(ALL) NOPASSWD:ALL' >> /etc/sudoers.d/bagan

# Hostname
echo "bagan-os" > /etc/hostname
cat > /etc/hosts << 'HOSTS_EOF'
127.0.0.1   localhost
127.0.1.1   bagan-os
HOSTS_EOF

# Clean apt cache to reduce ISO size
apt-get clean
rm -rf /var/lib/apt/lists/*
CHROOT_EOF

echo "  OK: Chromium + live-boot + bagan user configured"

# ===========================================================================
# PHASE 4: Install Bagan OS Files + Configure Auto-Boot
# ===========================================================================
echo "[4/7] Installing Bagan OS Desktop files and autostart config..."

# Copy Bagan OS web app
mkdir -p "${CHROOT_DIR}/opt/bagan_os"
rsync -a \
  --exclude='.git/' \
  --exclude='iso_builder/' \
  --exclude='*.iso' \
  --exclude='*.zip' \
  --exclude='*.pyc' \
  --exclude='__pycache__/' \
  --exclude='build_*.py' \
  "${SOURCE_DIR}/" \
  "${CHROOT_DIR}/opt/bagan_os/"

# Set ownership
chroot "${CHROOT_DIR}" chown -R bagan:bagan /opt/bagan_os

# --- systemd: Bagan Web Server (python3 http.server 8080) ---
cat > "${CHROOT_DIR}/etc/systemd/system/bagan-server.service" << 'SVC_EOF'
[Unit]
Description=Bagan OS Desktop Web Server
After=network.target

[Service]
Type=simple
User=bagan
WorkingDirectory=/opt/bagan_os
ExecStart=/usr/bin/python3 -m http.server 8080
Restart=always
RestartSec=1

[Install]
WantedBy=multi-user.target
SVC_EOF

# --- Auto-login: bagan user on TTY1 ---
mkdir -p "${CHROOT_DIR}/etc/systemd/system/getty@tty1.service.d"
cat > "${CHROOT_DIR}/etc/systemd/system/getty@tty1.service.d/autologin.conf" << 'AUTO_EOF'
[Service]
ExecStart=
ExecStart=-/sbin/agetty --autologin bagan --noclear %I $TERM
AUTO_EOF

# --- .bash_profile: Start Xorg + Bagan OS on login ---
cat > "${CHROOT_DIR}/home/bagan/.bash_profile" << 'BASH_EOF'
# Bagan OS auto-start on TTY1
if [ -z "$DISPLAY" ] && [ "$(tty)" = "/dev/tty1" ]; then
  startx /home/bagan/.xinitrc -- :0 vt1
fi
BASH_EOF

# --- .xinitrc: Launch Bagan Desktop ---
cat > "${CHROOT_DIR}/home/bagan/.xinitrc" << 'XI_EOF'
#!/bin/sh
# Bagan OS X Session Initializer

# Hide mouse cursor when idle
unclutter -idle 2 -root &

# Start Bagan OS web server
python3 -m http.server 8080 --directory /opt/bagan_os &
BAGAN_PID=$!

# Wait for server to be ready
sleep 3

# Launch Chromium in fullscreen kiosk — shows ONLY Bagan OS UI
chromium-browser \
  --kiosk \
  --no-sandbox \
  --disable-infobars \
  --disable-session-crashed-bubble \
  --disable-translate \
  --disable-features=TranslateUI \
  --no-first-run \
  --disable-pinch \
  --overscroll-history-navigation=0 \
  --disable-contextual-search \
  --start-fullscreen \
  --app=http://127.0.0.1:8080

# If chromium exits, kill server too
kill $BAGAN_PID
XI_EOF

chmod +x "${CHROOT_DIR}/home/bagan/.xinitrc"
chmod +x "${CHROOT_DIR}/home/bagan/.bash_profile"

# Fix ownership
chroot "${CHROOT_DIR}" chown -R bagan:bagan /home/bagan

# Enable services
chroot "${CHROOT_DIR}" systemctl enable bagan-server.service

echo "  OK: Bagan OS Desktop files installed and autostart configured"

# ===========================================================================
# PHASE 5: Build Compressed Live Filesystem (squashfs)
# ===========================================================================
echo "[5/7] Compressing live root filesystem to squashfs..."

# Unmount virtual filesystems
umount -lf "${CHROOT_DIR}/proc" 2>/dev/null || true
umount -lf "${CHROOT_DIR}/sys"  2>/dev/null || true
umount -lf "${CHROOT_DIR}/dev"  2>/dev/null || true

# Remove kernel from chroot (we'll copy it separately to ISO root)
KERNEL_PATH=$(ls "${CHROOT_DIR}/boot/vmlinuz-"* 2>/dev/null | sort -V | tail -1)
INITRD_PATH=$(ls "${CHROOT_DIR}/boot/initrd.img-"* 2>/dev/null | sort -V | tail -1)

if [[ -z "$KERNEL_PATH" ]]; then
  echo "[ERROR] No kernel found in chroot. Build failed."
  exit 1
fi

# Copy kernel and initrd to ISO root
cp "${KERNEL_PATH}" "${ISO_ROOT}/live/vmlinuz"
cp "${INITRD_PATH}" "${ISO_ROOT}/live/initrd.img"
echo "  OK: Kernel: $(basename ${KERNEL_PATH})"
echo "  OK: Initrd: $(basename ${INITRD_PATH})"

# Build squashfs (xz compressed for smallest size)
mksquashfs "${CHROOT_DIR}" "${ISO_ROOT}/live/filesystem.squashfs" \
  -e boot \
  -comp xz \
  -b 1048576 \
  -Xbcj x86 \
  -noappend \
  -no-progress

FS_SIZE=$(du -sh "${ISO_ROOT}/live/filesystem.squashfs" | cut -f1)
echo "  OK: filesystem.squashfs = ${FS_SIZE}"

# ===========================================================================
# PHASE 6: Configure GRUB Boot Menu
# ===========================================================================
echo "[6/7] Configuring GRUB dual-boot (BIOS + UEFI) menu..."

cat > "${ISO_ROOT}/boot/grub/grub.cfg" << 'GRUB_EOF'
# Bagan OS 2026 Enterprise GRUB Boot Menu
set default=0
set timeout=5

# Theme colors
set color_normal=cyan/black
set color_highlight=black/cyan
set menu_color_normal=white/black
set menu_color_highlight=cyan/black

echo "Loading Bagan OS 2026 Enterprise Edition v3.0..."

menuentry "🏆 Bagan OS 2026 Enterprise v3.0 (Live - Normal)" {
    linux /live/vmlinuz boot=live quiet splash \
          username=bagan \
          hostname=bagan-os \
          nopersistence \
          locales=en_US.UTF-8
    initrd /live/initrd.img
}

menuentry "🖥️ Bagan OS 2026 Enterprise (Safe Graphics Mode)" {
    linux /live/vmlinuz boot=live quiet splash \
          username=bagan \
          hostname=bagan-os \
          nomodeset \
          vga=791
    initrd /live/initrd.img
}

menuentry "⚙️ Bagan OS (Verbose / Debug Mode)" {
    linux /live/vmlinuz boot=live \
          username=bagan \
          hostname=bagan-os
    initrd /live/initrd.img
}

menuentry "💾 Install Bagan OS to Hard Drive" {
    linux /live/vmlinuz boot=live install quiet splash \
          username=bagan \
          hostname=bagan-os
    initrd /live/initrd.img
}
GRUB_EOF

echo "  OK: GRUB boot menu configured"

# ===========================================================================
# PHASE 7: Package Final Bootable ISO with xorriso (BIOS + UEFI)
# ===========================================================================
echo "[7/7] Packaging final bootable ISO with xorriso (BIOS + UEFI)..."

# Install GRUB BIOS boot image into ISO root
mkdir -p "${ISO_ROOT}/boot/grub/i386-pc"
cp /usr/lib/grub/i386-pc/*.mod "${ISO_ROOT}/boot/grub/i386-pc/" 2>/dev/null || true

grub-mkstandalone \
  --format=i386-pc \
  --output="/tmp/bagan_core.img" \
  --install-modules="linux normal iso9660 biosdisk memdisk search tar ls all_video gfxterm" \
  --modules="linux normal iso9660 biosdisk search" \
  "boot/grub/grub.cfg=${ISO_ROOT}/boot/grub/grub.cfg"

# Concatenate cdboot.img + core.img
cat /usr/lib/grub/i386-pc/cdboot.img /tmp/bagan_core.img > "${ISO_ROOT}/boot/grub/bios.img"

# Create EFI boot image
mkdir -p "${ISO_ROOT}/EFI/boot"
grub-mkstandalone \
  --format=x86_64-efi \
  --output="${ISO_ROOT}/EFI/boot/bootx64.efi" \
  --install-modules="linux normal iso9660 efidisk search all_video gfxterm" \
  "boot/grub/grub.cfg=${ISO_ROOT}/boot/grub/grub.cfg"

# Build FAT EFI image
EFI_IMG="${ISO_ROOT}/boot/grub/efi.img"
dd if=/dev/zero of="${EFI_IMG}" bs=1M count=10 2>/dev/null
mkfs.vfat "${EFI_IMG}"
mmd -i "${EFI_IMG}" ::/EFI ::/EFI/boot
mcopy -i "${EFI_IMG}" "${ISO_ROOT}/EFI/boot/bootx64.efi" ::/EFI/boot/bootx64.efi

echo "  OK: GRUB BIOS + UEFI images prepared"

# Find boot_hybrid.img for MBR embedding
HYBRID_MBR=""
if [ -f /usr/lib/grub/i386-pc/boot_hybrid.img ]; then
  HYBRID_MBR="--grub2-mbr /usr/lib/grub/i386-pc/boot_hybrid.img"
fi

# Build final ISO
xorriso -as mkisofs \
  -iso-level 3 \
  -full-iso9660-filenames \
  -volid "BAGAN_OS_2026" \
  -eltorito-boot boot/grub/bios.img \
  -no-emul-boot \
  -boot-load-size 4 \
  -boot-info-table \
  --eltorito-catalog boot/grub/boot.cat \
  --grub2-boot-info \
  ${HYBRID_MBR} \
  -eltorito-alt-boot \
  -e boot/grub/efi.img \
  -no-emul-boot \
  --protective-msdos-label \
  -o "${OUTPUT_ISO}" \
  "${ISO_ROOT}"

ISO_SIZE=$(du -sh "${OUTPUT_ISO}" | cut -f1)
ISO_SHA=$(sha256sum "${OUTPUT_ISO}" | cut -d' ' -f1)

echo ""
echo "╔══════════════════════════════════════════════════════╗"
echo "║              BUILD COMPLETE!                         ║"
echo "╠══════════════════════════════════════════════════════╣"
echo "  ISO  : $(basename ${OUTPUT_ISO})"
echo "  Size : ${ISO_SIZE}"
echo "  SHA  : ${ISO_SHA:0:40}..."
echo "╠══════════════════════════════════════════════════════╣"
echo "  Flash: sudo dd if=$(basename $OUTPUT_ISO) of=/dev/sdX bs=4M"
echo "  OR   : Use Rufus / Balena Etcher on Windows"
echo "╚══════════════════════════════════════════════════════╝"
