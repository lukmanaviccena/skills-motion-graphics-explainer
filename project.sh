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
printf '{"slug":"%s","engine":"%s","status":"draft"}\n' "$1" "$2" > "$Q/project.json"
if [[ $2 == vertical ]]; then
  mkdir "$Q/src/vertical"
  mkdir "$Q/src/vertical/"{src,public}
  cp "$K/vertical/"{package.json,tsconfig.json} "$Q/src/vertical/"
  cp "$K/vertical/src/"{data.ts,timing.ts,Root.tsx,index.ts,Explainer.tsx} "$Q/src/vertical/src/"
  cp -R "$K/vertical/public/"{fonts,sfx} "$Q/src/vertical/public/"
  ln -s "$R" "$Q/src/vertical/node_modules"
fi
for engine in canvas remotion hyperframes; do
  [[ $2 == compare || $2 == "$engine" ]] || continue
  dir="$Q/src/$engine"
  mkdir "$dir"
  case $engine in
    canvas) cp "$K/examples/sample-01-canvas/"{index.html,primitives.js,scenes.js,timing.js,render.mjs} "$dir/"; cp -R "$K/vertical/public/fonts" "$dir/fonts" ;;
    remotion)
      cp "$K/examples/sample-02-remotion/"{index.jsx,package.json,timing.json} "$dir/"
      mkdir "$dir/public" "$dir/public/fonts"
      cp "$K/vertical/public/fonts/"*.ttf "$dir/public/fonts/"
      ln -s "$R" "$dir/node_modules" ;;
    hyperframes)
      cp "$K/examples/sample-03-hyperframes/"{index.html,film.js,timing.js} "$dir/"
      cp "$R/gsap/dist/gsap.min.js" "$dir/"; cp -R "$K/vertical/public/fonts" "$dir/fonts" ;;
  esac
done
printf '%s\n' "$Q"
