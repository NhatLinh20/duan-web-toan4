# Li-Math: Nền tảng học Toán trực tuyến

Dự án MVP cho website học Toán dành cho học sinh THCS và THPT.

## Cấu trúc thư mục
- `/client`: Frontend bằng React (Vite, TailwindCSS, Zustand).
- `/server`: Backend bằng Node.js (Express, MongoDB).

## Hướng dẫn chạy

### 1. Chạy Backend
```bash
cd server
npm install
npm run dev
```
Backend sẽ chạy ở cổng `5000`. Hãy đảm bảo bạn đã cấu hình biến môi trường trong file `server/.env` với `MONGO_URI`.

### 2. Chạy Frontend
```bash
cd client
npm install
npm run dev
```
Frontend sẽ chạy ở cổng `5173`.
# duan-toan-4
