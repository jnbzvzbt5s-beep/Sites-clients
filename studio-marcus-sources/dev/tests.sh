#!/bin/bash
# joue toute la suite, huit processus se partagent les blocs : bash dev/tests.sh chromium|webkit [fichier]
cd "$(dirname "$0")/.."; M=${1:-chromium}; F=${2:-out.html}; [ -f "$F" ] || F=../index.html; F=$(realpath "$F"); T=$(mktemp -d)
[ "$M" = webkit ] && export PLAYWRIGHT_BROWSERS_PATH=${PLAYWRIGHT_BROWSERS_PATH:-/home/user/sm/pw} MOTEUR=webkit
mkdir "$T/file"; for i in 0 1 2 3 4 5 6 7; do FILE=$T/file TEMPS=1 node tests.js "$F" > "$T/$i.txt" 2>&1 & done; wait
cat "$T"/[0-7].txt > "$T/tout.txt"; grep -E "ÉCHEC|Error" "$T/tout.txt" | sort -u; echo "$M : $(grep -c '^OK' "$T/tout.txt") OK, $(grep -c '^ÉCHEC' "$T/tout.txt") échecs, ${SECONDS} s, détail $T/tout.txt"
