# HANDOVER: làm lại frontend (nhánh nextjs-migration)

Dừng ngày 2026-12-19 vì hạn mức token đã chạm ngưỡng (72% của 5 giờ). Chưa commit.

## Đã xong (phase 1), chưa kiểm trên trình duyệt
- `src/` đã thành `app/` (mỏng), `frontend/`, `backend/` (lấy từ `server/` cũ, class giữ nguyên), `shared/types/api.ts`. `src/features/` và `src/server/` đã xóa.
- FE không còn class: logic là hàm thuần, mỗi hàm một file, có `index.ts` re-export.
- Zustand: `useProgressStore` (key `see_iu_*` giữ nguyên), `useAuthStore` (`see_iu_pw`), `useUiStore`, `useEscapeStore`.
- Màu hướng A trong `src/frontend/styles/globals.css` (`@theme`). Grep `gradient`, class màu thô, `[#`, `[Npx]`, class ngoài backend đều rỗng.
- `npx tsc --noEmit` sạch, `npm run build` qua (coder chạy, Opus chạy lại tsc).

## Còn lại
1. **Backend `routes/`:** tách phân nhánh `?action=` ra khỏi `ProgressController.route()` sang `src/backend/routes/` (kèm CORS, readBody, toResponse). Giữ nguyên action, status code, câu báo lỗi.
2. Xóa `INPUT_CLASS` không dùng trong `frontend/constants/ui.ts`.
3. **Phase 2: landing + dashboard theo canvas.** Mẫu lưu sẵn ở `../docs/design/Landing.dc.html`, `../docs/design/Dashboard.dc.html` (canvas https://claude.ai/artifact/Ki8hMw6ktqA8jTwBKDV1Gh). Thẻ môn và modal môn giữ dáng cũ, chỉ đổi màu.
   - Landing dùng Motion: tiêu đề hiện từng chữ, gạch chân cam tự vẽ, thẻ môn bồng bềnh, thẻ trên cùng tự đổi trạng thái.
   - Hero có 10 chấm trôi, cỡ 6–28px, toàn chấm đặc (không vòng viền). Chấm to đục hơn (opacity ≥ 0.9), chấm nhỏ giữ như cũ. Mỗi chấm có hướng riêng (lệch 30–80px theo x và y), chạy 6–14s, delay lệch nhau. Dồn nhiều ở góc trái trên và phải dưới, giữa thưa.
   - Bật `prefers-reduced-motion` thì mọi animation đứng yên.
4. Khoảng cách theo bội số 4 (đang còn `py-2.5`, `p-3.5`…), điều khiển cao 40px.
5. Bỏ các ternary trong JSX còn sót (vd `isSlot ? … : null` ở CourseCard).
6. **Sếp cần chốt:** coder thêm token `warning` (`#8A5A00`/`#FBF0D9`) cho chip song hành và thông báo, vì bộ màu không có màu cảnh báo. Giữ hay bỏ?
7. **Kiểm bằng tester (Chrome DevTools MCP), một lượt:** landing; đăng ký, đăng nhập bằng tài khoản dev (`src/backend/infra/MemoryStore.ts`), lưu cloud; dashboard (thống kê CEA/ET, lọc, modal môn, đánh dấu đậu/rớt); modal admin, quên mật khẩu; Escape chỉ đóng modal trên cùng; key `see_iu_*` trong localStorage/sessionStorage; màn hình 375px; console sạch.

## Khác so với trước (coder báo)
- Bỏ class `animate-[fadeIn…]` của modal môn (keyframe chưa từng được định nghĩa nên vốn không có tác dụng).
- Bo góc lệch 1–2px do chuyển sang token. Thanh tiến độ và fade landing đổi sang 200ms.
- Nút đậu/rớt dùng chữ trắng. Landing tạm dùng nền navy, chờ phase 2 làm lại.

## 8. Landing chưa giống canvas (sếp báo 2026-12-19, đã thấy trang chạy được ở localhost/LAN)
Landing thật còn bản cũ, khác canvas https://claude.ai/artifact/Ki8hMw6ktqA8jTwBKDV1Gh (project/Landing.dc.html). Làm lại cho khớp:
- Tiêu đề "Biết ngay môn nào bạn được đăng ký." hiện từng chữ + gạch chân cam tự vẽ dưới "đăng ký."; dòng phụ + 2 nút "Tạo tài khoản bằng MSSV" / "Đăng nhập".
- Logo ô cam "IU" + chữ SEE-IU Planner (hiện chỉ có chữ).
- 3 thẻ môn bồng bềnh bên phải hero; thẻ trên cùng tự đổi Chưa học → Đã đậu → Bị rớt → Đủ ĐK mỗi 1,8s.
- 10 chấm trôi (6–28px, chấm to đặc, mỗi chấm hướng riêng), nhiều ở góc trái trên và phải dưới; reduced-motion thì đứng yên.
- Sau hero: 4 tính năng, 3 bước, khối CTA, footer, đúng như canvas.
- Còn "1 Issue" của Next dev ở góc trái dưới: mở ra đọc.
