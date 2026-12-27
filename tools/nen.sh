#!/bin/bash
# Nén mẫu đã xuất: asset/web/*.glb -> game/models/*.glb
set -e
cd "$(dirname "$0")/.."; mkdir -p game/models
for f in ${@:-asset/web/*.glb}; do
  tools/node_modules/.bin/gltf-transform optimize "$f" "game/models/$(basename "$f")" --compress meshopt --texture-compress webp --texture-size 1024 --simplify false --join false --flatten false --palette false --instance false --prune-attributes false > /dev/null
done
du -sh game/models
