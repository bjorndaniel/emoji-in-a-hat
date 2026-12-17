#!/usr/bin/env bash
# Copies the files the public site serves into <out-dir>, and nothing else.
# The repository also holds docs/, infra/, workflows and agent files that must
# never be published (CHORE-008, D3). Used by checks.yml (so a pull request
# that adds a page file fails before merge) and by deploy.yml (the upload).
#
# Usage: bash .github/scripts/stage-site.sh <out-dir>
set -euo pipefail

if [ "$#" -ne 1 ] || [ -z "$1" ]; then
  echo "usage: stage-site.sh <out-dir>" >&2
  exit 2
fi
OUT="$(realpath -m "$1")"
ROOT="$(realpath "$(dirname "${BASH_SOURCE[0]}")/../..")"
case "$ROOT/" in
  "${OUT%/}/"*)
    echo "::error::refusing to stage into '$OUT', which contains the repository"
    exit 2
    ;;
esac
cd "$ROOT"

# Every file the site serves. A new static file (icon, manifest, ...) must be added here.
SITE_FILES=(
  index.html
  staticwebapp.config.json
  icon.svg
  favicon.ico
  apple-touch-icon.png
  icon-192.png
  icon-512.png
  icon-maskable-512.png
  manifest.json
)

fail=0
for f in "${SITE_FILES[@]}"; do
  case "$f" in
    /* | *..*)
      echo "::error::SITE_FILES entry '$f' is absolute or contains '..'"
      fail=1
      ;;
    *)
      if [ ! -f "$f" ]; then
        echo "::error::SITE_FILES entry '$f' does not exist"
        fail=1
      fi
      ;;
  esac
done
[ "$fail" -eq 0 ] || exit 1

# Reduce a reference to a root-relative path; print nothing for external ones.
normalize() {
  local v="$1"
  case "$v" in
    "" | http:* | https:* | //* | data:* | mailto:* | "#"*) return 0 ;;
  esac
  v="${v%%\?*}"
  v="${v%%#*}"
  v="${v#./}"
  v="${v#/}"
  [ -z "$v" ] || printf '%s\n' "$v"
}

# Quoted (" or ') and unquoted src/href values in a page.
page_refs() {
  grep -oE "(src|href)=(\"[^\"]*\"|'[^']*'|[^ \"'>]+)" "$1" |
    sed -E "s/^(src|href)=//; s/^[\"']//; s/[\"']$//" || true
}

REFS=()
while IFS= read -r v; do
  n="$(normalize "$v")"
  [ -z "$n" ] || REFS+=("$n")
done < <(page_refs index.html)

# A manifest is read for its icons: manifest.json, or the one the page links.
MANIFESTS=()
add_manifest() {
  local m
  for m in "${MANIFESTS[@]+"${MANIFESTS[@]}"}"; do
    [ "$m" != "$1" ] || return 0
  done
  MANIFESTS+=("$1")
}
[ ! -f manifest.json ] || add_manifest manifest.json
for r in "${REFS[@]+"${REFS[@]}"}"; do
  case "$r" in
    *.webmanifest | *manifest*.json) [ ! -f "$r" ] || add_manifest "$r" ;;
  esac
done
for m in "${MANIFESTS[@]+"${MANIFESTS[@]}"}"; do
  # Browsers resolve an icon path against the manifest's own folder.
  dir="$(dirname "$m")"
  # jq runs outside a pipe or process substitution, so set -e stops on a parse error.
  icons="$(jq -r '.icons[]?.src // empty' "$m")"
  while IFS= read -r v; do
    case "$v" in
      "" | /* | http:* | https:* | data:* | mailto:* | "#"*) ;;
      *) [ "$dir" = "." ] || v="$dir/$v" ;;
    esac
    n="$(normalize "$v")"
    [ -z "$n" ] || REFS+=("$n")
  done <<< "$icons"
done

[ ! -f favicon.ico ] || REFS+=(favicon.ico)

for r in "${REFS[@]+"${REFS[@]}"}"; do
  found=0
  for f in "${SITE_FILES[@]}"; do
    [ "$f" != "$r" ] || found=1
  done
  if [ "$found" -eq 0 ]; then
    echo "::error::'$r' is used by the page but is not in SITE_FILES in .github/scripts/stage-site.sh"
    fail=1
  fi
done
[ "$fail" -eq 0 ] || exit 1

rm -rf "$OUT"
mkdir -p "$OUT"
cp --parents "${SITE_FILES[@]}" "$OUT"
echo "Staged ${#SITE_FILES[@]} site files into $OUT"
