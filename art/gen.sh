#!/bin/sh
# Generates missing raw images, one at a time because parallel runs can return each other's image.
cd "$(dirname "$0")"
for f in prompts/*.txt; do n=$(basename "$f" .txt); [ -f raw/$n.png ] || echo $n; done |
  xargs -P 1 -I{} python ../../.agents/skills/dual-plan/scripts/codex_image.py --out "$(pwd -W)/raw/{}.png" --prompt-file prompts/{}.txt
