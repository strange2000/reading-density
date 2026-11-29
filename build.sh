#!/bin/sh
# 把 ext/ 打成可直接导入小米浏览器的 zip（图标先由 ext/icons/restore-icons.sh 还原）。
# 用法：sh build.sh
set -e

command -v zip > /dev/null 2>&1 || {
  echo "需要 zip 命令：macOS / Linux 自带；Windows 用 Git Bash，或 winget install GnuWin32.Zip" >&2
  exit 1
}
cd "$(dirname "$0")" || exit 1

EXT=ext
[ -f "$EXT/manifest.json" ] || { echo "找不到 $EXT/manifest.json"; exit 1; }

VER=$(sed -n 's/.*"version"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' "$EXT/manifest.json" | head -1)
[ -n "$VER" ] || { echo "读不到版本号"; exit 1; }

for f in manifest.json content.js popup.html popup.js; do
  [ -f "$EXT/$f" ] || { echo "缺少 $EXT/$f"; exit 1; }
done

for f in icon-16.png icon-32.png icon-48.png icon-128.png; do
  [ -f "$EXT/icons/$f" ] || {
    echo "缺少 $EXT/icons/$f"
    echo "先在仓库根目录运行：sh ext/icons/restore-icons.sh"
    exit 1
  }
done

OUT="阅读密度-$VER.zip"
rm -f "$OUT"
(
  cd "$EXT" || exit 1
  zip -X -r "../$OUT" manifest.json content.js popup.html popup.js icons \
      -x 'icons/*.b64' -x 'icons/restore-icons.sh' > /dev/null
)

echo "已生成 $OUT"
unzip -l "$OUT"
