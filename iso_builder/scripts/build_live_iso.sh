#!/usr/bin/env bash
# =============================================================================
# Bagan OS 2026 Enterprise Edition
# Production Live ISO Builder — Ubuntu 24.04 LTS Minimal Base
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
echo "║   Ubuntu 24.04 LTS Minimal Base + Bagan OS Shell     ║"
echo "╚══════════════════════════════════════════════════════╝"
echo ""

# Require root
if [[ $EUID -ne 0 ]]; then
  echo "[ERROR] Please run as root: sudo bash $0"
  exit 1
fi

# Cleanup handler for unmounting
cleanup() {
  echo "[CLEANUP] Unmounting virtual filesystems..."
  umount -lf "${CHROOT_DIR}/proc" 2>/dev/null || true
  umount -lf "${CHROOT_DIR}/sys"  2>/dev/null || true
  umount -lf "${CHROOT_DIR}/dev"  2>/dev/null || true
}
trap cleanup EXIT

# ===========================================================================
# PHASE 1: Prepare Build Directories
# ===========================================================================
echo "[1/7] Preparing build directories..."
rm -rf "${WORK_DIR}"
mkdir -p "${CHROOT_DIR}" "${ISO_ROOT}/live" "${ISO_ROOT}/boot/grub"
echo "  OK: Build workspace created at ${WORK_DIR}"

# ===========================================================================
# PHASE 2: Bootstrap Minimal Ubuntu 24.04 Base System
# ===========================================================================
echo "[2/7] Bootstrapping Ubuntu 24.04 LTS minimal base chroot..."
debootstrap \
  --arch=amd64 \
  --variant=minbase \
  --include=systemd,dbus,udev,sudo,bash,coreutils,util-linux,procps,iproute2,wget,curl,ca-certificates,locales,tzdata,linux-image-generic \
  noble \
  "${CHROOT_DIR}" \
  http://archive.ubuntu.com/ubuntu/

echo "  OK: Ubuntu 24.04 minimal chroot bootstrapped"

# ===========================================================================
# PHASE 3: Configure Chroot Environment & Install Runtime Packages
# ===========================================================================
echo "[3/7] Installing display server, browser runtime and dependencies..."

mount --bind /proc "${CHROOT_DIR}/proc"
mount --bind /sys  "${CHROOT_DIR}/sys"
mount --bind /dev  "${CHROOT_DIR}/dev"

# Configure APT repositories inside chroot
cat > "${CHROOT_DIR}/etc/apt/sources.list" << 'APT_EOF'
deb http://archive.ubuntu.com/ubuntu noble main restricted universe multiverse
deb http://archive.ubuntu.com/ubuntu noble-updates main restricted universe multiverse
deb http://security.ubuntu.com/ubuntu noble-security main restricted universe multiverse
APT_EOF

chroot "${CHROOT_DIR}" /bin/bash << 'CHROOT_EOF'
set -e
export DEBIAN_FRONTEND=noninteractive
export LANG=en_US.UTF-8

locale-gen en_US.UTF-8
echo "LANG=en_US.UTF-8" > /etc/default/locale

apt-get update -qq

# Install live-boot, Xorg display server, Openbox WM, Firefox, Python3, initramfs-tools
apt-get install -y --no-install-recommends \
  initramfs-tools \
  live-boot \
  live-tools \
  xorg \
  xserver-xorg-video-all \
  openbox \
  python3 \
  firefox \
  fonts-noto \
  fonts-noto-cjk \
  unclutter \
  alsa-utils \
  pulseaudio

# Force-generate initrd.img for the installed kernel
update-initramfs -c -k all

# Create 'bagan' user (auto-login, sudoer, password: bagan)
useradd -m -s /bin/bash -G sudo,audio,video,input,plugdev bagan
echo 'bagan:bagan' | chpasswd
passwd -d bagan
echo 'bagan ALL=(ALL) NOPASSWD:ALL' > /etc/sudoers.d/bagan
chmod 0440 /etc/sudoers.d/bagan

# Hostname setup
echo "bagan-os" > /etc/hostname
cat > /etc/hosts << 'HOSTS_EOF'
127.0.0.1   localhost
127.0.1.1   bagan-os
HOSTS_EOF

apt-get clean
rm -rf /var/lib/apt/lists/*
CHROOT_EOF

echo "  OK: Chroot runtime packages installed"

# ===========================================================================
# PHASE 4: Install Bagan OS Desktop Web Application
# ===========================================================================
echo "[4/7] Installing Bagan OS Desktop UI files..."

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

chroot "${CHROOT_DIR}" chown -R bagan:bagan /opt/bagan_os

# Configure TTY1 Auto-login
mkdir -p "${CHROOT_DIR}/etc/systemd/system/getty@tty1.service.d"
cat > "${CHROOT_DIR}/etc/systemd/system/getty@tty1.service.d/autologin.conf" << 'AUTO_EOF'
[Service]
ExecStart=
ExecStart=-/sbin/agetty --autologin bagan --noclear %I $TERM
AUTO_EOF

# Configure .bash_profile for automatic Xorg Desktop start
cat > "${CHROOT_DIR}/home/bagan/.bash_profile" << 'BASH_EOF'
if [ -z "$DISPLAY" ] && [ "$(tty)" = "/dev/tty1" ]; then
  startx /home/bagan/.xinitrc -- :0 vt1
fi
BASH_EOF

# Configure .xinitrc to launch Bagan OS Web Server & Fullscreen Kiosk
cat > "${CHROOT_DIR}/home/bagan/.xinitrc" << 'XI_EOF'
#!/bin/sh
# Hide mouse cursor when idle
unclutter -idle 2 -root &

# Start Bagan OS local web server
python3 -m http.server 8080 --directory /opt/bagan_os &
SERVER_PID=$!

sleep 3

# Launch Firefox in kiosk mode pointing to Bagan OS Desktop
firefox --kiosk http://127.0.0.1:8080

kill $SERVER_PID
XI_EOF

chmod +x "${CHROOT_DIR}/home/bagan/.xinitrc"
chmod +x "${CHROOT_DIR}/home/bagan/.bash_profile"
chroot "${CHROOT_DIR}" chown -R bagan:bagan /home/bagan

echo "  OK: Bagan OS Desktop autostart configured"

# ===========================================================================
# PHASE 5: Build Compressed Live SquashFS Filesystem
# ===========================================================================
echo "[5/7] Building SquashFS compressed live root filesystem..."

# Copy kernel and initrd out of chroot before unmounting
KERNEL_PATH=$(ls "${CHROOT_DIR}/boot/vmlinuz-"* 2>/dev/null | sort -V | tail -1)
INITRD_PATH=$(ls "${CHROOT_DIR}/boot/initrd.img-"* 2>/dev/null | sort -V | tail -1)

if [[ -z "$KERNEL_PATH" || -z "$INITRD_PATH" ]]; then
  echo "[ERROR] Kernel or initrd not found in chroot!"
  exit 1
fi

cp "${KERNEL_PATH}" "${ISO_ROOT}/live/vmlinuz"
cp "${INITRD_PATH}" "${ISO_ROOT}/live/initrd.img"

echo "  OK: Extracted kernel: $(basename ${KERNEL_PATH})"
echo "  OK: Extracted initrd: $(basename ${INITRD_PATH})"

# Unmount proc/sys/dev before mksquashfs
umount -lf "${CHROOT_DIR}/proc" 2>/dev/null || true
umount -lf "${CHROOT_DIR}/sys"  2>/dev/null || true
umount -lf "${CHROOT_DIR}/dev"  2>/dev/null || true

mksquashfs "${CHROOT_DIR}" "${ISO_ROOT}/live/filesystem.squashfs" \
  -e boot \
  -comp xz \
  -b 1048576 \
  -Xbcj x86 \
  -noappend \
  -no-progress

FS_SIZE=$(du -sh "${ISO_ROOT}/live/filesystem.squashfs" | cut -f1)
echo "  OK: filesystem.squashfs created (${FS_SIZE})"

# ===========================================================================
# PHASE 6: Configure GRUB Bootloader Menu
# ===========================================================================
echo "[6/7] Configuring GRUB bootloader menu..."

cat > "${ISO_ROOT}/boot/grub/grub.cfg" << 'GRUB_EOF'
set default=0
set timeout=5

set color_normal=cyan/black
set color_highlight=black/cyan

menuentry "🏆 Bagan OS 2026 Enterprise Edition v3.0 (Live ISO)" {
    linux /live/vmlinuz boot=live quiet splash username=bagan hostname=bagan-os nopersistence
    initrd /live/initrd.img
}

menuentry "🖥️ Bagan OS 2026 Enterprise (Safe Graphics Mode)" {
    linux /live/vmlinuz boot=live quiet splash username=bagan hostname=bagan-os nomodeset vga=791
    initrd /live/initrd.img
}

menuentry "⚙️ Bagan OS (Verbose Debug Mode)" {
    linux /live/vmlinuz boot=live username=bagan hostname=bagan-os
    initrd /live/initrd.img
}
GRUB_EOF

echo "  OK: GRUB menu configured"

# ===========================================================================
# PHASE 7: Package Final Bootable ISO Image
# ===========================================================================
echo "[7/7] Packaging final bootable ISO image with xorriso..."

mkdir -p "${ISO_ROOT}/boot/grub/i386-pc"
if [ -d /usr/lib/grub/i386-pc ]; then
  cp -r /usr/lib/grub/i386-pc/* "${ISO_ROOT}/boot/grub/i386-pc/" 2>/dev/null || true
fi

grub-mkstandalone \
  --format=i386-pc \
  --output="/tmp/bagan_core.img" \
  --install-modules="linux normal iso9660 biosdisk memdisk search tar ls all_video gfxterm" \
  "boot/grub/grub.cfg=${ISO_ROOT}/boot/grub/grub.cfg"

if [ -f /usr/lib/grub/i386-pc/cdboot.img ]; then
  cat /usr/lib/grub/i386-pc/cdboot.img /tmp/bagan_core.img > "${ISO_ROOT}/boot/grub/bios.img"
else
  cp /tmp/bagan_core.img "${ISO_ROOT}/boot/grub/bios.img"
fi

# EFI Boot Image setup
mkdir -p "${ISO_ROOT}/EFI/boot"
grub-mkstandalone \
  --format=x86_64-efi \
  --output="${ISO_ROOT}/EFI/boot/bootx64.efi" \
  --install-modules="linux normal iso9660 efidisk search all_video gfxterm" \
  "boot/grub/grub.cfg=${ISO_ROOT}/boot/grub/grub.cfg"

EFI_IMG="${ISO_ROOT}/boot/grub/efi.img"
dd if=/dev/zero of="${EFI_IMG}" bs=1M count=10 2>/dev/null
mkfs.vfat "${EFI_IMG}"
mmd -i "${EFI_IMG}" ::/EFI ::/EFI/boot
mcopy -i "${EFI_IMG}" "${ISO_ROOT}/EFI/boot/bootx64.efi" ::/EFI/boot/bootx64.efi

xorriso -as mkisofs \
  -iso-level 3 \
  -full-iso9660-filenames \
  -volid "BAGAN_OS_2026" \
  -eltorito-boot boot/grub/bios.img \
  -no-emul-boot \
  -boot-load-size 4 \
  -boot-info-table \
  --eltorito-catalog boot/grub/boot.cat \
  -eltorito-alt-boot \
  -e boot/grub/efi.img \
  -no-emul-boot \
  -o "${OUTPUT_ISO}" \
  "${ISO_ROOT}"

ISO_SIZE=$(du -sh "${OUTPUT_ISO}" | cut -f1)
ISO_SHA=$(sha256sum "${OUTPUT_ISO}" | cut -d' ' -f1)

echo ""
echo "╔══════════════════════════════════════════════════════╗"
echo "║      BAGAN OS LIVE ISO BUILD COMPLETE!               ║"
echo "╠══════════════════════════════════════════════════════╣"
echo "  ISO File : $(basename ${OUTPUT_ISO})"
echo "  Size     : ${ISO_SIZE}"
echo "  SHA256   : ${ISO_SHA}"
echo "╚══════════════════════════════════════════════════════╝"
