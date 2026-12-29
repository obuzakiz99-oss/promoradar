#!/usr/bin/env bash
# Technical check of a finished clip + a contact sheet to look at.  Usage: check.sh clip.mp4 [sheet.jpg]
set -euo pipefail
f=$1; sheet=${2:-${1%.*}-sheet.jpg}; bad=0
say() { printf '%-5s %s\n' "$1" "$2"; if [ "$1" = FAIL ]; then bad=1; fi; }
v=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0:s=x "$f")
d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
a=$(ffprobe -v error -select_streams a:0 -show_entries stream=codec_name -of csv=p=0 "$f")
echo "size $v, ${d}s, audio: ${a:-none}"
if awk "BEGIN{exit !($d>=15&&$d<=40)}"; then say ok "length 15-40 s"; else say FAIL "length is outside 15-40 s"; fi
if [ "$v" = 1080x1920 ]; then say ok "1080x1920"; else say note "not 1080x1920, fine only for a non-vertical post"; fi
if [ -n "$a" ]; then
  l=$(ffmpeg -hide_banner -nostats -i "$f" -af ebur128 -f null - 2>&1 | awk '/^ *I:/{x=$2}END{print x}')
  if awk "BEGIN{exit !($l>=-17&&$l<=-11)}"; then say ok "loudness $l LUFS"; else say FAIL "loudness $l LUFS (target about -14)"; fi
else say FAIL "no sound"; fi
y=$(ffmpeg -v error -i "$f" -frames:v 1 -vf signalstats,metadata=print:key=lavfi.signalstats.YMAX:file=- -f null - | awk -F= '/YMAX/&&!n++{print $2}')
if [ "${y%.*}" -gt 60 ]; then say ok "first frame is not black"; else say FAIL "first frame is black"; fi
# first frame large on the left, then 8 frames across the clip
ffmpeg -y -v error -i "$f" -filter_complex "[0:v]split[a][b];[a]trim=end_frame=1,scale=540:960:force_original_aspect_ratio=decrease,pad=540:960:-1:-1[l];[b]fps=8/$d,scale=270:480:force_original_aspect_ratio=decrease,pad=270:480:-1:-1,tile=4x2[r];[l][r]hstack" -frames:v 1 "$sheet"
echo "sheet: $sheet"
exit $bad
