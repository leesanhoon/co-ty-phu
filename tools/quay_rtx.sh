#!/bin/bash
# Quay video cảnh điện ảnh bằng card máy nhà: đánh thức, khoá, tắt màn hình, quay, cho ngủ lại. [DT=1] quay_rtx.sh <ra.mp4> (DT=1: quay thêm bản điện thoại)
set -u
D=~/.hermes/skills/devops/lan-host-ssh-access/scripts; S=~/.hermes/skills/creative/browser-game-prototyping/scripts; here=$(cd "$(dirname "$0")" && pwd)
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
ps_() { timeout 60 ssh -n gamepc "powershell -NoProfile -ExecutionPolicy Bypass -File webgame-chrome.ps1 $1" | tr -d '\r'; }
scp -q "$S/webgame-chrome.ps1" "$S/gamepc-presence.ps1" gamepc: || exit 2
r=$(ps_ start); echo "chrome: $r"; case "$r" in *READY*) ;; *) exit 3;; esac
trap 'kill $tun 2>/dev/null; ps_ stop; ngu' EXIT
ssh -N -o ExitOnForwardFailure=yes -L 19333:127.0.0.1:9333 gamepc & tun=$!
for i in $(seq 20); do curl -s -m 2 http://127.0.0.1:19333/json/version >/dev/null && break; sleep .5; done
for che in "" ${DT:+dt}; do f=$1; [ -n "$che" ] && f=${1%.mp4}_dt.mp4
  CDP=http://127.0.0.1:19333 MAY=192.168.100.186 timeout 1500 ~/douyin-vi/.venv/bin/python "$here/quay_phim.py" "$f" $che; echo "QUAY_EXIT=$? $f"; done
