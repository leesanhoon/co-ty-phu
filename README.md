# Cờ Tỷ Phú Phố Việt

Cờ tỷ phú 3D, con phố là bàn cờ: https://cotyphu.tanninh.id.vn

- `game/`: trang chơi. `luat.js` luật, `may.js` máy chơi, `canh.js` cảnh, `pho.js` đời phố, `nguoi.js` người và xe, `main.js` ghép ván, `am.js` + `loi.js` âm thanh và lời môi giới.
- `server/server.js`: phòng chơi qua link (`npm i`, `node server/server.js --port 8107`).
- `tools/`: xuất mẫu từ Blender và các bài kiểm.

Kiểm: `node tools/tu-choi.cjs 1000` (luật), `node tools/thu-phong.cjs` (phòng), `tools/choi_thu.py` và `tools/thu_link.py` (trình duyệt), `tools/do_rtx.sh` (độ mượt).

Nguồn mẫu 3D và âm thanh: `game/nguon.html`.
