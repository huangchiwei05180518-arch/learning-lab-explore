#!/bin/bash
set -euo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
A="${A:-${TMPDIR:-/tmp}/island-walks}"
export PYTHONPATH="$PWD/checks/island" PYTHONDONTWRITEBYTECODE=1
dest="$A/$1/$2"
mkdir -p "$dest"
script=$3
shift 3
for width in "$@";do
  python -u "$here/$script.py" --out "$dest" --width "$width" > "$dest/$width.log" 2>&1 || { tail -18 "$dest/$width.log";exit 1; }
  tail -3 "$dest/$width.log"
done
