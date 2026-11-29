#!/bin/sh
# 从仓库里存放的 *.png.b64 还原图标 PNG。
# 用法：sh restore-icons.sh
cd "$(dirname "$0")" || exit 1
for f in *.png.b64; do
  [ -e "$f" ] || continue
  out="${f%.b64}"
  base64 -d "$f" > "$out" || { echo "还原失败: $f"; exit 1; }
  echo "还原 $out"
done
ls -l *.png
