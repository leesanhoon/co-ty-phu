#!/bin/bash
# Đo độ mượt trên máy nhà: đánh thức, khoá, tắt màn hình, đo, cho ngủ lại. do_rtx.sh <url> <thư mục ra> [phím] [giây]
set -u
D=~/.hermes/skills/devops/lan-host-ssh-access/scripts; W=~/.hermes/skills/creative/browser-game-prototyping/scripts/webgame-rtx-test.sh
url=$1; out=$2; keys=${3:-"click:Đấu_máy wait:1 click:Vào_phố wait:5"}; secs=${4:-10}; rm -rf "$out"; mkdir -p "$out"
ngu() { for i in 1 2 3 4 5; do r=$(~/.local/bin/gamepc-sleep.sh 2>&1); c=$?; echo "ngu: $r ($c)"; [ $c = 0 ] || [ $c = 2 ] && return; sleep 20; done; }
thuc() { python3 - <<'E'
import socket
m = bytes.fromhex('a8a159fcae77'); s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); s.setsockopt(socket.SOL_SOCKET, socket.SO_BROADCAST, 1)
for a in ('192.168.100.255', '255.255.255.255'):
    for p in (7, 9): s.sendto(b'\xff' * 6 + m * 16, (a, p))
E
}
n=0; t0=$SECONDS
while [ $n -lt 3 ]; do
  if timeout 25 ssh -n -o ConnectTimeout=15 -o BatchMode=yes gamepc "echo ok" 2>/dev/null | grep -q ok; then n=$((n+1)); else n=0; thuc; sleep 5; fi
  [ $((SECONDS - t0)) -gt 900 ] && { echo "KHONG THUC DUOC"; ngu; exit 2; }
done
echo "may nha san sang sau $((SECONDS - t0))s"; trap ngu EXIT
for i in 1 2 3; do timeout 40 scp -q $D/lockpc.ps1 $D/screenoff.ps1 gamepc: && break; sleep 5; done
timeout 60 ssh -n gamepc "powershell -NoProfile -ExecutionPolicy Bypass -File lockpc.ps1"; c=$?; echo "khoa: $c"; [ $c = 0 ] || { echo "CO NGUOI DUNG hoac chua khoa duoc"; exit 3; }
timeout 60 ssh -n gamepc "powershell -NoProfile -ExecutionPolicy Bypass -File screenoff.ps1"; echo "tat man: $?"
# DOT="mua bao": đo thêm từng đợt trời trong cùng một lần đánh thức, mỗi đợt một thư mục con
for d in khong ${DOT:-}; do
  u=$url; [ $d = khong ] || u="$url?troi=$d"; echo "== $d"
  PW_DIR=~/projects/seal-strike/tools bash $W "$u" "$out/$d" "$keys" "$secs"; echo "DO_EXIT=$?"
done
