#!/bin/bash
# webflow-harness installer (idempotent).
#   ./install.sh                 → symlink skills into ~/.claude/skills
#   ./install.sh <project-dir>   → also link the project's .harness/checks to this repo's checks/
#   ./install.sh --new <dir>     → also copy templates/ into a new project (never overwrites existing files)
set -e
H="$(cd "$(dirname "$0")" && pwd)"
mkdir -p ~/.claude/skills
for s in "$H"/skills/*/; do
   name=$(basename "$s")
   dest=~/.claude/skills/$name
   if [ -e "$dest" ] && [ ! -L "$dest" ]; then echo "skip $name: ~/.claude/skills/$name exists and is not a symlink"; continue; fi
   ln -sfn "${s%/}" "$dest" && echo "skill  $name → ${s%/}"
done

NEW=0
[ "$1" = "--new" ] && { NEW=1; shift; }
P="$1"
[ -z "$P" ] && exit 0
P="$(cd "$P" && pwd)"
if [ $NEW = 1 ]; then
   (cd "$H/templates" && find . -type f) | while read -r f; do
      [ -e "$P/$f" ] && { echo "keep   $f (exists)"; continue; }
      mkdir -p "$P/$(dirname "$f")" && cp "$H/templates/$f" "$P/$f" && echo "copy   $f"
   done
fi
mkdir -p "$P/.harness"
if [ -d "$P/.harness/checks" ] && [ ! -L "$P/.harness/checks" ]; then
   echo "move   .harness/checks → .harness/checks.local (replace with symlink)"; mv "$P/.harness/checks" "$P/.harness/checks.local"
fi
ln -sfn "$H/checks" "$P/.harness/checks" && echo "checks $P/.harness/checks → $H/checks"
echo "Vite: allow the symlinked checks in vite.config server.fs.allow (see README)."
