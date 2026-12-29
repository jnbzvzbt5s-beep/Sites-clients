#!/bin/bash
# rejoue seulement certains blocs, en parallèle : bash dev/blocs.sh fichier "mot 1" "mot 2" …
cd "$(dirname "$0")/.."; F=$(realpath "$1"); shift; export NODE_PATH=/home/user/sm/node_modules
[ "$M" = webkit ] && export PLAYWRIGHT_BROWSERS_PATH=/home/user/sm/pw MOTEUR=webkit
printf '%s\n' "$@" | xargs -P 6 -I{} sh -c 'BLOC="{}" timeout 170 node tests.js '"$F"' | grep -vE "^$|tests réussis|\[21\]|^OK .*\[1\]"' | grep -v "^OK" | cut -c1-${L:-600}; echo "${SECONDS} s"
