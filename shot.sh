#!/bin/bash
# لقطة شاشة لمحطة: shot.sh <رقم> <ar|en> <ملف> [ارتفاع]
CH=/usr/bin/google-chrome
H=${4:-1080}
timeout 90 "$CH" --headless=new --no-sandbox --disable-gpu --hide-scrollbars \
  --window-size=1440,"$H" --virtual-time-budget=5000 \
  --screenshot="$3" "file:///workspace/stats-lab/Statistics-Lab.html?lang=$2#/s$1" 2>/dev/null
echo "shot: $3 $(stat -c%s "$3" 2>/dev/null) bytes"
