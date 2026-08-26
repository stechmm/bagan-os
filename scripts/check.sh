#!/usr/bin/env bash
set -euo pipefail

python3 -m compileall -q apps tests
python3 -m unittest discover -s tests -v

desktop-file-validate apps/bagan-welcome/bagan-welcome.desktop 2>/dev/null || {
  if command -v desktop-file-validate >/dev/null 2>&1; then
    desktop-file-validate apps/bagan-welcome/bagan-welcome.desktop
  else
    echo "desktop-file-validate not installed; skipped"
  fi
}

echo "Bagan OS checks passed."

