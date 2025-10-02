# Translation Frontend (React + Tailwind + TypeScript)

Frontend skeleton dành cho việc xây dựng giao diện mới của ứng dụng đa phương thức (Speech-to-Text & Hand Sign).

## Yêu cầu

- Node.js 18+ và npm

## Cài đặt

```powershell
Set-Location -Path "f:\Voicesign language\VoiceSign-Communication\translation-frontend"
npm install
```

## Chạy chế độ phát triển

```powershell
npm run dev
```

Vite sẽ mở trên `http://localhost:5173`. Dùng `-- --host` nếu muốn truy cập từ thiết bị khác.

## Build sản phẩm

```powershell
npm run build
```

Artifacts sẽ nằm trong thư mục `dist/`.

## Triển khai thủ công

Sau khi build, bạn có thể copy thư mục `dist/` sang backend Flask để phục vụ như một static site:

```powershell
npm run build
```

- Dùng script `deploy-to-flask.bat` (Windows) hoặc `link-to-flask.sh` (macOS/Linux) để sao chép `dist/` sang thư mục Flask.
- Đảm bảo biến môi trường `VITE_API_BASE_URL` (hoặc file `.env`) trỏ tới URL backend Flask của bạn, ví dụ `http://127.0.0.1:5000`.
- Kiểm tra lại CORS trong Flask (`flask_cors` đã bật sẵn cho mọi nguồn) nếu triển khai trên server riêng.

Nếu muốn phục vụ trực tiếp từ Vite preview trong môi trường staging, chỉ cần chạy `npm run preview`.

## Cấu trúc nổi bật

- `src/App.tsx`: Thiết lập router (React Router) và ghép layout chính với các trang con.
- `src/layouts/MainLayout.tsx`: Header/Footer chung và slot nội dung qua `<Outlet />`.
- `src/pages/HomePage.tsx`: Trang giới thiệu sản phẩm với CTA dẫn tới phiên dịch.
- `src/pages/SignInterpreterPage.tsx`: Trình phiên dịch song song (camera, mic, hội thoại) dùng cho demo realtime.
- `src/services/api.ts`: Wrapper gọi API Flask cho upload audio, predict frame, reset hội thoại.
- `src/index.css`: import Tailwind và các tiện ích scrollbar/message.
- `tailwind.config.js`: cấu hình scan class cho Vite + TypeScript.

## Thư viện & phong cách

- [Tailwind CSS](https://tailwindcss.com) cho utility-first styling.
- [@heroicons/react](https://github.com/tailwindlabs/heroicons) cho icon thanh lịch.
- Typography sử dụng Inter (thân bài) và Playfair Display (tiêu đề), bảng màu tối giản: Sand `#F5F1ED`, Ink `#2C2C2C`, Ivory `#FFFFFF`.

Bạn có thể tách component, thêm state management hoặc hooks tùy theo nhu cầu thiết kế tiếp theo.
