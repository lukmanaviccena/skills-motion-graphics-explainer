#!/usr/bin/env bash
set -euo pipefail
[[ $# == 2 && $1 =~ ^[a-z0-9]+(-[a-z0-9]+)*$ && $2 =~ ^(canvas|remotion|hyperframes|vertical|compare)$ ]] || { echo 'Usage: bash project.sh slug canvas|remotion|hyperframes|vertical|compare' >&2; exit 2; }
K=$(cd -- "$(dirname -- "$0")" && pwd -P)
source "$HOME/workspace/production-video/config/production.env"
: "${P:?production.env harus menetapkan P}"
Q="$P/projects/$1"
R="$P/templates/remotion/node_modules"
H="$P/tools/hf/node_modules"
need() { [[ -f $1 && -r $1 ]] || { echo "File tidak terbaca: $1" >&2; exit 1; }; }
executable() { need "$1"; [[ -x $1 ]] || { echo "Tidak dapat dijalankan: $1" >&2; exit 1; }; }
executable "$P/python-venv/bin/python"
for tool in node ffmpeg ffprobe; do command -v "$tool" >/dev/null || { echo "Tool tidak tersedia: $tool" >&2; exit 1; }; done
"$P/python-venv/bin/python" -c 'import sys; sys.exit(0 if sys.version_info >= (3, 10) else "Python 3.10+ diperlukan")'
if [[ $2 == canvas || $2 == compare ]]; then
  executable "${REMOTION_BROWSER_PATH:?}"
  node -e 'require.resolve("puppeteer-core",{paths:process.argv.slice(1)})' "$H/hyperframes" "$P/tools/hf" "$P/templates/remotion"
fi
if [[ $2 == remotion || $2 == vertical || $2 == compare ]]; then
  executable "$R/.bin/remotion"
  executable "${REMOTION_BROWSER_PATH:?}"
fi
if [[ $2 == hyperframes || $2 == compare ]]; then
  executable "$H/.bin/hyperframes"
  executable "${HYPERFRAMES_BROWSER_PATH:?}"
  [[ $HYPERFRAMES_BROWSER_PATH == "${PRODUCER_HEADLESS_SHELL_PATH:-}" ]] || { echo "Path browser HyperFrames berbeda" >&2; exit 1; }
  need "$R/gsap/dist/gsap.min.js"
fi
mkdir -p "$P/projects"
mkdir "$Q"
mkdir "$Q"/{assets,work,previews,exports,src,config}
width=1280 height=720 duration=60
format=landscape
if [[ $2 == vertical ]]; then width=720 height=1280 duration=40 format=vertical; fi
printf '{"slug":"%s","engine":"%s","width":%s,"height":%s,"format":"%s","language":"id","duration":%s,"fps":24,"segmentSeconds":30,"workers":1,"audio":"master","normalize":true,"revision":"r01"}\n' "$1" "$2" "$width" "$height" "$format" "$duration" > "$Q/project.json"
cp "$K/"{render.sh,render.py,check.py} "$Q/"
cp "$K/template/"{brief.md,storyboard.md} "$Q/"
if [[ $2 == vertical ]]; then
  mkdir "$Q/src/vertical"
  mkdir "$Q/src/vertical/"{src,public}
  cp "$K/vertical/"{package.json,tsconfig.json} "$Q/src/vertical/"
  cp "$K/vertical/src/"{data.ts,timing.ts,Root.tsx,index.ts,Explainer.tsx} "$Q/src/vertical/src/"
  cp -R "$K/vertical/public/"{fonts,sfx} "$Q/src/vertical/public/"
  ln -s "$R" "$Q/src/vertical/node_modules"
fi
if [[ $2 != vertical ]]; then cp "$K/template/remotion/timing.json" "$Q/assets/timing.json"; fi
for engine in canvas remotion hyperframes; do
  [[ $2 == compare || $2 == "$engine" ]] || continue
  dir="$Q/src/$engine"
  mkdir "$dir"
  case $engine in
    canvas) cp "$K/template/canvas/"{index.html,primitives.js,scenes.js,render.mjs} "$dir/"; cp -R "$K/vertical/public/fonts" "$dir/fonts" ;;
    remotion)
      cp "$K/template/remotion/"{index.jsx,package.json} "$dir/"
      mkdir "$dir/public" "$dir/public/fonts"
      cp "$K/vertical/public/fonts/"* "$dir/public/fonts/"
      ln -s "$R" "$dir/node_modules" ;;
    hyperframes)
      cp "$K/template/hyperframes/"{index.html,film.js} "$dir/"
      cp "$R/gsap/dist/gsap.min.js" "$dir/"; cp -R "$K/vertical/public/fonts" "$dir/fonts" ;;
  esac
done
printf '%s\n' "$Q"
