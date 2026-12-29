#!/bin/bash
# tournage (sauf si « son » est demandé seul), bande-son, montage : film.sh lenz [son]
cd "$(dirname "$0")"; mkdir -p films
[ "$2" = son ] || timeout 1500 node tourne.js $1 || exit 1
python3 mixe.py $1 && ffmpeg -y -loglevel error -i plan/$1.mp4 -i son/$1.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart -metadata title="$1" films/$1.mp4
