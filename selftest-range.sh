#!/bin/bash
# فحص مدى محدد فقط: selftest-range.sh <من> <إلى> [لغة]
CH=/usr/bin/google-chrome
HTML="file:///workspace/stats-lab/Statistics-Lab.html?selftest=1&lang=${3:-ar}"
for i in $(seq $1 $2); do
  out=$(timeout 40 "$CH" --headless=new --no-sandbox --disable-gpu --window-size=1200,900 \
        --virtual-time-budget=2500 --dump-dom "$HTML#/s$i" 2>/dev/null | grep -o 'ST:[0-9]*|drawn=[0-9]*|metrics=[^<]*' | head -1)
  echo "${out:-ST:$i|MISSING}"
done
