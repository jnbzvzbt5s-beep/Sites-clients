#!/bin/bash
# images + son -> film.mp4 (ou FILM=poing -> poing.mp4) ; un grain très fin évite les bandes dans les dégradés de nuit
cd "$(dirname "$0")"; N="${FILM:-film}"; S=""; [ "$N" = film ] || S="-$N"
ffmpeg -y -loglevel error -framerate 60 -i "images$S/%05d.jpg" -i "son$S.wav" -shortest -c:v libx264 -preset medium -crf "${1:-19}" -vf "scale=in_range=pc:out_range=tv:out_color_matrix=bt709,noise=c0s=2:c0f=t,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -g 120 -c:a aac -b:a 256k -ar 48000 -movflags +faststart "$N.mp4"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration -show_entries format=size,duration -of compact "$N.mp4"
